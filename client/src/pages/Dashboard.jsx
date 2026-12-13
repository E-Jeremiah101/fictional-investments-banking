import {
  Wallet,
  ArrowLeftRight,
  ArrowDownToLine,
  Search,
  Eye,
  EyeOff,
  CreditCard,
  History,
  ShieldCheck,
  ChevronRight,
  Calendar,
  Calculator,
  ArrowDownLeft,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  XCircle,
  User
} from "lucide-react";

import { useState, useEffect, useMemo } from "react";
import { Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { getMyAccount, getMyTransactions } from "../services/accountService";
import { useAuth } from "../context/AuthContext";
import TransactionReceipt from "../components/TransactionReceipt";

/* -------------------- Helpers -------------------- */

const formatMoney = (amount, currency = "USD") =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);

const getTransactionAmount = (transaction) => {
  if (typeof transaction.amountCents === "number") {
    return transaction.amountCents / 100;
  }
  return Number(transaction.amount) || 0;
};

const getTransactionDate = (transaction) =>
  transaction.transactionDate || transaction.createdAt;

const formatDate = (date) => {
  if (!date) return "—";
  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) return "—";
  return parsedDate.toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
  });
};

// const formatTime = (date) => {
//   if (!date) return "";
//   const d = new Date(date);
//   if (Number.isNaN(d.getTime())) return "";
//   return d.toLocaleTimeString("en-US", {
//     hour: "numeric",
//     minute: "2-digit",
//     hour12: true,
//   });
// };
const formatTime = (date) => {
  if (!date) return "";
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return "";

  const day = d.getDate();
  const ordinal = (n) => {
    const s = ["th", "st", "nd", "rd"];
    const v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  };

  const month = d.toLocaleString("en-US", { month: "short" });
  const time = d.toLocaleString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });

  return `${month} ${ordinal(day)}, ${time}`;
};
const INCOMING_TYPES = [
  "deposit",
  "adjustment_credit",
  "investment_earnings_credit",
];

const OUTGOING_TYPES = [
  "withdrawal",
  "adjustment_debit",
  "investment_earnings_debit",
];

function getTransactionDirection(transaction) {
  const type = String(transaction.type || "").toLowerCase();
  if (INCOMING_TYPES.includes(type)) return "in";
  if (OUTGOING_TYPES.includes(type)) return "out";
  return null;
}


const getTransactionName = (transaction) => {
  const type = String(transaction.type || "").toLowerCase();
  const isIncoming = INCOMING_TYPES.includes(type);

  if (isIncoming) {
    return (
      transaction.senderName ||
      transaction.senderWalletName ||
      transaction.senderBankName ||
      transaction.description ||
      "Deposit"
    );
  }

  return (
    transaction.recipientName ||
    transaction.recipientWalletName ||
    transaction.recipientBankName ||
    transaction.description ||
    (type === "withdrawal" ? "Withdrawal" : "Transaction")
  );
};


const getTransactionSubtitle = (transaction) => {
  const type = String(transaction.type || "").toLowerCase();
  const isIncoming = INCOMING_TYPES.includes(type);

  const parts = [];

  // Counterparty bank / wallet (the name is already shown above)
  if (isIncoming) {
    if (transaction.senderBankName) parts.push(transaction.senderBankName);
    else if (transaction.senderWalletName)
      parts.push(transaction.senderWalletName);
  } else {
    if (transaction.recipientBankName)
      parts.push(transaction.recipientBankName);
    else if (transaction.recipientWalletName)
      parts.push(transaction.recipientWalletName);
  }

  // Human-friendly type label
  if (type === "deposit") parts.push("Deposit");
  else if (type === "withdrawal") parts.push("Transfer");
  else if (type === "adjustment_credit") parts.push("Credit");
  else if (type === "adjustment_debit") parts.push("Debit");
  else if (type === "investment_earnings_credit") parts.push("Earnings");
  else if (type === "investment_earnings_debit") parts.push("Deduction");
  else if (transaction.type) parts.push(transaction.type);

  return parts.filter(Boolean);
};

