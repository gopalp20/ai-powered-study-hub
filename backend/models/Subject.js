// models/Subject.js

const mongoose = require("mongoose");

const subjectSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    name: {
      type: String,
      required: [true, "Subject name is required"],
      trim: true,
      maxlength: 100,
    },

    code: {
      type: String,
      trim: true,
      required: [true, "Subject code is required"],
      uppercase: true,
      maxlength: 20,
    },

    semester: {
      type: Number,
      required: true,
      min: 1,
      max: 8,
    },

    credits: {
      type: Number,
      default: 0,
      min: 0,
    },

    color: {
      type: String,
      default: "#3B82F6",
    },

    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: 500,
    },

    isArchived: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Subject", subjectSchema);