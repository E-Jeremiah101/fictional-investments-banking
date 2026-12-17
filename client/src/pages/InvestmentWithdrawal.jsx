import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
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

  const loadInvestment = useCallback(async () => {
    setLoading(true);
    try {
      setInvestment(await getMyInvestments());
    } catch (err) {
      toast.error(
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
      </div>
    );
  }

  if (!investment) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500">
        Investment balance is unavailable right now. Please refresh.
      </div>
    );
  }

  return (
    <div className="space-y-6">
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
