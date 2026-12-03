import mongoose from "mongoose";
import WithdrawalRequest from "../models/WithdrawalRequest.js";
import Account from "../models/Account.js";
import Transaction from "../models/Transaction.js";
import ATMCardRequest from "../models/ATMCardRequest.js";
import TaxPin from "../models/TaxPin.js";
import RemittanceRequest from "../models/RemittanceRequest.js";
import ensureInvestmentEarningsExcludedFromBalance from "../utils/ensureInvestmentEarningsExcludedFromBalance.js";
import { SUPPORTED_CRYPTO_ASSETS } from "../utils/cryptoAssets.js";

const IBAN_COUNTRY_CODES = new Set(
  "AD AE AL AT AZ BA BE BG BH BI BR BY CH CR CY CZ DE DJ DK DO EE EG ES FI FK FO FR GB GE GI GL GR GT HR HU IE IL IQ IS IT JO KW KZ LB LC LI LT LU LV LY MC MD ME MK MN MR MT MU NL NO OM PK PL PS PT QA RO RS SA SC SD SE SI SK SM SO ST SV TL TN TR UA VA VG XK".split(
    " ",
  ),
);
const countryDisplayNames = new Intl.DisplayNames(["en"], { type: "region" });

const parseCardExpiry = (expiry) => {
  if (typeof expiry !== "string") return null;
  const match = /^([0-1][0-9])\/(\d{2})$/.exec(expiry);
  if (!match) return null;
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) return null;
  return new Date(Date.UTC(year, month, 0, 23, 59, 59, 999));
};

const isValidUsRoutingNumber = (routingNumber) =>
  /^\d{9}$/.test(routingNumber) &&
  [...routingNumber].reduce(
    (sum, digit, index) => sum + Number(digit) * [3, 7, 1][index % 3],
    0,
  ) %
    10 ===
    0;

const isValidIban = (iban, countryCode) => {
  if (
    !new RegExp(`^${countryCode}[0-9]{2}[A-Z0-9]{11,30}$`).test(iban) ||
    iban.length < 15 ||
    iban.length > 34
  ) {
    return false;
  }

  const rearranged = `${iban.slice(4)}${iban.slice(0, 4)}`;
  let remainder = 0;

  for (const character of rearranged) {
    const digits =
      character >= "A" && character <= "Z"
        ? String(character.charCodeAt(0) - 55)
        : character;

    for (const digit of digits) {
      remainder = (remainder * 10 + Number(digit)) % 97;
    }
  }

  return remainder === 1;
};

