const mongoose = require("mongoose");

const audioTrackSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Audio title is required"],
      trim: true,
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: [
        "RJ Intro",
        "Morning Show Promo",
        "Radio Highlights",
        "Voice Pack",
        "Event Hosting Highlights",
      ],
    },
    duration: {
      type: String,
      required: [true, "Duration string (e.g. 2:14) is required"],
    },
    durationSeconds: {
      type: Number,
      required: [true, "Duration in seconds is required"],
    },
    description: {
      type: String,
      required: [true, "Description is required"],
    },
    audioFile: {
      url: { type: String, required: true },
      publicId: { type: String, default: "" },
    },
    station: {
      type: String,
      default: "92.7 BIG FM",
    },
    badge: {
      type: String,
      default: "Live Radio",
    },
    isSample: {
      type: Boolean,
      default: true,
    },
    sortOrder: {
      type: Number,
      default: 0,
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.models.AudioTrack || mongoose.model("AudioTrack", audioTrackSchema);

