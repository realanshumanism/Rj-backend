const express = require("express");
const router = express.Router();

const authRoutes = require("./authRoutes");
const dashboardRoutes = require("./dashboardRoutes");
const bookingRoutes = require("./bookingRoutes");
const blogRoutes = require("./blogRoutes");
const audioRoutes = require("./audioRoutes");
const galleryRoutes = require("./galleryRoutes");
const videoRoutes = require("./videoRoutes");
const workRoutes = require("./workRoutes");
const achievementRoutes = require("./achievementRoutes");
const { getDBStatus } = require("../config/db");
const { isCloudinaryConfigured } = require("../config/cloudinary");

// Healthcheck & System Mode Status
router.get("/health", (req, res) => {
  const dbStatus = getDBStatus();
  res.json({
    status: "ok",
    service: "RJ Anshuman Portfolio Backend",
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || "development",
    database: {
      status: dbStatus.connected ? "connected" : "mock-dev-store-active",
      mode: dbStatus.mode,
      note: dbStatus.connected
        ? "Connected to MongoDB Atlas"
        : "Running in Hybrid In-Memory Development Mode. MongoDB credentials can be connected in .env anytime.",
    },
    media: {
      storage: isCloudinaryConfigured() ? "Cloudinary Active" : "Mock In-Memory Media Handler Active",
    },
    version: "v1.0.0",
  });
});

// Sub-routers mounted under /api/v1
router.use("/auth", authRoutes);
router.use("/dashboard", dashboardRoutes);
router.use("/bookings", bookingRoutes);
router.use("/blogs", blogRoutes);
router.use("/audio", audioRoutes);
router.use("/gallery", galleryRoutes);
router.use("/videos", videoRoutes);
router.use("/work", workRoutes);
router.use("/achievements", achievementRoutes);

module.exports = router;

