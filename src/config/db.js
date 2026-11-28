const mongoose = require("mongoose");

/**
 * Connect strictly to MongoDB (Atlas or local MongoDB instance).
 * Fails startup if MONGODB_URI is missing or unreachable.
 */
const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (typeof uri !== "string" || !uri.trim()) {
    throw new Error(
      "MONGODB_URI is not configured in .env. MongoDB is required for database operations."
    );
  }

  const conn = await mongoose.connect(uri.trim(), {
    serverSelectionTimeoutMS: 8000,
  });

  console.log(
    `\n✅ [DATABASE CONNECTED]: MongoDB (${conn.connection.name}) @ ${conn.connection.host}`
  );
  return conn;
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
