import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  ArrowDownRight,
  X,
  Lock,
  ShieldCheck,
  AlertCircle,
  ChevronRight,
  Zap,
  TrendingUp,
  Wallet,
  Activity,
  BarChart3,
  Clock3,
} from "lucide-react";
import toast from "react-hot-toast";
import {
  getMyInvestments,
  requestTradingActivation,
} from "../services/investmentService.js";
import MarketDataWidget from "../components/MarketDataWidget.jsx";
import TickerTapeWidget from "../components/TickerTapeWidget.jsx";
import DualSpinner from "../components/DualSpinner";
import TradingViewChart from "../components/TradingViewChart";

const formatMoney = (amount) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(Number(amount) || 0);

const initialPrices = Array.from(
  { length: 60 },
  (_, index) => 100 + Math.sin(index / 4) * 2 + Math.cos(index / 7) * 1.4,
);

const TIMEFRAMES = ["1H", "4H", "1D", "1W", "1M"];

export default function Investments() {
  const navigate = useNavigate();
  const [investment, setInvestment] = useState(null);
  const [prices, setPrices] = useState(initialPrices);
  const [loading, setLoading] = useState(true);
  const [activating, setActivating] = useState(false);
  const [showActivationModal, setShowActivationModal] = useState(false);
  const [timeframe, setTimeframe] = useState("1D");

  useEffect(() => {
    let active = true;
    const loadInvestment = () =>
      getMyInvestments()
        .then((data) => {
          if (active) setInvestment(data);
        })
        .catch((err) => {
          if (active) {
            toast.error(
              err.response?.data?.message ||
                "Unable to load your investment information.",
            );
          }
        })
        .finally(() => {
          if (active) setLoading(false);
        });

    loadInvestment();
    const refresh = window.setInterval(loadInvestment, 15000);

    return () => {
      active = false;
      window.clearInterval(refresh);
    };
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setPrices((current) => [
        ...current.slice(1),
        Math.max(
          90,
          current[current.length - 1] + (Math.random() - 0.48) * 1.2,
        ),
      ]);
    }, 2000);
    return () => window.clearInterval(timer);
  }, []);

  const chart = useMemo(() => {
    const minimum = Math.min(...prices) - 1;
    const maximum = Math.max(...prices) + 1;
    const points = prices
      .map((price, index) => {
        const x = (index / (prices.length - 1)) * 1000;
        const y = 260 - ((price - minimum) / (maximum - minimum)) * 220;
        return `${x},${y}`;
      })
      .join(" ");
    const currentPrice = prices[prices.length - 1];
    const change = currentPrice - prices[0];
    const changePct = (change / prices[0]) * 100;
    return { points, currentPrice, change, changePct };
  }, [prices]);

  const handleContinueToDeposit = async () => {
    setActivating(true);
    try {
      await requestTradingActivation();
      setShowActivationModal(false);
      navigate("/deposit?purpose=trading_activation&amount=300");
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Unable to start trading activation.",
      );
    } finally {
      setActivating(false);
    }
  };

  const tradingStatus = investment?.tradingStatus || "inactive";
  const isPositive = chart.change >= 0;
  const isActive = tradingStatus === "active";
  const isAwaitingDeposit = tradingStatus === "awaiting_deposit";
  const investmentTier = investment?.tier || "basic";

  const totalDepositValue = Number(investment?.totalDeposits) || 0;
  const hasNoDeposits = totalDepositValue <= 0;
  const activationDisabled = activating || loading || hasNoDeposits;

  const earningsValue = Number(investment?.earnings) || 0;
  const totalDeposits = Number(investment?.totalDeposits) || 0;
  const roiPct = totalDeposits > 0 ? (earningsValue / totalDeposits) * 100 : 0;

  return (
    <div className="space-y-5 pb-10">
      {/* ============ TOP BAR ============ */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0b1a3a] text-white">
              <BarChart3 size={16} />
            </span>
            <div>
              <h1 className="text-[15px] font-bold tracking-tight text-slate-900">
                Live portfolio & trading access
              </h1>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {loading ? (
            <>
              <span className="inline-block h-6 w-24 animate-pulse rounded-full bg-slate-100" />
              <span className="inline-block h-6 w-20 animate-pulse rounded-full bg-blue-50" />
            </>
          ) : (
            <>
              <StatusPill status={tradingStatus} />
              <span className="rounded-full bg-blue-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-blue-800">
                {investmentTier} tier
              </span>
            </>
          )}
        </div>
      </div>

      {/* Trading access — hidden once trading is active */}
      {!isActive && (
        <section className="flex flex-col rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/70">
          <div className="border-b border-slate-100 px-5 py-4">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <Zap size={16} />
              </div>
              <h2 className="text-[13px] font-bold text-slate-900">
                Trading access
              </h2>
            </div>
          </div>

          <div className="flex flex-1 flex-col px-5 py-4">
            {loading ? (
              <div className="space-y-3">
                <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
                <div className="h-9 w-full animate-pulse rounded-md bg-slate-100" />
              </div>
            ) : isAwaitingDeposit && investment?.activationDepositPending ? (
              <div className="space-y-3">
                <div className="flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 px-3 py-2.5">
                  <AlertCircle
                    size={13}
                    className="mt-0.5 shrink-0 text-amber-700"
                  />
                  <p className="text-[11.5px] leading-5 text-amber-900">
                    <span className="font-semibold">Under review.</span> Your
                    activation deposit is awaiting review.
                  </p>
                </div>
                <div className="flex items-center gap-2 rounded-md bg-slate-50 px-3 py-2 text-[11px] text-slate-500">
                  Awaiting approval
                </div>
              </div>
            ) : (
              <div className="flex flex-1 flex-col space-y-3">
                <p className="text-[12px] leading-5 text-slate-600">
                  Start trading with a quick activation.
                </p>
                {hasNoDeposits && (
                  <p className="rounded-md bg-amber-50 px-3 py-2 text-[11px] text-amber-800">
                    Make a deposit first to enable trading activation.
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => setShowActivationModal(true)}
                  disabled={activationDisabled}
                  title={
                    hasNoDeposits
                      ? "Make a deposit first to enable trading activation."
                      : undefined
                  }
                  className="mt-auto flex w-full items-center justify-center gap-2 rounded-md bg-[#0b3b8c] px-4 py-2.5 text-[12.5px] font-semibold text-white transition hover:bg-[#092f70] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Lock size={14} />
                  Activate trading
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        {/* Dark terminal-style portfolio card */}
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#050b1a] via-[#0b1a3a] to-[#122a5c] p-6 text-white shadow-xl">
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full border-[44px] border-white/[0.04]" />
          <div className="pointer-events-none absolute -bottom-28 -left-16 h-72 w-72 rounded-full bg-blue-500/10 blur-3xl" />
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.06]"
            style={{
              backgroundImage:
                "linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)",
              backgroundSize: "32px 32px",
            }}
          />

          <div className="relative">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-widest text-blue-300">
                  <TrendingUp size={12} /> Portfolio returns
                </p>
                <div className="mt-2 flex h-12 items-center text-4xl font-bold tracking-tight tabular-nums md:text-[42px]">
                  {loading ? (
                    <span
                      aria-hidden="true"
                      className="inline-block h-9 w-48 animate-pulse rounded-lg bg-white/15"
                    />
                  ) : (
                    formatMoney(investment?.earnings)
                  )}
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold tabular-nums w-full ${
                      roiPct >= 0
                        ? "bg-emerald-400/15 text-emerald-300"
                        : "bg-rose-400/15 text-rose-300"
                    }`}
                  >
                    {roiPct >= 0 ? (
                      <ArrowUpRight size={11} />
                    ) : (
                      <ArrowDownRight size={11} />
                    )}
                    {roiPct >= 0 ? "+" : ""}
                    {roiPct.toFixed(2)}% ROI
                  </span>
                  <span className="text-[11px] text-blue-200/70">
                    on total deposits
                  </span>
                </div>
              </div>

              <Link
                to="/investment-withdrawal"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3.5 py-2 text-[12px] font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
              >
                Access profit
                <ArrowUpRight size={14} />
              </Link>
            </div>

            <div className="mt-6 grid grid-cols-3 gap-3 border-t border-white/10 pt-4">
              <Stat
                label="Total deposits"
                value={formatMoney(investment?.totalDeposits)}
                loading={loading}
                icon={<Wallet size={13} />}
              />
              <Stat
                label="Available profit"
                value={formatMoney(investment?.availableEarnings)}
                loading={loading}
                icon={<TrendingUp size={13} />}
              />
              <Stat
                label="Tier"
                value={investmentTier.toUpperCase()}
                loading={loading}
                icon={<ShieldCheck size={13} />}
              />
            </div>
          </div>
        </section>

        {/* Ticker tape */}
        <section className="flex flex-col gap-4">
          <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/70">
            <div className="flex items-center gap-2 border-b border-slate-100 px-4 py-3">
              <Activity size={13} className="text-emerald-600" />
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Live markets
              </p>
              <span className="ml-auto inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-600">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                Streaming
              </span>
            </div>
            <div className="min-h-[72px]">
              <TickerTapeWidget />
            </div>
          </div>
        </section>
      </div>

      {/* ============ CHART ============ */}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <section className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/70">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 px-5 py-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0b1a3a] text-white">
                <BarChart3 size={15} />
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-[14px] font-bold text-slate-900">
                    BLU/USD
                  </h2>
                  <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700">
                    Live
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-end gap-3">
              <div className="text-right">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Current price
                </p>
                <p className="mt-0.5 text-2xl font-bold tabular-nums tracking-tight text-slate-900">
                  {chart.currentPrice.toFixed(2)}
                </p>
              </div>
              <div
                className={`flex items-center gap-1 rounded-md px-2 py-1 text-[11.5px] font-semibold tabular-nums ${
                  isPositive
                    ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                    : "bg-rose-50 text-rose-700 ring-1 ring-rose-200"
                }`}
              >
                {isPositive ? (
                  <ArrowUpRight size={12} />
                ) : (
                  <ArrowDownRight size={12} />
                )}
                {isPositive ? "+" : ""}
                {chart.change.toFixed(2)} ({chart.changePct.toFixed(2)}%)
              </div>
            </div>
          </div>

          {/* Timeframe chips */}
          <div className="flex items-center gap-1.5 border-b border-slate-100 px-5 py-2.5">
            {TIMEFRAMES.map((tf) => (
              <button
                key={tf}
                type="button"
                onClick={() => setTimeframe(tf)}
                className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                  timeframe === tf
                    ? "bg-[#0b1a3a] text-white"
                    : "text-slate-500 hover:bg-slate-100"
                }`}
              >
                {tf}
              </button>
            ))}
            <span className="ml-auto flex items-center gap-1 text-[10.5px] text-slate-400">
              <Clock3 size={11} />
              Updates every 2s
            </span>
          </div>

          <div className="relative h-[280px] w-full bg-gradient-to-b from-slate-50/80 to-white">
            <svg
              viewBox="0 0 1000 260"
              preserveAspectRatio="none"
              className="absolute inset-0 h-full w-full"
            >
              <defs>
                <linearGradient id="chartFill" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="0%"
                    stopColor={isPositive ? "#10b981" : "#f43f5e"}
                    stopOpacity="0.22"
                  />
                  <stop
                    offset="100%"
                    stopColor={isPositive ? "#10b981" : "#f43f5e"}
                    stopOpacity="0"
                  />
                </linearGradient>
              </defs>

              {[0, 1, 2, 3, 4].map((i) => (
                <line
                  key={i}
                  x1="0"
                  x2="1000"
                  y1={40 + i * 45}
                  y2={40 + i * 45}
                  stroke="#e2e8f0"
                  strokeDasharray="3 4"
                  strokeWidth="1"
                />
              ))}

              <polygon
                points={`0,260 ${chart.points} 1000,260`}
                fill="url(#chartFill)"
              />

              <polyline
                points={chart.points}
                fill="none"
                stroke={isPositive ? "#10b981" : "#f43f5e"}
                strokeWidth="2.5"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            </svg>

            <div className="pointer-events-none absolute inset-y-0 right-2 flex flex-col justify-between py-4 text-[10px] font-medium tabular-nums text-slate-400">
              <span>{Math.max(...prices).toFixed(2)}</span>
              <span>
                {((Math.max(...prices) + Math.min(...prices)) / 2).toFixed(2)}
              </span>
              <span>{Math.min(...prices).toFixed(2)}</span>
            </div>
          </div>
 <TradingViewChart height={480} />
          
        </section>
       
        <div className="border-t border-slate-100">
            <MarketDataWidget />
            
          </div>
      </div>

      {/* ============ ACTIVATION MODAL ============ */}
      {showActivationModal && (
        <ActivationModal
          onClose={() => !activating && setShowActivationModal(false)}
          onContinue={handleContinueToDeposit}
          activating={activating}
        />
      )}

      {/* ============ TIER UPGRADE GATE ============ */}
      {investment?.tierUpgradeRequired && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="tier-upgrade-title"
        >
          <section className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-amber-700">
              Account upgrade required
            </p>
            <h2
              id="tier-upgrade-title"
              className="mt-2 text-xl font-bold text-slate-900"
            >
              Your earnings exceeded $6,000
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Trading is paused while your account remains Basic. Contact live
              support to have your account upgraded to Gold, Platinum, or VIP.
            </p>
            <div className="mt-5 grid grid-cols-3 gap-2 text-center text-xs font-semibold text-slate-700">
              {["Gold", "Platinum", "VIP"].map((name) => (
                <div key={name} className="rounded-lg bg-slate-100 px-2 py-3">
                  {name}
                </div>
              ))}
            </div>
            <Link
              to="/support"
              className="mt-5 inline-flex w-full items-center justify-center rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
            >
              Contact support
            </Link>
          </section>
        </div>
      )}
    </div>
  );
}

