const mongoose = require("mongoose");

const portfolioSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: {
      type: String,
      required: [true, "Please provide a title"],
      trim: true,
      maxlength: 100,
    },
    summary: {
      type: String,
      trim: true,
      maxlength: 1000,
    },
    skills: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    experience: {
      type: String,
      trim: true,
      maxlength: 2000,
    },
    education: {
      type: String,
      trim: true,
      maxlength: 1000,
    },
    linkedin: {
      type: String,
      trim: true,
      match: [
        /^https?:\/\/(www\.)?linkedin\.com\/.*$/,
        "Please provide a valid LinkedIn URL",
      ],
    },
    github: {
      type: String,
      trim: true,
      match: [
        /^https?:\/\/(www\.)?github\.com\/.*$/,
        "Please provide a valid GitHub URL",
      ],
    },
    phone: {
      type: String,
      trim: true,
      maxlength: 20,
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster queries
portfolioSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model("Portfolio", portfolioSchema);
