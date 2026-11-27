const { error } = require("../utils/apiResponse");

/**
 * 404 Route Not Found Middleware
 */
const notFoundHandler = (req, res) => {
  return error(res, `Endpoint not found: [${req.method}] ${req.originalUrl}`, 404);
};

/**
 * Global Centralized Error Handler
 */
const errorHandler = (err, req, res, _next) => {
  console.error("Unhandled Server Error:", err);

  // Mongoose validation error
  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((val) => val.message);
    return error(res, "Validation Error", 400, messages);
  }

  // Mongoose invalid ObjectId / CastError
  if (err.name === "CastError") {
    return error(res, "Invalid resource identifier.", 400);
  }

  // Mongoose duplicate key error (code 11000)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return error(res, `Duplicate field value entered: ${field}. Please use another value.`, 409);
  }

  // Multer file upload errors
  if (err.name === "MulterError") {
    return error(res, `File upload error: ${err.message}`, 400);
  }

  // JWT errors
  if (err.name === "JsonWebTokenError") {
    return error(res, "Invalid token signature.", 401);
  }
  if (err.name === "TokenExpiredError") {
    return error(res, "Token has expired.", 401);
  }

  const statusCode = err.statusCode || 500;
  const isProd = process.env.NODE_ENV === "production";
  const message = statusCode >= 500 && isProd ? "Internal Server Error" : err.message || "Internal Server Error";

  return error(res, message, statusCode);
};

module.exports = { notFoundHandler, errorHandler };
