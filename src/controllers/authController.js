const bcrypt = require("bcryptjs");
const { adminService } = require("../services/dataService");
const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} = require("../utils/tokenHelper");
const { success, error } = require("../utils/apiResponse");

const isProduction = process.env.NODE_ENV === "production";

const REFRESH_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? "none" : "lax",
};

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
  getMe,
  refreshToken,
  logout,
};