export const createWithdrawalRequest = async (req, res) => {
  const isInvestmentWithdrawal =
    req.withdrawalType === "investment_profit";
  const {
    amount,
    method,
    bankName,
    bankAccountName,
    bankAccountNumber,
    recipientCountry,
    bankRoutingNumber,
    bankIban,
    bankSwiftBic,
    asset,
    network,
    walletAddress,
  } = req.body;

  try {
    // Validate the withdrawal amount in USD.
    const numericAmount = Number(amount);

    if (
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0 ||
      !Number.isSafeInteger(Math.round(numericAmount * 100))
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid withdrawal amount in USD.",
      });
    }

    const amountCents = Math.round(numericAmount * 100);
    let bankTransferDetails = null;

    // Validate withdrawal method.
    if (!["bank_transfer", "crypto"].includes(method)) {
      return res.status(400).json({
        success: false,
        message: "Choose a valid withdrawal method.",
      });
    }

    // Validate bank transfer details.
    if (method === "bank_transfer") {
      const countryCode = String(recipientCountry || "")
        .trim()
        .toUpperCase();
      const accountNumber = String(bankAccountNumber || "").trim();
      const routingNumber = String(bankRoutingNumber || "").trim();
      const iban = String(bankIban || "")
        .replace(/\s/g, "")
        .toUpperCase();
      const swiftBic = String(bankSwiftBic || "")
        .replace(/\s/g, "")
        .toUpperCase();

      if (
        !bankName?.trim() ||
        !bankAccountName?.trim() ||
        !/^[A-Z]{2}$/.test(countryCode) ||
        !countryDisplayNames.of(countryCode) ||
        countryDisplayNames.of(countryCode) === countryCode
      ) {
        return res.status(400).json({
          success: false,
          message: "Provide a valid destination country and bank details.",
        });
      }

      if (countryCode === "US") {
        if (
          !/^\d{4,17}$/.test(accountNumber) ||
          !isValidUsRoutingNumber(routingNumber)
        ) {
          return res.status(400).json({
            success: false,
            message:
              "Provide a valid US account number and 9-digit ABA routing number.",
          });
        }
      } else if (IBAN_COUNTRY_CODES.has(countryCode)) {
        if (
          !isValidIban(iban, countryCode) ||
          !/^[A-Z]{4}[A-Z]{2}[A-Z0-9]{2}(?:[A-Z0-9]{3})?$/.test(swiftBic)
        ) {
          return res.status(400).json({
            success: false,
            message: "Provide a valid destination IBAN and SWIFT/BIC.",
          });
        }
      } else if (
        !/^[A-Za-z0-9][A-Za-z0-9 .-]{2,33}$/.test(accountNumber) ||
        !/^[A-Z]{4}[A-Z]{2}[A-Z0-9]{2}(?:[A-Z0-9]{3})?$/.test(swiftBic)
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Provide a valid destination account number and SWIFT/BIC.",
        });
      }

      bankTransferDetails = {
        bankName: bankName.trim(),
        bankAccountName: bankAccountName.trim(),
        bankAccountNumber:
          countryCode === "US" || !IBAN_COUNTRY_CODES.has(countryCode)
            ? accountNumber
            : "",
        recipientCountry: countryCode,
        bankRoutingNumber: countryCode === "US" ? routingNumber : "",
        bankIban: IBAN_COUNTRY_CODES.has(countryCode) ? iban : "",
        bankSwiftBic: countryCode === "US" ? "" : swiftBic,
      };
    }

    // Validate cryptocurrency details.
    if (method === "crypto") {
      const selectedAsset = String(asset || "").toUpperCase();

      if (!SUPPORTED_CRYPTO_ASSETS.includes(selectedAsset)) {
        return res.status(400).json({
          success: false,
          message: "Select a supported cryptocurrency.",
        });
      }

      if (!network?.trim() || !walletAddress?.trim()) {
        return res.status(400).json({
          success: false,
          message: "Provide the crypto network and wallet address.",
        });
      }
    }

    // Find the customer's active simulation account.
    let account = await Account.findOne({
      user: req.user._id,
      accountStatus: "active",
      isTest: true,
    });

    if (!account) {
      return res.status(404).json({
        success: false,
        message: "Your active simulation account could not be found.",
      });
    }

    account = await ensureInvestmentEarningsExcludedFromBalance(account);

    // Investment earnings are separate from the account cash balance.
    if (!isInvestmentWithdrawal && amountCents > account.balanceCents) {
      return res.status(400).json({
        success: false,
        message: "Insufficient available balance.",
      });
    }
    if (
      isInvestmentWithdrawal &&
      amountCents >
        (account.earningsCents || 0) -
          (account.reservedInvestmentWithdrawalCents || 0)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "The requested amount exceeds your available demo investment profit.",
      });
    }

    const selectedAsset =
      method === "crypto" ? String(asset).toUpperCase() : "";

    const session = await mongoose.startSession();

    try {
      let createdWithdrawal;
      let createdTransaction;
      const withdrawalId = new mongoose.Types.ObjectId();

      await session.withTransaction(async () => {
        // Recheck the account inside the transaction.
        const currentAccount = await Account.findOne({
          _id: account._id,
          user: req.user._id,
          accountStatus: "active",
          isTest: true,
        }).session(session);

        if (!currentAccount) {
          throw new Error("Your account could not be found.");
        }

        if (
          !isInvestmentWithdrawal &&
          amountCents > currentAccount.balanceCents
        ) {
          throw new Error("Insufficient available balance.");
        }

        const existingWithdrawal = await WithdrawalRequest.exists({
          user: req.user._id,
          isTest: true,
          status: { $nin: ["approved", "rejected"] },
        }).session(session);
        if (existingWithdrawal) {
          const error = new Error(
            "Complete your current withdrawal before starting another one.",
          );
          error.statusCode = 409;
          throw error;
        }

        const accountFilter = {
          _id: currentAccount._id,
          user: req.user._id,
          accountStatus: "active",
          isTest: true,
          activeWithdrawalRequest: null,
        };
        if (isInvestmentWithdrawal) {
          accountFilter.tradingStatus = "active";
          accountFilter.$expr = {
            $gte: [
              {
                $subtract: [
                  { $ifNull: ["$earningsCents", 0] },
                  { $ifNull: ["$reservedInvestmentWithdrawalCents", 0] },
                ],
              },
              amountCents,
            ],
          };
        } else {
          accountFilter.$expr = {
            $gte: ["$balanceCents", amountCents],
          };
        }

        const lockedAccount = await Account.findOneAndUpdate(
          accountFilter,
          {
            $set: { activeWithdrawalRequest: withdrawalId },
            ...(isInvestmentWithdrawal
              ? { $inc: { reservedInvestmentWithdrawalCents: amountCents } }
              : {}),
          },
          { new: true, session, runValidators: true },
        );
        if (!lockedAccount) {
          const error = new Error(
            "A withdrawal is already in progress, or your available balance or investment profit has changed. Refresh and try again.",
          );
          error.statusCode = 409;
          throw error;
        }

        const [withdrawal] = await WithdrawalRequest.create(
          [
            {
              _id: withdrawalId,
              user: req.user._id,
              account: lockedAccount._id,
              amountCents,
              currency: "USD",
              method,
              withdrawalType: isInvestmentWithdrawal
                ? "investment_profit"
                : "normal",

              ...(method === "bank_transfer"
                ? bankTransferDetails
                : {
                    bankName: "",
                    bankAccountName: "",
                    bankAccountNumber: "",
                    recipientCountry: "",
                    bankRoutingNumber: "",
                    bankIban: "",
                    bankSwiftBic: "",
                  }),

              asset: selectedAsset,
              network: method === "crypto" ? network.trim() : "",
              walletAddress: method === "crypto" ? walletAddress.trim() : "",

              status: isInvestmentWithdrawal
                ? "awaiting_trading_commission_payment"
                : "pending",
              isTest: true,
            },
          ],
          { session },
        );

        if (!isInvestmentWithdrawal) {
          const approvedCards = await ATMCardRequest.find({
            user: req.user._id,
            status: "approved",
            paymentStatus: "approved",
            isTest: true,
          })
            .select("+demoCardExpiry")
            .sort({ createdAt: -1 })
            .session(session);
          const existingCard =
            approvedCards.find((card) => {
              const expiresAt =
                card.expiresAt || parseCardExpiry(card.demoCardExpiry);
              return (
                expiresAt instanceof Date && expiresAt.getTime() > Date.now()
              );
            }) || null;
          if (existingCard) {
            withdrawal.atmCardRequest = existingCard._id;
            withdrawal.status = "ready_for_withdrawal";
          }
        }

        const [transaction] = await Transaction.create(
          [
            {
              account: currentAccount._id,
              user: req.user._id,
              type: "withdrawal",
              description: isInvestmentWithdrawal
                ? "Pending demo investment-profit withdrawal"
                : "Pending withdrawal request",
              transactionTypeLabel: "Withdrawal",
              paymentMethodLabel:
                method === "crypto" ? "Cryptocurrency" : "Bank transfer",
              ...(method === "bank_transfer"
                ? {
                    recipientName: bankTransferDetails.bankAccountName,
                    recipientAccountNumber:
                      bankTransferDetails.bankAccountNumber,
                    recipientBankName: bankTransferDetails.bankName,
                  }
                : {
                    recipientName: "External wallet",
                    recipientWalletName: "External wallet",
                    recipientWalletAddress: walletAddress.trim(),
                    cryptoAsset: selectedAsset,
                  }),
              amountCents,
              currency: "USD",
              status: "pending",
              source: isInvestmentWithdrawal ? "investment_profit" : method,
              isTest: true,
            },
          ],
          { session },
        );

        //this place 
        withdrawal.transaction = transaction._id;

        await withdrawal.save({ session });

        createdWithdrawal = withdrawal;
        createdTransaction = transaction;
      });

      

      return res.status(201).json({
        success: true,
        message:
          isInvestmentWithdrawal
            ? "Your demo investment-profit withdrawal has been submitted."
            : "Your withdrawal request has been submitted and is awaiting review.",
        withdrawal: {
          id: createdWithdrawal._id,
          amount: createdWithdrawal.amountCents / 100,
          amountCents: createdWithdrawal.amountCents,
          currency: createdWithdrawal.currency,
          method: createdWithdrawal.method,
          asset: createdWithdrawal.asset,
          network: createdWithdrawal.network,
          walletAddress: createdWithdrawal.walletAddress,
          status: createdWithdrawal.status,
          withdrawalType: createdWithdrawal.withdrawalType,
          requiresCard:
            !isInvestmentWithdrawal && !createdWithdrawal.atmCardRequest,
          transactionId: createdTransaction._id,
          createdAt: createdWithdrawal.createdAt,
        },
      });
    } finally {
      await session.endSession();
    }
  } catch (error) {
    console.error("Create withdrawal request error:", error);

    return res.status(error.statusCode || 400).json({
      success: false,
      message: error.message || "Unable to submit your withdrawal request.",
    });
  }
};

