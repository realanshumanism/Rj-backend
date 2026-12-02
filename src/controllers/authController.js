const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const Admin = require("../models/Admin");
const AdminSession = require("../models/AdminSession");
const { adminService } = require("../services/dataService");
const { ADMIN_ROLES } = require("../middleware/authMiddleware");
const {
  SESSION_COOKIE_NAME,
  SESSION_TTL_MS,
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  createSessionToken,
  hashSessionToken,
} = require("../utils/tokenHelper");
const { isSmtpConfigured, sendAdminResetOtpEmail } = require("../utils/emailService");
const { success, error } = require("../utils/apiResponse");

const getCookieOptions = (req) => {
  const forwardedProto = req?.headers?.["x-forwarded-proto"];
  const isHttps = Boolean(req?.secure || forwardedProto === "https");
  return {
    httpOnly: true,
    secure: isHttps,
    sameSite: isHttps ? "none" : "lax",
    path: "/",
  };
};

const OTP_EXPIRY_MS = 10 * 60 * 1000; // 10 minutes
const MAX_OTP_ATTEMPTS = 5;
const MAX_FAILED_LOGINS = 8;
const LOCK_DURATION_MS = 15 * 60 * 1000; // 15 minutes

const hashOtp = (otp) => crypto.createHash("sha256").update(otp).digest("hex");

/**
 * Admin Login
 * POST /api/v1/auth/login
 */
const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (
      typeof username !== "string" ||
      typeof password !== "string" ||
      !username.trim() ||
      !password
    ) {
      return error(res, "Please provide both username and password.", 400);
    }

    const admin = await adminService.findByUsername(username.trim());
    if (!admin || !admin.password) {
      return error(res, "Invalid credentials. Please verify username and password.", 401);
    }

    if (!ADMIN_ROLES.includes(admin.role)) {
      return error(res, "Forbidden: Admin privileges required.", 403);
    }

    if (admin.lockUntil && admin.lockUntil.getTime() > Date.now()) {
      const waitMins = Math.max(1, Math.ceil((admin.lockUntil.getTime() - Date.now()) / 60000));
      return error(
        res,
        `Account temporarily locked after repeated failed attempts. Try again in ${waitMins} minute(s) or reset your password.`,
        429
      );
    }

    // Compare passwords strictly via bcrypt
    let isMatch = false;
    if (admin.comparePassword && typeof admin.comparePassword === "function") {
      isMatch = await admin.comparePassword(password);
    } else if (typeof admin.password === "string") {
      isMatch = await bcrypt.compare(password, admin.password);
    }

    if (!isMatch) {
      const nextAttempts = (admin.failedLoginAttempts || 0) + 1;
      const updateLock = { failedLoginAttempts: nextAttempts };
      if (nextAttempts >= MAX_FAILED_LOGINS) {
        updateLock.lockUntil = new Date(Date.now() + LOCK_DURATION_MS);
      }
      await Admin.findByIdAndUpdate(admin._id, updateLock);
      return error(res, "Invalid credentials. Please verify username and password.", 401);
    }

    // Generate Tokens & persist MongoDB session
    const accessToken = generateAccessToken(admin);
    const refreshToken = generateRefreshToken(admin);
    const { rawToken: sessionToken, tokenHash } = createSessionToken();
    const adminId = admin._id || admin.id;

    await AdminSession.deleteMany({
      admin: adminId,
      expiresAt: { $lte: new Date() },
    });
    await AdminSession.create({
      admin: adminId,
      tokenHash,
      userAgent: typeof req.headers["user-agent"] === "string" ? req.headers["user-agent"].slice(0, 255) : "",
      expiresAt: new Date(Date.now() + SESSION_TTL_MS),
    });

    // Clear failed login counters, save hashed refresh token, and update lastLogin
    await Admin.findByIdAndUpdate(adminId, {
      failedLoginAttempts: 0,
      $unset: { lockUntil: 1 },
      refreshTokenHash: hashSessionToken(refreshToken),
      lastLogin: new Date(),
    });

    // Set HttpOnly MongoDB-backed session cookie & refresh token cookie
    const cookieOptions = getCookieOptions(req);
    res.cookie(SESSION_COOKIE_NAME, sessionToken, {
      ...cookieOptions,
      maxAge: SESSION_TTL_MS,
    });
    res.cookie("refreshToken", refreshToken, {
      ...cookieOptions,
      maxAge: SESSION_TTL_MS,
    });

    const safeAdmin = {
      id: admin._id || admin.id,
      username: admin.username,
      email: admin.email,
      role: admin.role,
      name: admin.name || "RJ Anshuman Studio",
      lastLogin: new Date().toISOString(),
    };

    return success(
      res,
      {
        admin: safeAdmin,
        accessToken,
      },
      "Authentication successful. Welcome to RJ Anshuman Admin Studio."
    );
  } catch (err) {
    console.error("Login Controller Error:", err);
    return error(res, "Login failed due to an unexpected server error.", 500);
  }
};

