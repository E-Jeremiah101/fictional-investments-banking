// import { useState } from "react";
// import { CheckCircle2, Clock3, Printer, X, XCircle } from "lucide-react";

// const formatMoney = (amount, currency = "USD") =>
//   new Intl.NumberFormat("en-US", {
//     style: "currency",
//     currency,
//     minimumFractionDigits: 2,
//     maximumFractionDigits: 2,
//   }).format(Number(amount) || 0);

// const formatDate = (date) => {
//   if (!date) return "Unavailable";
//   const parsedDate = new Date(date);
//   if (Number.isNaN(parsedDate.getTime())) return "Unavailable";
//   return parsedDate.toLocaleString("en-US", {
//     dateStyle: "long",
//     timeStyle: "short",
//   });
// };

// const formatLabel = (value) =>
//   String(value || "Transaction")
//     .replace(/_/g, " ")
//     .replace(/\b\w/g, (letter) => letter.toUpperCase());

// const maskAccountNumber = (accountNumber) => {
//   const value = String(accountNumber || "").replace(/\s/g, "");
//   if (!value) return "";
//   if (value.length <= 4) return "****";
//   return `${"*".repeat(value.length - 4)}${value.slice(-4)}`;
// };

// const getPaymentMethodLabel = (source) =>
//   ({
//     admin_adjustment: "Administrator adjustment",
//     bank_transfer: "Bank transfer",
//     crypto: "Cryptocurrency",
//     investment_profit: "Investment payout",
//   })[source] || formatLabel(source);

// export default function TransactionReceipt({
//   transaction,
//   account,
//   customer,
// }) {
//   const [isOpen, setIsOpen] = useState(false);
//   const currency = transaction.currency || account?.currency || "USD";
//   const status = String(transaction.status || "pending").toLowerCase();
//   const isSuccessful = status === "successful";
//   const isFailed = status === "failed";
//   const StatusIcon = isSuccessful ? CheckCircle2 : isFailed ? XCircle : Clock3;
//   const statusLabel = isSuccessful
//     ? "Transaction completed"
//     : isFailed
//       ? "Transaction failed"
//       : "Transaction pending";
//   const statusClass = isSuccessful
//     ? "bg-emerald-50 text-emerald-900"
//     : isFailed
//       ? "bg-rose-50 text-rose-900"
//       : "bg-amber-50 text-amber-900";
//   const iconClass = isSuccessful
//     ? "text-emerald-700"
//     : isFailed
//       ? "text-rose-700"
//       : "text-amber-700";
//   const amount =
//     typeof transaction.amountCents === "number"
//       ? transaction.amountCents / 100
//       : Number(transaction.amount) || 0;
//   const isDebit = [
//     "withdrawal",
//     "adjustment_debit",
//     "investment_earnings_debit",
//   ].includes(String(transaction.type || "").toLowerCase());
//   const statusDescription = isSuccessful
//     ? `Amount ${isDebit ? "debited" : "credited"}`
//     : isFailed
//       ? "No funds were transferred"
//       : "Awaiting processing";
//   const customerName =
//     [customer?.firstName, customer?.lastName].filter(Boolean).join(" ") ||
//     "Account holder";
//   const accountNumber =
//     maskAccountNumber(account?.accountNumber) || "Not provided";
//   const senderDetails = isDebit
//     ? {
//         name: customerName,
//         bank: "Fictional Investments",
//         account: accountNumber,
//       }
//     : {
//         name: transaction.senderName || "Not provided",
//         bank: transaction.senderBankName,
//         account: maskAccountNumber(transaction.senderAccountNumber),
//         walletName: transaction.senderWalletName,
//         walletAddress: transaction.senderWalletAddress,
//       };
//   const recipientDetails = isDebit
//     ? {
//         name: transaction.recipientName || "Not provided",
//         bank: transaction.recipientBankName,
//         account:
//           maskAccountNumber(transaction.recipientAccountNumber) ||
//           "Not provided",
//         walletName: transaction.recipientWalletName,
//         walletAddress: transaction.recipientWalletAddress,
//       }
//     : {
//         name: customerName,
//         bank: "Fictional Investments",
//         account: accountNumber,
//       };
//   const transactionDate = transaction.transactionDate || transaction.createdAt;

