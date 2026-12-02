require("dotenv").config();
const mongoose = require("mongoose");
const Admin = require("../src/models/Admin");

const seedAdmin = async () => {
  const uri = process.env.MONGODB_URI;
  const username = process.env.DEFAULT_ADMIN_USERNAME;
  const email = process.env.DEFAULT_ADMIN_EMAIL;
  const password = process.env.DEFAULT_ADMIN_PASSWORD;

  if (!uri || !uri.trim()) {
    console.error("MONGODB_URI is required in backend/.env to seed MongoDB.");
    process.exit(1);
  }

  if (!username || !email || !password || password.length < 8) {
    console.error(
      "Missing or weak admin environment configuration. Set DEFAULT_ADMIN_USERNAME, DEFAULT_ADMIN_EMAIL, and DEFAULT_ADMIN_PASSWORD (min 8 chars) in .env."
    );
    process.exit(1);
  }

  try {
    await mongoose.connect(uri.trim());
    console.log(`Connected to MongoDB (${mongoose.connection.name}) for Admin Seeding.`);

    let admin = await Admin.findOne({ username: username.trim() });

    if (admin) {
      console.log(`Admin user '${username}' already exists. Updating email and password...`);
      admin.email = email.trim().toLowerCase();
      admin.password = password;
      await admin.save();
      console.log("Admin credentials updated successfully.");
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
