// import { useCallback, useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import {
//   Clock3,
//   CheckCircle2,
//   XCircle,
//   ArrowRight,
//   FileText,
//   Building2,
//   Wallet,
//   ArrowUpFromLine,
//   Loader2,
//   RefreshCw,
// } from "lucide-react";

// import { getMyWithdrawalRequests } from "../services/withdrawalService";
// import { confirmInvestmentFeeSimulation } from "../services/investmentService.js";

// const MAX_RECEIPT_BYTES = 5 * 1024 * 1024;
// const ACCEPTED_RECEIPT_TYPES = [
//   "image/jpeg",
//   "image/png",
//   "image/webp",
//   "application/pdf",
// ];

// const formatMoney = (amount) =>
//   new Intl.NumberFormat("en-US", {
//     style: "currency",
//     currency: "USD",
//     minimumFractionDigits: 2,
//     maximumFractionDigits: 2,
//   }).format(Number(amount) || 0);

// const formatDate = (date) => {
//   if (!date) return "—";
//   return new Date(date).toLocaleString("en-US", {
//     dateStyle: "medium",
//     timeStyle: "short",
//   });
// };

// const statusDetails = {
//   pending: {
//     label: "Pending",
//     description: "Your withdrawal is processing.",
//     band: "bg-[#0b3b8c] text-white",
//     icon: Clock3,
//   },
//   awaiting_trading_commission_amount: {
//     label: "Commission information",
//     description: "Contact Customer Support for trading commission details.",
//     band: "bg-[#0b3b8c] text-white",
//     icon: Clock3,
//   },
//   awaiting_trading_commission_payment: {
//     label: "Trading commission fee",
//     description: "Contact Customer Support for fee details before proceeding.",
//     band: "bg-[#0b3b8c] text-white",
//     icon: Clock3,
//   },
//   awaiting_trading_commission_review: {
//     label: "Commission payment review",
//     description: "Your payment is awaiting review.",
//     band: "bg-[#0b3b8c] text-white",
//     icon: Clock3,
//   },
//   awaiting_liquidity_fee_amount: {
//     label: "Liquidity fee information",
//     description: "Contact Customer Support for liquidity fee details.",
//     band: "bg-[#0b3b8c] text-white",
//     icon: Clock3,
//   },
//   awaiting_liquidity_fee_payment: {
//     label: "Liquidity fee",
//     description: "Contact Customer Support for fee details before proceeding.",
//     band: "bg-[#0b3b8c] text-white",
//     icon: Clock3,
//   },
//   awaiting_liquidity_fee_review: {
//     label: "Liquidity fee review",
//     description: "Your confirmation is awaiting review.",
//     band: "bg-[#0b3b8c] text-white",
//     icon: Clock3,
//   },
//   awaiting_atm: {
//     label: "Virtual Card application",
//     description: "Submit payment receipt for your Virtual Card application.",
//     band: "bg-[#0b3b8c] text-white",
//     icon: Clock3,
//   },
//   awaiting_atm_approval: {
//     label: "Virtual Card processing",
//     description: "Your card application is processing.",
//     band: "bg-[#0b3b8c] text-white",
//     icon: Clock3,
//   },
//   ready_for_withdrawal: {
//     label: "Virtual Card processed",
//     description: "Your Virtual Card has been processed.",
//     band: "bg-[#0b3b8c] text-white",
//     icon: CheckCircle2,
//   },
//   awaiting_tax_pin: {
//     label: "Tax PIN required",
//     description:
//       "Your Tax PIN is ready. Enter the six-digit PIN provided by management to continue.",
//     band: "bg-[#0b3b8c] text-white",
//     icon: FileText,
//   },
//   tax_pin_verified: {
//     label: "Tax PIN verified",
//     description: "Continue with withdrawal.",
//     band: "bg-[#0b3b8c] text-white",
//     icon: CheckCircle2,
//   },
//   awaiting_remittance_payment: {
//     label: "Remittance step",
//     description:
//       "Review the remittance details and submit the requested payment receipt.",
//     band: "bg-[#0b3b8c] text-white",
//     icon: FileText,
//   },
//   awaiting_remittance_approval: {
//     label: "Awaiting remittance review",
//     description: "Your receipt is awaiting review.",
//     band: "bg-[#0b3b8c] text-white",
//     icon: Clock3,
//   },
//   approved: {
//     label: "Successful",
//     description:
//       "This withdrawal was completed after its required payment stages were approved.",
//     band: "bg-[#0b3b8c] text-white",
//     icon: CheckCircle2,
//   },
//   rejected: {
//     label: "Cancelled",
//     description: "This withdrawal request was cancelled.",
//     band: "bg-[#0b3b8c] text-white",
//     icon: XCircle,
//   },
// };

// function getNextStep(withdrawal) {
//   const status = withdrawal.status;

//   if (status === "pending") {
//     return {
//       label: "Apply for Virtual Card",
//       path: `/cards?withdrawalId=${encodeURIComponent(withdrawal.id)}`,
//     };
//   }

//   if (
//     status === "awaiting_atm" &&
//     withdrawal.atmCardRequest?.status === "awaiting_payment" &&
//     withdrawal.atmCardRequest?.paymentStatus === "not_submitted"
//   ) {
//     const requestId =
//       withdrawal.atmCardRequest.id || withdrawal.atmCardRequest._id;

//     if (requestId) {
//       return {
//         label: "Submit Virtual Card payment receipt",
//         path: `/cards/payment/${encodeURIComponent(requestId)}${
//           withdrawal.id
//             ? `?withdrawalId=${encodeURIComponent(withdrawal.id)}`
//             : ""
//         }`,
//       };
//     }
//   }

//   if (status === "ready_for_withdrawal") {
//     return {
//       label: "Proceed with PIN",
//       path: `/tax-pin?withdrawalId=${encodeURIComponent(withdrawal.id)}&stage=verify`,
//     };
//   }

//   if (status === "awaiting_tax_pin") {
//     return {
//       label: "Proceed with PIN",
//       path: `/tax-pin?withdrawalId=${encodeURIComponent(withdrawal.id)}&stage=verify`,
//     };
//   }

//   if (["tax_pin_verified", "awaiting_remittance_payment"].includes(status)) {
//     return {
//       label: "Proceed to remittance",
//       path: `/remittance?withdrawalId=${encodeURIComponent(withdrawal.id)}`,
//     };
//   }

