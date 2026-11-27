const mongoose = require("mongoose");

const workItemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: ["RADIO", "EVENTS", "CELEBRITY", "CONTENT", "TRAVEL"],
    },
    description: {
      type: String,
      required: [true, "Short description is required"],
    },
    image: {
      url: { type: String, required: true },
      publicId: { type: String, default: "" },
    },
    location: {
      type: String,
      default: "Udaipur, Rajasthan",
    },
    details: {
      type: String,
      required: [true, "Detailed overview is required"],
    },
    hasVideo: {
      type: Boolean,
      default: false,
    },
    sortOrder: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.models.WorkItem || mongoose.model("WorkItem", workItemSchema);

