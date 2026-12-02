// import { useCallback, useEffect, useState } from "react";
// import { useOutletContext } from "react-router-dom";
// import {
//   Wallet,
//   Clock3,
//   CheckCircle2,
//   XCircle,
//   AlertCircle,
//   RefreshCw,
//   ArrowDownToLine,
//   Building2,
// } from "lucide-react";

// import {
//   getPendingDeposits,
//   reviewDeposit,
// } from "../services/adminDepositService";
// import PaymentReceipt from "../components/PaymentReceipt";
// import ConfirmDialog from "../components/ConfirmDialog";

// const formatMoney = (amount) =>
//   new Intl.NumberFormat("en-US", {
//     style: "currency",
//     currency: "USD",
//     minimumFractionDigits: 2,
//     maximumFractionDigits: 2,
//   }).format(Number(amount) || 0);

// const formatDate = (date) => {
//   if (!date) return "—";
//   return new Date(date).toLocaleString("en-NG", {
//     dateStyle: "medium",
//     timeStyle: "short",
//   });
// };

// export default function AdminDeposits() {
//   const { setAdminPendingCount } = useOutletContext() || {};

//   const [requests, setRequests] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [reviewingId, setReviewingId] = useState("");
//   const [error, setError] = useState("");
//   const [notice, setNotice] = useState("");
//   const [pendingReview, setPendingReview] = useState(null);

//   const loadRequests = useCallback(async () => {
//     setLoading(true);
//     setError("");
//     try {
//       const data = await getPendingDeposits();
//       setRequests(data.deposits ?? []);
//     } catch (err) {
//       setError(
//         err.response?.data?.message ||
//           "Unable to load deposit requests. Please try again.",
//       );
//     } finally {
//       setLoading(false);
//     }
//   }, []);

//   useEffect(() => {
//     loadRequests();
//   }, [loadRequests]);

//   useEffect(() => {
//     if (typeof setAdminPendingCount === "function") {
//       setAdminPendingCount(requests.length);
//     }
//   }, [requests.length, setAdminPendingCount]);

//   const handleReview = (request, action) => {
//     setPendingReview({ request, action });
//   };

//   const confirmReview = async () => {
//     if (!pendingReview) return;
//     const { request, action } = pendingReview;
//     setReviewingId(request.id);
//     setError("");
//     setNotice("");

//     try {
//       const result = await reviewDeposit(
//         request.id,
//         action,
//         action === "approve" ? "Successful" : "Declined",
//       );

//       setRequests((current) =>
//         current.filter((item) => item.id !== request.id),
//       );
//       setNotice(
//         result.message ||
//           `Deposit ${action === "approve" ? "Successful" : "Declined"}.`,
//       );
//     } catch (err) {
//       setError(
//         err.response?.data?.message ||
//           "Unable to review this request. Refresh and try again.",
//       );
//     } finally {
//       setReviewingId("");
//       setPendingReview(null);
//     }
//   };

//   const pendingTotal = requests.reduce(
//     (total, request) => total + (Number(request.amount) || 0),
//     0,
//   );

//   return (
//     <div className="space-y-6">
//       {/* Header */}

//       {/* Feedback */}
//       {error && (
//         <div className="flex items-start gap-2.5 rounded-md border border-rose-200 bg-rose-50 px-3.5 py-2.5">
//           <AlertCircle size={15} className="mt-0.5 shrink-0 text-rose-600" />
//           <p className="text-[12px] leading-5 text-rose-800">{error}</p>
//         </div>
//       )}
//       {notice && (
//         <div className="flex items-start gap-2.5 rounded-md border border-emerald-200 bg-emerald-50 px-3.5 py-2.5">
//           <CheckCircle2
//             size={15}
//             className="mt-0.5 shrink-0 text-emerald-600"
//           />
//           <p className="text-[12px] leading-5 text-emerald-900">{notice}</p>
//         </div>
//       )}

//       {/* Stats */}
//       <section className="grid gap-4 sm:grid-cols-2">
//         <StatCard
//           title="Pending requests"
//           value={requests.length.toString()}
//           icon={Clock3}
//           color="bg-blue-50 text-blue-600"
//         />
//         <StatCard
//           title="Total pending value"
//           value={formatMoney(pendingTotal)}
//           icon={Wallet}
//           color="bg-violet-50 text-violet-600"
//         />
//       </section>

