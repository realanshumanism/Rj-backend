const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const { requireAuth, requireAdmin } = require("../middleware/authMiddleware");
const { authLimiter, passwordResetLimiter, authRefreshLimiter } = require("../middleware/rateLimiter");

// Public (with Rate Limiting)
router.post("/login", authLimiter, authController.login);
router.post("/forgot-password", passwordResetLimiter, authController.forgotPassword);
router.post("/reset-password", passwordResetLimiter, authController.resetPassword);
router.post("/refresh", authRefreshLimiter, authController.refreshToken);
router.post("/logout", authController.logout);

// Protected
router.get("/me", requireAuth, requireAdmin, authController.getMe);

module.exports = router;
