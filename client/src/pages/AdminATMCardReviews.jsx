import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, XCircle, UserRound, FileText } from "lucide-react";

import PaymentReceipt from "../components/PaymentReceipt";
import {
  getPendingATMCardRequests,
  reviewATMCardRequest,
} from "../services/adminATMCardService";
import ConfirmDialog from "../components/ConfirmDialog";
import DualSpinner from "../components/DualSpinner";

const formatMoney = (amount, currency = "USD") =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);

const formatDate = (date) => {
  if (!date) return "—";
  return new Date(date).toLocaleString("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

export default function AdminATMCardReviews() {
  const [requests, setRequests] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reviewingId, setReviewingId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [pendingReview, setPendingReview] = useState(null);

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getPendingATMCardRequests();
      setRequests(data.atmCardRequests ?? []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load ATM card requests. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  // Keep selection valid as the list changes.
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
      const result = await reviewATMCardRequest(request.id, action);

      setRequests((current) =>
        current.filter((item) => item.id !== request.id),
      );

      setNotice(
        result.message ||
          `ATM card request ${action === "approve" ? "approved" : "rejected"}.`,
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
    (total, request) => total + (Number(request.fee) || 0),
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
              Total fees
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
          <p>{error}</p>
        </div>
      )}
      {notice && (
        <div
          role="status"
          className="flex items-start gap-2.5 border-l-2 border-emerald-500 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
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
                Submitted requests
              </h2>
              <span className="text-xs text-slate-400">
                {requests.length} total
              </span>
            </div>
            <ul className="divide-y divide-slate-200 border-y border-slate-200">
              {requests.map((request) => {
                const isActive = request.id === selectedId;
                const customerName = request.customer
                  ? `${request.customer.firstName || ""} ${request.customer.lastName || ""}`.trim()
                  : "Customer unavailable";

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
                          {customerName}
                        </p>
                        <p className="truncate text-xs text-slate-500">
                          {request.customer?.email || "No email"}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-400 capitalize">
                          {request.brand || "—"} · {request.level || "—"}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="text-sm font-semibold tabular-nums text-slate-900">
                          {formatMoney(request.fee, request.feeCurrency)}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-400">
                          {formatDate(request.paymentSubmittedAt)}
                        </p>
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
              ? "Approve ATM card request?"
              : "Reject ATM card request?"
          }
          message={`Are you sure you want to ${
            pendingReview.action === "approve" ? "approve" : "reject"
          } this ATM card request?`}
          confirmLabel={
            pendingReview.action === "approve"
              ? "Approve request"
              : "Reject request"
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
  const customerName = request.customer
    ? `${request.customer.firstName || ""} ${request.customer.lastName || ""}`.trim()
    : "Customer unavailable";

  return (
    <div className="border border-slate-200 bg-white">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 px-5 py-4">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-slate-100 text-slate-600">
            <UserRound size={15} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-900">
              {customerName}
            </p>
            <p className="text-xs text-slate-500">
              {request.customer?.email || "No email supplied"}
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs uppercase tracking-wider text-slate-500">
            Card fee
          </p>
          <p className="mt-0.5 text-2xl font-semibold tabular-nums tracking-tight text-slate-900">
            {formatMoney(request.fee, request.feeCurrency)}
          </p>
        </div>
      </div>

      {/* Detail grid */}
      <dl className="grid grid-cols-2 gap-x-6 gap-y-4 px-5 py-4 sm:grid-cols-3">
        <Detail label="Card network" value={request.brand || "—"} capitalize />
        <Detail label="Card level" value={request.level || "—"} capitalize />
        <Detail
          label="Daily limit"
          value={
            request.dailyLimit == null
              ? "Not specified"
              : formatMoney(request.dailyLimit, request.currency)
          }
        />
        <Detail label="Cardholder" value={request.cardholderName || "—"} />
        <Detail
          label="Submitted"
          value={formatDate(request.paymentSubmittedAt)}
        />
        <div className="col-span-2 sm:col-span-3">
          <Detail
            label="Billing address"
            value={request.billingAddress || "—"}
          />
        </div>

        {request.withdrawal && (
          <>
            <Detail
              label="Linked withdrawal"
              value={formatMoney(request.withdrawal.amount)}
            />
            <Detail
              label="Withdrawal method"
              value={request.withdrawal.method?.replace("_", " ") || "—"}
              capitalize
            />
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
            endpoint={`/admin/atm-cards/${request.id}/payment-receipt`}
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
          Reject request
        </button>
        <button
          type="button"
          onClick={onApprove}
          disabled={reviewing}
          className="inline-flex items-center justify-center gap-2 rounded-md bg-[#0b3b8c] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#092f70] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {reviewing ? (
            <>
              <DualSpinner
                size={14}
                thickness={2}
                color="#ffffff"
                secondaryColor="rgba(255,255,255,0.45)"
                label="Processing card request"
              />
              Processing…
            </>
          ) : (
            <>
              <CheckCircle2 size={14} aria-hidden="true" />
              Approve request
            </>
          )}
        </button>
      </div>
    </div>
  );
}

function Detail({ label, value, capitalize }) {
  return (
    <div>
      <dt className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">
        {label}
      </dt>
      <dd
        className={`mt-1 break-all text-sm text-slate-800 ${
          capitalize ? "capitalize" : ""
        }`}
      >
        {value}
      </dd>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="space-y-6">
      {/* Centered spinner above the skeleton */}
      <div className="flex flex-col items-center justify-center gap-3 py-6">
        <DualSpinner
          size={36}
          thickness={3}
          label="Loading ATM card requests"
        />
        <p className="text-sm text-slate-500">Loading requests…</p>
      </div>

      {/* Skeleton grid keeps the layout stable while data loads */}
      <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
        <div className="space-y-3 border-y border-slate-200">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="animate-pulse space-y-2 border-b border-slate-200 py-3"
            >
              <div className="h-3 w-32 rounded bg-slate-100" />
              <div className="h-2.5 w-44 rounded bg-slate-100" />
            </div>
          ))}
        </div>
        <div className="animate-pulse border border-slate-200 bg-white">
          <div className="h-20 border-b border-slate-200" />
          <div className="h-32" />
          <div className="h-32 border-t border-slate-200" />
        </div>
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
        New Virtual card requests will appear here.
      </p>
    </div>
  );
}