//       {/* List */}
//       <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
//         <div className="border-b border-slate-100 p-5">
//           <h3 className="text-sm font-bold text-slate-900">
//             Pending deposit requests
//           </h3>

//         </div>

//         {requests.length === 0 ? (
//           <EmptyState />
//         ) : (
//           <ul className="divide-y divide-slate-100">
//             {requests.map((request) => (
//               <li key={request.id} className="p-5 sm:p-6">
//                 <div className="flex flex-wrap items-start justify-between gap-4">
//                   <div className="flex items-start gap-3">
//                     <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
//                       <ArrowDownToLine size={18} />
//                     </div>
//                     <div className="min-w-0">
//                       <p className="text-[13px] font-semibold text-slate-900">
//                         {request.user
//                           ? `${request.user.firstName} ${request.user.lastName}`
//                           : "Customer unavailable"}
//                       </p>
//                       <p className="mt-0.5 break-all text-[11.5px] text-slate-500">
//                         {request.user?.email || "No email supplied"}
//                       </p>
//                       <p className="mt-1 text-[11px] text-slate-400">
//                         Account:{" "}
//                         {request.account?.accountNumber || "Unavailable"}
//                       </p>
//                       {request.purpose === "trading_activation" && (
//                         <span className="mt-2 inline-flex rounded-full bg-blue-50 px-2 py-1 text-[10px] font-semibold text-blue-700">
//                           Trading activation deposit
//                         </span>
//                       )}
//                     </div>
//                   </div>

//                   <div className="text-left sm:text-right">

//                     <p className="mt-1 text-xl font-bold tabular-nums tracking-tight text-slate-900">
//                       {formatMoney(request.amount)}
//                     </p>
//                     <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10.5px] font-semibold text-amber-700 ring-1 ring-amber-200">
//                       <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
//                       Pending review
//                     </span>
//                   </div>
//                 </div>

//                 <div className="mt-4 grid gap-3 rounded-xl border border-slate-100 bg-slate-50/60 p-4 sm:grid-cols-2">
//                   <Detail
//                     label="Payment method"
//                     value={request.method?.replace(/_/g, " ") || "Unknown"}
//                     capitalize
//                   />
//                   <Detail
//                     label="Submitted"
//                     value={formatDate(request.createdAt)}
//                   />

//                   {request.method === "crypto" && (
//                     <>
//                       <Detail
//                         label="Asset"
//                         value={request.asset || "Not supplied"}
//                       />
//                       <Detail
//                         label="Network"
//                         value={request.network || "Not supplied"}
//                       />
//                       <div className="sm:col-span-2">
//                         <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
//                           Transaction hash
//                         </p>
//                         <p className="mt-1 break-all font-mono text-[11.5px] text-slate-700">
//                           {request.transactionHash || "Not supplied"}
//                         </p>
//                       </div>
//                     </>
//                   )}

//                   {request.method === "bank_transfer" && (
//                     <div className="sm:col-span-2">
//                       <p className="flex items-center gap-1.5 text-[11.5px] text-slate-600">
//                         <Building2 size={12} className="text-slate-400" />
//                         Bank transfer request
//                       </p>
//                     </div>
//                   )}

//                   <div className="sm:col-span-2">
//                     <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
//                       Deposit receipt
//                     </p>
//                     {request.paymentReceiptFileName ? (
//                       <PaymentReceipt
//                         endpoint={`/admin/deposits/${request.id}/payment-receipt`}
//                         fileName={request.paymentReceiptFileName}
//                         contentType={request.paymentReceiptContentType}
//                       />
//                     ) : (
//                       <p className="mt-2 text-[12.5px] text-slate-500">
//                         No receipt uploaded.
//                       </p>
//                     )}
//                   </div>
//                 </div>