/* ---------- helpers ---------- */

function Stat({ label, value, loading, icon }) {
  return (
    <div>
      <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-widest text-blue-300">
        {icon}
        {label}
      </p>
      <div className="mt-1 flex h-5 items-center text-[15px] font-semibold tabular-nums">
        {loading ? (
          <span
            aria-hidden="true"
            className="inline-block h-4 w-24 animate-pulse rounded bg-white/15"
          />
        ) : (
          value
        )}
      </div>
    </div>
  );
}

function StatusPill({ status }) {
  const map = {
    inactive: {
      label: "Not active",
      className: "bg-slate-100 text-slate-700 ring-1 ring-slate-200",
      dot: "bg-slate-400",
    },
    awaiting_deposit: {
      label: "Awaiting review",
      className: "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
      dot: "bg-amber-500",
    },
    active: {
      label: "Active",
      className: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
      dot: "bg-emerald-500",
    },
  };
  const config = map[status] || map.inactive;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${config.className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />
      {config.label}
    </span>
  );
}

function ActivationModal({ onClose, onContinue, activating }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 px-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="activation-title"
    >
      <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-100 px-6 py-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Lock size={18} />
            </div>
            <div>
              <h2
                id="activation-title"
                className="text-[15px] font-bold text-slate-900"
              >
                Activate trading
              </h2>
              <p className="mt-0.5 text-[11.5px] text-slate-500">
                A one-time activation step to start trading.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={activating}
            aria-label="Close"
            className="rounded-md p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 disabled:opacity-40"
          >
            <X size={16} />
          </button>
        </div>

        <div className="space-y-4 px-6 py-5">
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 text-center">
            <p className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-500">
              Activation fee
            </p>
            <p className="mt-1 text-3xl font-bold tabular-nums tracking-tight text-slate-900">
              $300.00
            </p>
          </div>

          <ul className="space-y-2.5">
            <Feature>Submit a $300 deposit to activate trading.</Feature>
            <Feature>
              Once paid, the full $300 is credited to your total balance.
            </Feature>
            <Feature>
              Your trading manager reviews the deposit before trading activates.
            </Feature>
          </ul>
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-slate-100 bg-slate-50/60 px-6 py-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={activating}
            className="rounded-md border border-gray-300 bg-white px-4 py-2.5 text-[12.5px] font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onContinue}
            disabled={activating}
            className="flex items-center justify-center gap-2 rounded-md bg-[#0b3b8c] px-5 py-2.5 text-[12.5px] font-semibold text-white transition hover:bg-[#092f70] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {activating ? (
              <>
                <DualSpinner
                  size={14}
                  thickness={2}
                  color="#ffffff"
                  secondaryColor="rgba(255,255,255,0.45)"
                  label="Starting activation"
                />
                Starting…
              </>
            ) : (
              <>
                Continue to deposit
                <ChevronRight size={14} />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

function Feature({ children }) {
  return (
    <li className="flex items-start gap-2 text-[12px] text-slate-600">
      <div className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
        <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
          <path
            d="M2 6L5 9L10 3"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <span className="leading-5">{children}</span>
    </li>
  );
}
