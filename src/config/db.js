const mongoose = require("mongoose");

let isConnected = false;

/**
 * Connect to MongoDB Atlas (Production & Staging).
 * If MONGODB_URI is absent or fails to connect, gracefully fallback
 * to Mock Development Mode without terminating the Node.js server.
 */
const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.warn("\n=======================================================");
    console.warn("⚠️  [DATABASE NOTICE]: MONGODB_URI is not defined.");
    console.warn("🚀 Running in: HYBRID MOCK DEVELOPMENT MODE.");
    console.warn("✨ All CRUD and Authentication APIs are active in-memory.");
    console.warn("📦 MongoDB Atlas credentials can be added later in .env.");
    console.warn("=======================================================\n");
    return false;
  }

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    isConnected = true;
    console.log(`\n✅ [DATABASE CONNECTED]: MongoDB Host: ${conn.connection.host}`);
    return true;
  } catch (error) {
    console.error(`\n❌ [DATABASE CONNECTION FAILED]: ${error.message}`);
    console.warn("⚠️ Falling back to HYBRID MOCK DEVELOPMENT MODE.\n");
    isConnected = false;
    return false;
  }
};

const getDBStatus = () => ({
  connected: isConnected,
  mode: isConnected ? "mongodb-production" : "mock-development-mode",
});

module.exports = { connectDB, getDBStatus };

