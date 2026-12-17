import { useEffect, useState } from "react";
import { Save, Wallet, Building2 } from "lucide-react";
import toast from "react-hot-toast";
import {
  getPaymentInstructions,
  updatePaymentInstructions,
} from "../services/paymentInstructionsService.js";

const walletFields = [
  {
    name: "walletName",
    label: "Wallet name",
    maxLength: 80,
    placeholder: "e.g. USDT TRC20 wallet",
  },
  {
    name: "walletAddress",
    label: "Wallet address",
    maxLength: 200,
    placeholder: "Wallet address",
    wide: true,
  },
];

const bankFields = [
  {
    name: "bankName",
    label: "Bank name",
    maxLength: 100,
    placeholder: "e.g. Chase Bank",
  },
  {
    name: "bankAccountName",
    label: "Account holder name",
    maxLength: 100,
    placeholder: "Name on the account",
  },
  {
    name: "bankAccountNumber",
    label: "Account number",
    maxLength: 50,
    placeholder: "Account number",
  },
  {
    name: "bankRoutingNumber",
    label: "Routing number",
    maxLength: 50,
    placeholder: "Routing number",
  },
  {
    name: "bankSwiftCode",
    label: "SWIFT / BIC code",
    maxLength: 30,
    placeholder: "e.g. CHASUS33",
    wide: true,
  },
];

const allFields = [...walletFields, ...bankFields];

const emptyInstructions = Object.fromEntries(
  allFields.map(({ name }) => [name, ""]),
);

export default function AdminPaymentInstructions() {
  const [instructions, setInstructions] = useState(emptyInstructions);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getPaymentInstructions()
      .then((data) => setInstructions({ ...emptyInstructions, ...data }))
      .catch((err) =>
        toast.error(
          err.response?.data?.message || "Unable to load payment instructions.",
        ),
      )
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setInstructions((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const response = await updatePaymentInstructions(instructions);
      setInstructions({ ...emptyInstructions, ...response.instructions });
      toast.success(response.message || "Payment details saved.");
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Unable to save payment instructions.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Crypto wallet */}
        <section>
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-slate-900 text-white">
              <Wallet size={16} aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Crypto wallet
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Deposit address customers use for crypto payments.
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {walletFields.map(
              ({ name, label, maxLength, placeholder, wide }) => (
                <label
                  key={name}
                  className={`block text-sm font-medium text-slate-700 ${
                    wide ? "sm:col-span-2" : ""
                  }`}
                >
                  {label}
                  <input
                    type="text"
                    name={name}
                    maxLength={maxLength}
                    value={instructions[name] || ""}
                    onChange={handleChange}
                    placeholder={placeholder}
                    className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-900 focus:ring-1 focus:ring-slate-900"
                  />
                </label>
              ),
            )}
          </div>
        </section>

        {/* Bank details */}
        <section className="border-t border-slate-200 pt-8">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-slate-100 text-slate-700">
              <Building2 size={16} aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Bank details
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Bank account customers use for transfers.
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {bankFields.map(({ name, label, maxLength, placeholder, wide }) => (
              <label
                key={name}
                className={`block text-sm font-medium text-slate-700 ${
                  wide ? "sm:col-span-2" : ""
                }`}
              >
                {label}
                <input
                  type="text"
                  name={name}
                  maxLength={maxLength}
                  value={instructions[name] || ""}
                  onChange={handleChange}
                  placeholder={placeholder}
                  className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-900 focus:ring-1 focus:ring-slate-900"
                />
              </label>
            ))}
          </div>
        </section>

        <div className="flex justify-end border-t border-slate-200 pt-5">
          <button
            type="submit"
            disabled={saving || loading}
            className="inline-flex items-center gap-2 rounded-md bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Save size={15} aria-hidden="true" />
            {saving ? "Saving…" : "Save payment details"}
          </button>
        </div>
      </form>
    </div>
  );
}
