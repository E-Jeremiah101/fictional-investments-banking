import { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ClipboardCheck,
  UserRound,
  Wallet,
  Clock3,
} from "lucide-react";

import PaymentReceipt from "../components/PaymentReceipt";
import {
  getPendingRemittanceRequests,
  reviewRemittanceRequest,
} from "../services/adminRemittanceService";
import ConfirmDialog from "../components/ConfirmDialog";
import DualSpinner from "../components/DualSpinner";

const formatUSD = (cents) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(cents || 0) / 100);

const formatDate = (date) => {
  if (!date) return "—";
  return new Date(date).toLocaleString("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

export default function AdminRemittances() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewingId, setReviewingId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [pendingReview, setPendingReview] = useState(null);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getPendingRemittanceRequests();
      setRequests(response.requests || response.remittances || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load pending remittance requests.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleReview = (requestId, decision, withdrawalType) => {
    setError("");
    setSuccess("");
    setPendingReview({ requestId, decision, withdrawalType });
  };

  const confirmReview = async () => {
    if (!pendingReview) return;
    const { requestId, decision } = pendingReview;
    try {
      setReviewingId(requestId);

      const response = await reviewRemittanceRequest(requestId, {
        decision,
      });

      setSuccess(
        response.message ||
          `Simulation request ${decision === "approve" ? "approved" : "rejected"}.`,
      );

      setRequests((previous) =>
        previous.filter((request) => request._id !== requestId),
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to review this remittance request.",
      );
    } finally {
      setReviewingId("");
      setPendingReview(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Feedback */}
      {error && (
        <div className="flex items-start gap-2.5 rounded-md border border-rose-200 bg-rose-50 px-3.5 py-2.5">
          <AlertCircle size={15} className="mt-0.5 shrink-0 text-rose-600" />
          <p className="text-[12px] leading-5 text-rose-800">{error}</p>
        </div>
      )}
      {success && (
        <div className="flex items-start gap-2.5 rounded-md border border-emerald-200 bg-emerald-50 px-3.5 py-2.5">
          <CheckCircle2
            size={15}
            className="mt-0.5 shrink-0 text-emerald-600"
          />
          <p className="text-[12px] leading-5 text-emerald-900">{success}</p>
        </div>
      )}

      {/* Content */}
      {loading ? (
        <LoadingState />
      ) : requests.length === 0 ? (
        <EmptyState />
      ) : (
        <ul className="space-y-4">
          {requests.map((request) => {
            const withdrawal = request.withdrawalRequest || {};
            const user = request.user || {};
            const isReviewing = reviewingId === request._id;
            const isInvestment =
              withdrawal.withdrawalType === "investment_profit";

            return (
              <li
                key={request._id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                {/* Top row */}
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 p-5">
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 ring-1 ring-amber-200">
                      <Clock3 size={11} />
                      Awaiting review
                    </span>
                    <p className="mt-2 break-all font-mono text-[11.5px] text-slate-500">
                      Request · {String(request._id).slice(-12)}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      Submitted {formatDate(request.paymentSubmittedAt)}
                    </p>
                  </div>

                  <div className="text-left sm:text-right">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Remittance fee
                    </p>
                    <p className="mt-1 text-xl font-bold tabular-nums tracking-tight text-amber-700">
                      {formatUSD(request.feeCents)}
                    </p>
                  </div>
                </div>

                {/* Info grid */}
                <div className="grid gap-3 p-5 md:grid-cols-2">
                  <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-4">
                    <div className="mb-2 flex items-center gap-2 text-slate-500">
                      <UserRound size={14} />
                      <h3 className="text-[11px] font-bold uppercase tracking-wider">
                        Customer
                      </h3>
                    </div>
                    <p className="text-[13px] font-semibold text-slate-900">
                      {user.firstName || ""} {user.lastName || ""}
                    </p>
                    <p className="mt-0.5 break-all text-[12px] text-slate-500">
                      {user.email || "Email unavailable"}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-4">
                    <div className="mb-2 flex items-center gap-2 text-slate-500">
                      <Wallet size={14} />
                      <h3 className="text-[11px] font-bold uppercase tracking-wider">
                        {isInvestment ? "Investment withdrawal" : "Withdrawal"}
                      </h3>
                    </div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Amount
                    </p>
                    <p className="mt-1 text-[13px] font-semibold tabular-nums text-slate-900">
                      {formatUSD(withdrawal.amountCents)}
                    </p>
                    <p className="mt-2 text-[11px] text-slate-500">
                      Method:{" "}
                      <span className="font-medium capitalize text-slate-700">
                        {withdrawal.method?.replace(/_/g, " ") ||
                          "Not specified"}
                      </span>
                    </p>
                  </div>
                </div>

                {/* Evidence */}
                <div className="mx-5 mb-5 rounded-xl border border-slate-100 bg-slate-50/60 p-4">
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Submitted payment receipt
                  </h3>

                  <div className="mt-3">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Payment receipt
                    </p>
                    {request.paymentReceiptFileName ? (
                      <PaymentReceipt
                        endpoint={`/admin/remittances/${request._id}/payment-receipt`}
                        fileName={request.paymentReceiptFileName}
                        contentType={request.paymentReceiptContentType}
                      />
                    ) : (
                      <p className="mt-2 text-sm text-slate-500">
                        No receipt uploaded.
                      </p>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col gap-2 border-t border-slate-100 bg-slate-50/40 px-5 py-4 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      handleReview(
                        request._id,
                        "reject",
                        withdrawal.withdrawalType,
                      )
                    }
                    disabled={isReviewing}
                    className="flex items-center justify-center gap-2 rounded-md border border-gray-300 bg-white px-4 py-2.5 text-[12.5px] font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isInvestment ? "Decline investment withdrawal" : "Decline"}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleReview(
                        request._id,
                        "approve",
                        withdrawal.withdrawalType,
                      )
                    }
                    disabled={isReviewing}
                    className="flex items-center justify-center gap-2 rounded-md bg-[#0b3b8c] px-5 py-2.5 text-[12.5px] font-semibold text-white transition hover:bg-[#092f70] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isReviewing ? (
                      <>
                        <DualSpinner
                          size={14}
                          thickness={2}
                          color="#ffffff"
                          secondaryColor="rgba(255,255,255,0.45)"
                          label="Processing remittance review"
                        />
                        Processing…
                      </>
                    ) : isInvestment ? (
                      "Accept investment withdrawal"
                    ) : (
                      "Approve"
                    )}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {pendingReview && (
        <ConfirmDialog
          title={
            pendingReview.withdrawalType === "investment_profit"
              ? pendingReview.decision === "approve"
                ? "Accept investment withdrawal?"
                : "Decline investment withdrawal?"
              : pendingReview.decision === "approve"
                ? "Approve request?"
                : "Reject request?"
          }
          message={
            pendingReview.withdrawalType === "investment_profit"
              ? pendingReview.decision === "approve"
                ? "Accepting the remittance receipt completes the investment withdrawal. Continue?"
                : "Declining the remittance receipt will reject the investment withdrawal. Continue?"
              : pendingReview.decision === "approve"
                ? "Approving this request will complete the withdrawal. Continue?"
                : "Are you sure you want to decline this request?"
          }
          confirmLabel={
            pendingReview.withdrawalType === "investment_profit"
              ? pendingReview.decision === "approve"
                ? "Accept withdrawal"
                : "Decline withdrawal"
              : pendingReview.decision === "approve"
                ? "Approve request"
                : "Reject request"
          }
          busy={reviewingId === pendingReview.requestId}
          busyLabel="Processing…"
          variant={pendingReview.decision === "approve" ? "primary" : "danger"}
          onCancel={() => setPendingReview(null)}
          onConfirm={confirmReview}
        />
      )}
    </div>
  );
}

function LoadingState() {
  return (
    <div className="space-y-4">
      <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white py-14">
        <DualSpinner
          size={36}
          thickness={3}
          label="Loading remittance requests"
        />
        <p className="text-[12px] text-slate-500">Loading requests…</p>
      </div>

      {/* Skeleton cards to keep layout stable */}
      {[0, 1].map((i) => (
        <div
          key={i}
          className="animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="h-4 w-28 rounded-full bg-slate-100" />
              <div className="h-3 w-40 rounded bg-slate-100" />
              <div className="h-2.5 w-32 rounded bg-slate-100" />
            </div>
            <div className="h-6 w-20 rounded bg-slate-100" />
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <div className="h-24 rounded-xl bg-slate-100" />
            <div className="h-24 rounded-xl bg-slate-100" />
          </div>
        </div>
      ))}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-gray-400">
        <ClipboardCheck size={22} />
      </div>
      <p className="mt-3 text-[13px] font-semibold text-slate-900">
        No pending reviews
      </p>
      <p className="mx-auto mt-1 max-w-sm text-[12px] leading-5 text-slate-500">
        There are currently no remittance requests awaiting review.
      </p>
    </div>
  );
}
