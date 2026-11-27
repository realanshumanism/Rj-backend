require("dotenv").config();
const mongoose = require("mongoose");
const Admin = require("../src/models/Admin");

const seedAdmin = async () => {
  const uri = process.env.MONGODB_URI;
  const username = process.env.DEFAULT_ADMIN_USERNAME;
  const email = process.env.DEFAULT_ADMIN_EMAIL;
  const password = process.env.DEFAULT_ADMIN_PASSWORD;

  if (!uri) {
    console.log("\n=======================================================");
    console.log("[ADMIN SEED NOTICE]: MONGODB_URI is not set in .env.");
    console.log("In Mock Development Mode, configure DEFAULT_ADMIN_USERNAME and DEFAULT_ADMIN_PASSWORD in backend/.env.");
    console.log("=======================================================\n");
    process.exit(0);
  }

  if (!username || !email || !password || password.length < 8) {
    console.error(
      "Missing or weak admin environment configuration. Set DEFAULT_ADMIN_USERNAME, DEFAULT_ADMIN_EMAIL, and DEFAULT_ADMIN_PASSWORD (min 8 chars) in .env."
    );
    process.exit(1);
  }

  try {
    await mongoose.connect(uri);
    console.log("Connected to MongoDB Atlas for Admin Seeding.");

    let admin = await Admin.findOne({ username: username.trim() });

    if (admin) {
      console.log(`Admin user '${username}' already exists. Updating password...`);
      admin.password = password;
      await admin.save();
      console.log("Admin password updated successfully.");
    } else {
      admin = await Admin.create({
        username: username.trim(),
        email: email.trim().toLowerCase(),
        password,
        role: "superadmin",
        name: "RJ Anshuman Studio",
      });
      console.log(`Master admin user created successfully: ${admin.username}`);
    }

    await mongoose.disconnect();
    console.log("Database disconnected. Seed process completed.\n");
    process.exit(0);
  } catch (error) {
    console.error("Admin Seed Error:", error.message);
    process.exit(1);
  }
};

seedAdmin();
