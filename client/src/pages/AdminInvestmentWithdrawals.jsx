import { useCallback, useEffect, useState } from "react";
import { FileText, CheckCircle2 } from "lucide-react";
import {
  getAdminInvestmentWithdrawals,
  reviewAdminInvestmentFee,
} from "../services/investmentService.js";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import PaymentReceipt from "../components/PaymentReceipt.jsx";
import DualSpinner from "../components/DualSpinner";

const formatMoney = (amount) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(Number(amount) || 0);

const formatStage = (stage) =>
  stage === "trading_commission" ? "Trading commission" : "Liquidity fee";

export default function AdminInvestmentWithdrawals() {
  const [withdrawals, setWithdrawals] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [pendingReview, setPendingReview] = useState(null);

  const loadWithdrawals = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAdminInvestmentWithdrawals();
      setWithdrawals(data);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load investment withdrawal requests.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(loadWithdrawals, 0);
    return () => window.clearTimeout(timer);
  }, [loadWithdrawals]);

  // Keep the selection valid as the list changes.
  useEffect(() => {
    if (withdrawals.length === 0) {
      setSelectedId(null);
      return;
    }
    if (!withdrawals.some((w) => w.id === selectedId)) {
      setSelectedId(withdrawals[0].id);
    }
  }, [withdrawals, selectedId]);

  const selectedWithdrawal =
    withdrawals.find((w) => w.id === selectedId) || null;

  const handleReviewFee = async () => {
    if (!pendingReview) return;
    const { withdrawal, stage, action } = pendingReview;
    setBusyId(withdrawal.id);
    setError("");
    setNotice("");
    try {
      const response = await reviewAdminInvestmentFee(
        withdrawal.id,
        stage,
        action,
      );
      setNotice(response.message);
      await loadWithdrawals();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to review the fee receipt.",
      );
    } finally {
      setBusyId("");
      setPendingReview(null);
    }
  };

  return (
    <div className="space-y-6">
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
      ) : withdrawals.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
          {/* Left: list */}
          <aside>
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Awaiting review
              </h3>
              <span className="text-xs text-slate-400">
                {withdrawals.length} total
              </span>
            </div>
            <ul className="divide-y divide-slate-200 border-y border-slate-200">
              {withdrawals.map((withdrawal) => {
                const stage = withdrawal.status.includes("trading_commission")
                  ? "trading_commission"
                  : withdrawal.status.includes("liquidity_fee")
                    ? "liquidity_fee"
                    : null;
                const isActive = withdrawal.id === selectedId;

                return (
                  <li key={withdrawal.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(withdrawal.id)}
                      aria-current={isActive ? "true" : undefined}
                      className={`flex w-full items-start justify-between gap-3 py-3 text-left transition-colors ${
                        isActive ? "bg-slate-50" : "hover:bg-slate-50/60"
                      }`}
                    >
                      <div className="min-w-0 flex-1 pl-1">
                        <p className="truncate text-sm font-medium text-slate-900">
                          {withdrawal.customer?.name || "Customer"}
                        </p>
                        <p className="truncate text-xs text-slate-500">
                          {withdrawal.customer?.email || "No email"}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-400">
                          {stage ? formatStage(stage) : "—"}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="text-sm font-semibold tabular-nums text-slate-900">
                          {formatMoney(withdrawal.amount)}
                        </p>
                        <span className="mt-1 inline-block rounded bg-amber-50 px-1.5 py-0.5 text-[9.5px] font-semibold uppercase tracking-wider text-amber-700">
                          Review
                        </span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </aside>

          {/* Right: detail panel */}
          <section className="min-w-0">
            {selectedWithdrawal ? (
              <WithdrawalDetail
                withdrawal={selectedWithdrawal}
                busy={busyId === selectedWithdrawal.id}
                onApprove={(stage) =>
                  setPendingReview({
                    withdrawal: selectedWithdrawal,
                    stage,
                    action: "approve",
                  })
                }
                onReject={(stage) =>
                  setPendingReview({
                    withdrawal: selectedWithdrawal,
                    stage,
                    action: "reject",
                  })
                }
              />
            ) : (
              <p className="text-sm text-slate-500">
                Select a withdrawal to review.
              </p>
            )}
          </section>
        </div>
      )}

      {pendingReview && (
        <ConfirmDialog
          title={
            pendingReview.action === "approve"
              ? "Accept fee payment?"
              : "Decline fee payment?"
          }
          message={
            pendingReview.action === "approve"
              ? `Accepting this ${pendingReview.stage.replace(/_/g, " ")} receipt will advance the customer's investment withdrawal to the next stage. Continue?`
              : `Declining this ${pendingReview.stage.replace(/_/g, " ")} receipt will reject the investment withdrawal and release its reserved earnings. Continue?`
          }
          confirmLabel={
            pendingReview.action === "approve"
              ? "Accept payment"
              : "Decline payment"
          }
          busy={busyId === pendingReview.withdrawal.id}
          busyLabel="Processing…"
          variant={pendingReview.action === "approve" ? "primary" : "danger"}
          onCancel={() => setPendingReview(null)}
          onConfirm={handleReviewFee}
        />
      )}
    </div>
  );
}

