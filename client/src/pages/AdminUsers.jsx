import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  RefreshCw,
  UserRound,
  Users,
  Wallet,
  X,
} from "lucide-react";

import {
  adjustAdminUserBalance,
  deactivateAdminUser,
  getAdminUserDetails,
  getAdminUsers,
} from "../services/adminUserService";
import AdjustmentReceiptFields from "../components/AdjustmentReceiptFields";
import ConfirmDialog from "../components/ConfirmDialog";
import DualSpinner from "../components/DualSpinner";

const formatMoney = (amount) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(Number(amount) || 0);

const formatDate = (date) => {
  if (!date) return "Date unavailable";
  return new Date(date).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const getLocalDateTime = () => {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 16);
};

const emptyReceiptDetails = (direction = "credit") => ({
  paymentMethodLabel: "Bank transfer",
  transactionTypeLabel: direction === "credit" ? "Credit" : "Debit",
  description: "Balance adjustment",
  senderName: "",
  senderBankName: "",
  senderAccountNumber: "",
  senderWalletName: "",
  senderWalletAddress: "",
  recipientName: "",
  recipientAccountNumber: "",
  recipientBankName: "",
  recipientWalletName: "",
  recipientWalletAddress: "",
  cryptoAsset: "USDT",
});

function AdminUserDetail({ label, value }) {
  return (
    <div className="rounded-lg bg-slate-50 p-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        {label}
      </p>
      <p className="mt-1 break-words text-sm text-slate-800">
        {value || "Not provided"}
      </p>
    </div>
  );
}

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [selectedId, setSelectedId] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [direction, setDirection] = useState("credit");
  const [amount, setAmount] = useState("");
  const [receiptDetails, setReceiptDetails] = useState(() =>
    emptyReceiptDetails("credit"),
  );
  const [transactionDate, setTransactionDate] = useState(() =>
    getLocalDateTime(),
  );
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [pendingDeactivation, setPendingDeactivation] = useState(null);

  const loadUsers = useCallback(async (requestedPage = 1) => {
    setLoading(true);
    setError("");

    try {
      const response = await getAdminUsers(requestedPage);
      setUsers(response.users || []);
      setTotalUsers(response.totalUsers || 0);
      setPage(response.page || requestedPage);
      setPages(Math.max(1, response.pages || 1));
      setSelectedId((current) =>
        response.users?.some((user) => user.id === current)
          ? current
          : response.users?.[0]?.id || "",
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load the customer directory.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers(1);
  }, [loadUsers]);

  useEffect(() => {
    if (!selectedId) {
      setSelectedUser(null);
      return undefined;
    }

    let active = true;
    setError("");

    getAdminUserDetails(selectedId)
      .then((response) => {
        if (active) setSelectedUser(response.user);
      })
      .catch((err) => {
        if (active) {
          setSelectedUser(null);
          setError(
            err.response?.data?.message || "Unable to load customer details.",
          );
        }
      });

    return () => {
      active = false;
    };
  }, [selectedId]);

  // Escape key closes the modal
  useEffect(() => {
    if (!isModalOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") closeModal();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isModalOpen, submitting]);

  const openUserModal = (user) => {
    setSelectedId(user.id);
    setNotice("");
    setError("");
    setDirection("credit");
    setAmount("");
    setReceiptDetails(emptyReceiptDetails("credit"));
    setTransactionDate(getLocalDateTime());
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (submitting) return;
    setIsModalOpen(false);
  };

  const refreshSelectedUser = async () => {
    await Promise.all([
      loadUsers(page),
      getAdminUserDetails(selectedId).then((response) =>
        setSelectedUser(response.user),
      ),
    ]);
  };

  const handleAdjustment = async (event) => {
    event.preventDefault();
    if (!selectedUser?.id) return;

    setSubmitting(true);
    setError("");
    setNotice("");

    try {
      const response = await adjustAdminUserBalance(selectedUser.id, {
        direction,
        amount: Number(amount),
        ...receiptDetails,
        transactionDate: new Date(transactionDate).toISOString(),
      });
      setNotice(response.message);
      setAmount("");
      setReceiptDetails(emptyReceiptDetails(direction));
      setTransactionDate(getLocalDateTime());
      await refreshSelectedUser();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to record the balance change.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeactivate = () => {
    if (!selectedUser?.id || selectedUser.accountStatus !== "active") return;
    setPendingDeactivation(selectedUser);
  };

  const confirmDeactivation = async () => {
    if (!pendingDeactivation?.id) return;
    setSubmitting(true);
    setError("");
    setNotice("");

    try {
      const response = await deactivateAdminUser(pendingDeactivation.id);
      setNotice(response.message);
      await refreshSelectedUser();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to deactivate customer access.",
      );
    } finally {
      setSubmitting(false);
      setPendingDeactivation(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="mb-2 flex items-center gap-2 text-2xl font-bold tracking-tight sm:text-3xl">
              <Users size={19} />
              <span className="text-xs font-bold uppercase tracking-wider">
                User Management
              </span>
            </div>

            <div>
              <button
                type="button"
                onClick={() => loadUsers(page)}
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold transition hover:bg-slate-100 disabled:opacity-60"
              >
                {loading ? (
                  <DualSpinner
                    size={16}
                    thickness={2}
                    label="Refreshing users"
                  />
                ) : (
                  <RefreshCw size={16} />
                )}
                {loading ? "Refreshing…" : "Refresh"}
              </button>
            </div>
          </div>
        </section>

        {error && !isModalOpen && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            {error}
          </div>
        )}
        {notice && !isModalOpen && (
          <div
            role="status"
            className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"
          >
            {notice}
          </div>
        )}

        <section className="space-y-4">
          <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Registered users
              </p>
              <p className="mt-2 text-3xl font-bold tabular-nums">
                {totalUsers}
              </p>
            </div>
            <Users className="text-blue-700" size={24} />
          </div>

          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            {loading ? (
              <div className="flex flex-col items-center justify-center gap-3 p-10">
                <DualSpinner size={36} thickness={3} label="Loading users" />
                <p className="text-sm text-slate-500">Loading users…</p>
              </div>
            ) : users.length === 0 ? (
              <p className="p-6 text-sm text-slate-500">No users found.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {users.map((user) => (
                  <button
                    type="button"
                    key={user.id}
                    onClick={() => openUserModal(user)}
                    className="w-full p-4 text-left transition hover:bg-slate-50"
                  >
                    <span className="flex items-start justify-between gap-3">
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold">
                          {user.firstName} {user.lastName}
                        </span>
                        <span className="mt-1 block truncate text-xs text-slate-500">
                          {user.email}
                        </span>
                      </span>
                      <span
                        className={`shrink-0 rounded-full px-2 py-1 text-[11px] font-semibold ${
                          user.accountStatus === "active"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-red-600"
                        }`}
                      >
                        {user.accountStatus}
                      </span>
                    </span>
                    <span className="mt-3 flex items-center justify-between text-xs text-slate-500">
                      <span>{user.account?.accountNumber || "No account"}</span>
                      <span className="font-semibold text-slate-800">
                        {formatMoney(user.account?.balance)}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            )}
            <div className="flex items-center justify-between border-t border-slate-100 p-3">
              <button
                type="button"
                onClick={() => loadUsers(Math.max(1, page - 1))}
                disabled={loading || page <= 1}
                aria-label="Previous page"
                className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
              >
                <ArrowLeft size={17} />
              </button>
              <span className="text-xs text-slate-500">
                Page {page} of {pages}
              </span>
              <button
                type="button"
                onClick={() => loadUsers(Math.min(pages, page + 1))}
                disabled={loading || page >= pages}
                aria-label="Next page"
                className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
              >
                <ArrowRight size={17} />
              </button>
            </div>
          </section>
        </section>
      </main>

      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          onClick={closeModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={
              selectedUser
                ? `Customer details for ${selectedUser.firstName} ${selectedUser.lastName}`
                : "Customer details"
            }
            onClick={(event) => event.stopPropagation()}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl"
          >
            {/* Modal header */}
            <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-slate-100 bg-white p-5">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                  <UserRound size={23} />
                </div>
                <div className="min-w-0">
                  <h3 className="truncate text-lg font-bold">
                    {selectedUser
                      ? `${selectedUser.firstName} ${selectedUser.lastName}`
                      : "Loading…"}
                  </h3>
                  <p className="truncate text-sm text-slate-500">
                    {selectedUser?.email || ""}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeModal}
                disabled={submitting}
                aria-label="Close"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 disabled:opacity-60"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-6 p-5">
              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                >
                  {error}
                </div>
              )}
              {notice && (
                <div
                  role="status"
                  className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"
                >
                  {notice}
                </div>
              )}

              {selectedUser ? (
                <>
                  <section className="rounded-2xl border border-slate-200 bg-white p-5">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <span
                        className={`shrink-0 rounded-full px-2 py-1 text-[11px] font-semibold ${
                          selectedUser.accountStatus === "active"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-red-600"
                        }`}
                      >
                        {selectedUser.accountStatus}
                      </span>
                    </div>
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      <div className="rounded-xl bg-slate-50 p-4">
                        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                          <Wallet size={15} /> Current balance
                        </p>
                        <p className="mt-2 text-2xl font-bold">
                          {formatMoney(selectedUser.account?.balance)}
                        </p>
                      </div>
                      <div className="rounded-xl bg-slate-50 p-4">
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                          Account
                        </p>
                        <p className="mt-2 break-all text-sm font-semibold">
                          {selectedUser.account?.accountNumber || "Unavailable"}
                        </p>
                        <p className="mt-1 text-xs capitalize text-slate-500">
                          {selectedUser.account
                            ? `${selectedUser.account.accountType || "Account type unavailable"} · ${selectedUser.account.accountCategory || "Category unavailable"} · ${selectedUser.account.accountStatus || "Status unavailable"}`
                            : "No account"}
                        </p>
                        {selectedUser.account && (
                          <p className="mt-1 text-xs text-slate-500">
                            Trading:{" "}
                            {selectedUser.account.tradingStatus || "inactive"}
                            {" · "}Earnings:{" "}
                            {formatMoney(selectedUser.account.earnings)}
                          </p>
                        )}
                      </div>
                      <div className="rounded-xl bg-slate-50 p-4 sm:col-span-2">
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                          Registered
                        </p>
                        <p className="mt-2 text-sm font-medium">
                          {formatDate(selectedUser.createdAt)}
                        </p>
                      </div>

                    </div>

                    <div className="mt-6 border-t border-slate-100 pt-5">
                      <h4 className="text-sm font-bold text-slate-900">
                        Application details
                      </h4>
                      <div className="mt-4 grid gap-4 sm:grid-cols-2">
                        <AdminUserDetail
                          label="Phone number"
                          value={selectedUser.phoneNumber}
                        />
                        <AdminUserDetail
                          label="Monthly salary / income"
                          value={
                            selectedUser.monthlySalary == null
                              ? null
                              : formatMoney(selectedUser.monthlySalary)
                          }
                        />
                        <AdminUserDetail
                          label="House address"
                          value={[
                            selectedUser.houseAddress,
                            selectedUser.city,
                            selectedUser.state,
                            selectedUser.zipCode,
                            selectedUser.country,
                          ]
                            .filter(Boolean)
                            .join(", ")}
                        />
                        <AdminUserDetail
                          label="Next of kin"
                          value={[
                            selectedUser.nextOfKinName,
                            selectedUser.nextOfKinRelationship,
                            selectedUser.nextOfKinPhone,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        />
                      </div>
                    </div>

                    {selectedUser.accountStatus === "active" ? (
                      <button
                        type="button"
                        onClick={handleDeactivate}
                        disabled={submitting}
                        className="mt-5 rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:opacity-50"
                      >
                        Deactivate customer access
                      </button>
                    ) : (
                      <p className="mt-5 text-sm text-slate-500">
                        Customer access is deactivated; historical records are
                        retained.
                      </p>
                    )}
                  </section>

                  {selectedUser.account &&
                    selectedUser.accountStatus === "active" && (
                      <form
                        onSubmit={handleAdjustment}
                        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5"
                      >
                        <div>
                          <h3 className="font-bold">Balance adjustment</h3>
                          <p className="mt-1 text-sm text-slate-500">
                            Every change is recorded in the customer transaction
                            history.
                          </p>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                          <div>
                            <label className="mb-2 block text-sm font-medium">
                              Adjustment
                            </label>
                            <select
                              value={direction}
                              onChange={(event) => {
                                const nextDirection = event.target.value;
                                setDirection(nextDirection);
                                setReceiptDetails((current) => ({
                                  ...current,
                                  transactionTypeLabel:
                                    nextDirection === "credit"
                                      ? "Credit"
                                      : "Debit",
                                }));
                              }}
                              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm"
                            >
                              <option value="credit">Credit</option>
                              <option value="debit">Debit</option>
                            </select>
                          </div>
                          <div>
                            <label className="mb-2 block text-sm font-medium">
                              Amount (USD)
                            </label>
                            <input
                              type="number"
                              min="0.01"
                              max="1000000"
                              step="0.01"
                              required
                              value={amount}
                              onChange={(event) =>
                                setAmount(event.target.value)
                              }
                              className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm"
                              placeholder="0.00"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="mb-2 block text-sm font-medium">
                            Transaction Date &amp; Time
                          </label>
                          <input
                            type="datetime-local"
                            required
                            value={transactionDate}
                            onChange={(event) =>
                              setTransactionDate(event.target.value)
                            }
                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm"
                          />
                          <p className="mt-1 text-xs text-slate-500">
                            Select the date and time that should appear in the
                            transaction history.
                          </p>
                        </div>
                        <AdjustmentReceiptFields
                          direction={direction}
                          values={receiptDetails}
                          onChange={(field, value) =>
                            setReceiptDetails((current) => ({
                              ...current,
                              [field]: value,
                            }))
                          }
                        />
                        <button
                          type="submit"
                          disabled={submitting || !amount}
                          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {submitting ? (
                            <>
                              <DualSpinner
                                size={16}
                                thickness={2}
                                color="#ffffff"
                                secondaryColor="rgba(255,255,255,0.45)"
                                label="Saving adjustment"
                              />
                              Saving…
                            </>
                          ) : (
                            `Record ${direction} transaction`
                          )}
                        </button>
                      </form>
                    )}
                </>
              ) : (
                <div className="flex min-h-48 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center">
                  <DualSpinner
                    size={36}
                    thickness={3}
                    label="Loading customer details"
                  />
                  <p className="text-sm text-slate-500">
                    Loading customer details…
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {pendingDeactivation && (
        <ConfirmDialog
          title="Deactivate customer access?"
          message={`Deactivate access for ${pendingDeactivation.firstName} ${pendingDeactivation.lastName}? Their account and transaction history will be retained.`}
          confirmLabel="Deactivate access"
          busy={submitting}
          busyLabel="Deactivating…"
          variant="danger"
          onCancel={() => setPendingDeactivation(null)}
          onConfirm={confirmDeactivation}
        />
      )}
    </div>
  );
}
