import mongoose from "mongoose";
import Account from "../models/Account.js";
import Transaction from "../models/Transaction.js";
import User from "../models/User.js";
import ensureInvestmentEarningsExcludedFromBalance from "../utils/ensureInvestmentEarningsExcludedFromBalance.js";
import { validateAdjustmentReceiptDetails } from "../utils/adjustmentCounterparty.js";

const MAX_ADJUSTMENT_CENTS = 100_000_000;

export const getAdminInvestors = async (req, res) => {
  try {
    const accounts = await Account.find({
      isTest: true,
      tradingStatus: "active",
      accountStatus: "active",
    })
      .select(
        "user accountNumber balanceCents earningsCents investmentEarningsBalanceAdjusted currency tradingStatus investmentTier",
      )
      .populate("user", "firstName lastName email accountStatus")
      .sort({ updatedAt: -1 })
      .lean();

    const activeAccounts = accounts.filter(
      (account) => account.user && account.user.accountStatus === "active",
    );
    const investors = await Promise.all(
      activeAccounts.map(async (account) => {
        const adjustedAccount =
          await ensureInvestmentEarningsExcludedFromBalance(account);

        return {
          id: account.user._id,
          firstName: account.user.firstName,
          lastName: account.user.lastName,
          email: account.user.email,
          accountNumber: account.accountNumber,
          balanceCents: adjustedAccount.balanceCents,
          balance: adjustedAccount.balanceCents / 100,
          earningsCents: adjustedAccount.earningsCents || 0,
          earnings: (adjustedAccount.earningsCents || 0) / 100,
          tier: adjustedAccount.investmentTier || "basic",
          currency: adjustedAccount.currency,
        };
      }),
    );

    return res.status(200).json({
      success: true,
      investors,
    });
  } catch (error) {
    console.error("Get admin investors error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve active investors.",
    });
  }
};

export const updateInvestorTier = async (req, res) => {
  const { id } = req.params;
  const { tier } = req.body || {};

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid user ID.",
    });
  }
  if (!["gold", "platinum", "vip"].includes(tier)) {
    return res.status(400).json({
      success: false,
      message: "Choose Gold, Platinum, or VIP.",
    });
  }

  try {
    const account = await Account.findOneAndUpdate(
      {
        user: id,
        isTest: true,
        accountStatus: "active",
        tradingStatus: "active",
      },
      { $set: { investmentTier: tier } },
      { new: true, runValidators: true },
    );

    if (!account) {
      return res.status(404).json({
        success: false,
        message: "Active investor account not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: `Investment account upgraded to ${tier.toUpperCase()}.`,
      tier: account.investmentTier,
    });
  } catch (error) {
    console.error("Update investor tier error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to update investment account tier.",
    });
  }
};

export const adjustInvestorEarnings = async (req, res) => {
  const { id } = req.params;
  const { direction, amount } = req.body;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid user ID.",
    });
  }
  if (!["increase", "decrease"].includes(direction)) {
    return res.status(400).json({
      success: false,
      message: "Choose increase or decrease.",
    });
  }

  const receiptDetails = validateAdjustmentReceiptDetails(
    req.body,
    direction === "increase" ? "credit" : "debit",
  );
  if (receiptDetails.error) {
    return res.status(400).json({
      success: false,
      message: receiptDetails.error,
    });
  }

  const numericAmount = Number(amount);
  const amountCents = Math.round(numericAmount * 100);
  if (
    !Number.isFinite(numericAmount) ||
    numericAmount <= 0 ||
    !Number.isSafeInteger(amountCents) ||
    amountCents > MAX_ADJUSTMENT_CENTS
  ) {
    return res.status(400).json({
      success: false,
      message: "Enter a valid adjustment amount up to $1,000,000.00.",
    });
  }

  const session = await mongoose.startSession();
  try {
    let result;

    await session.withTransaction(async () => {
      const user = await User.findOne({
        _id: id,
        role: "customer",
        accountStatus: "active",
      }).session(session);
      if (!user) {
        const error = new Error("Active customer not found.");
        error.statusCode = 404;
        throw error;
      }

      const account = await Account.findOne({
        user: user._id,
        isTest: true,
        accountStatus: "active",
        tradingStatus: "active",
      }).session(session);
      if (!account) {
        const error = new Error("Active investor account not found.");
        error.statusCode = 404;
        throw error;
      }

      const currentAccount =
        await ensureInvestmentEarningsExcludedFromBalance(account, session);
      const currentEarningsCents = currentAccount.earningsCents || 0;
      const availableEarningsCents =
        currentEarningsCents -
        (currentAccount.reservedInvestmentWithdrawalCents || 0);
      if (direction === "decrease" && amountCents > availableEarningsCents) {
        const error = new Error(
          "Decrease cannot exceed unreserved investment earnings.",
        );
        error.statusCode = 400;
        throw error;
      }
      const earningsChange =
        direction === "increase" ? amountCents : -amountCents;
      currentAccount.earningsCents = currentEarningsCents + earningsChange;
      await currentAccount.save({ session });

      const [transaction] = await Transaction.create(
        [
          {
            account: currentAccount._id,
            user: user._id,
            type:
              direction === "increase"
                ? "investment_earnings_credit"
                : "investment_earnings_debit",
            ...receiptDetails.details,
            amountCents,
            currency: currentAccount.currency,
            status: "successful",
            source: "admin_adjustment",
            reviewedBy: req.user._id,
            reviewedAt: new Date(),
            isTest: true,
          },
        ],
        { session },
      );

      result = {
        earningsCents: currentAccount.earningsCents,
        earnings: currentAccount.earningsCents / 100,
        balanceCents: currentAccount.balanceCents,
        balance: currentAccount.balanceCents / 100,
        transaction: {
          id: transaction._id,
          type: transaction.type,
          amountCents: transaction.amountCents,
          amount: transaction.amountCents / 100,
          description: transaction.description,
          createdAt: transaction.createdAt,
        },
      };
    });

    return res.status(200).json({
      success: true,
      message: `Investment earnings ${direction}d. Account balance was not changed.`,
      result,
    });
  } catch (error) {
    console.error("Adjust investor earnings error:", error);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Unable to adjust investment earnings.",
    });
  } finally {
    await session.endSession();
  }
};
