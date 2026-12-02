import DepositRequest from "../models/DepositRequest.js";
import Account from "../models/Account.js";
import {
  getPaymentReceiptMimeType,
  sanitizeReceiptFileName,
} from "../middleware/paymentReceiptUpload.js";
import { SUPPORTED_CRYPTO_ASSETS } from "../utils/cryptoAssets.js";

export const createDepositRequest = async (req, res) => {
  try {
    const {
      amount,
      method,
      asset,
      network,
      transactionHash,
      purpose = "standard",
      senderName,
      senderBankName,
      senderAccountNumber,
      senderWalletName,
      senderWalletAddress,
    } = req.body;

    // Validate deposit amount.
    const numericAmount = Number(amount);

    if (
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0 ||
      !Number.isSafeInteger(Math.round(numericAmount * 100))
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid deposit amount in USD.",
      });
    }

    // Validate deposit method.
    const allowedMethods = ["bank_transfer", "crypto"];

    if (!allowedMethods.includes(method)) {
      return res.status(400).json({
        success: false,
        message: "Invalid deposit method.",
      });
    }

    const normalizedSenderName =
      typeof senderName === "string" ? senderName.trim() : "";
    if (!normalizedSenderName || normalizedSenderName.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Provide the sender's name (up to 100 characters).",
      });
    }

    let senderDetails = {
      senderName: normalizedSenderName,
      senderBankName: "",
      senderAccountNumber: "",
      senderWalletName: "",
      senderWalletAddress: "",
    };

    if (method === "bank_transfer") {
      const normalizedBankName =
        typeof senderBankName === "string" ? senderBankName.trim() : "";
      const normalizedAccountNumber =
        typeof senderAccountNumber === "string"
          ? senderAccountNumber.trim()
          : "";

      if (
        !normalizedBankName ||
        normalizedBankName.length > 100 ||
        !normalizedAccountNumber ||
        normalizedAccountNumber.length > 64
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Provide the sender's bank name and account number.",
        });
      }

      senderDetails = {
        ...senderDetails,
        senderBankName: normalizedBankName,
        senderAccountNumber: normalizedAccountNumber,
      };
    } else {
      const normalizedWalletName =
        typeof senderWalletName === "string" ? senderWalletName.trim() : "";
      const normalizedWalletAddress =
        typeof senderWalletAddress === "string"
          ? senderWalletAddress.trim()
          : "";

      if (
        !normalizedWalletName &&
        !normalizedWalletAddress
      ) {
        return res.status(400).json({
          success: false,
          message: "Provide the sender's wallet name or wallet address.",
        });
      }
      if (
        normalizedWalletName.length > 100 ||
        normalizedWalletAddress.length > 200
      ) {
        return res.status(400).json({
          success: false,
          message: "Sender wallet details are too long.",
        });
      }
      if (
        !SUPPORTED_CRYPTO_ASSETS.includes(
          String(asset || "").trim().toUpperCase(),
        ) ||
        typeof network !== "string" ||
        !network.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: "Select a supported cryptocurrency asset and network.",
        });
      }

      senderDetails = {
        ...senderDetails,
        senderWalletName: normalizedWalletName,
        senderWalletAddress: normalizedWalletAddress,
      };
    }

    if (!["standard", "trading_activation"].includes(purpose)) {
      return res.status(400).json({
        success: false,
        message: "Invalid deposit purpose.",
      });
    }

    if (purpose === "trading_activation" && numericAmount !== 300) {
      return res.status(400).json({
        success: false,
        message: "Trading activation requires a deposit of exactly $300.",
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

    // Find the customer's active test account.
    const account = await Account.findOne({
      user: req.user._id,
      accountStatus: "active",
      isTest: true,
    });

    if (!account) {
      return res.status(404).json({
        success: false,
        message: "Your active account could not be found.",
      });
    }

    if (
      purpose === "trading_activation" &&
      account.tradingStatus !== "awaiting_deposit"
    ) {
      return res.status(400).json({
        success: false,
        message: "Start trading activation before submitting deposit.",
      });
    }

    if (purpose === "trading_activation") {
      const pendingActivationDeposit = await DepositRequest.findOne({
        account: account._id,
        user: req.user._id,
        purpose: "trading_activation",
        status: "pending",
        isTest: true,
      }).select("_id");

      if (pendingActivationDeposit) {
        return res.status(409).json({
          success: false,
          message: "A trading activation deposit is already awaiting review.",
        });
      }
    }

    const amountCents = Math.round(numericAmount * 100);
    // Create a pending deposit request.
    const depositRequest = await DepositRequest.create({
      user: req.user._id,
      account: account._id,
      amountCents,
      currency: "USD",
      method,
      purpose,
      ...senderDetails,
      asset: method === "crypto" ? asset || "" : "",
      network: method === "crypto" ? network || "" : "",
      transactionHash: method === "crypto" ? transactionHash || "" : "",
      paymentReceiptData: req.file.buffer,
      paymentReceiptContentType: detectedMimeType,
      paymentReceiptFileName: sanitizeReceiptFileName(req.file.originalname),
      paymentReceiptSize: req.file.size,
      paymentSubmittedAt: new Date(),
      status: "pending",
      isTest: true,
    });

    return res.status(201).json({
      success: true,
      message:
        "Your deposit has been submitted and is awaiting review.",
      deposit: {
        id: depositRequest._id,
        amount: depositRequest.amountCents / 100,
        amountCents: depositRequest.amountCents,
        currency: depositRequest.currency,
        method: depositRequest.method,
        purpose: depositRequest.purpose,
        status: depositRequest.status,
        createdAt: depositRequest.createdAt,
      },
    });
  } catch (error) {
    console.error("Create deposit request error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to submit your deposit request.",
    });
  }
};

export const getMyDepositRequests = async (req, res) => {
  try {
    const deposits = await DepositRequest.find({
      user: req.user._id,
      isTest: true,
    })
      .select(
        "amountCents currency method purpose asset network transactionHash paymentReceiptFileName paymentReceiptContentType paymentReceiptSize paymentSubmittedAt status createdAt reviewedAt",
      )
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      deposits: deposits.map((deposit) => ({
        id: deposit._id,
        amount: deposit.amountCents / 100,
        amountCents: deposit.amountCents,
        currency: deposit.currency,
        method: deposit.method,
        purpose: deposit.purpose,
        asset: deposit.asset,
        network: deposit.network,
        transactionHash: deposit.transactionHash,
        paymentReceiptFileName: deposit.paymentReceiptFileName,
        paymentReceiptContentType: deposit.paymentReceiptContentType,
        paymentReceiptSize: deposit.paymentReceiptSize,
        paymentSubmittedAt: deposit.paymentSubmittedAt,
        status: deposit.status,
        createdAt: deposit.createdAt,
        reviewedAt: deposit.reviewedAt,
      })),
    });
  } catch (error) {
    console.error("Get deposit requests error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve your deposit history.",
    });
  }
};
