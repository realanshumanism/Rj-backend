const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const apiV1Router = require("./routes");
const { connectDB } = require("./config/db");
const { seedDatabaseIfEmpty } = require("./utils/seedData");
const { notFoundHandler, errorHandler } = require("./middleware/errorMiddleware");

const app = express();

// Trust first proxy hop when deployed behind a reverse proxy (Vercel / Render / Nginx)
app.set("trust proxy", 1);
app.disable("x-powered-by");

// Security HTTP headers
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

const normalizeOrigin = (value) => value.trim().replace(/\/+$/, "");

// CORS configuration (Supports comma-separated CLIENT_URL origins)
const configuredOrigins = (process.env.CLIENT_URL || "")
  .split(",")
  .map(normalizeOrigin)
  .filter(Boolean);

const devOrigins =
  process.env.NODE_ENV === "production"
    ? []
    : ["http://localhost:3000", "http://127.0.0.1:3000"];

const allowedOrigins = Array.from(new Set([...configuredOrigins, ...devOrigins]));

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow non-browser clients (curl, server-to-server) with no Origin header
      if (!origin) {
        return callback(null, true);
      }
      const cleanOrigin = normalizeOrigin(origin);
      if (allowedOrigins.includes(cleanOrigin)) {
        return callback(null, true);
      }
      const corsError = new Error("Origin not allowed by CORS");
      corsError.statusCode = 403;
      return callback(corsError);
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
  })
);

// Body Parsers
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ extended: true, limit: "15mb" }));

// Custom lightweight cookie parser helper
app.use((req, res, next) => {
  req.cookies = {};
  const cookieHeader = req.headers.cookie;
  if (cookieHeader) {
    cookieHeader.split(";").forEach((cookie) => {
      const separatorIdx = cookie.indexOf("=");
      if (separatorIdx === -1) return;
      const key = cookie.slice(0, separatorIdx).trim();
      const rawValue = cookie.slice(separatorIdx + 1).trim();
      if (!key) return;
      try {
        req.cookies[key] = decodeURIComponent(rawValue);
      } catch {
        req.cookies[key] = rawValue;
      }
    });
  }
  next();
});

// Request Logger
if (process.env.NODE_ENV !== "test") {
  app.use((req, res, next) => {
    const start = Date.now();
    res.on("finish", () => {
      const duration = Date.now() - start;
      console.log(`[${req.method}] ${req.originalUrl} - ${res.statusCode} (${duration}ms)`);
    });
    next();
  });
}

// Ensure MongoDB connection & initial seed on serverless cold starts
const ensureDatabaseMiddleware = async (req, res, next) => {
  try {
    await connectDB();
    await seedDatabaseIfEmpty();
    return next();
  } catch (err) {
    if (req.path === "/health") {
      req.dbConnectionError = err.message;
      return next();
    }
    return next(err);
  }
};

// Root Route Welcome
app.get("/", (req, res) => {
  res.json({
    message: "RJ Anshuman Official Portfolio Backend API",
    documentation: "/api/v1/health",
    version: "v1.0.0",
    status: "Operational",
  });
});

// Mount API v1
app.use("/api/v1", ensureDatabaseMiddleware, apiV1Router);

// 404 & Centralized Error Handlers
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