/**
 * Request Password Reset OTP via Admin Gmail
 * POST /api/v1/auth/forgot-password
 */
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (typeof email !== "string" || !/\S+@\S+\.\S+/.test(email.trim())) {
      return error(res, "Please enter a valid admin email address.", 400);
    }

    if (!isSmtpConfigured()) {
      return error(
        res,
        "Email recovery service is not configured on the server (missing SMTP credentials).",
        503
      );
    }

    const normalizedEmail = email.trim().toLowerCase();
    const admin = await adminService.findByEmailForReset(normalizedEmail);

    // Generic message prevents account enumeration when email does not match
    const genericMessage =
      "If that email is registered as an admin account, a 6-digit verification code has been sent.";

    if (!admin) {
      return success(res, null, genericMessage);
    }

    const otp = crypto.randomInt(100000, 1000000).toString();
    admin.resetOtpHash = hashOtp(otp);
    admin.resetOtpExpiresAt = new Date(Date.now() + OTP_EXPIRY_MS);
    admin.resetOtpAttempts = 0;
    await admin.save();

    try {
      await sendAdminResetOtpEmail({
        toEmail: admin.email,
        adminName: admin.name || admin.username,
        otp,
      });
    } catch (mailErr) {
      admin.resetOtpHash = undefined;
      admin.resetOtpExpiresAt = undefined;
      admin.resetOtpAttempts = 0;
      await admin.save();
      console.error("Forgot Password Mail Error:", mailErr.message);
      return error(
        res,
        "Unable to send verification email right now. Please verify SMTP Gmail settings.",
        502
      );
    }

    return success(res, null, genericMessage);
  } catch (err) {
    console.error("Forgot Password Error:", err);
    return error(res, "Failed to process password reset request.", 500);
  }
};

/**
 * Verify OTP and Reset Admin Password
 * POST /api/v1/auth/reset-password
 */
const resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    if (
      typeof email !== "string" ||
      typeof otp !== "string" ||
      typeof newPassword !== "string" ||
      !email.trim() ||
      !otp.trim() ||
      !newPassword
    ) {
      return error(res, "Email, verification code, and new password are required.", 400);
    }

    const cleanOtp = otp.trim();
    if (!/^\d{6}$/.test(cleanOtp)) {
      return error(res, "Verification code must be a 6-digit number.", 400);
    }

    if (newPassword.length < 8) {
      return error(res, "New password must be at least 8 characters long.", 400);
    }

    const admin = await adminService.findByEmailForReset(email.trim().toLowerCase());
    if (
      !admin ||
      !admin.resetOtpHash ||
      !admin.resetOtpExpiresAt ||
      admin.resetOtpExpiresAt.getTime() <= Date.now()
    ) {
      return error(res, "Verification code is invalid or has expired. Please request a new code.", 400);
    }

    if ((admin.resetOtpAttempts || 0) >= MAX_OTP_ATTEMPTS) {
      admin.resetOtpHash = undefined;
      admin.resetOtpExpiresAt = undefined;
      admin.resetOtpAttempts = 0;
      await admin.save();
      return error(res, "Too many invalid verification attempts. Please request a new code.", 400);
    }

    const incomingHash = Buffer.from(hashOtp(cleanOtp), "hex");
    const storedHash = Buffer.from(admin.resetOtpHash, "hex");
    const isOtpValid =
      incomingHash.length === storedHash.length &&
      crypto.timingSafeEqual(incomingHash, storedHash);

    if (!isOtpValid) {
      admin.resetOtpAttempts = (admin.resetOtpAttempts || 0) + 1;
      if (admin.resetOtpAttempts >= MAX_OTP_ATTEMPTS) {
        admin.resetOtpHash = undefined;
        admin.resetOtpExpiresAt = undefined;
        admin.resetOtpAttempts = 0;
      }
      await admin.save();
      return error(res, "Invalid verification code. Please check your Gmail and try again.", 400);
    }

    admin.password = newPassword;
    admin.resetOtpHash = undefined;
    admin.resetOtpExpiresAt = undefined;
    admin.resetOtpAttempts = 0;
    admin.failedLoginAttempts = 0;
    admin.lockUntil = undefined;
    admin.refreshTokenHash = undefined;
    admin.passwordChangedAt = new Date();
    await admin.save();
    await AdminSession.deleteMany({ admin: admin._id });

    return success(
      res,
      null,
      "Password reset successful. You can now sign in with your new password."
    );
  } catch (err) {
    console.error("Reset Password Error:", err);
    return error(res, "Failed to reset password.", 500);
  }
};

/**
 * Get Authenticated Admin Profile
 * GET /api/v1/auth/me
 */
const getMe = async (req, res) => {
  try {
    const accessToken = generateAccessToken(req.admin);
    return success(res, { admin: req.admin, accessToken }, "Authenticated admin profile retrieved.");
  } catch {
    return error(res, "Failed to retrieve profile.", 500);
  }
};

/**
 * Refresh Access Token
 * POST /api/v1/auth/refresh
 */
const refreshToken = async (req, res) => {
  try {
    const token = req.cookies?.refreshToken;

    if (typeof token !== "string" || !token.trim()) {
      return error(res, "Refresh token is missing.", 401);
    }

    const decoded = verifyRefreshToken(token);
    if (!decoded) {
      return error(res, "Invalid or expired refresh token. Please log in again.", 401);
    }

    const admin = await Admin.findById(decoded.id).select("+refreshTokenHash");
    if (
      !admin ||
      !ADMIN_ROLES.includes(admin.role) ||
      !admin.refreshTokenHash ||
      admin.refreshTokenHash !== hashSessionToken(token.trim())
    ) {
      return error(res, "Session is invalid or revoked. Please log in again.", 401);
    }

    const newAccessToken = generateAccessToken(admin);

    return success(res, { accessToken: newAccessToken }, "Access token refreshed successfully.");
  } catch {
    return error(res, "Token refresh failed.", 500);
  }
};

/**
 * Admin Logout
 * POST /api/v1/auth/logout
 */
const logout = async (req, res) => {
  try {
    const sessionCookie = req.cookies?.[SESSION_COOKIE_NAME];
    if (typeof sessionCookie === "string" && sessionCookie.trim()) {
      const deletedSession = await AdminSession.findOneAndDelete({
        tokenHash: hashSessionToken(sessionCookie.trim()),
      });
      if (deletedSession?.admin) {
        await Admin.findByIdAndUpdate(deletedSession.admin, {
          $unset: { refreshTokenHash: 1 },
        });
      }
    }
    const cookieOptions = getCookieOptions(req);
    res.clearCookie(SESSION_COOKIE_NAME, cookieOptions);
    res.clearCookie("refreshToken", cookieOptions);
    return success(res, null, "Logged out successfully.");
  } catch {
    return error(res, "Logout failed.", 500);
  }
};

module.exports = {
  login,
  forgotPassword,
  resetPassword,
  getMe,
  refreshToken,
  logout,
};
