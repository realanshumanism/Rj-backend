const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      lowercase: true,
      trim: true,
      match: [/\S+@\S+\.\S+/, "Please enter a valid email address"],
    },
    phone: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true,
    },
    service: {
      type: String,
      required: [true, "Service selection is required"],
      enum: [
        "Radio Hosting (92.7 BIG FM)",
        "Event Anchoring (Public/Stage)",
        "Content Creation & Reels",
        "Brand Collaboration & Ads",
        "Blogging & Travel Stories",
        "Other Inquiries",
      ],
    },
    date: {
      type: String, // Accepts ISO or readable date format
      required: [true, "Event date is required"],
    },
    location: {
      type: String,
      required: [true, "Location is required"],
      trim: true,
    },
    message: {
      type: String,
      required: [true, "Inquiry message details are required"],
    },
    status: {
      type: String,
      enum: ["pending", "contacted", "confirmed", "declined", "archived"],
      default: "pending",
    },
    adminNotes: {
      type: String,
      default: "",
    },
    ipAddress: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.models.Booking || mongoose.model("Booking", bookingSchema);

