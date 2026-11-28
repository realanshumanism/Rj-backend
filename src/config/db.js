const mongoose = require("mongoose");

let cachedConn = null;
let connectionPromise = null;

/**
 * Connect strictly to MongoDB (Atlas or local MongoDB instance).
 * Caches the active connection and in-flight promise for serverless environments (Vercel).
 */
const connectDB = async () => {
  if (mongoose.connection.readyState === 1 && cachedConn) {
    return cachedConn;
  }

  const uri = process.env.MONGODB_URI;

  if (typeof uri !== "string" || !uri.trim()) {
    throw new Error(
      "MONGODB_URI is not configured in environment variables. MongoDB is required for database operations."
    );
  }

  if (!connectionPromise) {
    connectionPromise = mongoose
      .connect(uri.trim(), {
        serverSelectionTimeoutMS: 8000,
      })
      .then((conn) => {
        cachedConn = conn;
        console.log(
          `\n✅ [DATABASE CONNECTED]: MongoDB (${conn.connection.name}) @ ${conn.connection.host}`
        );
        return conn;
      })
      .catch((err) => {
        connectionPromise = null;
        cachedConn = null;
        throw err;
      });
  }

  return connectionPromise;
};

const getDBStatus = () => {
  const connected = mongoose.connection && mongoose.connection.readyState === 1;
  return {
    connected,
    mode: "mongodb",
    database: connected ? mongoose.connection.name : null,
    host: connected ? mongoose.connection.host : null,
  };
};

module.exports = { connectDB, getDBStatus };
