
const mongoose = require("mongoose");

const fundingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 1,
    },
    currency: {
      type: String,
      default: "bdt",
      lowercase: true,
    },
    paymentIntentId: {
      type: String,
      required: true,
      unique: true,
    },
    paymentStatus: {
      type: String,
      enum: ["paid"],
      default: "paid",
    },
  },
  {
    timestamps: true,
  }
);

// Database indexes for faster funding queries
fundingSchema.index({ createdAt: -1 });
fundingSchema.index({ paymentStatus: 1 });

module.exports = mongoose.model("Funding", fundingSchema);
