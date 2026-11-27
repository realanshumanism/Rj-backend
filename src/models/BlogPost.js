const mongoose = require("mongoose");

const blogPostSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Blog title is required"],
      trim: true,
    },
    slug: {
      type: String,
      required: [true, "Slug is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    excerpt: {
      type: String,
      required: [true, "Excerpt summary is required"],
    },
    content: {
      type: [String],
      required: [true, "Blog content paragraphs are required"],
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: ["Radio Stories", "Travel", "Events", "Lifestyle", "Behind The Scenes"],
    },
    coverImage: {
      url: { type: String, required: true },
      publicId: { type: String, default: "" },
    },
    readTime: {
      type: String,
      default: "4 min read",
    },
    tags: [
      {
        type: String,
        trim: true,
      },
    ],
    author: {
      type: String,
      default: "RJ Anshuman",
    },
    featured: {
      type: Boolean,
      default: false,
    },
    published: {
      type: Boolean,
      default: true,
    },
    views: {
      type: Number,
      default: 0,
    },
    publishedDate: {
      type: String,
      default: () => new Date().toISOString().split("T")[0],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.models.BlogPost || mongoose.model("BlogPost", blogPostSchema);