//   return (
//     <>
//       <button
//         type="button"
//         onClick={() => setIsOpen(true)}
//         className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-blue-300 hover:text-blue-700"
//       >
//         <Printer size={14} aria-hidden="true" />
//         Receipt
//       </button>

//       {isOpen && (
//         <div
//           className="transaction-receipt-print fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4"
//           role="dialog"
//           aria-modal="true"
//           aria-labelledby="transaction-receipt-title"
//         >
//           <article className="w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">
//             <header className="flex items-center justify-between border-b border-slate-100 px-6 py-4 receipt-actions">
//               <p className="text-sm font-semibold text-slate-900">
//                 Transaction receipt
//               </p>
//               <button
//                 type="button"
//                 onClick={() => setIsOpen(false)}
//                 aria-label="Close receipt"
//                 className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
//               >
//                 <X size={18} />
//               </button>
//             </header>

//             <div className="receipt-document p-7 sm:p-10">
//               <div className="flex flex-wrap items-start justify-between gap-5 border-b border-slate-200 pb-7">
//                 <div>
//                   <p className="text-sm font-extrabold uppercase tracking-[0.2em] text-blue-900">
//                     Fictional Investments
//                   </p>
//                   <p className="mt-1 text-xs text-slate-500">
//                     Transaction confirmation
//                   </p>
//                 </div>
//                 <div className="text-right">
//                   <h2
//                     id="transaction-receipt-title"
//                     className="text-2xl font-bold tracking-tight text-slate-900"
//                   >
//                     Payment receipt
//                   </h2>
//                   <p className="mt-1 text-sm text-slate-500">
//                     {formatDate(transactionDate)}
//                   </p>
//                 </div>
//               </div>

//               <div
//                 className={`my-7 flex flex-wrap items-center justify-between gap-4 rounded-xl px-5 py-4 ${statusClass}`}
//               >
//                 <div className="flex items-center gap-3">
//                   <StatusIcon
//                     size={22}
//                     className={`shrink-0 ${iconClass}`}
//                     aria-hidden="true"
//                   />
//                   <div>
//                     <p className="text-sm font-semibold">
//                       {statusLabel}
//                     </p>
//                     <p className="mt-0.5 text-xs opacity-80">
//                       {statusDescription}
//                     </p>
//                   </div>
//                 </div>
//                 <p className="text-2xl font-bold tabular-nums text-slate-900">
//                   {formatMoney(amount, currency)}
//                 </p>
//               </div>

//               <section className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
//                 <ReceiptDetail
//                   label="Transaction number"
//                   value={transaction.reference || "Unavailable"}
//                   mono
//                 />
//                 <ReceiptDetail
//                   label="Transaction date"
//                   value={formatDate(transactionDate)}
//                 />
//                 <ReceiptDetail
//                   label="Payment method"
//                   value={
//                     transaction.paymentMethodLabel ||
//                     getPaymentMethodLabel(transaction.source)
//                   }
//                 />
//                 <ReceiptDetail
//                   label="Transaction type"
//                   value={
//                     transaction.transactionTypeLabel ||
//                     formatLabel(transaction.type)
//                   }
//                 />
//                 <ReceiptDetail
//                   label="Description"
//                   value={
//                     transaction.description || formatLabel(transaction.type)
//                   }
//                 />
//                 <ReceiptDetail label="Currency" value={currency} />
//                 {transaction.cryptoAsset && (
//                   <ReceiptDetail
//                     label="Crypto asset"
//                     value={transaction.cryptoAsset}
//                   />
//                 )}
//               </section>

//               <section className="mt-8 grid gap-5 border-t border-slate-200 pt-6 sm:grid-cols-2">
//                 <PartyDetails title="Sender details" details={senderDetails} />
//                 <PartyDetails
//                   title="Recipient details"
//                   details={recipientDetails}
//                 />
//               </section>

