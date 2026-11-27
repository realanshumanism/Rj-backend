const mongoose = require("mongoose");

const achievementSchema = new mongoose.Schema(
  {
    year: {
      type: String,
      required: [true, "Year / Timeline is required"],
    },
    title: {
      type: String,
      required: [true, "Achievement title is required"],
      trim: true,
    },
    organization: {
      type: String,
      required: [true, "Awarding organization or venue is required"],
      trim: true,
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: ["Award", "Radio Milestone", "Stage Host", "Brand Collaboration"],
    },
    description: {
      type: String,
      required: [true, "Description is required"],
    },
    badge: {
      type: String,
      required: [true, "Badge text is required"],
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

module.exports = mongoose.models.Achievement || mongoose.model("Achievement", achievementSchema);

