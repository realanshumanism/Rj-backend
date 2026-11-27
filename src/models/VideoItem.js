const mongoose = require("mongoose");

const videoItemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: [
        "Radio Shows",
        "Event Hosting",
        "Celebrity Interactions",
        "Behind The Scenes",
        "Travel Videos",
      ],
    },
    duration: {
      type: String,
      required: [true, "Duration is required"],
    },
    thumbnail: {
      url: { type: String, required: true },
      publicId: { type: String, default: "" },
    },
    description: {
      type: String,
      required: [true, "Description is required"],
    },
    videoUrl: {
      type: String,
      required: [true, "Video URL (MP4 or YouTube embed) is required"],
    },
    views: {
      type: String,
      default: "1.5K",
    },
    date: {
      type: String,
      default: "2026",
    },
    location: {
      type: String,
      default: "Udaipur",
    },
    badge: {
      type: String,
      default: "Featured",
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

module.exports = mongoose.models.VideoItem || mongoose.model("VideoItem", videoItemSchema);