//               <footer className="mt-8 border-t border-slate-200 pt-5">
//                 <p className="text-xs leading-5 text-slate-500">
//                   Keep this receipt for your records. For assistance, contact
//                   customer support and provide the transaction number above.
//                 </p>
//               </footer>
//             </div>

//             <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 bg-slate-50 px-6 py-4 sm:flex-row receipt-actions">
//               <button
//                 type="button"
//                 onClick={() => setIsOpen(false)}
//                 className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
//               >
//                 Close
//               </button>
//               <button
//                 type="button"
//                 onClick={() => window.print()}
//                 className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
//               >
//                 <Printer size={16} aria-hidden="true" />
//                 Print / Save as PDF
//               </button>
//             </div>
//           </article>
//         </div>
//       )}
//     </>
//   );
// }

// function PartyDetails({ title, details }) {
//   return (
//     <section className="rounded-xl border border-slate-200 p-4">
//       <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.12em] text-slate-500">
//         {title}
//       </h3>
//       <div className="space-y-3">
//         <ReceiptDetail label="Name" value={details.name} />
//         {details.bank && <ReceiptDetail label="Bank" value={details.bank} />}
//         {details.account && (
//           <ReceiptDetail
//             label="Account number"
//             value={details.account}
//             mono
//           />
//         )}
//         {details.walletName && (
//           <ReceiptDetail label="Wallet name" value={details.walletName} />
//         )}
//         {details.walletAddress && (
//           <ReceiptDetail
//             label="Wallet address"
//             value={details.walletAddress}
//             mono
//           />
//         )}
//       </div>
//     </section>
//   );
// }

// function ReceiptDetail({ label, value, mono = false }) {
//   return (
//     <div className="min-w-0">
//       <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
//         {label}
//       </p>
//       <p
//         className={`mt-1 break-words text-sm font-medium text-slate-800 ${
//           mono ? "font-mono" : ""
//         }`}
//       >
//         {value}
//       </p>
//     </div>
//   );
// }
import { useState } from "react";
import { CheckCircle2, Clock3, Printer, X, XCircle } from "lucide-react";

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

export default function TransactionReceipt({ transaction, account, customer }) {
  const [isOpen, setIsOpen] = useState(false);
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
    ? {
        name: customerName,
        bank: "PrimeStone Bank",
        account: accountNumber,
      }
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
    : {
        name: customerName,
        bank: "PrimeStone Bank",
        account: accountNumber,
      };
  const transactionDate = transaction.transactionDate || transaction.createdAt;

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-900 hover:text-slate-900"
      >
        <Printer size={12} aria-hidden="true" />
        Receipt
      </button>

      {isOpen && (
        <div
          className="transaction-receipt-print fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-slate-950/60 p-4 py-10"
          role="dialog"
          aria-modal="true"
          aria-labelledby="transaction-receipt-title"
        >
          <article className="w-full max-w-lg overflow-hidden rounded-lg bg-white shadow-xl">
            {/* Modal header */}
            <header className="receipt-actions flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <p className="text-sm font-semibold text-slate-900">
                Transaction receipt
              </p>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close receipt"
                className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-900"
              >
                <X size={16} />
              </button>
            </header>

            <div className="receipt-document">
              {/* Amount block */}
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

              {/* Details */}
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
                  {/* <Row
                    label="Description"
                    value={
                      transaction.description || formatLabel(transaction.type)
                    }
                  /> */}
                  <Row label="Currency" value={currency} />
                  {transaction.cryptoAsset && (
                    <Row label="Crypto asset" value={transaction.cryptoAsset} />
                  )}
                </dl>
              </div>

              {/* Parties */}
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

            {/* Modal actions */}
            <div className="receipt-actions flex gap-2 border-t border-slate-200 px-5 py-3.5">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="flex-1 rounded-md border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
              >
                <Printer size={14} aria-hidden="true" />
                Print / Save PDF
              </button>
            </div>
          </article>
        </div>
      )}
    </>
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