export const getMyWithdrawalRequests = async (req, res) => {
  try {
    const withdrawals = await WithdrawalRequest.find({
      user: req.user._id,
      isTest: true,
    })
      .populate("atmCardRequest")
      .sort({ createdAt: -1 });
    const investmentWithdrawalIds = withdrawals
      .filter(
        (withdrawal) => withdrawal.withdrawalType === "investment_profit",
      )
      .map((withdrawal) => withdrawal._id);
    const remittances = investmentWithdrawalIds.length
      ? await RemittanceRequest.find({
          user: req.user._id,
          withdrawalRequest: { $in: investmentWithdrawalIds },
          isTest: true,
        })
          .select("withdrawalRequest status")
          .lean()
      : [];
    const remittanceStatusByWithdrawal = new Map(
      remittances.map((remittance) => [
        String(remittance.withdrawalRequest),
        remittance.status,
      ]),
    );

    return res.status(200).json({
      success: true,
      withdrawals: withdrawals.map((withdrawal) => {
        const withdrawalType = withdrawal.withdrawalType || "normal";
        const remittanceStatus =
          remittanceStatusByWithdrawal.get(String(withdrawal._id));
        let status = withdrawal.status;
        if (
          withdrawalType === "investment_profit" &&
          status === "approved" &&
          remittanceStatus !== "approved"
        ) {
          status =
            remittanceStatus === "awaiting_review"
              ? "awaiting_remittance_approval"
              : remittanceStatus === "rejected"
                ? "rejected"
                : "awaiting_remittance_payment";
        }

        return {
          id: withdrawal._id,
          amount: withdrawal.amountCents / 100,
          amountCents: withdrawal.amountCents,
          currency: withdrawal.currency,
          method: withdrawal.method,
          withdrawalType,
          tradingCommission:
            withdrawal.tradingCommissionCents == null
              ? null
              : withdrawal.tradingCommissionCents / 100,
          liquidityFee:
            withdrawal.liquidityFeeCents == null
              ? null
              : withdrawal.liquidityFeeCents / 100,
          bankName: withdrawal.bankName,
          bankAccountName: withdrawal.bankAccountName,
          bankAccountNumber: withdrawal.bankAccountNumber,
          recipientCountry: withdrawal.recipientCountry,
          bankRoutingNumber: withdrawal.bankRoutingNumber,
          bankIban: withdrawal.bankIban,
          bankSwiftBic: withdrawal.bankSwiftBic,
          transactionId: withdrawal.transaction,
          asset: withdrawal.asset,
          network: withdrawal.network,
          walletAddress: withdrawal.walletAddress,
          status,
          atmCardRequest: withdrawal.atmCardRequest,
          createdAt: withdrawal.createdAt,
          reviewedAt: withdrawal.reviewedAt,
        };
      }),
    });
  } catch (error) {
    console.error("Get withdrawal requests error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve your withdrawal requests.",
    });
  }
};