const getStatusMeta = (rawStatus) => {
  const s = String(rawStatus || "").toLowerCase();
  const normalized =
    s === "completed" || s === "approved"
      ? "successful"
      : s === "rejected"
        ? "failed"
        : s;

  if (normalized === "successful")
    return {
      label: "Successful",
      color: "text-emerald-600",
      dot: "bg-emerald-500",
      Icon: CheckCircle2,
    };
  if (normalized === "failed")
    return {
      label: "Failed",
      color: "text-rose-600",
      dot: "bg-rose-500",
      Icon: XCircle,
    };
  return {
    label: "Pending",
    color: "text-amber-600",
    dot: "bg-amber-500",
    Icon: Clock,
  };
};


const groupByDate = (transactions) => {
  const groups = {};
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  const isSameDay = (a, b) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  transactions.forEach((tx) => {
    const raw = getTransactionDate(tx);
    const d = raw ? new Date(raw) : null;
    let label = "Older";

    if (d && !Number.isNaN(d.getTime())) {
      if (isSameDay(d, today)) label = "Today";
      else if (isSameDay(d, yesterday)) label = "Yesterday";
      else
        label = d.toLocaleDateString("en-US", {
          day: "numeric",
          month: "long",
          year: d.getFullYear() === today.getFullYear() ? undefined : "numeric",
        });
    }

    if (!groups[label]) groups[label] = [];
    groups[label].push(tx);
  });

  return groups;
};



