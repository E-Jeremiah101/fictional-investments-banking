import { useCallback, useEffect, useState } from "react";
import { AlertCircle } from "lucide-react";
import { getMyInvestments } from "../services/investmentService.js";
import Withdrawal from "./Withdrawal.jsx";
import DualSpinner from "../components/DualSpinner";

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
    setLoading(true);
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

  // While loading: only the spinner. Nothing else mounts.
  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <DualSpinner
          size={40}
          thickness={3}
          label="Loading investment balance"
        />
        <p className="text-sm text-slate-500">Loading your investment…</p>
      </div>
    );
  }

  // Error before data: show error only — don't mount Withdrawal with no data.
  if (error && !investment) {
    return (
      <div
        role="alert"
        className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
      >
        <AlertCircle size={16} className="mt-0.5 shrink-0" />
        {error}
      </div>
    );
  }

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
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Available investment profit
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900">
            {formatMoney(investment?.availableEarnings)}
          </p>
        </div>
      </section>

      <Withdrawal investmentMode onInvestmentSubmitted={loadInvestment} />
    </div>
  );
}