//   return null;
// }

// function getWithdrawalPrompt(withdrawal) {
//   if (withdrawal.withdrawalType === "investment_profit") {
//     const feeStage =
//       withdrawal.status === "awaiting_trading_commission_payment" ||
//       withdrawal.status === "awaiting_trading_commission_amount"
//         ? "trading_commission"
//         : withdrawal.status === "awaiting_liquidity_fee_payment" ||
//             withdrawal.status === "awaiting_liquidity_fee_amount"
//           ? "liquidity_fee"
//           : null;

//     if (feeStage) {
//       return { type: "fee", stage: feeStage };
//     }

//     const nextStep = getNextStep(withdrawal);
//     return nextStep ? { type: "regular", nextStep } : null;
//   }

//   const nextStep = getNextStep(withdrawal);
//   return nextStep ? { type: "regular", nextStep } : null;
// }

// function getPromptDetails(withdrawal, prompt) {
//   if (prompt.type === "fee") {
//     const isTradingCommission = prompt.stage === "trading_commission";

//     return {
//       title: isTradingCommission ? "Trading commission fee" : "Liquidity fee",
//       description: isTradingCommission
//         ? "A trading commission fee is required before your investment withdrawal can be processed. This fee covers the commission on the trading profits generated by your investment account and must be settled in full. Your withdrawal will remain on hold until the commission has been paid and verified. To find out the exact amount owed, please contact your trading manager through the in-app chat. Your trading manager will provide the commission details, payment instructions, and confirm once the fee has been received. Once the commission is cleared, your withdrawal will be released for processing. If you have any questions about how the commission is calculated or need help with the payment, reach out to your trading manager or customer support before proceeding."
//         : "A liquidity fee is required before your investment withdrawal can completed. This fee is applied to cover the cost of releasing your invested funds and must be settled in full, your withdrawal will remain on hold until the liquidity fee has been paid and verified. To find out the exact amount owed, please contact your trading manager through the in-app chat. Your trading manager will provide the liquidity fee details, payment instructions, and confirm once the fee has been received. Once the fee is cleared, your withdrawal will be released for processing. If you have any questions about how the liquidity fee is calculated or need help with the payment, reach out to your trading manager or customer support before proceeding.",
//     };
//   }

//   if (withdrawal.status === "pending") {
//     return {
//       title: "Virtual Card application required",
//       description:
//         "You are required to apply for Virtual Card to proceed with withdrawal.",
//     };
//   }
//   if (withdrawal.status === "awaiting_atm") {
//     return {
//       title: "Virtual Card payment receipt",
//       description:
//         "Submit the requested Virtual Card payment receipt to continue.",
//     };
//   }
//   if (
//     ["ready_for_withdrawal", "awaiting_tax_pin"].includes(withdrawal.status)
//   ) {
//     return {
//       title: "Tax PIN required",
//       description:
//         "This transaction cannot be completed without a valid six-digit Tax PIN. Contact your account manager to obtain your PIN if you don't already have one. Once you have it, enter it on the transaction confirmation screen to finalize your withdrawal.",
//     };
//   }
//   return {
//     title:
//       withdrawal.withdrawalType === "investment_profit"
//         ? "Investment remittance fee required"
//         : "Remittance fee",
//     description:
//       withdrawal.withdrawalType === "investment_profit"
//         ? "You are required to pay a remittance fee for this withdrawal to be completed. The exact amount is shown on the next screen. Pay the fee, then upload a clear photo or PDF of your payment receipt. A remittance fee is the charge for processing the transfer of your withdrawal funds to your destination account, a standard cost applied whenever money is sent. Keep your receipt, you'll need it if there's any dispute about the payment."
//         : "Before your withdrawal can be successfully completed, you are required to pay a remittance fee equal to 30% of your total withdrawal amount. This fee is mandatory and must be settled in full.  Remittance fee is the charge for processing the transfer of your withdrawal funds to your destination account, a standard cost applied whenever money is sent. Once your remittance payment has been made, please submit your payment receipt through the app so it can be verified by our team. Your withdrawal will only be processed and released after the remittance has been confirmed. If you have any questions about this step or need help calculating the exact amount, please contact customer support before making any payment..",
//   };
// }

// export default function MyRequests({
//   embedded = false,
//   withdrawalType = "all",
//   refreshKey = 0,
//   onRequestsChanged,
// }) {
//   const navigate = useNavigate();

//   const [withdrawals, setWithdrawals] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [notice, setNotice] = useState("");
//   const [promptDialog, setPromptDialog] = useState(null);
//   const [actingId, setActingId] = useState("");
//   const [feeReceipt, setFeeReceipt] = useState(null);
//   const [feeReceiptError, setFeeReceiptError] = useState("");
//   const [dismissedPrompts, setDismissedPrompts] = useState(
//     () => new Set(),
//   );

//   const loadRequests = useCallback(async (showLoading = true) => {
//     if (showLoading) setLoading(true);
//     setError("");
//     try {
//       const response = await getMyWithdrawalRequests();
//       const nextWithdrawals = response.withdrawals || [];
//       setWithdrawals(nextWithdrawals);
//       return nextWithdrawals;
//     } catch (err) {
//       setError(
//         err.response?.data?.message ||
//           "Unable to load your withdrawal requests.",
//       );
//       return null;
//     } finally {
//       if (showLoading) setLoading(false);
//     }
//   }, []);

//   useEffect(() => {
//     const timer = window.setTimeout(loadRequests, 0);
//     return () => window.clearTimeout(timer);
//   }, [loadRequests, refreshKey]);

//   useEffect(() => {
//     if (!embedded) return undefined;
//     const timer = window.setInterval(async () => {
//       const nextWithdrawals = await loadRequests(false);
//       if (nextWithdrawals) await onRequestsChanged?.();
//     }, 15000);
//     return () => window.clearInterval(timer);
//   }, [embedded, loadRequests, onRequestsChanged]);

//   const promptEligibleWithdrawals = withdrawals.filter((withdrawal) =>
//     withdrawalType === "all"
//       ? true
//       : withdrawalType === "investment_profit"
//         ? withdrawal.withdrawalType === "investment_profit"
//         : withdrawal.withdrawalType !== "investment_profit",
//   );
//   const pendingPromptWithdrawal = promptEligibleWithdrawals.find((withdrawal) =>
//     getWithdrawalPrompt(withdrawal),
//   );
//   const pendingPrompt = pendingPromptWithdrawal
//     ? getWithdrawalPrompt(pendingPromptWithdrawal)
//     : null;
//   const pendingPromptKey = pendingPromptWithdrawal
//     ? `${pendingPromptWithdrawal.id}:${pendingPromptWithdrawal.status}`
//     : "";

