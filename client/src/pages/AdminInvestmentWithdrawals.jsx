import { useCallback, useEffect, useState } from "react";
import {
  getAdminInvestmentWithdrawals,
  reviewAdminInvestmentFee,
} from "../services/investmentService.js";

const formatMoney = (amount) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(Number(amount) || 0);

export default function AdminInvestmentWithdrawals() {
  const [withdrawals, setWithdrawals] = useState([]);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadWithdrawals = useCallback(async () => {
    try {
      setWithdrawals(await getAdminInvestmentWithdrawals());
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load investment withdrawal requests.",
      );
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(loadWithdrawals, 0);
    return () => window.clearTimeout(timer);
  }, [loadWithdrawals]);

  const handleReviewFee = async (withdrawal, stage, action) => {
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
        err.response?.data?.message || "Unable to review the simulated fee.",
      );
    } finally {
      setBusyId("");
    }
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white">
      <div className="border-b border-slate-100 p-5">
        <h2 className="font-bold text-slate-900">
          Demo investment-profit withdrawals
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Demo fee stages do not collect money. Direct customers to in-app
          support for questions.
        </p>
      </div>
      {error && (
        <p role="alert" className="mx-5 mt-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-800">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="mx-5 mt-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">
          {notice}
        </p>
      )}
      {withdrawals.length === 0 ? (
        <p className="p-5 text-sm text-slate-500">
          No investment withdrawal requests are awaiting review.
        </p>
      ) : (
        <div className="divide-y divide-slate-100">
          {withdrawals.map((withdrawal) => {
            const stage = withdrawal.status.includes("trading_commission")
              ? "trading_commission"
              : withdrawal.status.includes("liquidity_fee")
                ? "liquidity_fee"
                : null;
            const reviewPending = withdrawal.status.endsWith("_review");

            return (
              <article
                key={withdrawal.id}
                className="grid gap-4 p-5 md:grid-cols-[1fr_auto]"
              >
                <div>
                  <p className="font-semibold text-slate-900">
                    {withdrawal.customer?.name || "Customer"} ·{" "}
                    {formatMoney(withdrawal.amount)}
                  </p>
                  <p className="mt-1 text-xs capitalize text-slate-500">
                    {withdrawal.customer?.email} ·{" "}
                    {withdrawal.status.replace(/_/g, " ")}
                  </p>
                </div>
                {stage && reviewPending && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={busyId === withdrawal.id}
                      onClick={() =>
                        handleReviewFee(withdrawal, stage, "approve")
                      }
                      className="rounded-lg bg-emerald-100 px-3 py-2 text-xs font-semibold text-emerald-800 disabled:opacity-50"
                    >
                      Confirm payment
                    </button>
                    <button
                      type="button"
                      disabled={busyId === withdrawal.id}
                      onClick={() =>
                        handleReviewFee(withdrawal, stage, "reject")
                      }
                      className="rounded-lg bg-rose-100 px-3 py-2 text-xs font-semibold text-rose-800 disabled:opacity-50"
                    >
                      Decline
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
