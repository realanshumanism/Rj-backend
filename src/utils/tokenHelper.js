const crypto = require("crypto");
const jwt = require("jsonwebtoken");

const isProduction = process.env.NODE_ENV === "production";

const resolveSecret = (envKey, label) => {
  const value = process.env[envKey];
  if (typeof value === "string" && value.trim()) {
    return value.trim();
  }
  if (isProduction) {
    throw new Error(`Missing required environment variable: ${envKey}`);
  }
  console.warn(
    `[SECURITY NOTICE] ${envKey} is not set. Generated an ephemeral runtime ${label} for development.`
  );
  return crypto.randomBytes(32).toString("hex");
};

const JWT_SECRET = resolveSecret("JWT_SECRET", "JWT secret");
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "1d";
const REFRESH_TOKEN_SECRET = resolveSecret("REFRESH_TOKEN_SECRET", "refresh token secret");
const REFRESH_TOKEN_EXPIRES_IN = process.env.REFRESH_TOKEN_EXPIRES_IN || "7d";

/**
 * Generate Access Token
 */
const generateAccessToken = (admin) => {
  return jwt.sign(
    {
      id: admin._id || admin.id,
      username: admin.username,
      email: admin.email,
      role: admin.role,
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
};

/**
 * Generate Refresh Token
 */
const generateRefreshToken = (admin) => {
  return jwt.sign(
    {
      id: admin._id || admin.id,
      username: admin.username,
    },
    REFRESH_TOKEN_SECRET,
    { expiresIn: REFRESH_TOKEN_EXPIRES_IN }
  );
};

/**
 * Verify Access Token
 */
const verifyAccessToken = (token) => {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
};

/**
 * Verify Refresh Token
 */
const verifyRefreshToken = (token) => {
  try {
    return jwt.verify(token, REFRESH_TOKEN_SECRET);
  } catch {
    return null;
  }
};

const SESSION_COOKIE_NAME = "rj_admin_session";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

/**
 * Hash a session token using SHA-256 for safe MongoDB storage.
 */
const hashSessionToken = (token) => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

/**
 * Generate a cryptographically random opaque session token + SHA-256 hash.
 */
const createSessionToken = () => {
  const rawToken = crypto.randomBytes(48).toString("hex");
  return {
    rawToken,
    tokenHash: hashSessionToken(rawToken),
  };
};

module.exports = {
  SESSION_COOKIE_NAME,
  SESSION_TTL_MS,
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  hashSessionToken,
  createSessionToken,
};
