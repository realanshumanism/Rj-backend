require("dotenv").config();
const http = require("http");
const app = require("./src/app");
const { connectDB } = require("./src/config/db");

const PORT = process.env.PORT || 5000;

// Initialize Database connection (Graceful fallback if no URI provided)
connectDB();

// Create HTTP server
const server = http.createServer(app);

// Handle server listen errors gracefully (e.g. EADDRINUSE)
server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.error(`\n❌ [PORT ${PORT} IN USE]: Another process is already using port ${PORT}.`);
    console.error(`👉 To free port ${PORT}, run this command in PowerShell:`);
    console.error(`   Stop-Process -Id (Get-NetTCPConnection -LocalPort ${PORT}).OwningProcess -Force\n`);
    process.exit(1);
  } else {
    console.error("Server error:", err);
  }
});

server.listen(PORT, () => {
  console.log("\n=======================================================");
  console.log(`🎙️  RJ ANSHUMAN BACKEND SERVER RUNNING ON PORT ${PORT}`);
  console.log(`🌐  API Base URL: http://localhost:${PORT}/api/v1`);
  console.log(`🩺  Health Check: http://localhost:${PORT}/api/v1/health`);
  console.log(`🔒  Admin Auth:   http://localhost:${PORT}/api/v1/auth/login`);
  console.log("=======================================================\n");
});

// Handle unhandled promise rejections
process.on("unhandledRejection", (err) => {
  console.error("Unhandled Promise Rejection:", err);
});

// Handle uncaught exceptions
process.on("uncaughtException", (err) => {
  console.error("Uncaught Exception:", err);
});

