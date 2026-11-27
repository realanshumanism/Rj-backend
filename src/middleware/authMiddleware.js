const { verifyAccessToken } = require("../utils/tokenHelper");
const { adminService } = require("../services/dataService");
const { error } = require("../utils/apiResponse");

/**
 * Protect routes - requires valid JWT Bearer token
 */
const requireAuth = async (req, res, next) => {
  try {
    let token = null;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer ")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return error(res, "Access denied. Authentication token required.", 401);
    }

    const decoded = verifyAccessToken(token);
    if (!decoded) {
      return error(res, "Invalid or expired authentication token.", 401);
    }

    const admin = await adminService.findById(decoded.id);
    if (!admin) {
      return error(res, "Admin user associated with token no longer exists.", 401);
    }

    req.admin = admin;
    next();
  } catch (err) {
    console.error("Auth Middleware Error:", err);
    return error(res, "Authentication failed.", 500);
  }
};

/**
 * Restrict to specific admin roles
 */
const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.admin || !roles.includes(req.admin.role)) {
      return error(res, "Forbidden: Insufficient privileges.", 403);
    }
    next();
  };
};

module.exports = { requireAuth, requireRole };

