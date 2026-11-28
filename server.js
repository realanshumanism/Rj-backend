require("dotenv").config();
const http = require("http");
const app = require("./src/app");
const { connectDB } = require("./src/config/db");
const { seedDatabaseIfEmpty } = require("./src/utils/seedData");

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();
    await seedDatabaseIfEmpty();

    const server = http.createServer(app);

    server.on("error", (err) => {
      if (err.code === "EADDRINUSE") {
        console.error(
          `\n❌ [PORT ${PORT} IN USE]: Another process is already using port ${PORT}.`
        );
        console.error(`👉 To free port ${PORT}, run this command in PowerShell:`);
        console.error(
          `   Stop-Process -Id (Get-NetTCPConnection -LocalPort ${PORT}).OwningProcess -Force\n`
        );
        process.exit(1);
      } else {
        console.error("Server error:", err);
      }
    });

    server.listen(PORT, () => {
      console.log("\n=======================================================");
      console.log(`🎙️  RJ ANSHUMAN BACKEND SERVER RUNNING ON PORT ${PORT}`);
      console.log("🗄️  Database:     MongoDB (Active)");
      console.log(`🌐  API Base URL: http://localhost:${PORT}/api/v1`);
      console.log(`🩺  Health Check: http://localhost:${PORT}/api/v1/health`);
      console.log(`🔒  Admin Auth:   http://localhost:${PORT}/api/v1/auth/login`);
      console.log("=======================================================\n");
    });
  } catch (err) {
    console.error(`\n❌ [STARTUP FAILED]: ${err.message}\n`);
    process.exit(1);
  }
};

if (require.main === module) {
  process.on("unhandledRejection", (err) => {
    console.error("Unhandled Promise Rejection:", err);
  });

  process.on("uncaughtException", (err) => {
    console.error("Uncaught Exception:", err);
  });

  startServer();
}

module.exports = app;
