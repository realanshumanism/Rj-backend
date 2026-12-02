const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const { adminService } = require("../services/dataService");
const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} = require("../utils/tokenHelper");
const { isSmtpConfigured, sendAdminResetOtpEmail } = require("../utils/emailService");
const { success, error } = require("../utils/apiResponse");

const isProduction = process.env.NODE_ENV === "production";

const REFRESH_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? "none" : "lax",
};

const OTP_EXPIRY_MS = 10 * 60 * 1000; // 10 minutes
const MAX_OTP_ATTEMPTS = 5;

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

    // Compare passwords strictly via bcrypt
    let isMatch = false;
    if (admin.comparePassword && typeof admin.comparePassword === "function") {
      isMatch = await admin.comparePassword(password);
    } else if (typeof admin.password === "string") {
      isMatch = await bcrypt.compare(password, admin.password);
    }

    if (!isMatch) {
      return error(res, "Invalid credentials. Please verify username and password.", 401);
    }

    // Generate Tokens
    const accessToken = generateAccessToken(admin);
    const refreshToken = generateRefreshToken(admin);

    // Update last login
    await adminService.updateLastLogin(admin._id || admin.id);

    // Set Refresh Token as httpOnly cookie
    res.cookie("refreshToken", refreshToken, {
      ...REFRESH_COOKIE_OPTIONS,
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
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
        refreshToken, // Also returned in body for flexible client header management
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
    admin.refreshTokenHash = undefined;
    await admin.save();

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
    return success(res, { admin: req.admin }, "Authenticated admin profile retrieved.");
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
    const token = req.cookies?.refreshToken || req.body?.refreshToken;

    if (typeof token !== "string" || !token.trim()) {
      return error(res, "Refresh token is missing.", 401);
    }

    const decoded = verifyRefreshToken(token);
    if (!decoded) {
      return error(res, "Invalid or expired refresh token. Please log in again.", 401);
    }

    const admin = await adminService.findById(decoded.id);
    if (!admin) {
      return error(res, "Admin user no longer exists.", 401);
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
    res.clearCookie("refreshToken", REFRESH_COOKIE_OPTIONS);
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
