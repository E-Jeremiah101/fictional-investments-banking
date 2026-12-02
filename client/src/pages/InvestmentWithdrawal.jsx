import { useCallback, useEffect, useState } from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import { getMyInvestments } from "../services/investmentService.js";
import Withdrawal from "./Withdrawal.jsx";

const formatMoney = (amount) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(Number(amount) || 0);

export default function InvestmentWithdrawal() {
  const [investment, setInvestment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadInvestment = useCallback(async () => {
    setError("");
    try {
      setInvestment(await getMyInvestments());
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your demo investment balance.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(loadInvestment, 0);
    return () => window.clearTimeout(timer);
  }, [loadInvestment]);

  return (
    <div className="space-y-6">
   

  

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
        >
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Available investment profit
            </p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900">
              {loading ? "Loading…" : formatMoney(investment?.availableEarnings)}
            </p>
          </div>
          <button
            type="button"
            onClick={loadInvestment}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={14} />
            Refresh
          </button>
        </div>
      </section>

      <Withdrawal investmentMode onInvestmentSubmitted={loadInvestment} />
    </div>
  );
}
