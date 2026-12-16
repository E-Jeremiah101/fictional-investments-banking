import { useCallback, useEffect, useState } from "react";
import { TrendingUp, Wallet, X } from "lucide-react";
import {
  adjustInvestorEarnings,
  getAdminInvestors,
  updateInvestorTier,
} from "../services/investmentService.js";
import DualSpinner from "../components/DualSpinner";

const formatMoney = (amount) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(Number(amount) || 0);

export default function AdminInvestments() {
  const [investors, setInvestors] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [direction, setDirection] = useState("increase");
  const [amount, setAmount] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [tier, setTier] = useState("gold");
  const [updatingTier, setUpdatingTier] = useState(false);

  const loadInvestors = useCallback(async () => {
    setLoading(true);
    try {
      const users = await getAdminInvestors();
      setInvestors(users);
      setSelectedId((current) =>
        users.some((user) => user.id === current)
          ? current
          : users[0]?.id || "",
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load active investors.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    getAdminInvestors()
      .then((users) => {
        if (!active) return;
        setInvestors(users);
        setSelectedId(users[0]?.id || "");
      })
      .catch((err) => {
        if (active) {
          setError(
            err.response?.data?.message || "Unable to load active investors.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Close modal on Escape key
  useEffect(() => {
    if (!isModalOpen) return;
    const onKeyDown = (event) => {
      if (event.key === "Escape") setIsModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isModalOpen]);

  const selectedInvestor = investors.find((user) => user.id === selectedId);

  const openInvestorModal = (investor) => {
    setSelectedId(investor.id);
    setTier(
      investor.tier && investor.tier !== "basic" ? investor.tier : "gold",
    );
    setDirection("increase");
    setAmount("");
    setError("");
    setNotice("");
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (submitting || updatingTier) return;
    setIsModalOpen(false);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!selectedInvestor) return;
    setSubmitting(true);
    setError("");
    setNotice("");

    try {
      const response = await adjustInvestorEarnings(selectedId, {
        direction,
        amount: Number(amount),
      });
      setNotice(response.message);
      setAmount("");
      await loadInvestors();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to adjust this investor's earnings.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleTierUpdate = async (event) => {
    event.preventDefault();
    if (!selectedInvestor) return;
    setUpdatingTier(true);
    setError("");
    setNotice("");
    try {
      const response = await updateInvestorTier(selectedInvestor.id, tier);
      setNotice(response.message);
      await loadInvestors();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update this investor's account tier.",
      );
    } finally {
      setUpdatingTier(false);
    }
  };

  return (
    <div className="space-y-6">
      {error && !isModalOpen && (
        <p
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
        >
          {error}
        </p>
      )}
      {notice && !isModalOpen && (
        <p
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"
        >
          {notice}
        </p>
      )}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 p-5">
          <h2 className="font-bold text-slate-900">Active investors</h2>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center gap-3 p-10">
            <DualSpinner size={36} thickness={3} label="Loading investors" />
            <p className="text-sm text-slate-500">Loading investors…</p>
          </div>
        ) : investors.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">
            No active trading accounts yet. Approving a customer's activation
            deposit adds them here.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {investors.map((investor) => (
              <button
                type="button"
                key={investor.id}
                onClick={() => openInvestorModal(investor)}
                className="flex w-full items-center justify-between gap-4 p-4 text-left hover:bg-slate-50"
              >
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-slate-900">
                    {investor.firstName} {investor.lastName}
                  </span>
                  <span className="mt-1 block truncate text-xs text-slate-500">
                    {investor.email} · {investor.accountNumber} ·{" "}
                    {(investor.tier || "basic").toUpperCase()}
                  </span>
                </span>
                <span className="shrink-0 text-right">
                  <span className="block text-xs text-slate-500">Earnings</span>
                  <span className="font-semibold tabular-nums text-emerald-700">
                    {formatMoney(investor.earnings)}
                  </span>
                </span>
              </button>
            ))}
          </div>
        )}
      </section>

      {isModalOpen && selectedInvestor && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          onClick={closeModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Adjust earnings for ${selectedInvestor.firstName} ${selectedInvestor.lastName}`}
            onClick={(event) => event.stopPropagation()}
            className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-5 shadow-xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-bold text-slate-900">Adjust earnings</h2>
                <p className="mt-1 text-sm text-slate-500">
                  {selectedInvestor.firstName} {selectedInvestor.lastName}
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                disabled={submitting || updatingTier}
                aria-label="Close"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 disabled:opacity-60"
              >
                <X size={18} />
              </button>
            </div>

            {error && (
              <p
                role="alert"
                className="mt-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700"
              >
                {error}
              </p>
            )}
            {notice && (
              <p
                role="status"
                className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800"
              >
                {notice}
              </p>
            )}

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-emerald-50 p-3">
                <p className="flex items-center gap-1.5 text-xs text-emerald-800">
                  <TrendingUp size={14} /> Earnings
                </p>
                <p className="mt-2 font-bold tabular-nums text-emerald-900">
                  {formatMoney(selectedInvestor.earnings)}
                </p>
              </div>
              <div className="rounded-xl bg-blue-50 p-3">
                <p className="flex items-center gap-1.5 text-xs text-blue-800">
                  <Wallet size={14} /> Balance
                </p>
                <p className="mt-2 font-bold tabular-nums text-blue-900">
                  {formatMoney(selectedInvestor.balance)}
                </p>
              </div>
            </div>

            <form onSubmit={handleTierUpdate} className="mt-5 space-y-3">
              <h3 className="text-sm font-bold text-slate-900">
                Investment account tier
              </h3>
              <p className="text-xs text-slate-500">
                Current tier: {(selectedInvestor.tier || "basic").toUpperCase()}
              </p>
              <label className="block text-sm font-medium text-slate-700">
                Upgrade to
                <select
                  value={tier}
                  onChange={(event) => setTier(event.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5"
                >
                  <option value="gold">Gold</option>
                  <option value="platinum">Platinum</option>
                  <option value="vip">VIP</option>
                </select>
              </label>
              <button
                type="submit"
                disabled={updatingTier}
                className="w-full rounded-lg border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm font-semibold text-blue-800 hover:bg-blue-100 disabled:opacity-60"
              >
                {updatingTier ? (
                  <span className="inline-flex items-center justify-center gap-2">
                    <DualSpinner
                      size={16}
                      thickness={2}
                      color="#1e40af"
                      secondaryColor="#93c5fd"
                      label="Updating tier"
                    />
                    Updating…
                  </span>
                ) : (
                  "Update account tier"
                )}
              </button>
            </form>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <label className="block text-sm font-medium text-slate-700">
                Adjustment
                <select
                  value={direction}
                  onChange={(event) => setDirection(event.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5"
                >
                  <option value="increase">Increase earnings</option>
                  <option value="decrease">Decrease earnings</option>
                </select>
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Amount (USD)
                <input
                  type="number"
                  min="0.01"
                  max="1000000"
                  step="0.01"
                  required
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5"
                  placeholder="0.00"
                />
              </label>
              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-lg bg-blue-700 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
              >
                {submitting ? (
                  <span className="inline-flex items-center justify-center gap-2">
                    <DualSpinner
                      size={16}
                      thickness={2}
                      color="#ffffff"
                      secondaryColor="rgba(255,255,255,0.45)"
                      label="Saving adjustment"
                    />
                    Saving…
                  </span>
                ) : (
                  "Save earnings adjustment"
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}