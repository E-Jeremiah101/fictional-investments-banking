
import { useRef, useState } from "react";
import {
  CheckCircle2,
  Clock3,
  Download,
  Loader2,
  X,
  XCircle,
} from "lucide-react";
import html2canvas from "html2canvas-pro";
import { jsPDF } from "jspdf";

const formatMoney = (amount, currency = "USD") =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);

const formatDate = (date) => {
  if (!date) return "Unavailable";
  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) return "Unavailable";
  return parsedDate.toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const formatLabel = (value) =>
  String(value || "Transaction")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

const maskAccountNumber = (accountNumber) => {
  const value = String(accountNumber || "").replace(/\s/g, "");
  if (!value) return "";
  if (value.length <= 4) return "****";
  return `${"*".repeat(value.length - 4)}${value.slice(-4)}`;
};

const getPaymentMethodLabel = (source) =>
  ({
    admin_adjustment: "Administrator adjustment",
    bank_transfer: "Bank transfer",
    crypto: "Cryptocurrency",
    investment_profit: "Investment payout",
  })[source] || formatLabel(source);

const STATUS_CONFIG = {
  successful: {
    Icon: CheckCircle2,
    label: "Successful",
    iconColor: "text-emerald-600",
    iconBg: "bg-emerald-50",
    amountNote: (isDebit) => (isDebit ? "Debited" : "Credited"),
  },
  failed: {
    Icon: XCircle,
    label: "Failed",
    iconColor: "text-rose-600",
    iconBg: "bg-rose-50",
    amountNote: () => "No funds were transferred",
  },
  pending: {
    Icon: Clock3,
    label: "Pending",
    iconColor: "text-amber-600",
    iconBg: "bg-amber-50",
    amountNote: () => "Awaiting processing",
  },
};