//                 <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-end">
//                   <button
//                     type="button"
//                     onClick={() => handleReview(request, "reject")}
//                     disabled={reviewingId === request.id}
//                     className="flex items-center justify-center gap-2 rounded-md border border-gray-300 bg-white px-4 py-2.5 text-[12.5px] font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
//                   >
//                     <XCircle size={14} />
//                     Decline
//                   </button>
//                   <button
//                     type="button"
//                     onClick={() => handleReview(request, "approve")}
//                     disabled={reviewingId === request.id}
//                     className="flex items-center justify-center gap-2 rounded-md bg-[#0b3b8c] px-5 py-2.5 text-[12.5px] font-semibold text-white transition hover:bg-[#092f70] disabled:cursor-not-allowed disabled:opacity-60"
//                   >
//                     <CheckCircle2 size={14} />
//                     {reviewingId === request.id
//                       ? "Processing…"
//                       : "Approve"}
//                   </button>
//                 </div>
//               </li>
//             ))}
//           </ul>
//         )}
//       </section>
//       {pendingReview && (
//         <ConfirmDialog
//           title={
//             pendingReview.action === "approve"
//               ? "Approve deposit?"
//               : "Decline deposit?"
//           }
//           message={`Are you sure you want to ${
//             pendingReview.action === "approve" ? "approve" : "decline"
//           } this  deposit of ${formatMoney(
//             pendingReview.request.amount,
//           )}?`}
//           confirmLabel={
//             pendingReview.action === "approve"
//               ? "Approve deposit"
//               : "Decline deposit"
//           }
//           busy={reviewingId === pendingReview.request.id}
//           busyLabel="Processing…"
//           variant={pendingReview.action === "approve" ? "primary" : "danger"}
//           onCancel={() => setPendingReview(null)}
//           onConfirm={confirmReview}
//         />
//       )}
//     </div>
//   );
// }

// function StatCard({ title, value, description, icon: Icon, color }) {
//   return (
//     <div className="rounded-2xl  bg-white p-5 shadow-sm transition hover:shadow-md">
//       <div className="flex items-start justify-between gap-3">
//         <div className="min-w-0">
//           <p className="text-xs font-medium text-slate-500">{title}</p>
//           <h3 className="mt-2 break-words text-2xl font-bold tracking-tight tabular-nums text-slate-900">
//             {value}
//           </h3>
//           <p className="mt-1 text-[11px] text-slate-400">{description}</p>
//         </div>
//         <div className={`shrink-0 rounded-xl p-2.5 ${color}`}>
//           <Icon size={19} />
//         </div>
//       </div>
//     </div>
//   );
// }

// function Detail({ label, value, capitalize }) {
//   return (
//     <div>
//       <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
//         {label}
//       </p>
//       <p
//         className={`mt-1 text-[12.5px] text-slate-800 ${
//           capitalize ? "capitalize" : ""
//         }`}
//       >
//         {value}
//       </p>
//     </div>
//   );
// }

// function EmptyState() {
//   return (
//     <div className="px-6 py-12 text-center">
//       <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-gray-400">
//         <CheckCircle2 size={22} />
//       </div>
//       <p className="mt-3 text-[13px] font-semibold text-slate-900">
//         No pending requests
//       </p>
//       <p className="mt-1 text-[12px] text-slate-500">
//         New customer deposit requests will appear here.
//       </p>
//     </div>
//   );
// }

import { useCallback, useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  CheckCircle2,
  XCircle,
  AlertCircle,
  ArrowDownToLine,
  Building2,
  FileText,
} from "lucide-react";

import {
  getPendingDeposits,
  reviewDeposit,
} from "../services/adminDepositService";
import PaymentReceipt from "../components/PaymentReceipt";
import ConfirmDialog from "../components/ConfirmDialog";

const formatMoney = (amount) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);