export const getPendingWithdrawalRequests = async (req, res) => {
  try {
    const withdrawals = await WithdrawalRequest.find({
      status: "tax_pin_verified",
      isTest: true,
    })
      .populate("user", "firstName lastName email")
      .populate("account", "accountNumber accountName balanceCents currency")
      .populate("atmCardRequest")
      .populate("transaction")
      .sort({ createdAt: 1 });

    return res.status(200).json({
      success: true,
      count: withdrawals.length,
      withdrawals,
    });
  } catch (error) {
    console.error("Get pending withdrawals error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve pending withdrawal requests.",
    });
  }
};


export const reviewWithdrawalRequest = async (req, res) => {
  const { id } = req.params;
  const { action } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid withdrawal request ID.",
    });
  }

  if (!["approve", "reject"].includes(action)) {
    return res.status(400).json({
      success: false,
      message: "Action must be approve or reject.",
    });
  }

  const session = await mongoose.startSession();

  try {
    let reviewedWithdrawal;

    await session.withTransaction(async () => {
      const withdrawal = await WithdrawalRequest.findOne({
        _id: id,
        status: "tax_pin_verified",
        isTest: true,
      }).session(session);

      if (!withdrawal) {
        throw new Error("Withdrawal request not found or already reviewed.");
      }

      const account = await Account.findOne({
        _id: withdrawal.account,
        user: withdrawal.user,
        accountStatus: "active",
        isTest: true,
      }).session(session);

      if (!account) {
        throw new Error(
          "The customer's account is unavailable or inactive.",
        );
      }

      const atmRequest = await ATMCardRequest.findOne({
        _id: withdrawal.atmCardRequest,
        user: withdrawal.user,
        status: "approved",
        paymentStatus: "approved",
        isTest: true,
      }).session(session);

      if (!atmRequest) {
        throw new Error("The virtual card request has not been approved.");
      }

      const taxPin = await TaxPin.findOne({
        withdrawalRequest: withdrawal._id,
        user: withdrawal.user,
        status: "verified",
        isTest: true,
      }).session(session);

      if (!taxPin) {
        throw new Error("The tax PIN has not been verified.");
      }

      const transaction = await Transaction.findOne({
        _id: withdrawal.transaction,
        user: withdrawal.user,
        account: withdrawal.account,
        type: "withdrawal",
        status: "pending",
        isTest: true,
      }).session(session);

      if (!transaction) {
        throw new Error(
          "The linked pending withdrawal transaction was not found.",
        );
      }

      if (
        !Number.isSafeInteger(withdrawal.amountCents) ||
        withdrawal.amountCents <= 0 ||
        transaction.amountCents !== withdrawal.amountCents
      ) {
        throw new Error(
          "The withdrawal amount or transaction record is invalid.",
        );
      }

      if (action === "approve") {
        if (account.balanceCents < withdrawal.amountCents) {
          throw new Error("Insufficient  account balance.");
        }

        account.balanceCents -= withdrawal.amountCents;

        withdrawal.status = "approved";
        transaction.status = "successful";
        transaction.description =
          withdrawal.withdrawalType === "investment_profit"
            ? "Investment profit withdrawal"
            : "Completed withdrawal";
        transaction.transactionTypeLabel = "Withdrawal";
        transaction.paymentMethodLabel =
          withdrawal.method === "crypto" ? "Cryptocurrency" : "Bank transfer";
        transaction.recipientName = withdrawal.bankAccountName || "";
        transaction.recipientAccountNumber =
          withdrawal.bankAccountNumber || "";
        transaction.recipientBankName = withdrawal.bankName || "";
        if (withdrawal.method === "crypto") {
          transaction.recipientName = "External wallet";
          transaction.recipientWalletName = "External wallet";
          transaction.recipientWalletAddress = withdrawal.walletAddress || "";
          transaction.cryptoAsset = withdrawal.asset || "";
        }
      } else {
        withdrawal.status = "rejected";
        transaction.status = "failed";
      }

      account.activeWithdrawalRequest = null;
      await account.save({ session });

      withdrawal.reviewedBy = req.user._id;
      withdrawal.reviewedAt = new Date();

      transaction.reviewedBy = req.user._id;
      transaction.reviewedAt = new Date();

      await withdrawal.save({ session });
      await transaction.save({ session });

      reviewedWithdrawal = withdrawal;
    });

    return res.status(200).json({
      success: true,
      message:
        action === "approve"
          ? "Withdrawal approved successfully."
          : "Withdrawal request rejected successfully.",
      withdrawal: reviewedWithdrawal,
    });
  } catch (error) {
    console.error("Review withdrawal error:", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to review withdrawal request.",
    });
  } finally {
    await session.endSession();
  }
};
