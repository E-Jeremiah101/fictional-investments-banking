import mongoose from "mongoose";
import WithdrawalRequest from "../models/WithdrawalRequest.js";
import { createWithdrawalRequest } from "./withdrawalController.js";
import {
  getPaymentReceiptMimeType,
  sanitizeReceiptFileName,
} from "../middleware/paymentReceiptUpload.js";

export const createInvestmentProfitWithdrawal = (req, res) => {
  req.withdrawalType = "investment_profit";
  return createWithdrawalRequest(req, res);
};

export const getMyInvestmentProfitWithdrawals = async (req, res) => {
  try {
    const withdrawals = await WithdrawalRequest.find({
      user: req.user._id,
      withdrawalType: "investment_profit",
      isTest: true,
    })
      .select(
        [
          "amountCents",
          "currency",
          "method",
          "bankName",
          "bankAccountName",
          "bankAccountNumber",
          "recipientCountry",
          "bankIban",
          "asset",
          "network",
          "walletAddress",
          "status",
          "tradingCommissionCents",
          "liquidityFeeCents",
          "createdAt",
          "reviewedAt",
        ].join(" "),
      )
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      withdrawals: withdrawals.map((withdrawal) => ({
        id: withdrawal._id,
        amount: withdrawal.amountCents / 100,
        currency: withdrawal.currency,
        method: withdrawal.method,
        bankName: withdrawal.bankName,
        bankAccountName: withdrawal.bankAccountName,
        bankAccountLastFour: String(
          withdrawal.bankAccountNumber || "",
        ).slice(-4),
        recipientCountry: withdrawal.recipientCountry,
        bankIbanLastFour: String(withdrawal.bankIban || "").slice(-4),
        asset: withdrawal.asset,
        network: withdrawal.network,
        walletAddress: withdrawal.walletAddress,
        status: withdrawal.status,
        tradingCommission:
          withdrawal.tradingCommissionCents == null
            ? null
            : withdrawal.tradingCommissionCents / 100,
        liquidityFee:
          withdrawal.liquidityFeeCents == null
            ? null
            : withdrawal.liquidityFeeCents / 100,
        createdAt: withdrawal.createdAt,
        reviewedAt: withdrawal.reviewedAt,
      })),
    });
  } catch (error) {
    console.error("Get investment withdrawals error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve investment withdrawals.",
    });
  }
};

export const confirmSimulatedInvestmentFee = async (req, res) => {
  const { stage } = req.body || {};
  const stageConfig = {
    trading_commission: {
      expected: [
        "awaiting_trading_commission_payment",
        "awaiting_trading_commission_amount",
      ],
      reviewStatus: "awaiting_trading_commission_review",
      fieldPrefix: "tradingCommission",
    },
    liquidity_fee: {
      expected: [
        "awaiting_liquidity_fee_payment",
        "awaiting_liquidity_fee_amount",
      ],
      reviewStatus: "awaiting_liquidity_fee_review",
      fieldPrefix: "liquidityFee",
    },
  };
  const config = stageConfig[stage];

  if (!mongoose.isValidObjectId(req.params.id) || !config) {
    return res.status(400).json({
      success: false,
      message: "Choose a valid fee stage.",
    });
  }
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: "Upload a payment receipt image or PDF.",
    });
  }

  const detectedMimeType = getPaymentReceiptMimeType(req.file.buffer);
  if (detectedMimeType !== req.file.mimetype) {
    return res.status(400).json({
      success: false,
      message: "The uploaded file is not a valid JPG, PNG, WEBP, or PDF.",
    });
  }

  try {
    const withdrawal = await WithdrawalRequest.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user._id,
        withdrawalType: "investment_profit",
        status: { $in: config.expected },
        isTest: true,
      },
      {
        $set: {
          status: config.reviewStatus,
          [`${config.fieldPrefix}ReceiptData`]: req.file.buffer,
          [`${config.fieldPrefix}ReceiptContentType`]: detectedMimeType,
          [`${config.fieldPrefix}ReceiptFileName`]: sanitizeReceiptFileName(
            req.file.originalname,
          ),
          [`${config.fieldPrefix}ReceiptSize`]: req.file.size,
          [`${config.fieldPrefix}ReceiptSubmittedAt`]: new Date(),
        },
      },
      { new: true, runValidators: true },
    );

    if (!withdrawal) {
      return res.status(409).json({
        success: false,
        message: "This  fee step is not ready for confirmation.",
      });
    }

    return res.status(200).json({
      success: true,
      message: `${stage === "trading_commission" ? "Trading commission" : "Liquidity fee"} payment receipt submitted for management approval.`,
      status: withdrawal.status,
    });
  } catch (error) {
    console.error("Confirm investment fee error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to submit fee confirmation.",
    });
  }
};