const formatDate = (date) => {
  if (!date) return "—";
  return new Date(date).toLocaleString("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

export default function AdminDeposits() {
  const { setAdminPendingCount } = useOutletContext() || {};

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewingId, setReviewingId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [pendingReview, setPendingReview] = useState(null);
  const [selectedId, setSelectedId] = useState(null);

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getPendingDeposits();
      setRequests(data.deposits ?? []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load deposit requests. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  useEffect(() => {
    if (typeof setAdminPendingCount === "function") {
      setAdminPendingCount(requests.length);
    }
  }, [requests.length, setAdminPendingCount]);

  // Auto-select first request when list loads or changes.
  useEffect(() => {
    if (requests.length === 0) {
      setSelectedId(null);
      return;
    }
    if (!requests.some((r) => r.id === selectedId)) {
      setSelectedId(requests[0].id);
    }
  }, [requests, selectedId]);

  const selectedRequest = requests.find((r) => r.id === selectedId) || null;

  const handleReview = (request, action) => {
    setPendingReview({ request, action });
  };

  const confirmReview = async () => {
    if (!pendingReview) return;
    const { request, action } = pendingReview;
    setReviewingId(request.id);
    setError("");
    setNotice("");

    try {
      const result = await reviewDeposit(request.id, action);

      setRequests((current) =>
        current.filter((item) => item.id !== request.id),
      );
      setNotice(
        result.message ||
          `Deposit ${action === "approve" ? "Successful" : "Declined"}.`,
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to review this request. Refresh and try again.",
      );
    } finally {
      setReviewingId("");
      setPendingReview(null);
    }
  };

  const pendingTotal = requests.reduce(
    (total, request) => total + (Number(request.amount) || 0),
    0,
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
 
        <div className="flex items-center gap-6 text-xs">
          <div>
            <p className="uppercase tracking-wider text-slate-500">Pending</p>
            <p className="mt-1 text-lg font-semibold tabular-nums text-slate-900">
              {loading ? "—" : requests.length}
            </p>
          </div>
          <div>
            <p className="uppercase tracking-wider text-slate-500">
              Total value
            </p>
            <p className="mt-1 text-lg font-semibold tabular-nums text-slate-900">
              {loading ? "—" : formatMoney(pendingTotal)}
            </p>
          </div>
        </div>
      </div>

      {/* Feedback */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 border-l-2 border-rose-500 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          <AlertCircle
            size={15}
            className="mt-0.5 shrink-0"
            aria-hidden="true"
          />
          <p>{error}</p>
        </div>
      )}
      {notice && (
        <div
          role="status"
          className="flex items-start gap-2.5 border-l-2 border-emerald-500 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          <CheckCircle2
            size={15}
            className="mt-0.5 shrink-0"
            aria-hidden="true"
          />
          <p>{notice}</p>
        </div>
      )}

      {loading ? (
        <LoadingState />
      ) : requests.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
          {/* Left: list */}
          <aside>
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Pending requests
              </h2>
              <span className="text-xs text-slate-400">
                {requests.length} total
              </span>
            </div>
            <ul className="divide-y divide-slate-200 border-y border-slate-200">
              {requests.map((request) => {
                const isActive = request.id === selectedId;
                return (
                  <li key={request.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(request.id)}
                      aria-current={isActive ? "true" : undefined}
                      className={`flex w-full items-start justify-between gap-3 py-3 text-left transition-colors ${
                        isActive ? "bg-slate-50" : "hover:bg-slate-50/60"
                      }`}
                    >
                      <div className="min-w-0 flex-1 pl-1">
                        <p className="truncate text-sm font-medium text-slate-900">
                          {request.user
                            ? `${request.user.firstName} ${request.user.lastName}`
                            : "Customer unavailable"}
                        </p>
                        <p className="truncate text-xs text-slate-500">
                          {request.user?.email || "No email"}
                        </p>
                        <p className="mt-1 text-[11px] text-slate-400">
                          {formatDate(request.createdAt)}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="text-sm font-semibold tabular-nums text-slate-900">
                          {formatMoney(request.amount)}
                        </p>
                        {request.purpose === "trading_activation" && (
                          <span className="mt-1 inline-block rounded bg-blue-50 px-1.5 py-0.5 text-[9.5px] font-semibold uppercase tracking-wider text-blue-700">
                            Trading
                          </span>
                        )}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </aside>

          {/* Right: detail panel */}
          <section className="min-w-0">
            {selectedRequest ? (
              <RequestDetail
                request={selectedRequest}
                reviewing={reviewingId === selectedRequest.id}
                onApprove={() => handleReview(selectedRequest, "approve")}
                onReject={() => handleReview(selectedRequest, "reject")}
              />
            ) : (
              <p className="text-sm text-slate-500">
                Select a request to review.
              </p>
            )}
          </section>
        </div>
      )}

      {pendingReview && (
        <ConfirmDialog
          title={
            pendingReview.action === "approve"
              ? "Approve deposit?"
              : "Decline deposit?"
          }
          message={`Are you sure you want to ${
            pendingReview.action === "approve" ? "approve" : "decline"
          } this deposit of ${formatMoney(pendingReview.request.amount)}?`}
          confirmLabel={
            pendingReview.action === "approve"
              ? "Approve deposit"
              : "Decline deposit"
          }
          busy={reviewingId === pendingReview.request.id}
          busyLabel="Processing…"
          variant={pendingReview.action === "approve" ? "primary" : "danger"}
          onCancel={() => setPendingReview(null)}
          onConfirm={confirmReview}
        />
      )}
    </div>
  );
}

function RequestDetail({ request, reviewing, onApprove, onReject }) {
  return (
    <div className="border border-slate-200 bg-white">
      {/* Detail header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 px-5 py-4">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-slate-100 text-slate-600">
            <ArrowDownToLine size={15} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-900">
              {request.user
                ? `${request.user.firstName} ${request.user.lastName}`
                : "Customer unavailable"}
            </p>
            <p className="text-xs text-slate-500">
              {request.user?.email || "No email supplied"}
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs uppercase tracking-wider text-slate-500">
            Amount
          </p>
          <p className="mt-0.5 text-2xl font-semibold tabular-nums tracking-tight text-slate-900">
            {formatMoney(request.amount)}
          </p>
        </div>
      </div>

      {/* Detail grid */}
      <dl className="grid grid-cols-2 gap-x-6 gap-y-4 px-5 py-4 sm:grid-cols-3">
        <Detail
          label="Payment method"
          value={request.method?.replace(/_/g, " ") || "Unknown"}
          capitalize
        />
        <Detail label="Submitted" value={formatDate(request.createdAt)} />
        <Detail
          label="Account"
          value={request.account?.accountNumber || "Unavailable"}
          mono
        />
        <Detail label="Sender name" value={request.senderName || "—"} />
        {request.method === "crypto" && (
          <>
            <Detail label="Asset" value={request.asset || "—"} />
            <Detail label="Network" value={request.network || "—"} />
            <Detail
              label="Sender wallet"
              value={request.senderWalletName || "Not supplied"}
            />
            <div className="col-span-2 sm:col-span-3">
              <Detail
                label="Sender wallet address"
                value={request.senderWalletAddress || "Not supplied"}
                mono
              />
            </div>
            <div className="col-span-2 sm:col-span-3">
              <Detail
                label="Transaction hash"
                value={request.transactionHash || "Not supplied"}
                mono
              />
            </div>
          </>
        )}
        {request.method === "bank_transfer" && (
          <>
            <Detail label="Sender bank" value={request.senderBankName || "—"} />
            <Detail
              label="Sender account"
              value={request.senderAccountNumber || "—"}
              mono
            />
            <div className="col-span-2 sm:col-span-3">
              <p className="flex items-center gap-1.5 text-xs text-slate-500">
                <Building2 size={12} aria-hidden="true" />
                Bank transfer request
              </p>
            </div>
          </>
        )}
      </dl>

      {/* Receipt */}
      <div className="border-t border-slate-200 px-5 py-4">
        <div className="mb-2 flex items-center gap-2">
          <FileText size={13} className="text-slate-400" aria-hidden="true" />
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Payment receipt
          </p>
        </div>
        {request.paymentReceiptFileName ? (
          <PaymentReceipt
            endpoint={`/admin/deposits/${request.id}/payment-receipt`}
            fileName={request.paymentReceiptFileName}
            contentType={request.paymentReceiptContentType}
          />
        ) : (
          <p className="text-sm text-slate-500">No receipt uploaded.</p>
        )}
      </div>

      {/* Actions */}
      <div className="flex flex-col-reverse gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3.5 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onReject}
          disabled={reviewing}
          className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <XCircle size={14} aria-hidden="true" />
          Decline
        </button>
        <button
          type="button"
          onClick={onApprove}
          disabled={reviewing}
          className="inline-flex items-center justify-center gap-2 rounded-md bg-[#0b3b8c] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#092f70] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <CheckCircle2 size={14} aria-hidden="true" />
          {reviewing ? "Processing…" : "Approve"}
        </button>
      </div>
    </div>
  );
}

function Detail({ label, value, capitalize, mono }) {
  return (
    <div>
      <dt className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">
        {label}
      </dt>
      <dd
        className={`mt-1 break-all text-sm text-slate-800 ${
          capitalize ? "capitalize" : ""
        } ${mono ? "font-mono text-xs" : ""}`}
      >
        {value}
      </dd>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
      <div className="space-y-3">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="animate-pulse space-y-2 border-b border-slate-200 py-3"
          >
            <div className="h-3 w-32 rounded bg-slate-100" />
            <div className="h-2.5 w-40 rounded bg-slate-100" />
          </div>
        ))}
      </div>
      <div className="animate-pulse border border-slate-200 bg-white">
        <div className="h-20 border-b border-slate-200" />
        <div className="h-32" />
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="border border-slate-200 bg-white px-6 py-16 text-center">
      <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
        <CheckCircle2 size={20} aria-hidden="true" />
      </div>
      <p className="mt-3 text-sm font-medium text-slate-900">All caught up</p>
      <p className="mt-1 text-xs text-slate-500">
        New customer deposit requests will appear here.
      </p>
    </div>
  );
}