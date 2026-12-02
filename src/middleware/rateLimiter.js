const rateLimit = require("express-rate-limit");

/**
 * Strict Rate Limiter for Admin Authentication (Brute Force Protection)
 * Max 7 failed attempts per 15 minutes per IP (successful logins are not penalized)
 */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 7,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many failed login attempts from this IP address. Please try again after 15 minutes.",
  },
});

/**
 * Strict Rate Limiter for Password Reset / OTP endpoints
 * Max 5 attempts per 15 minutes per IP
 */
const passwordResetLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many password reset attempts. Please try again after 15 minutes.",
  },
});

/**
 * Rate Limiter for Token Refresh endpoint
 */
const authRefreshLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many session refresh requests. Please try again later.",
  },
});

/**
 * Rate Limiter for Public Booking Inquiries (Anti-Spam)
 * Max 15 submissions per hour per IP
 */
const bookingLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many booking inquiries submitted from this IP. Please try again later.",
  },
});

module.exports = { authLimiter, passwordResetLimiter, authRefreshLimiter, bookingLimiter };