function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  if (searchParams.get("tab") === "settings") {
    return <Navigate to="/settings" replace />;
  }

  if (searchParams.get("tab") === "help") {
    return <Navigate to="/support" replace />;
  }

  const activePage = searchParams.get("tab") || "overview";

  const setActivePage = (page) => {
    const key = page.toLowerCase();
    setSearchParams(key === "overview" ? {} : { tab: key }, { replace: true });
  };

  const [account, setAccount] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [accountError, setAccountError] = useState("");
  const [transactionError, setTransactionError] = useState("");
  const [showBalance, setShowBalance] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState("all"); // "all" | "in" | "out"

  const currency = account?.currency || "USD";

  const loadAccount = async () => {
    try {
      setAccountError("");
      const accountData = await getMyAccount();
      setAccount(accountData || null);
    } catch (error) {
      setAccountError(
        error.response?.data?.message ||
          "Unable to load your account information.",
      );
    }
  };

  const loadTransactions = async () => {
    try {
      setTransactionError("");
      const transactionData = await getMyTransactions();
      setTransactions(Array.isArray(transactionData) ? transactionData : []);
    } catch (error) {
      setTransactionError(
        error.response?.data?.message || "Unable to load your transactions.",
      );
    }
  };

  useEffect(() => {
    loadAccount();
    loadTransactions();
  }, []);

  const balance = useMemo(() => {
    if (!account) return 0;
    if (typeof account.balanceCents === "number") {
      return account.balanceCents / 100;
    }
    return Number(account.balance) || 0;
  }, [account]);

  const expenditureSummary = useMemo(() => {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();

    const summary = { allTime: 0, thisMonth: 0 };

    transactions.forEach((transaction) => {
      if (String(transaction.status || "").toLowerCase() !== "successful")
        return;

      const direction = getTransactionDirection(transaction);
      if (!direction) return;

      const amount = getTransactionAmount(transaction);
      if (!Number.isFinite(amount) || amount <= 0) return;

      summary.allTime += amount;

      const date = new Date(getTransactionDate(transaction));
      const belongsToCurrentMonth =
        !Number.isNaN(date.getTime()) &&
        date.getFullYear() === currentYear &&
        date.getMonth() === currentMonth;

      if (belongsToCurrentMonth) summary.thisMonth += amount;
    });

    return summary;
  }, [transactions]);

  // Search now also matches senderName / recipientName
  const filteredTransactions = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();
    if (!search) return transactions;

    return transactions.filter((transaction) =>
      [
        transaction.description,
        transaction.reference,
        transaction.type,
        transaction.status,
        transaction.source,
        transaction.senderName,
        transaction.senderBankName,
        transaction.recipientName,
        transaction.recipientBankName,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(search)),
    );
  }, [transactions, searchTerm]);

  // All / In / Out filter on top of search
  const visibleTransactions = useMemo(() => {
    if (filter === "all") return filteredTransactions;
    return filteredTransactions.filter((tx) => {
      const dir = getTransactionDirection(tx);
      return filter === "in" ? dir === "in" : dir === "out";
    });
  }, [filteredTransactions, filter]);

  const firstName = user?.firstName || user?.name?.split(" ")[0] || "Customer";

  const dashboardActions = [
    {
      title: "Send",
      icon: ArrowLeftRight,
      iconColor: "bg-[#0b3b8c] text-white",
      onClick: () => navigate("/withdrawal"),
    },
    {
      title: "Deposit",
      icon: ArrowDownToLine,
      iconColor: "bg-[#0b3b8c] text-white",
      onClick: () => navigate("/deposit"),
    },
    {
      title: "History",
      icon: History,
      iconColor: "bg-[#0b3b8c] text-white",
      onClick: () => setActivePage("history"),
    },
    {
      title: "Wallet",
      icon: Wallet,
      iconColor: "bg-[#0b3b8c] text-white",
      onClick: () => setActivePage("wallet"),
    },
  ];

  return (
    <div className="space-y-6">
      {activePage === "overview" && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-700">
                {new Date().toLocaleDateString("en-US", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
              <h3 className="mt-1 text-2xl tracking-tight text-slate-900">
                Hello, <span className="capitalize">{firstName}</span>
              </h3>
            </div>
          </div>

          {/* Account balance */}
          <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0b1a3a] via-[#122a5c] to-[#1e3a8a] p-6 text-white shadow-xl md:p-8">
            <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full border-[40px] border-white/5" />
            <div className="absolute -bottom-24 right-40 h-56 w-56 rounded-full bg-blue-500/10" />
            <div className="absolute right-8 top-8 opacity-20">
              <CreditCard size={80} strokeWidth={1} />
            </div>

            <div className="relative">
              <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-blue-200">
                Total Balance
                <button
                  type="button"
                  onClick={() => setShowBalance(!showBalance)}
                  aria-label={showBalance ? "Hide balance" : "Show balance"}
                  className="rounded p-0.5 transition hover:bg-white/10"
                >
                  {showBalance ? <Eye size={15} /> : <EyeOff size={15} />}
                </button>
              </div>

              <h3 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
                {accountError || !account
                  ? ""
                  : showBalance
                    ? formatMoney(balance, currency)
                    : "••••••••"}
              </h3>

              {accountError && (
                <p className="mt-2 text-xs text-rose-200">{accountError}</p>
              )}

              <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-blue-300">
                    Account number
                  </p>
                  <p className="mt-1 font-mono text-sm tracking-wide">
                    {account?.accountNumber || ""}
                  </p>
                </div>

                <div className="flex items-center gap-2 rounded-xl bg-white/10 px-3.5 py-2.5 backdrop-blur">
                  <ShieldCheck size={18} className="text-blue-200" />
                  <span className="text-xs font-medium">Savings Account</span>
                </div>
              </div>
            </div>
          </section>

          <div className="lg:px-8">
            {/* Financial tools */}
            <h2 className="mb-3 text-lg font-semibold text-slate-900">
              Financial Tools
            </h2>

            <section
              aria-label="Quick actions"
              className="grid grid-cols-4 gap-3 sm:grid-cols-4 sm:gap-4"
            >
              {dashboardActions.map((action) => (
                <DashboardActionCard key={action.title} {...action} />
              ))}
            </section>

            {/* Expenditure summary */}
            <section className="mt-7">
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                <ExpenditureCard
                  title="All expense"
                  subtitle="All time"
                  total={expenditureSummary.allTime}
                  currency={currency}
                  icon={Calculator}
                />

                <ExpenditureCard
                  title="This month"
                  subtitle={new Date().toLocaleDateString("en-US", {
                    month: "long",
                  })}
                  total={expenditureSummary.thisMonth}
                  currency={currency}
                  icon={Calendar}
                />
              </div>
            </section>

            {/* Recent transactions */}
            <section className="mt-7 mb-20 overflow-hidden rounded-2xl  bg-white ">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
                <h3 className="text-lg text-slate-900">Recent Transactions</h3>

                <button
                  type="button"
                  onClick={() => setActivePage("history")}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 active:scale-[0.98]"
                >
                  View all
                  <ChevronRight size={14} />
                </button>
              </div>

              <TransactionList
                transactions={transactions.slice(0, 5)}
                error={transactionError}
                currency={currency}
                onMakeDeposit={() => navigate("/deposit")}
                account={account}
                customer={user}
                showGroupHeaders={false}
              />
            </section>
          </div>
        </>
      )}

      {/* Full transaction history — Opay style */}
      {activePage === "history" && (
        <section className="space-y-4">
          {/* Header + search + filters */}
          <div className="sticky top-0 z-10 space-y-3 rounded-2xl bg-white/95 p-4 backdrop-blur">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                Transaction History
              </h3>
              <span className="text-xs text-slate-500">
                {visibleTransactions.length} record
                {visibleTransactions.length === 1 ? "" : "s"}
              </span>
            </div>

            <div className="relative">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by name, reference, bank…"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div className="flex gap-2">
              {[
                { key: "all", label: "All" },
                { key: "in", label: "Money In" },
                { key: "out", label: "Money Out" },
              ].map(({ key, label }) => (
                <button
                  key={key}
                  onClick={() => setFilter(key)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                    filter === key
                      ? "bg-[#1e3a8a] text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Error / empty states */}
          {transactionError ? (
            <p className="rounded-2xl bg-rose-50 p-6 text-sm text-rose-600">
              {transactionError}
            </p>
          ) : visibleTransactions.length === 0 ? (
            <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
              <p className="text-base text-slate-500">No transactions found.</p>
              <p className="mt-1 text-sm text-slate-400">
                Your transaction history will appear here.
              </p>
              <button
                type="button"
                onClick={() => navigate("/deposit")}
                className="mt-4 rounded-lg bg-[#1e3a8a] px-4 py-2 text-sm font-medium text-white"
              >
                Make a deposit
              </button>
            </div>
          ) : (
            <TransactionList
              transactions={visibleTransactions}
              error={transactionError}
              currency={currency}
              onMakeDeposit={() => navigate("/deposit")}
              account={account}
              customer={user}
              showGroupHeaders={true}
            />
          )}
        </section>
      )}

      {activePage === "wallet" && (
        <section className="space-y-4">
          {/* Balance hero */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0b1a3a] via-[#122a5c] to-[#1e3a8a] p-6 text-white shadow-xl">
            <div className="absolute -right-12 -top-16 h-48 w-48 rounded-full border-[32px] border-white/5" />
            <div className="absolute -bottom-16 right-20 h-40 w-40 rounded-full bg-blue-500/10" />

            <div className="relative">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-blue-200">
                Available balance
              </p>
              <div className="mt-2 flex items-center gap-2">
                <h2 className="text-3xl font-bold tracking-tight">
                  {accountError || !account
                    ? "—"
                    : showBalance
                      ? formatMoney(balance, currency)
                      : "••••••••"}
                </h2>
                <button
                  type="button"
                  onClick={() => setShowBalance(!showBalance)}
                  aria-label={showBalance ? "Hide balance" : "Show balance"}
                  className="rounded p-1 text-blue-200 transition hover:bg-white/10 hover:text-white"
                >
                  {showBalance ? <Eye size={16} /> : <EyeOff size={16} />}
                </button>
              </div>

              <div className="mt-6 flex items-center justify-between gap-3 rounded-xl bg-white/10 px-3.5 py-2.5 backdrop-blur">
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-blue-200">
                    Account number
                  </p>
                  <p className="mt-0.5 truncate font-mono text-sm tracking-wide">
                    {account?.accountNumber || "—"}
                  </p>
                </div>
                {account?.accountNumber && (
                  <CopyButton
                    value={account.accountNumber}
                    label="account number"
                  />
                )}
              </div>
            </div>
          </div>

          {/* Account details */}
          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <Wallet size={18} />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Account details
                </h3>
                <p className="text-[11.5px] text-slate-500">
                  Your registered account information
                </p>
              </div>
            </div>

            {accountError ? (
              <p className="px-5 py-6 text-sm text-rose-600">{accountError}</p>
            ) : account ? (
              <div className="divide-y divide-slate-100">
                <WalletRow label="Account name" value={account?.accountName} />
                <WalletRow
                  label="Account type"
                  value={
                    account?.accountType
                      ? account.accountType.charAt(0).toUpperCase() +
                        account.accountType.slice(1)
                      : "—"
                  }
                />
                <WalletRow
                  label="Account category"
                  value={
                    account?.accountCategory
                      ? account.accountCategory.charAt(0).toUpperCase() +
                        account.accountCategory.slice(1)
                      : "—"
                  }
                />
                <WalletRow
                  label="Currency"
                  value={currency}
                  trailing={
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                      {currency}
                    </span>
                  }
                />
                <WalletRow
                  label="Account status"
                  value={
                    account?.accountStatus
                      ? account.accountStatus.charAt(0).toUpperCase() +
                        account.accountStatus.slice(1)
                      : "—"
                  }
                  trailing={
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        String(account?.accountStatus).toLowerCase() ===
                        "active"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-rose-50 text-rose-700"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          String(account?.accountStatus).toLowerCase() ===
                          "active"
                            ? "bg-emerald-500"
                            : "bg-rose-500"
                        }`}
                      />
                      {account?.accountStatus
                        ? account.accountStatus.charAt(0).toUpperCase() +
                          account.accountStatus.slice(1)
                        : "—"}
                    </span>
                  }
                />
              </div>
            ) : null}
          </div>

          {/* Contact */}
          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                <User size={18} />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Contact & address
                </h3>
                <p className="text-[11.5px] text-slate-500">
                  On file for this account
                </p>
              </div>
            </div>

            {account ? (
              <div className="divide-y divide-slate-100 mb-15">
                <WalletRow
                  label="Phone number"
                  value={account?.profile?.phoneNumber}
                />
                <WalletRow
                  label="Address"
                  value={
                    account?.profile
                      ? [
                          account.profile.houseAddress,
                          account.profile.city,
                          account.profile.state,
                          account.profile.zipCode,
                          account.profile.country,
                        ]
                          .filter(Boolean)
                          .join(", ")
                      : ""
                  }
                  multiline
                />
              </div>
            ) : null}
          </div>
        </section>
      )}
    </div>
  );
}

/* -------------------- Subcomponents -------------------- */

function ExpenditureCard({ title, subtitle, total, currency, icon: Icon }) {
  return (
    <article className="min-w-0 rounded-2xl  bg-white p-2 sm:p-5">
      <div className="mb-3 flex items-center justify-between">
        <div className="rounded-lg p-2">
          <Icon size={19} />
        </div>
      </div>

      <h3 className="truncate text-sm font-semibold text-slate-700 sm:text-base">
        {title}
      </h3>

      <p className="text-[10px] text-slate-500 sm:text-xs">{subtitle}</p>

      <div className="mt-2">
        <h4 className="mt-1 break-words text-[1.2rem] font-bold text-slate-900 sm:text-2xl">
          {formatMoney(total, currency)}
        </h4>
      </div>
    </article>
  );
}


function TransactionList({
  transactions,
  error,
  currency,
  onMakeDeposit,
  account,
  customer,
  showGroupHeaders = true,
}) {
  if (error) {
    return <p className="p-6 text-sm text-rose-600">{error}</p>;
  }

  if (!transactions.length) {
    return (
      <div className="mb-12 text-center">
        <p className="p-5 text-[1.2rem] text-slate-500">No transactions yet.</p>
        <p className="pb-4 text-sm text-slate-500">
          Your transactions history will appear here
        </p>
        <button
          type="button"
          className="rounded bg-[#1e3a8a] px-3 py-2 text-sm text-slate-200"
          onClick={onMakeDeposit}
        >
          Make your first deposit
        </button>
      </div>
    );
  }

  const renderRow = (tx) => {
    const type = String(tx.type || "").toLowerCase();
    const isIncoming = INCOMING_TYPES.includes(type);
    const amount = getTransactionAmount(tx);
    const status = getStatusMeta(tx.status);
    const name = getTransactionName(tx);
    const subtitleParts = getTransactionSubtitle(tx);

    return (
      <div
        key={tx.id}
        className="flex items-center gap-3 border-b border-slate-100 px-4 py-3.5 last:border-b-0 hover:bg-slate-50/60"
      >
        {/* Direction icon */}
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
            isIncoming
              ? "bg-emerald-50 text-emerald-600"
              : "bg-slate-100 text-slate-600"
          }`}
        >
          {isIncoming ? (
            <ArrowDownLeft size={18} />
          ) : (
            <ArrowUpRight size={18} />
          )}
        </div>

        {/* Name + subtitle */}
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-slate-800">
            {name}
          </p>

          <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
            {subtitleParts.map((part, index) => (
              <span
                key={`${part}-${index}`}
                className="flex items-center gap-1.5"
              ></span>
            ))}
            {/* <TransactionReceipt
              transaction={tx}
              account={account}
              customer={customer}
            /> */}
            
            <span>{formatTime(getTransactionDate(tx))}</span>
          </div>
        </div>

        {/* Amount + receipt */}
        <div className="flex flex-col items-end gap-1">
          <span
            className={`whitespace-nowrap text-sm font-bold ${
              isIncoming ? "text-emerald-600 " : "text-slate-800"
            }`}
          >
            {isIncoming ? "+" : "−"}
            {formatMoney(amount, tx.currency || currency)}
          </span>
          <span className={`flex items-center gap-1  ${status.color}`}>
            <span />
            {status.label}
          </span>
        </div>
      </div>
    );
  };

  if (!showGroupHeaders) {
    return (
      <div className="overflow-hidden rounded-2xl bg-white">
        {transactions.map(renderRow)}
      </div>
    );
  }

  const grouped = groupByDate(transactions);

  return (
    <div className="space-y-4">
      {Object.entries(grouped).map(([label, items]) => (
        <div key={label} className="space-y-2">
          <p className="px-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            {label}
          </p>

          <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
            {items.map(renderRow)}
          </div>
        </div>
      ))}
    </div>
  );
}

function DashboardActionCard({ title, icon: Icon, iconColor, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex w-full flex-col items-center justify-center gap-2.5 rounded-2xl p-3 text-center transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 sm:p-5 sm:shadow-sm sm:hover:shadow-md"
    >
      <div className={`shrink-0 rounded-xl p-3 ${iconColor}`}>
        <Icon size={24} />
      </div>
      <h3 className="text-sm text-slate-900 sm:flex">{title}</h3>
    </button>
  );
}

function WalletRow({ label, value, trailing, multiline = false }) {
  const empty = !value;
  return (
    <div className="flex items-start justify-between gap-4 px-5 py-3.5">
      <p className="shrink-0 text-[12px] text-slate-500">{label}</p>
      <div className="min-w-0 flex-1 text-right">
        {trailing || (
          <p
            className={`text-[13px] ${
              empty
                ? "italic text-slate-400"
                : "font-medium text-slate-800"
            } ${multiline ? "break-words text-right" : "truncate"}`}
          >
            {empty ? "Not provided" : value}
          </p>
        )}
      </div>
    </div>
  );
}

/* Small "copy" icon button used on the account number strip. */
function CopyButton({ value, label = "text" }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(String(value));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable — silently ignore */
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={`Copy ${label}`}
      className="shrink-0 rounded-lg bg-white/15 px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-white/25"
    >
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

export default Dashboard;