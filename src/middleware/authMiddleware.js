const {
  SESSION_COOKIE_NAME,
  verifyAccessToken,
  hashSessionToken,
} = require("../utils/tokenHelper");
const AdminSession = require("../models/AdminSession");
const { adminService } = require("../services/dataService");
const { error } = require("../utils/apiResponse");

const ADMIN_ROLES = ["superadmin", "editor"];

/**
 * Protect routes - authenticates via Bearer JWT or MongoDB-backed HttpOnly session cookie.
 */
const requireAuth = async (req, res, next) => {
  try {
    let bearerToken = null;
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer ")
    ) {
      bearerToken = req.headers.authorization.split(" ")[1];
    }

    let admin = null;

    if (bearerToken) {
      const decoded = verifyAccessToken(bearerToken);
      if (decoded?.id) {
        const candidate = await adminService.findById(decoded.id);
        if (candidate) {
          const passwordChangedSec = candidate.passwordChangedAt
            ? Math.floor(candidate.passwordChangedAt.getTime() / 1000)
            : 0;
          if (!decoded.iat || decoded.iat >= passwordChangedSec) {
            admin = candidate;
          }
        }
      }
    }

    const sessionCookie = req.cookies?.[SESSION_COOKIE_NAME];
    if (!admin && typeof sessionCookie === "string" && sessionCookie.trim()) {
      const session = await AdminSession.findOne({
        tokenHash: hashSessionToken(sessionCookie.trim()),
        expiresAt: { $gt: new Date() },
      });
      if (session?.admin) {
        admin = await adminService.findById(session.admin);
      }
    }

    if (!admin) {
      return error(res, "Access denied. Please sign in to continue.", 401);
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
      return error(res, "Forbidden: Admin privileges required.", 403);
    }
    next();
  };
};

/**
 * Verify authenticated user holds a valid Admin Panel role
 */
const requireAdmin = requireRole(...ADMIN_ROLES);

module.exports = { requireAuth, requireRole, requireAdmin, ADMIN_ROLES };