//   useEffect(() => {
//     if (
//       !embedded ||
//       !pendingPromptWithdrawal ||
//       !pendingPrompt ||
//       promptDialog ||
//       dismissedPrompts.has(pendingPromptKey)
//     ) {
//       return undefined;
//     }
//     const timer = window.setTimeout(() => {
//       setPromptDialog({
//         ...pendingPrompt,
//         withdrawal: pendingPromptWithdrawal,
//         key: pendingPromptKey,
//       });
//     }, 0);
//     return () => window.clearTimeout(timer);
//   }, [
//     dismissedPrompts,
//     embedded,
//     pendingPrompt,
//     pendingPromptKey,
//     pendingPromptWithdrawal,
//     promptDialog,
//   ]);

//   const confirmFeeStage = async () => {
//     if (promptDialog?.type !== "fee") return;
//     if (!feeReceipt) {
//       setFeeReceiptError("Upload your payment receipt.");
//       return;
//     }
//     if (feeReceipt.size > MAX_RECEIPT_BYTES) {
//       setFeeReceiptError("Receipt file must be 5 MB or smaller.");
//       return;
//     }
//     if (!ACCEPTED_RECEIPT_TYPES.includes(feeReceipt.type)) {
//       setFeeReceiptError("Use a JPG, PNG, WEBP, or PDF receipt.");
//       return;
//     }
//     setError("");
//     setNotice("");
//     setFeeReceiptError("");
//     setActingId(promptDialog.withdrawal.id);
//     try {
//       const response = await confirmInvestmentFeeSimulation(
//         promptDialog.withdrawal.id,
//         promptDialog.stage,
//         feeReceipt,
//       );
//       setNotice(response.message);
//       setDismissedPrompts((current) =>
//         new Set(current).add(promptDialog.key),
//       );
//       setPromptDialog(null);
//       setFeeReceipt(null);
//       await loadRequests();
//       await onRequestsChanged?.();
//     } catch (err) {
//       setFeeReceiptError(
//         err.response?.data?.message ||
//           "Unable to submit the fee payment receipt.",
//       );
//     } finally {
//       setActingId("");
//     }
//   };

//   const dismissPrompt = () => {
//     if (promptDialog?.key) {
//       setDismissedPrompts((current) =>
//         new Set(current).add(promptDialog.key),
//       );
//     }
//     setPromptDialog(null);
//     setFeeReceipt(null);
//     setFeeReceiptError("");
//   };

//   const continuePrompt = () => {
//     if (!promptDialog) return;
//     if (promptDialog.type === "fee") {
//       return confirmFeeStage();
//     }

//     setDismissedPrompts((current) =>
//       new Set(current).add(promptDialog.key),
//     );
//     setPromptDialog(null);
//     navigate(promptDialog.nextStep.path);
//   };

//   if (loading) {
//     return (
//       <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
//         <Loader2 size={36} className="animate-spin text-[#0b3b8c]" />
//       </div>
//     );
//   }

//   const renderWithdrawal = (withdrawal) => {
//     const details =
//       withdrawal.withdrawalType === "investment_profit" &&
//       withdrawal.status === "ready_for_withdrawal"
//         ? {
//             ...statusDetails.ready_for_withdrawal,
//             label: "Confirmed",
//             description: "Proceed with your valid Tax PIN .",
//           }
//         : withdrawal.status === "awaiting_atm" &&
//             withdrawal.atmCardRequest?.paymentStatus === "awaiting_review"
//           ? statusDetails.awaiting_atm_approval
//           : statusDetails[withdrawal.status] || {
//               label: withdrawal.status || "Processing",
//               description: "Check back for the next update.",
//               band: "bg-slate-500 text-white",
//               icon: Clock3,
//             };

//     const StatusIcon = details.icon;
//     const workflowPrompt = getWithdrawalPrompt(withdrawal);
//     const feeStage =
//       workflowPrompt?.type === "fee" ? workflowPrompt.stage : null;
//     const regularStep =
//       workflowPrompt?.type === "regular" ? workflowPrompt.nextStep : null;
//     const nextStep =
//       withdrawal.withdrawalType === "investment_profit"
//         ? getNextStep(withdrawal)
//         : null;
//     const isBank = withdrawal.method === "bank_transfer";

//     return (
//       <article
//         key={withdrawal.id}
//         className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:border-slate-300"
//       >
//         <div
//           className={`flex items-center justify-between gap-3 px-5 py-2.5 ${details.band}`}
//         >
//           <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wide">
//             <StatusIcon size={14} />
//             {details.label}
//           </span>
//           <span className="text-[11px] font-semibold tabular-nums opacity-90">
//             {formatDate(withdrawal.createdAt)}
//           </span>
//         </div>

//         <div className="px-5 py-5">
//           <div className="flex items-baseline justify-between gap-3">
//             <p className="text-2xl font-bold tracking-tight tabular-nums text-slate-900">
//               {formatMoney(withdrawal.amount)}
//             </p>
//             <p className="flex items-center gap-1.5 text-xs text-slate-500">
//               {withdrawal.withdrawalType === "investment_profit" ? (
//                 <>
//                   <Wallet size={12} className="text-slate-400" />
//                   Investment profit
//                 </>
//               ) : isBank ? (
//                 <>
//                   <Building2 size={12} className="text-slate-400" />
//                   Bank transfer
//                 </>
//               ) : (
//                 <>
//                   <Wallet size={12} className="text-slate-400" />
//                   Cryptocurrency
//                 </>
//               )}
//             </p>
//           </div>

//           <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-relaxed text-slate-700">
//             <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
//               {withdrawal.withdrawalType === "investment_profit"
//                 ? "Investment-profit withdrawal · "
//                 : ""}
//               {details.description}
//             </p>
//           </div>
//         </div>

