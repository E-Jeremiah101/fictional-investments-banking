import { SUPPORTED_CRYPTO_ASSETS } from "./cryptoAssets.js";

const normalizeText = (value, label, maxLength, required = true) => {
  if (value == null && !required) return { value: "" };
  if (typeof value !== "string") {
    return { error: `Provide a valid ${label}.` };
  }

  const normalized = value.trim();
  if (!normalized && required) return { error: `Provide a ${label}.` };
  if (normalized.length > maxLength) {
    return { error: `${label} must be ${maxLength} characters or fewer.` };
  }

  return { value: normalized };
};

const getWalletDetails = (body, party) => {
  const walletName = normalizeText(
    body[`${party}WalletName`],
    `${party} wallet name`,
    100,
    false,
  );
  if (walletName.error) return walletName;

  const walletAddress = normalizeText(
    body[`${party}WalletAddress`],
    `${party} wallet address`,
    200,
    false,
  );
  if (walletAddress.error) return walletAddress;
  if (!walletName.value && !walletAddress.value) {
    return {
      error: `Provide a ${party} wallet name or wallet address.`,
    };
  }

  return {
    walletName: walletName.value,
    walletAddress: walletAddress.value,
  };
};

export const isCryptoPaymentMethod = (value) =>
  /crypto|wallet|blockchain|\b(btc|eth|usdt|usdc|sol)\b/i.test(
    String(value || ""),
  );

export const validateAdjustmentReceiptDetails = (body = {}, direction) => {
  const paymentMethodLabel = normalizeText(
    body.paymentMethodLabel,
    "payment method",
    80,
  );
  if (paymentMethodLabel.error) return paymentMethodLabel;

  const transactionTypeLabel = normalizeText(
    body.transactionTypeLabel,
    "transaction type",
    100,
  );
  if (transactionTypeLabel.error) return transactionTypeLabel;

  const description = normalizeText(body.description, "description", 200);
  if (description.error) return description;

  const isCrypto = isCryptoPaymentMethod(paymentMethodLabel.value);
  let cryptoAsset = "";

  if (isCrypto) {
    const asset = normalizeText(body.cryptoAsset, "crypto asset", 10);
    if (asset.error) return asset;
    cryptoAsset = asset.value.toUpperCase();
    if (!SUPPORTED_CRYPTO_ASSETS.includes(cryptoAsset)) {
      return { error: "Select a supported cryptocurrency asset." };
    }
  }

  const details = {
    paymentMethodLabel: paymentMethodLabel.value,
    transactionTypeLabel: transactionTypeLabel.value,
    description: description.value,
    cryptoAsset,
    senderName: "",
    senderBankName: "",
    senderAccountNumber: "",
    senderWalletName: "",
    senderWalletAddress: "",
    recipientName: "",
    recipientAccountNumber: "",
    recipientBankName: "",
    recipientWalletName: "",
    recipientWalletAddress: "",
  };

  if (direction === "credit") {
    const senderName = normalizeText(body.senderName, "sender name", 100);
    if (senderName.error) return senderName;
    details.senderName = senderName.value;

    if (isCrypto) {
      const wallet = getWalletDetails(body, "sender");
      if (wallet.error) return wallet;
      details.senderWalletName = wallet.walletName;
      details.senderWalletAddress = wallet.walletAddress;
    } else {
      const senderBankName = normalizeText(
        body.senderBankName,
        "sender bank name",
        100,
      );
      if (senderBankName.error) return senderBankName;
      const senderAccountNumber = normalizeText(
        body.senderAccountNumber,
        "sender account number",
        64,
      );
      if (senderAccountNumber.error) return senderAccountNumber;
      details.senderBankName = senderBankName.value;
      details.senderAccountNumber = senderAccountNumber.value;
    }

    return { details };
  }

  const recipientName = normalizeText(
    body.recipientName,
    "recipient name",
    100,
  );
  if (recipientName.error) return recipientName;
  details.recipientName = recipientName.value;

  if (isCrypto) {
    const wallet = getWalletDetails(body, "recipient");
    if (wallet.error) return wallet;
    details.recipientWalletName = wallet.walletName;
    details.recipientWalletAddress = wallet.walletAddress;
  } else {
    const recipientAccountNumber = normalizeText(
      body.recipientAccountNumber,
      "recipient account number",
      64,
    );
    if (recipientAccountNumber.error) return recipientAccountNumber;
    const recipientBankName = normalizeText(
      body.recipientBankName,
      "recipient bank name",
      100,
    );
    if (recipientBankName.error) return recipientBankName;
    details.recipientAccountNumber = recipientAccountNumber.value;
    details.recipientBankName = recipientBankName.value;
  }

  return { details };
};
