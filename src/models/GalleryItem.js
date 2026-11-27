const mongoose = require("mongoose");

const galleryItemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
    },
    image: {
      url: { type: String, required: true },
      publicId: { type: String, default: "" },
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: [
        "Radio Studio",
        "Events",
        "Celebrity Moments",
        "Content Creation",
        "Travel",
        "Behind The Scenes (BTS)",
      ],
    },
    description: {
      type: String,
      default: "",
    },
    location: {
      type: String,
      default: "Udaipur, Rajasthan",
    },
    date: {
      type: String,
      default: () => new Date().toISOString().split("T")[0],
    },
    featured: {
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

module.exports = mongoose.models.GalleryItem || mongoose.model("GalleryItem", galleryItemSchema);