//         {feeStage && (
//           <div className="border-t border-slate-100 bg-slate-50 px-5 py-3">
//             <button
//               type="button"
//               onClick={() =>
//                 setPromptDialog({
//                   type: "fee",
//                   withdrawal,
//                   stage: feeStage,
//                   key: `${withdrawal.id}:${withdrawal.status}`,
//                 })
//               }
//               disabled={actingId === withdrawal.id}
//               className="flex w-full items-center justify-between gap-3 rounded-lg bg-[#0b3b8c] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#0a3478] disabled:opacity-50"
//             >
//               <span>
//                 View{" "}
//                 {feeStage === "trading_commission"
//                   ? "trading commission"
//                   : "liquidity"}{" "}
//                 fee information
//               </span>
//               <ArrowRight size={16} />
//             </button>
//           </div>
//         )}

//         {regularStep && (
//           <div className="border-t border-slate-100 bg-slate-50 px-5 py-3">
//             <button
//               type="button"
//               onClick={() =>
//                 setPromptDialog({
//                   type: "regular",
//                   withdrawal,
//                   nextStep: regularStep,
//                   key: `${withdrawal.id}:${withdrawal.status}`,
//                 })
//               }
//               className="flex w-full items-center justify-between gap-3 rounded-lg bg-[#0b3b8c] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#0a3478]"
//             >
//               <span>View next-step information</span>
//               <ArrowRight size={16} />
//             </button>
//           </div>
//         )}

//         {nextStep && (
//           <div className="border-t border-slate-100 bg-slate-50 px-5 py-3">
//             <button
//               type="button"
//               onClick={() => navigate(nextStep.path)}
//               className="flex w-full items-center justify-between gap-3 rounded-lg bg-[#0b3b8c] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#0a3478]"
//             >
//               <span>{nextStep.label}</span>
//               <ArrowRight size={16} />
//             </button>
//           </div>
//         )}
//       </article>
//     );
//   };
//   const regularWithdrawals = withdrawals.filter(
//     (withdrawal) => withdrawal.withdrawalType !== "investment_profit",
//   );
//   const investmentWithdrawals = withdrawals.filter(
//     (withdrawal) => withdrawal.withdrawalType === "investment_profit",
//   );
//   const visibleRegularWithdrawals =
//     withdrawalType === "investment_profit" ? [] : regularWithdrawals;
//   const visibleInvestmentWithdrawals =
//     withdrawalType === "normal" ? [] : investmentWithdrawals;
//   const visibleWithdrawalCount =
//     visibleRegularWithdrawals.length + visibleInvestmentWithdrawals.length;
//   const isInvestmentPage = withdrawalType === "investment_profit";

//   return (
//     <div className={`${embedded ? "" : "mx-auto max-w-3xl"} space-y-6`}>
//       {embedded && (
//         <div className="flex items-center justify-between gap-3">
//           <div>
//             <h2 className="text-lg font-bold text-slate-900">
//               {isInvestmentPage ? "Pending Withdrawal" : "Pending Withdrawal "}
//             </h2>
//           </div>
//           <button
//             type="button"
//             onClick={async () => {
//               await loadRequests();
//               await onRequestsChanged?.();
//             }}
//             className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
//           >
//             <RefreshCw size={14} />
//             Refresh
//           </button>
//         </div>
//       )}
//       {/* Error */}
//       {error && (
//         <div
//           role="alert"
//           className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3"
//         >
//           <XCircle size={16} className="mt-0.5 shrink-0 text-rose-600" />
//           <p className="text-sm leading-5 text-rose-800">{error}</p>
//         </div>
//       )}
//       {notice && (
//         <p
//           role="status"
//           className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"
//         >
//           {notice}
//         </p>
//       )}

//       {/* Empty state */}
//       {visibleWithdrawalCount === 0 ? (
//         <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
//           <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-blue-600">
//             <FileText size={24} />
//           </div>
//           <p className="mt-4 text-base font-bold text-slate-900">
//             {isInvestmentPage
//               ? "No investment withdrawal activity yet"
//               : withdrawalType === "normal"
//                 ? "No regular withdrawal activity yet"
//                 : "No withdrawal activity yet"}
//           </p>
//           <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
//             {isInvestmentPage
//               ? "Your investment withdrawal requests will appear here."
//               : withdrawalType === "normal"
//                 ? "Your regular withdrawal requests will appear here."
//                 : "Your regular and investment withdrawal requests will appear here."}
//           </p>
//           <button
//             type="button"
//             onClick={() =>
//               navigate(
//                 isInvestmentPage ? "/investment-withdrawal" : "/withdrawal",
//               )
//             }
//             className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#0b3b8c] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0a3478]"
//           >
//             <ArrowUpFromLine size={16} />
//             {isInvestmentPage
//               ? "Proceed to Investment withdrawal"
//               : "Proceed to Withdrawal"}
//           </button>
//         </div>
//       ) : (
//         <div className="space-y-6">
//           {visibleRegularWithdrawals.length > 0 && (
//             <section className="space-y-3">
//               <h3 className="text-base font-bold text-slate-900">
//                 Regular withdrawal requests
//               </h3>
//               <div className="space-y-4">
//                 {visibleRegularWithdrawals.map(renderWithdrawal)}
//               </div>
//             </section>
//           )}
//           {visibleInvestmentWithdrawals.length > 0 && (
//             <section className="space-y-3">
//               <h3 className="text-base font-bold text-slate-900">
//                 Investment withdrawal requests
//               </h3>
//               <div className="space-y-4">
//                 {visibleInvestmentWithdrawals.map(renderWithdrawal)}
//               </div>
//             </section>
//           )}
//         </div>
//       )}
//       {promptDialog && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
//           <section
//             role="dialog"
//             aria-modal="true"
//             aria-labelledby="withdrawal-step-dialog-title"
//             className="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl"
//           >
//             <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-50 text-[#0b3b8c]">
//               <FileText size={20} />
//             </div>
//             <h2
//               id="withdrawal-step-dialog-title"
//               className="mt-4 text-lg font-bold text-slate-900"
//             >
//               {getPromptDetails(promptDialog.withdrawal, promptDialog).title}
//             </h2>
//             {/* <p className="mt-2 text-sm leading-6 text-slate-600">
//               {getPromptDetails(
//                 promptDialog.withdrawal,
//                 promptDialog,
//               ).description}
//             </p> */}
//             <div className="mt-2 max-h-64 overflow-y-auto pr-1">
//               <p className="text-sm leading-6 text-slate-600">
//                 {
//                   getPromptDetails(promptDialog.withdrawal, promptDialog)
//                     .description
//                 }
//               </p>
//             </div>
//             {promptDialog.type === "fee" && (
//               <label className="mt-4 block text-sm font-medium text-slate-700">
//                 Payment receipt
//                 <input
//                   type="file"
//                   accept="image/jpeg,image/png,image/webp,application/pdf"
//                   onChange={(event) => {
//                     setFeeReceipt(event.target.files?.[0] || null);
//                     setFeeReceiptError("");
//                   }}
//                   className="mt-2 block w-full rounded-lg border border-slate-300 p-2 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-blue-50 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-blue-700"
//                 />
//                 {feeReceiptError && (
//                   <span
//                     role="alert"
//                     className="mt-1 block text-xs text-rose-700"
//                   >
//                     {feeReceiptError}
//                   </span>
//                 )}
//               </label>
//             )}
//             <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
//               <button
//                 type="button"
//                 onClick={dismissPrompt}
//                 className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
//               >
//                 Back
//               </button>
//               <button
//                 type="button"
//                 onClick={continuePrompt}
//                 disabled={
//                   promptDialog.type === "fee" &&
//                   actingId === promptDialog.withdrawal.id
//                 }
//                 className="rounded-lg bg-[#0b3b8c] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#092f70] disabled:opacity-50"
//               >
//                 {promptDialog.type === "fee"
//                   ? actingId === promptDialog.withdrawal.id
//                     ? "Submitting…"
//                     : "I have made payment"
//                   : promptDialog.nextStep.label}
//               </button>
//             </div>
//           </section>
//         </div>
//       )}
//     </div>
//   );
// }

