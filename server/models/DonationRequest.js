
const mongoose = require("mongoose");

const donationRequestSchema = new mongoose.Schema(
  {
    requester: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    requesterName: {
      type: String,
      required: true,
      trim: true,
    },

    requesterEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    recipientName: {
      type: String,
      required: true,
      trim: true,
    },

    recipientDistrict: {
      type: String,
      required: true,
      trim: true,
    },

    recipientUpazila: {
      type: String,
      required: true,
      trim: true,
    },

    hospitalName: {
      type: String,
      required: true,
      trim: true,
    },

    fullAddress: {
      type: String,
      required: true,
      trim: true,
    },

    bloodGroup: {
      type: String,
      required: true,
      enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
    },

    donationDate: {
      type: Date,
      required: true,
    },

    donationTime: {
      type: String,
      required: true,
    },

    requestMessage: {
      type: String,
      required: true,
      trim: true,
    },

    status: {
      type: String,
      enum: ["pending", "inprogress", "done", "canceled"],
      default: "pending",
    },

    donor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

donationRequestSchema.index({ status: 1, createdAt: -1 });
donationRequestSchema.index({
  bloodGroup: 1,
  recipientDistrict: 1,
  recipientUpazila: 1,
});

const DonationRequest =
  mongoose.models.DonationRequest ||
  mongoose.model("DonationRequest", donationRequestSchema);

module.exports = DonationRequest;
