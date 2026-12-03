import mongoose from "mongoose";
import Account from "../models/Account.js";
import Transaction from "../models/Transaction.js";
import WithdrawalRequest from "../models/WithdrawalRequest.js";
import {
  getPaymentReceiptMimeType,
  sanitizeReceiptFileName,
} from "../middleware/paymentReceiptUpload.js";

const stages = {
  trading_commission: {
    reviewStatus: "awaiting_trading_commission_review",
    nextStatus: "awaiting_liquidity_fee_payment",
    fieldPrefix: "tradingCommission",
  },
  liquidity_fee: {
    reviewStatus: "awaiting_liquidity_fee_review",
    nextStatus: "ready_for_withdrawal",
    fieldPrefix: "liquidityFee",
  },
};

export const getAdminInvestmentWithdrawals = async (req, res) => {
  try {
    const withdrawals = await WithdrawalRequest.find({
      withdrawalType: "investment_profit",
      status: {
        $in: [
          "awaiting_trading_commission_amount",
          "awaiting_trading_commission_payment",
          "awaiting_trading_commission_review",
          "awaiting_liquidity_fee_amount",
          "awaiting_liquidity_fee_payment",
          "awaiting_liquidity_fee_review",
        ],
      },
      isTest: true,
    })
      .populate("user", "firstName lastName email")
      .sort({ createdAt: 1 })
      .lean();

    return res.status(200).json({
      success: true,
      withdrawals: withdrawals.map((withdrawal) => {
        const reviewStage = Object.entries(stages).find(
          ([, config]) => withdrawal.status === config.reviewStatus,
        );
        const receipt = reviewStage
          ? {
              stage: reviewStage[0],
              fileName:
                withdrawal[
                  `${reviewStage[1].fieldPrefix}ReceiptFileName`
                ] || "",
              contentType:
                withdrawal[
                  `${reviewStage[1].fieldPrefix}ReceiptContentType`
                ] || "",
            }
          : null;

        return {
          id: withdrawal._id,
          amount: withdrawal.amountCents / 100,
          status: withdrawal.status,
          createdAt: withdrawal.createdAt,
          receipt,
          customer: withdrawal.user
            ? {
                name: `${withdrawal.user.firstName} ${withdrawal.user.lastName}`.trim(),
                email: withdrawal.user.email,
              }
            : null,
        };
      }),
    });
  } catch (error) {
    console.error("Get admin investment withdrawals error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve investment withdrawal requests.",
    });
  }
};

export const getAdminInvestmentFeeReceipt = async (req, res) => {
  const config = stages[req.params.stage];
  if (!config || !mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid investment withdrawal or fee stage.",
    });
  }

  try {
    const withdrawal = await WithdrawalRequest.findOne({
      _id: req.params.id,
      withdrawalType: "investment_profit",
      status: config.reviewStatus,
      isTest: true,
    }).select(
      `+${config.fieldPrefix}ReceiptData ${config.fieldPrefix}ReceiptContentType ${config.fieldPrefix}ReceiptFileName`,
    );

    const receiptData = withdrawal?.[
      `${config.fieldPrefix}ReceiptData`
    ];
    const contentType = withdrawal?.[
      `${config.fieldPrefix}ReceiptContentType`
    ];
    if (!receiptData || !contentType) {
      return res.status(404).json({
        success: false,
        message: "The submitted fee receipt was not found.",
      });
    }

    if (getPaymentReceiptMimeType(receiptData) !== contentType) {
      return res.status(500).json({
        success: false,
        message: "The stored fee receipt is invalid.",
      });
    }

    res.set("Content-Type", contentType);
    res.set("X-Content-Type-Options", "nosniff");
    res.set("Cache-Control", "private, no-store");
    res.set(
      "Content-Disposition",
      `${contentType === "application/pdf" ? "attachment" : "inline"}; filename="${sanitizeReceiptFileName(withdrawal[`${config.fieldPrefix}ReceiptFileName`] || "payment-receipt")}"`,
    );
    return res.send(receiptData);
  } catch (error) {
    console.error("Get admin investment fee receipt error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve the investment fee receipt.",
    });
  }
};

export const reviewSimulatedInvestmentFee = async (req, res) => {
  const { stage } = req.params;
  const { action } = req.body || {};
  const config = stages[stage];

  if (!config || !mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid investment withdrawal or fee stage.",
    });
  }
  if (!["approve", "reject"].includes(action)) {
    return res.status(400).json({
      success: false,
      message: "Choose approve or reject.",
    });
  }
  const session = await mongoose.startSession();
  try {
    let updatedStatus;
    await session.withTransaction(async () => {
      const withdrawal = await WithdrawalRequest.findOne({
        _id: req.params.id,
        withdrawalType: "investment_profit",
        status: config.reviewStatus,
        isTest: true,
      }).session(session);

      if (!withdrawal) {
        const error = new Error("This simulated fee is not awaiting review.");
        error.statusCode = 409;
        throw error;
      }

      if (action === "approve") {
        const receipt = await WithdrawalRequest.findById(withdrawal._id)
          .select(`+${config.fieldPrefix}ReceiptData`)
          .session(session);
        if (!receipt?.[`${config.fieldPrefix}ReceiptData`]) {
          const error = new Error(
            "A payment receipt is required before approving this fee.",
          );
          error.statusCode = 409;
          throw error;
        }

        withdrawal.status = config.nextStatus;
        withdrawal.reviewedBy = req.user._id;
        withdrawal.reviewedAt = new Date();
        await withdrawal.save({ session });
      } else {
        const account = await Account.findOneAndUpdate(
          {
            _id: withdrawal.account,
            user: withdrawal.user,
            isTest: true,
            activeWithdrawalRequest: withdrawal._id,
            reservedInvestmentWithdrawalCents: {
              $gte: withdrawal.amountCents,
            },
          },
          {
            $set: { activeWithdrawalRequest: null },
            $inc: {
              reservedInvestmentWithdrawalCents: -withdrawal.amountCents,
            },
          },
          { new: true, session, runValidators: true },
        );
        if (!account) {
          const error = new Error(
            "The reserved demo investment amount could not be released.",
          );
          error.statusCode = 409;
          throw error;
        }

        const transaction = await Transaction.findOne({
          _id: withdrawal.transaction,
          user: withdrawal.user,
          account: withdrawal.account,
          type: "withdrawal",
          source: "investment_profit",
          status: "pending",
          amountCents: withdrawal.amountCents,
          isTest: true,
        }).session(session);

        if (!transaction) {
          const error = new Error("The pending demo withdrawal transaction was not found.");
          error.statusCode = 409;
          throw error;
        }

        withdrawal.status = "rejected";
        withdrawal.reviewedBy = req.user._id;
        withdrawal.reviewedAt = new Date();
        transaction.status = "failed";
        transaction.reviewedBy = req.user._id;
        transaction.reviewedAt = new Date();
        await withdrawal.save({ session });
        await transaction.save({ session });
      }

      updatedStatus = withdrawal.status;
    });

    return res.status(200).json({
      success: true,
      message:
        action === "approve"
          ? "Fee confirmation approved; the next workflow step is available."
          : "Investment withdrawal rejected.",
      status: updatedStatus,
    });
  } catch (error) {
    console.error("Review simulated investment fee error:", error);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Unable to review the simulated fee.",
    });
  } finally {
    await session.endSession();
  }
};