import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Clock3,
  CheckCircle2,
  XCircle,
  ArrowRight,
  FileText,
  Building2,
  Wallet,
  ArrowUpFromLine,
  Loader2,
  RefreshCw,
} from "lucide-react";

import { getMyWithdrawalRequests } from "../services/withdrawalService";
import { confirmInvestmentFeeSimulation } from "../services/investmentService.js";

const MAX_RECEIPT_BYTES = 5 * 1024 * 1024;
const ACCEPTED_RECEIPT_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
];

// Whitelist: statuses that count as "ongoing/pending" and should be shown.
// Anything not in this set (approved, rejected, or unknown) is hidden.
const ONGOING_STATUSES = new Set([
  "pending",
  "awaiting_atm",
  "awaiting_atm_approval",
  "ready_for_withdrawal",
  "awaiting_tax_pin",
  "tax_pin_verified",
  "awaiting_remittance_payment",
  "awaiting_remittance_approval",
  "awaiting_trading_commission_amount",
  "awaiting_trading_commission_payment",
  "awaiting_trading_commission_review",
  "awaiting_liquidity_fee_amount",
  "awaiting_liquidity_fee_payment",
  "awaiting_liquidity_fee_review",
]);

const formatMoney = (amount) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);

const formatDate = (date) => {
  if (!date) return "—";
  return new Date(date).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const statusDetails = {
  pending: {
    label: "Pending",
    description: "Your withdrawal is processing.",
    band: "bg-[#0b3b8c] text-white",
    icon: Clock3,
  },
  awaiting_trading_commission_amount: {
    label: "Commission information",
    description: "Contact Customer Support for trading commission details.",
    band: "bg-[#0b3b8c] text-white",
    icon: Clock3,
  },
  awaiting_trading_commission_payment: {
    label: "Trading commission fee",
    description: "Contact Customer Support for fee details before proceeding.",
    band: "bg-[#0b3b8c] text-white",
    icon: Clock3,
  },
  awaiting_trading_commission_review: {
    label: "Commission payment review",
    description: "Your payment is awaiting review.",
    band: "bg-[#0b3b8c] text-white",
    icon: Clock3,
  },
  awaiting_liquidity_fee_amount: {
    label: "Liquidity fee information",
    description: "Contact Customer Support for liquidity fee details.",
    band: "bg-[#0b3b8c] text-white",
    icon: Clock3,
  },
  awaiting_liquidity_fee_payment: {
    label: "Liquidity fee",
    description: "Contact Customer Support for fee details before proceeding.",
    band: "bg-[#0b3b8c] text-white",
    icon: Clock3,
  },
  awaiting_liquidity_fee_review: {
    label: "Liquidity fee review",
    description: "Your confirmation is awaiting review.",
    band: "bg-[#0b3b8c] text-white",
    icon: Clock3,
  },
  awaiting_atm: {
    label: "Virtual Card application",
    description: "Submit payment receipt for your Virtual Card application.",
    band: "bg-[#0b3b8c] text-white",
    icon: Clock3,
  },
  awaiting_atm_approval: {
    label: "Virtual Card processing",
    description: "Your card application is processing.",
    band: "bg-[#0b3b8c] text-white",
    icon: Clock3,
  },
  ready_for_withdrawal: {
    label: "Virtual Card processed",
    description: "Your Virtual Card has been processed.",
    band: "bg-[#0b3b8c] text-white",
    icon: CheckCircle2,
  },
  awaiting_tax_pin: {
    label: "Tax PIN required",
    description:
      "Your Tax PIN is ready. Enter the six-digit PIN provided by management to continue.",
    band: "bg-[#0b3b8c] text-white",
    icon: FileText,
  },
  tax_pin_verified: {
    label: "Tax PIN verified",
    description: "Continue with withdrawal.",
    band: "bg-[#0b3b8c] text-white",
    icon: CheckCircle2,
  },
  awaiting_remittance_payment: {
    label: "Remittance step",
    description:
      "Review the remittance details and submit the requested payment receipt.",
    band: "bg-[#0b3b8c] text-white",
    icon: FileText,
  },
  awaiting_remittance_approval: {
    label: "Awaiting remittance review",
    description: "Your receipt is awaiting review.",
    band: "bg-[#0b3b8c] text-white",
    icon: Clock3,
  },
  approved: {
    label: "Successful",
    description:
      "This withdrawal was completed after its required payment stages were approved.",
    band: "bg-[#0b3b8c] text-white",
    icon: CheckCircle2,
  },
  rejected: {
    label: "Cancelled",
    description: "This withdrawal request was cancelled.",
    band: "bg-[#0b3b8c] text-white",
    icon: XCircle,
  },
};

function getNextStep(withdrawal) {
  const status = withdrawal.status;

  if (status === "pending") {
    return {
      label: "Apply for Virtual Card",
      path: `/cards?withdrawalId=${encodeURIComponent(withdrawal.id)}`,
    };
  }

  if (
    status === "awaiting_atm" &&
    withdrawal.atmCardRequest?.status === "awaiting_payment" &&
    withdrawal.atmCardRequest?.paymentStatus === "not_submitted"
  ) {
    const requestId =
      withdrawal.atmCardRequest.id || withdrawal.atmCardRequest._id;

    if (requestId) {
      return {
        label: "Submit Virtual Card payment receipt",
        path: `/cards/payment/${encodeURIComponent(requestId)}${
          withdrawal.id
            ? `?withdrawalId=${encodeURIComponent(withdrawal.id)}`
            : ""
        }`,
      };
    }
  }

  if (status === "ready_for_withdrawal") {
    return {
      label: "Proceed with PIN",
      path: `/tax-pin?withdrawalId=${encodeURIComponent(withdrawal.id)}&stage=verify`,
    };
  }

  if (status === "awaiting_tax_pin") {
    return {
      label: "Proceed with PIN",
      path: `/tax-pin?withdrawalId=${encodeURIComponent(withdrawal.id)}&stage=verify`,
    };
  }

  if (["tax_pin_verified", "awaiting_remittance_payment"].includes(status)) {
    return {
      label: "Proceed to remittance",
      path: `/remittance?withdrawalId=${encodeURIComponent(withdrawal.id)}`,
    };
  }

  return null;
}

function getWithdrawalPrompt(withdrawal) {
  if (withdrawal.withdrawalType === "investment_profit") {
    const feeStage =
      withdrawal.status === "awaiting_trading_commission_payment" ||
      withdrawal.status === "awaiting_trading_commission_amount"
        ? "trading_commission"
        : withdrawal.status === "awaiting_liquidity_fee_payment" ||
            withdrawal.status === "awaiting_liquidity_fee_amount"
          ? "liquidity_fee"
          : null;

    if (feeStage) {
      return { type: "fee", stage: feeStage };
    }

    const nextStep = getNextStep(withdrawal);
    return nextStep ? { type: "regular", nextStep } : null;
  }

  const nextStep = getNextStep(withdrawal);
  return nextStep ? { type: "regular", nextStep } : null;
}

function getPromptDetails(withdrawal, prompt) {
  if (prompt.type === "fee") {
    const isTradingCommission = prompt.stage === "trading_commission";

    return {
      title: isTradingCommission ? "Trading commission fee" : "Liquidity fee",
      description: isTradingCommission
        ? "A trading commission fee is required before your investment withdrawal can be processed. This fee covers the commission on the trading profits generated by your investment account and must be settled in full. Your withdrawal will remain on hold until the commission has been paid and verified. To find out the exact amount owed, please contact your trading manager through the in-app chat. Your trading manager will provide the commission details, payment instructions, and confirm once the fee has been received. Once the commission is cleared, your withdrawal will be released for processing. If you have any questions about how the commission is calculated or need help with the payment, reach out to your trading manager or customer support before proceeding."
        : "A liquidity fee is required before your investment withdrawal can be completed. This fee is applied to cover the cost of releasing your invested funds and must be settled in full. Your withdrawal will remain on hold until the liquidity fee has been paid and verified. To find out the exact amount owed, please contact your trading manager through the in-app chat. Your trading manager will provide the liquidity fee details, payment instructions, and confirm once the fee has been received. Once the fee is cleared, your withdrawal will be released for processing. If you have any questions about how the liquidity fee is calculated or need help with the payment, reach out to your trading manager or customer support before proceeding.",
    };
  }

  if (withdrawal.status === "pending") {
    return {
      title: "Virtual Card application required",
      description:
        "You are required to apply for Virtual Card to proceed with withdrawal.",
    };
  }
  if (withdrawal.status === "awaiting_atm") {
    return {
      title: "Virtual Card payment receipt",
      description:
        "Submit the requested Virtual Card payment receipt to continue.",
    };
  }
  if (
    ["ready_for_withdrawal", "awaiting_tax_pin"].includes(withdrawal.status)
  ) {
    return {
      title: "Tax PIN required",
      description:
        "This transaction cannot be completed without a valid six-digit Tax PIN. Contact your account manager to obtain your PIN if you don't already have one. Once you have it, enter it on the transaction confirmation screen to finalize your withdrawal.",
    };
  }
  return {
    title:
      withdrawal.withdrawalType === "investment_profit"
        ? "Investment remittance fee required"
        : "Remittance fee",
    description:
      withdrawal.withdrawalType === "investment_profit"
        ? "You are required to pay a remittance fee for this withdrawal to be completed. The exact amount is shown on the next screen. Pay the fee, then upload a clear photo or PDF of your payment receipt. A remittance fee is the charge for processing the transfer of your withdrawal funds to your destination account, a standard cost applied whenever money is sent. Keep your receipt, you'll need it if there's any dispute about the payment."
        : "Before your withdrawal can be successfully completed, you are required to pay a remittance fee equal to 30% of your total withdrawal amount. This fee is mandatory and must be settled in full. A remittance fee is the charge for processing the transfer of your withdrawal funds to your destination account, a standard cost applied whenever money is sent. Once your remittance payment has been made, please submit your payment receipt through the app so it can be verified by our team. Your withdrawal will only be processed and released after the remittance has been confirmed. If you have any questions about this step or need help calculating the exact amount, please contact customer support before making any payment.",
  };
}

export default function MyRequests({
  embedded = false,
  withdrawalType = "all",
  refreshKey = 0,
  onRequestsChanged,
}) {
  const navigate = useNavigate();

  const [withdrawals, setWithdrawals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [promptDialog, setPromptDialog] = useState(null);
  const [actingId, setActingId] = useState("");
  const [feeReceipt, setFeeReceipt] = useState(null);
  const [feeReceiptError, setFeeReceiptError] = useState("");
  const [dismissedPrompts, setDismissedPrompts] = useState(() => new Set());

  const loadRequests = useCallback(async (showLoading = true) => {
    if (showLoading) setLoading(true);
    setError("");
    try {
      const response = await getMyWithdrawalRequests();
      const nextWithdrawals = response.withdrawals || [];
      setWithdrawals(nextWithdrawals);
      return nextWithdrawals;
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your withdrawal requests.",
      );
      return null;
    } finally {
      if (showLoading) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(loadRequests, 0);
    return () => window.clearTimeout(timer);
  }, [loadRequests, refreshKey]);

  useEffect(() => {
    if (!embedded) return undefined;
    const timer = window.setInterval(async () => {
      const nextWithdrawals = await loadRequests(false);
      if (nextWithdrawals) await onRequestsChanged?.();
    }, 15000);
    return () => window.clearInterval(timer);
  }, [embedded, loadRequests, onRequestsChanged]);

  const promptEligibleWithdrawals = withdrawals.filter((withdrawal) =>
    withdrawalType === "all"
      ? true
      : withdrawalType === "investment_profit"
        ? withdrawal.withdrawalType === "investment_profit"
        : withdrawal.withdrawalType !== "investment_profit",
  );
  const pendingPromptWithdrawal = promptEligibleWithdrawals.find((withdrawal) =>
    getWithdrawalPrompt(withdrawal),
  );
  const pendingPrompt = pendingPromptWithdrawal
    ? getWithdrawalPrompt(pendingPromptWithdrawal)
    : null;
  const pendingPromptKey = pendingPromptWithdrawal
    ? `${pendingPromptWithdrawal.id}:${pendingPromptWithdrawal.status}`
    : "";

  useEffect(() => {
    if (
      !embedded ||
      !pendingPromptWithdrawal ||
      !pendingPrompt ||
      promptDialog ||
      dismissedPrompts.has(pendingPromptKey)
    ) {
      return undefined;
    }
    const timer = window.setTimeout(() => {
      setPromptDialog({
        ...pendingPrompt,
        withdrawal: pendingPromptWithdrawal,
        key: pendingPromptKey,
      });
    }, 0);
    return () => window.clearTimeout(timer);
  }, [
    dismissedPrompts,
    embedded,
    pendingPrompt,
    pendingPromptKey,
    pendingPromptWithdrawal,
    promptDialog,
  ]);

  const confirmFeeStage = async () => {
    if (promptDialog?.type !== "fee") return;
    if (!feeReceipt) {
      setFeeReceiptError("Upload your payment receipt.");
      return;
    }
    if (feeReceipt.size > MAX_RECEIPT_BYTES) {
      setFeeReceiptError("Receipt file must be 5 MB or smaller.");
      return;
    }
    if (!ACCEPTED_RECEIPT_TYPES.includes(feeReceipt.type)) {
      setFeeReceiptError("Use a JPG, PNG, WEBP, or PDF receipt.");
      return;
    }
    setError("");
    setNotice("");
    setFeeReceiptError("");
    setActingId(promptDialog.withdrawal.id);
    try {
      const response = await confirmInvestmentFeeSimulation(
        promptDialog.withdrawal.id,
        promptDialog.stage,
        feeReceipt,
      );
      setNotice(response.message);
      setDismissedPrompts((current) => new Set(current).add(promptDialog.key));
      setPromptDialog(null);
      setFeeReceipt(null);
      await loadRequests();
      await onRequestsChanged?.();
    } catch (err) {
      setFeeReceiptError(
        err.response?.data?.message ||
          "Unable to submit the fee payment receipt.",
      );
    } finally {
      setActingId("");
    }
  };

  const dismissPrompt = () => {
    if (promptDialog?.key) {
      setDismissedPrompts((current) => new Set(current).add(promptDialog.key));
    }
    setPromptDialog(null);
    setFeeReceipt(null);
    setFeeReceiptError("");
  };

  const continuePrompt = () => {
    if (!promptDialog) return;
    if (promptDialog.type === "fee") {
      return confirmFeeStage();
    }

    setDismissedPrompts((current) => new Set(current).add(promptDialog.key));
    setPromptDialog(null);
    navigate(promptDialog.nextStep.path);
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <Loader2 size={36} className="animate-spin text-[#0b3b8c]" />
      </div>
    );
  }

  const renderWithdrawal = (withdrawal) => {
    const details =
      withdrawal.withdrawalType === "investment_profit" &&
      withdrawal.status === "ready_for_withdrawal"
        ? {
            ...statusDetails.ready_for_withdrawal,
            label: "Confirmed",
            description: "Proceed with your valid Tax PIN.",
          }
        : withdrawal.status === "awaiting_atm" &&
            withdrawal.atmCardRequest?.paymentStatus === "awaiting_review"
          ? statusDetails.awaiting_atm_approval
          : statusDetails[withdrawal.status] || {
              label: withdrawal.status || "Processing",
              description: "Check back for the next update.",
              band: "bg-slate-500 text-white",
              icon: Clock3,
            };

    const StatusIcon = details.icon;
    const workflowPrompt = getWithdrawalPrompt(withdrawal);
    const feeStage =
      workflowPrompt?.type === "fee" ? workflowPrompt.stage : null;
    const regularStep =
      workflowPrompt?.type === "regular" ? workflowPrompt.nextStep : null;
    const nextStep =
      withdrawal.withdrawalType === "investment_profit"
        ? getNextStep(withdrawal)
        : null;
    const isBank = withdrawal.method === "bank_transfer";

    return (
      <article
        key={withdrawal.id}
        className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:border-slate-300"
      >
        <div
          className={`flex items-center justify-between gap-3 px-5 py-2.5 ${details.band}`}
        >
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wide">
            <StatusIcon size={14} />
            {details.label}
          </span>
          <span className="text-[11px] font-semibold tabular-nums opacity-90">
            {formatDate(withdrawal.createdAt)}
          </span>
        </div>

        <div className="px-5 py-5">
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-2xl font-bold tracking-tight tabular-nums text-slate-900">
              {formatMoney(withdrawal.amount)}
            </p>
            <p className="flex items-center gap-1.5 text-xs text-slate-500">
              {withdrawal.withdrawalType === "investment_profit" ? (
                <>
                  <Wallet size={12} className="text-slate-400" />
                  Investment profit
                </>
              ) : isBank ? (
                <>
                  <Building2 size={12} className="text-slate-400" />
                  Bank transfer
                </>
              ) : (
                <>
                  <Wallet size={12} className="text-slate-400" />
                  Cryptocurrency
                </>
              )}
            </p>
          </div>

          <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-relaxed text-slate-700">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              {withdrawal.withdrawalType === "investment_profit"
                ? "Investment-profit withdrawal · "
                : ""}
              {details.description}
            </p>
          </div>
        </div>

        {feeStage && (
          <div className="border-t border-slate-100 bg-slate-50 px-5 py-3">
            <button
              type="button"
              onClick={() =>
                setPromptDialog({
                  type: "fee",
                  withdrawal,
                  stage: feeStage,
                  key: `${withdrawal.id}:${withdrawal.status}`,
                })
              }
              disabled={actingId === withdrawal.id}
              className="flex w-full items-center justify-between gap-3 rounded-lg bg-[#0b3b8c] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#0a3478] disabled:opacity-50"
            >
              <span>
                View{" "}
                {feeStage === "trading_commission"
                  ? "trading commission"
                  : "liquidity"}{" "}
                fee information
              </span>
              <ArrowRight size={16} />
            </button>
          </div>
        )}

        {regularStep && (
          <div className="border-t border-slate-100 bg-slate-50 px-5 py-3">
            <button
              type="button"
              onClick={() =>
                setPromptDialog({
                  type: "regular",
                  withdrawal,
                  nextStep: regularStep,
                  key: `${withdrawal.id}:${withdrawal.status}`,
                })
              }
              className="flex w-full items-center justify-between gap-3 rounded-lg bg-[#0b3b8c] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#0a3478]"
            >
              <span>View next-step information</span>
              <ArrowRight size={16} />
            </button>
          </div>
        )}

        {nextStep && (
          <div className="border-t border-slate-100 bg-slate-50 px-5 py-3">
            <button
              type="button"
              onClick={() => navigate(nextStep.path)}
              className="flex w-full items-center justify-between gap-3 rounded-lg bg-[#0b3b8c] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#0a3478]"
            >
              <span>{nextStep.label}</span>
              <ArrowRight size={16} />
            </button>
          </div>
        )}
      </article>
    );
  };

  const regularWithdrawals = withdrawals.filter(
    (withdrawal) => withdrawal.withdrawalType !== "investment_profit",
  );
  const investmentWithdrawals = withdrawals.filter(
    (withdrawal) => withdrawal.withdrawalType === "investment_profit",
  );

  // Show only ongoing/pending withdrawals — hide approved and rejected.
  const visibleRegularWithdrawals =
    withdrawalType === "investment_profit"
      ? []
      : regularWithdrawals.filter((w) => ONGOING_STATUSES.has(w.status));
  const visibleInvestmentWithdrawals =
    withdrawalType === "normal"
      ? []
      : investmentWithdrawals.filter((w) => ONGOING_STATUSES.has(w.status));

  const visibleWithdrawalCount =
    visibleRegularWithdrawals.length + visibleInvestmentWithdrawals.length;
  const isInvestmentPage = withdrawalType === "investment_profit";

  return (
    <div className={`${embedded ? "" : "mx-auto max-w-3xl"} space-y-6`}>
      {embedded && (
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {isInvestmentPage ? "Pending Withdrawal" : "Pending Withdrawal"}
            </h2>
          </div>
        
        </div>
      )}
      {/* Error */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3"
        >
          <XCircle size={16} className="mt-0.5 shrink-0 text-rose-600" />
          <p className="text-sm leading-5 text-rose-800">{error}</p>
        </div>
      )}
      {notice && (
        <p
          role="status"
          className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"
        >
          {notice}
        </p>
      )}

      {/* Empty state */}
      {visibleWithdrawalCount === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-blue-600">
            <FileText size={24} />
          </div>
          <p className="mt-4 text-base font-bold text-slate-900">
            {isInvestmentPage
              ? "No pending investment withdrawals"
              : withdrawalType === "normal"
                ? "No pending withdrawals"
                : "No pending withdrawals"}
          </p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
            {isInvestmentPage
              ? "Pending investment withdrawal requests will appear here while they are in progress."
              : withdrawalType === "normal"
                ? "Pending withdrawal requests will appear here while they are in progress."
                : "Pending withdrawal requests will appear here while they are in progress."}
          </p>
          <button
            type="button"
            onClick={() =>
              navigate(
                isInvestmentPage ? "/investment-withdrawal" : "/withdrawal",
              )
            }
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#0b3b8c] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0a3478]"
          >
            <ArrowUpFromLine size={16} />
            {isInvestmentPage
              ? "Proceed to Investment withdrawal"
              : "Proceed to Withdrawal"}
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {visibleRegularWithdrawals.length > 0 && (
            <section className="space-y-3">

              <div className="space-y-4">
                {visibleRegularWithdrawals.map(renderWithdrawal)}
              </div>
            </section>
          )}
          {visibleInvestmentWithdrawals.length > 0 && (
            <section className="space-y-3">
 
              <div className="space-y-4">
                {visibleInvestmentWithdrawals.map(renderWithdrawal)}
              </div>
            </section>
          )}
        </div>
      )}
      {promptDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="withdrawal-step-dialog-title"
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-50 text-[#0b3b8c]">
              <FileText size={20} />
            </div>
            <h2
              id="withdrawal-step-dialog-title"
              className="mt-4 text-lg font-bold text-slate-900"
            >
              {getPromptDetails(promptDialog.withdrawal, promptDialog).title}
            </h2>
            <div className="mt-2 max-h-64 overflow-y-auto pr-1">
              <p className="text-sm leading-6 text-slate-600">
                {
                  getPromptDetails(promptDialog.withdrawal, promptDialog)
                    .description
                }
              </p>
            </div>
            {promptDialog.type === "fee" && (
              <label className="mt-4 block text-sm font-medium text-slate-700">
                Payment receipt
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,application/pdf"
                  onChange={(event) => {
                    setFeeReceipt(event.target.files?.[0] || null);
                    setFeeReceiptError("");
                  }}
                  className="mt-2 block w-full rounded-lg border border-slate-300 p-2 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-blue-50 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-blue-700"
                />
                {feeReceiptError && (
                  <span
                    role="alert"
                    className="mt-1 block text-xs text-rose-700"
                  >
                    {feeReceiptError}
                  </span>
                )}
              </label>
            )}
            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={dismissPrompt}
                className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Back
              </button>
              <button
                type="button"
                onClick={continuePrompt}
                disabled={
                  promptDialog.type === "fee" &&
                  actingId === promptDialog.withdrawal.id
                }
                className="rounded-lg bg-[#0b3b8c] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#092f70] disabled:opacity-50"
              >
                {promptDialog.type === "fee"
                  ? actingId === promptDialog.withdrawal.id
                    ? "Submitting…"
                    : "I have made payment"
                  : promptDialog.nextStep.label}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}