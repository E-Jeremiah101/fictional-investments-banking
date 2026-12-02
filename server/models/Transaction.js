import mongoose from "mongoose";
import { randomBytes } from "node:crypto";

const createTransactionReference = () => {
  const randomSuffix = randomBytes(8).toString("hex").toUpperCase();
  return `TXN-${randomSuffix}`;
};

const transactionSchema = new mongoose.Schema(
  {
    account: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Account",
      required: true,
      index: true,
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    reference: {
      type: String,
      default: createTransactionReference,
      unique: true,
      required: true,
    },

    type: {
      type: String,
      enum: [
        "deposit",
        "withdrawal",
        "adjustment_credit",
        "adjustment_debit",
        "investment_earnings_credit",
        "investment_earnings_debit",
      ],
      required: true,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 200,
      default: "",
    },

    senderName: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "",
    },

    senderBankName: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "",
    },

    senderAccountNumber: {
      type: String,
      trim: true,
      maxlength: 64,
      default: "",
    },

    senderWalletName: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "",
    },

    senderWalletAddress: {
      type: String,
      trim: true,
      maxlength: 200,
      default: "",
    },

    recipientName: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "",
    },

    recipientAccountNumber: {
      type: String,
      trim: true,
      maxlength: 64,
      default: "",
    },

    recipientBankName: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "",
    },

    recipientWalletName: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "",
    },

    recipientWalletAddress: {
      type: String,
      trim: true,
      maxlength: 200,
      default: "",
    },

    paymentMethodLabel: {
      type: String,
      trim: true,
      maxlength: 80,
      default: "",
    },

    transactionTypeLabel: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "",
    },

    cryptoAsset: {
      type: String,
      uppercase: true,
      trim: true,
      maxlength: 10,
      default: "",
    },

    // Transaction amount in USD cents.
    // Example: $100.00 = 10000 cents.
    amountCents: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isSafeInteger,
        message: "Transaction amount must be a whole number of USD cents.",
      },
    },

    currency: {
      type: String,
      enum: ["USD"],
      default: "USD",
    },

    status: {
      type: String,
      enum: ["pending", "successful", "failed"],
      default: "pending",
      index: true,
    },

    source: {
      type: String,
      enum: [
        "bank_transfer",
        "crypto",
        "admin_adjustment",
        "investment_profit",
      ],
      required: true,
    },

    // Date and time assigned to the actual transaction.
    transactionDate: {
      type: Date,
      default: Date.now,
      index: true,
    },

    isTest: {
      type: Boolean,
      default: true,
      immutable: true,
    },

    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    reviewedAt: {
      type: Date,
      default: null,
    },

  },
  {
    timestamps: true,
  },
);

transactionSchema.index({ account: 1, transactionDate: -1 });

const Transaction = mongoose.model("Transaction", transactionSchema);

export default Transaction;