export default function TransactionReceipt({
  transaction,
  account,
  customer,
  onClose,
}) {
  const documentRef = useRef(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState("");

  if (!transaction) return null;

  const currency = transaction.currency || account?.currency || "USD";
  const status = String(transaction.status || "pending").toLowerCase();
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.pending;
  const { Icon: StatusIcon } = config;
  const amount =
    typeof transaction.amountCents === "number"
      ? transaction.amountCents / 100
      : Number(transaction.amount) || 0;
  const isDebit = [
    "withdrawal",
    "adjustment_debit",
    "investment_earnings_debit",
  ].includes(String(transaction.type || "").toLowerCase());
  const customerName =
    [customer?.firstName, customer?.lastName].filter(Boolean).join(" ") ||
    "Account holder";
  const accountNumber =
    maskAccountNumber(account?.accountNumber) || "Not provided";

  const senderDetails = isDebit
    ? { name: customerName, bank: "PrimeStone Bank", account: accountNumber }
    : {
        name: transaction.senderName || "Not provided",
        bank: transaction.senderBankName,
        account: maskAccountNumber(transaction.senderAccountNumber),
        walletName: transaction.senderWalletName,
        walletAddress: transaction.senderWalletAddress,
      };

  const recipientDetails = isDebit
    ? {
        name: transaction.recipientName || "Not provided",
        bank: transaction.recipientBankName,
        account:
          maskAccountNumber(transaction.recipientAccountNumber) ||
          "Not provided",
        walletName: transaction.recipientWalletName,
        walletAddress: transaction.recipientWalletAddress,
      }
    : { name: customerName, bank: "PrimeStone Bank", account: accountNumber };

  const transactionDate = transaction.transactionDate || transaction.createdAt;

  const handleDownloadPdf = async () => {
    if (!documentRef.current || isDownloading) return;
    setIsDownloading(true);
    setDownloadError("");

    try {
      const element = documentRef.current;

      // Capture at 2x for crisp output
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
        logging: false,
        // Force a desktop-width layout so responsive classes don't collapse
        windowWidth: element.scrollWidth,
        windowHeight: element.scrollHeight,
      });

      if (!canvas.width || !canvas.height) {
        throw new Error("Receipt rendered empty — nothing to capture.");
      }

      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "pt",
        format: "a4",
      });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 40;
      const contentWidth = pageWidth - margin * 2;
      const imgHeight = (canvas.height * contentWidth) / canvas.width;

      const imgData = canvas.toDataURL("image/png");
      const usableHeight = pageHeight - margin * 2;

      if (imgHeight <= usableHeight) {
        pdf.addImage(imgData, "PNG", margin, margin, contentWidth, imgHeight);
      } else {
        // Slice the tall image across multiple pages
        let position = 0;
        let remaining = imgHeight;
        while (remaining > 0) {
          pdf.addImage(
            imgData,
            "PNG",
            margin,
            margin - position,
            contentWidth,
            imgHeight,
          );
          remaining -= usableHeight;
          if (remaining > 0) pdf.addPage();
          position += usableHeight;
        }
      }

      const reference = String(transaction.reference || "receipt").replace(
        /[^a-zA-Z0-9-_]/g,
        "",
      );
      pdf.save(`receipt-${reference}.pdf`);
    } catch (error) {
      console.error("PDF generation failed:", error);
      setDownloadError(
        error?.message || "Could not generate the PDF. Please try again.",
      );
    } finally {
      setIsDownloading(false);
    }
  };
  return (
    <div
      className="transaction-receipt-print fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-slate-950/60 p-4 py-10"
      role="dialog"
      aria-modal="true"
      aria-labelledby="transaction-receipt-title"
      onClick={onClose}
    >
      <article
        className="w-full max-w-lg overflow-hidden rounded-lg bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="receipt-actions flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <p className="text-sm font-semibold text-slate-900">
            Transaction receipt
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close receipt"
            className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <X size={16} />
          </button>
        </header>

        {/* Only this inner block gets captured into the PDF */}
        <div ref={documentRef} className="receipt-document bg-white">
          <div className="px-6 pb-5 pt-6 text-center">
            <div
              className={`mx-auto flex h-10 w-10 items-center justify-center rounded-full ${config.iconBg}`}
            >
              <StatusIcon
                size={20}
                className={config.iconColor}
                aria-hidden="true"
              />
            </div>
            <p className="mt-3 text-xs font-medium uppercase tracking-wider text-slate-500">
              {config.amountNote(isDebit)}
            </p>
            <p
              id="transaction-receipt-title"
              className="mt-1.5 text-3xl font-semibold tabular-nums tracking-tight text-slate-900"
            >
              {formatMoney(amount, currency)}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {formatDate(transactionDate)}
            </p>
            {status !== "successful" && (
              <span
                className={`mt-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${config.iconBg} ${config.iconColor}`}
              >
                {config.label}
              </span>
            )}
          </div>

          <div className="border-t border-slate-200 px-6 py-4">
            <dl className="space-y-3">
              <Row
                label="Transaction number"
                value={transaction.reference || "Unavailable"}
                mono
              />
              <Row
                label="Payment method"
                value={
                  transaction.paymentMethodLabel ||
                  getPaymentMethodLabel(transaction.source)
                }
              />
              <Row
                label="Transaction type"
                value={
                  transaction.transactionTypeLabel ||
                  formatLabel(transaction.type)
                }
              />
              <Row label="Currency" value={currency} />
              {transaction.cryptoAsset && (
                <Row label="Crypto asset" value={transaction.cryptoAsset} />
              )}
            </dl>
          </div>

          <div className="border-t border-slate-200 px-6 py-4">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Sender details
            </p>
            <dl className="space-y-2">
              <Row label="Name" value={senderDetails.name} />
              {senderDetails.bank && (
                <Row label="Bank" value={senderDetails.bank} />
              )}
              {senderDetails.account && (
                <Row
                  label="Account number"
                  value={senderDetails.account}
                  mono
                />
              )}
              {senderDetails.walletName && (
                <Row label="Wallet" value={senderDetails.walletName} />
              )}
              {senderDetails.walletAddress && (
                <Row
                  label="Wallet address"
                  value={senderDetails.walletAddress}
                  mono
                />
              )}
            </dl>

            <p className="mb-3 mt-5 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Receiver Details
            </p>
            <dl className="space-y-2">
              <Row label="Name" value={recipientDetails.name} />
              {recipientDetails.bank && (
                <Row label="Bank" value={recipientDetails.bank} />
              )}
              {recipientDetails.account && (
                <Row
                  label="Account number"
                  value={recipientDetails.account}
                  mono
                />
              )}
              {recipientDetails.walletName && (
                <Row label="Wallet" value={recipientDetails.walletName} />
              )}
              {recipientDetails.walletAddress && (
                <Row
                  label="Wallet address"
                  value={recipientDetails.walletAddress}
                  mono
                />
              )}
            </dl>
          </div>
        </div>

        <div className="receipt-actions flex gap-2 border-t border-slate-200 px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-md border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            Close
          </button>
          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={isDownloading}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isDownloading ? (
              <>
                <Loader2
                  size={14}
                  className="animate-spin"
                  aria-hidden="true"
                />
                Generating…
              </>
            ) : (
              <>
                <Download size={14} aria-hidden="true" />
                Download PDF
              </>
            )}
          </button>
        </div>
      </article>
    </div>
  );
}

function Row({ label, value, mono = false }) {
  return (
    <div className="flex items-start justify-between gap-4 text-sm">
      <dt className="shrink-0 text-slate-500">{label}</dt>
      <dd
        className={`min-w-0 break-words text-right font-medium text-slate-900 ${
          mono ? "font-mono text-xs" : ""
        }`}
      >
        {value}
      </dd>
    </div>
  );
}