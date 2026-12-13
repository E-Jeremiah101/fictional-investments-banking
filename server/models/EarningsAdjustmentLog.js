import mongoose from "mongoose";

const earningsAdjustmentLogSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    account: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Account",
      required: true,
      index: true,
    },
    direction: {
      type: String,
      enum: ["increase", "decrease"],
      required: true,
    },
    amountCents: {
      type: Number,
      required: true,
      min: 1,
    },
    currency: {
      type: String,
      required: true,
    },
    earningsBeforeCents: {
      type: Number,
      required: true,
    },
    earningsAfterCents: {
      type: Number,
      required: true,
    },
    adjustedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    adjustedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
    isTest: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  { timestamps: true },
);

const EarningsAdjustmentLog = mongoose.model(
  "EarningsAdjustmentLog",
  earningsAdjustmentLogSchema,
);

export default EarningsAdjustmentLog;