function WithdrawalDetail({ withdrawal, busy, onApprove, onReject }) {
  const stage = withdrawal.status.includes("trading_commission")
    ? "trading_commission"
    : withdrawal.status.includes("liquidity_fee")
      ? "liquidity_fee"
      : null;
  const reviewPending = withdrawal.status.endsWith("_review");
  const hasReceipt = Boolean(withdrawal.receipt?.fileName);

  return (
    <div className="border border-slate-200 bg-white">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 px-5 py-4">
        <div>
          <p className="text-sm font-semibold text-slate-900">
            {withdrawal.customer?.name || "Customer"}
          </p>
          <p className="text-xs text-slate-500">
            {withdrawal.customer?.email || "No email supplied"}
          </p>
          {stage && (
            <p className="mt-1 text-xs text-slate-500">
              {formatStage(stage)} fee ·{" "}
              {reviewPending ? "Awaiting review" : "Submitted"}
            </p>
          )}
        </div>
        <div className="text-right">
          <p className="text-xs uppercase tracking-wider text-slate-500">
            Withdrawal amount
          </p>
          <p className="mt-0.5 text-2xl font-semibold tabular-nums tracking-tight text-slate-900">
            {formatMoney(withdrawal.amount)}
          </p>
        </div>
      </div>

      {/* Receipt */}
      <div className="border-b border-slate-200 px-5 py-4">
        <div className="mb-2 flex items-center gap-2">
          <FileText size={13} className="text-slate-400" aria-hidden="true" />
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Submitted payment receipt
          </p>
        </div>
        {hasReceipt ? (
          <PaymentReceipt
            endpoint={`/admin/investments/withdrawals/${withdrawal.id}/fee-receipt/${stage}`}
            fileName={withdrawal.receipt.fileName}
            contentType={withdrawal.receipt.contentType}
          />
        ) : (
          <p className="text-sm text-rose-700">
            No receipt is available. Do not approve this payment.
          </p>
        )}
      </div>

      {/* Actions */}
      {stage && reviewPending && (
        <div className="flex flex-col-reverse gap-2 bg-slate-50 px-5 py-3.5 sm:flex-row sm:justify-end">
          <button
            type="button"
            disabled={busy}
            onClick={() => onReject(stage)}
            className="inline-flex items-center justify-center rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Decline
          </button>
          <button
            type="button"
            disabled={busy || !hasReceipt}
            onClick={() => onApprove(stage)}
            className="inline-flex items-center justify-center gap-2 rounded-md bg-[#0b3b8c] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#092f70] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy ? (
              <>
                <DualSpinner
                  size={14}
                  thickness={2}
                  color="#ffffff"
                  secondaryColor="rgba(255,255,255,0.45)"
                  label="Processing fee review"
                />
                Processing…
              </>
            ) : (
              <>
                <CheckCircle2 size={14} aria-hidden="true" />
                Accept payment
              </>
            )}
          </button>
        </div>
      )}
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
          label="Loading investment withdrawals"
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
          <div className="h-40" />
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
        No investment withdrawal requests are awaiting review.
      </p>
    </div>
  );
}
