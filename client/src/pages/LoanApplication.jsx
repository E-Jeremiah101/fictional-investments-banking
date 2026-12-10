
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock3,
  CreditCard,
  IdCard,
  Info,
  LoaderCircle,
  UploadCloud,
  X,
  FileText,
  Image as ImageIcon,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  loanDurations,
  loanFacilities,
  monthlyIncomeRanges,
} from "../data/loanOptions.js";
import {
  createLoanApplication,
  getMyLoanApplications,
} from "../services/loanService.js";

const emptyForm = {
  loanAmount: "",
  durationMonths: "",
  creditFacility: "",
  purpose: "",
  monthlyNetIncome: "",
  acceptedTerms: false,
};

const ACCEPTED_ID_TYPES = ["image/jpeg", "image/png", "application/pdf"];
const MAX_ID_FILE_BYTES = 5 * 1024 * 1024;
const REPAYMENT_RATE = 0.08;

const statusStyles = {
  pending: "bg-amber-50 text-amber-800 ring-amber-200",
  approved: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  rejected: "bg-rose-50 text-rose-800 ring-rose-200",
};

const statusLabels = {
  pending: "Under review",
  approved: "Approved",
  rejected: "Not approved",
};

const formatMoney = (amount) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(Number(amount) || 0);

const formatFileSize = (bytes) =>
  bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    : `${Math.ceil(bytes / 1024)} KB`;

const validateFile = (file) => {
  if (!file) return "Required.";
  if (!ACCEPTED_ID_TYPES.includes(file.type))
    return "Must be a JPG, PNG or PDF file.";
  if (file.size > MAX_ID_FILE_BYTES) return "Must be 5MB or smaller.";
  return null;
};

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b3b8c]";

const inputClass = `mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#0b3b8c] focus:ring-2 focus:ring-[#0b3b8c]/15 ${focusRing}`;

export default function LoanApplication() {
  const navigate = useNavigate();
  const idInputRef = useRef(null);
  const atmFrontInputRef = useRef(null);
  const atmBackInputRef = useRef(null);

  const [form, setForm] = useState(emptyForm);
  const [governmentIdFile, setGovernmentIdFile] = useState(null);
  const [atmFrontFile, setAtmFrontFile] = useState(null);
  const [atmBackFile, setAtmBackFile] = useState(null);
  const [fileErrors, setFileErrors] = useState({
    governmentId: "",
    atmFront: "",
    atmBack: "",
  });

  const [applications, setApplications] = useState([]);
  const [loadingApplications, setLoadingApplications] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;
    getMyLoanApplications()
      .then((response) => {
        if (active) setApplications(response.applications || []);
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              "Unable to load your loan application history.",
          );
        }
      })
      .finally(() => {
        if (active) setLoadingApplications(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const updateForm = (event) => {
    const { name, value, checked, type } = event.target;
    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const acceptFile = (key, setter, file, inputEl) => {
    const message = validateFile(file);
    if (message) {
      setter(null);
      if (inputEl) inputEl.value = "";
      setFileErrors((e) => ({ ...e, [key]: message }));
      return;
    }
    setter(file);
    setFileErrors((e) => ({ ...e, [key]: "" }));
  };

  const makeFileHandler = (key, setter) => (event) => {
    const file = event.target.files?.[0] || null;
    acceptFile(key, setter, file, event.target);
  };

  const clearFile = (key, setter, inputRef) => {
    setter(null);
    if (inputRef.current) inputRef.current.value = "";
    setFileErrors((e) => ({ ...e, [key]: "" }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    const idError = validateFile(governmentIdFile);
    const frontError = validateFile(atmFrontFile);
    const backError = validateFile(atmBackFile);

    if (idError || frontError || backError) {
      setFileErrors({
        governmentId: idError || "",
        atmFront: frontError || "",
        atmBack: backError || "",
      });
      setError("Upload all three required images to continue.");
      return;
    }

    setSubmitting(true);

    try {
      const payload = new FormData();
      payload.append("loanAmount", form.loanAmount);
      payload.append("durationMonths", form.durationMonths);
      payload.append("creditFacility", form.creditFacility);
      payload.append("purpose", form.purpose);
      payload.append("monthlyNetIncome", form.monthlyNetIncome);
      payload.append("acceptedTerms", form.acceptedTerms);
      payload.append("governmentId", governmentIdFile);
      payload.append("atmCardFront", atmFrontFile);
      payload.append("atmCardBack", atmBackFile);

      const response = await createLoanApplication(payload);
      setApplications((current) => [response.application, ...current]);
      setSuccess(response.message || "Your loan application was submitted.");

      setForm(emptyForm);
      setGovernmentIdFile(null);
      setAtmFrontFile(null);
      setAtmBackFile(null);
      setFileErrors({ governmentId: "", atmFront: "", atmBack: "" });
      if (idInputRef.current) idInputRef.current.value = "";
      if (atmFrontInputRef.current) atmFrontInputRef.current.value = "";
      if (atmBackInputRef.current) atmBackInputRef.current.value = "";
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to submit your loan application.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const principal = Number(form.loanAmount) || 0;
  const repaymentCharge = principal * REPAYMENT_RATE;
  const totalRepayable = principal + repaymentCharge;

  return (
    <div className="min-h-screen bg-white mb-15 ">
      {/* Page header */}
      <div className=" bg-white">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-2 py-4 sm:px-6">
          <button
            type="button"
            onClick={() => navigate("/loans")}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
            aria-label="Back to loans"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 className="text-base font-semibold text-slate-900">
              Loan application
            </h1>
            <p className="text-xs text-slate-500">
              Takes about 5 minutes to complete
            </p>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-1 py-8 sm:px-6 sm:py-10 ">
        {error && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
          >
            <AlertCircle
              size={16}
              className="mt-0.5 shrink-0"
              aria-hidden="true"
            />
            <p>{error}</p>
          </div>
        )}
        {success && (
          <div
            role="status"
            className="mb-5 flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
          >
            <CheckCircle2
              size={16}
              className="mt-0.5 shrink-0"
              aria-hidden="true"
            />
            <p>{success}</p>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <fieldset disabled={submitting} className="space-y-6">
            {/* 01 — Loan details */}
            <StepCard
              title="Loan details"
              description="Tell us how much you need and what for."
            >
              <Field label="Loan amount" htmlFor="loanAmount" required>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-500">
                    $
                  </span>
                  <input
                    id="loanAmount"
                    name="loanAmount"
                    type="number"
                    min="0.01"
                    step="0.01"
                    required
                    value={form.loanAmount}
                    onChange={updateForm}
                    placeholder="0.00"
                    aria-describedby="repayment-note"
                    className={`${inputClass} pl-8 text-base tabular-nums`}
                  />
                </div>
                <p
                  id="repayment-note"
                  className="mt-2 flex items-center gap-1.5 text-xs text-slate-500"
                >
                  <Info size={12} aria-hidden="true" />
                  An 8% repayment charge applies to your loan amount.
                </p>
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Duration" htmlFor="durationMonths" required>
                  <select
                    id="durationMonths"
                    name="durationMonths"
                    required
                    value={form.durationMonths}
                    onChange={updateForm}
                    className={inputClass}
                  >
                    <option value="">Select a duration</option>
                    {loanDurations.map(({ value, label }) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field
                  label="Monthly net income"
                  htmlFor="monthlyNetIncome"
                  required
                >
                  <select
                    id="monthlyNetIncome"
                    name="monthlyNetIncome"
                    required
                    value={form.monthlyNetIncome}
                    onChange={updateForm}
                    className={inputClass}
                  >
                    <option value="">Select a range</option>
                    {monthlyIncomeRanges.map((range) => (
                      <option key={range} value={range}>
                        {range}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>

              <Field label="Credit facility" htmlFor="creditFacility" required>
                <select
                  id="creditFacility"
                  name="creditFacility"
                  required
                  value={form.creditFacility}
                  onChange={updateForm}
                  className={inputClass}
                >
                  <option value="">Select a loan or credit facility</option>
                  {loanFacilities.map((facility) => (
                    <option key={facility} value={facility}>
                      {facility}
                    </option>
                  ))}
                </select>
              </Field>

              <Field
                label="Purpose of loan"
                htmlFor="purpose"
                required
                hint="Max 2000 characters"
              >
                <textarea
                  id="purpose"
                  name="purpose"
                  required
                  maxLength={2000}
                  rows={4}
                  value={form.purpose}
                  onChange={updateForm}
                  placeholder="Tell us what you plan to use the loan for."
                  className={`${inputClass} resize-y`}
                />
              </Field>

              {principal > 0 && (
                <div className="overflow-hidden rounded-xl border border-[#0b3b8c]/15 bg-gradient-to-br from-[#0b3b8c]/5 to-white">
                  <div className="flex items-center gap-2 border-b border-[#0b3b8c]/10 px-5 py-3">
                    <Sparkles
                      size={14}
                      className="text-[#0b3b8c]"
                      aria-hidden="true"
                    />
                    <p className="text-sm font-semibold text-slate-900">
                      Estimated repayment
                    </p>
                  </div>
                  <div className="px-5 py-4">
                    <dl className="space-y-2 text-sm text-slate-600">
                      <div className="flex justify-between">
                        <dt>Loan amount</dt>
                        <dd className="font-medium tabular-nums text-slate-900">
                          {formatMoney(principal)}
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt>Repayment charge (8%)</dt>
                        <dd className="font-medium tabular-nums text-slate-900">
                          + {formatMoney(repaymentCharge)}
                        </dd>
                      </div>
                      <div className="mt-2 flex justify-between border-t border-[#0b3b8c]/10 pt-2 text-base font-semibold text-slate-900">
                        <dt>Total repayable</dt>
                        <dd className="tabular-nums">
                          {formatMoney(totalRepayable)}
                        </dd>
                      </div>
                    </dl>
                    <p className="mt-3 text-xs leading-5 text-slate-500">
                      Estimate only. Final terms are confirmed in your offer.
                    </p>
                  </div>
                </div>
              )}
            </StepCard>

            {/* 02 — Documents */}
            <StepCard
              title="Valid documents"
              description="Upload clear photos or PDFs. Max 5 MB each."
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <UploadSlot
                  id="governmentId"
                  icon={IdCard}
                  label="Government-issued ID"
                  hint="National ID, passport or driver's license"
                  inputRef={idInputRef}
                  file={governmentIdFile}
                  error={fileErrors.governmentId}
                  onChange={makeFileHandler(
                    "governmentId",
                    setGovernmentIdFile,
                  )}
                  onDropFile={(file) =>
                    acceptFile(
                      "governmentId",
                      setGovernmentIdFile,
                      file,
                      idInputRef.current,
                    )
                  }
                  onClear={() =>
                    clearFile("governmentId", setGovernmentIdFile, idInputRef)
                  }
                />
                <UploadSlot
                  id="atmFront"
                  icon={CreditCard}
                  label="ATM card (front)"
                  hint="The side showing your card number"
                  inputRef={atmFrontInputRef}
                  file={atmFrontFile}
                  error={fileErrors.atmFront}
                  onChange={makeFileHandler("atmFront", setAtmFrontFile)}
                  onDropFile={(file) =>
                    acceptFile(
                      "atmFront",
                      setAtmFrontFile,
                      file,
                      atmFrontInputRef.current,
                    )
                  }
                  onClear={() =>
                    clearFile("atmFront", setAtmFrontFile, atmFrontInputRef)
                  }
                />
                <UploadSlot
                  id="atmBack"
                  icon={CreditCard}
                  label="ATM card (back)"
                  hint="The side with the signature strip"
                  inputRef={atmBackInputRef}
                  file={atmBackFile}
                  error={fileErrors.atmBack}
                  onChange={makeFileHandler("atmBack", setAtmBackFile)}
                  onDropFile={(file) =>
                    acceptFile(
                      "atmBack",
                      setAtmBackFile,
                      file,
                      atmBackInputRef.current,
                    )
                  }
                  onClear={() =>
                    clearFile("atmBack", setAtmBackFile, atmBackInputRef)
                  }
                />
              </div>
            </StepCard>

            {/* 03 — Confirm */}
            <StepCard
              title="Confirm and submit"
              description="Review the terms and confirm your application."
            >
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-start gap-2.5">
                  <ShieldCheck
                    size={16}
                    className="mt-0.5 shrink-0 text-[#0b3b8c]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      Repayment terms
                    </p>
                    <p className="mt-1.5 text-sm leading-6 text-slate-600">
                      A flat{" "}
                      <strong className="text-slate-900">
                        8% repayment charge
                      </strong>{" "}
                      is applied to your loan amount. This is added to the
                      principal and repaid together over your selected duration.
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      <span className="font-medium text-slate-900">
                        Example:
                      </span>{" "}
                      a $1,000 loan repays{" "}
                      <span className="tabular-nums">$1,080</span> in total.
                    </p>
                  </div>
                </div>
              </div>

              <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 bg-white p-4 text-sm leading-6 text-slate-700 transition hover:border-slate-300">
                <input
                  type="checkbox"
                  name="acceptedTerms"
                  required
                  checked={form.acceptedTerms}
                  onChange={updateForm}
                  className={`mt-0.5 h-4 w-4 shrink-0 rounded border-slate-400 text-[#0b3b8c] focus:ring-[#0b3b8c] ${focusRing}`}
                />
                <span>
                  I confirm the information above is accurate, I have read the
                  repayment terms, and I consent to this application being
                  assessed.
                </span>
              </label>
            </StepCard>
          </fieldset>

          <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => navigate("/loans")}
              disabled={submitting}
              className={`inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60 ${focusRing}`}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className={`inline-flex items-center justify-center gap-2 rounded-lg bg-[#0b3b8c] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#092f70] disabled:cursor-not-allowed disabled:opacity-60 ${focusRing}`}
            >
              {submitting ? (
                <>
                  <LoaderCircle size={15} className="animate-spin" />
                  Submitting…
                </>
              ) : (
                "Submit application"
              )}
            </button>
          </div>
        </form>

        <section aria-labelledby="my-loan-applications-title" className="mt-12">
          <div className="flex items-center justify-between gap-3">
            <h2
              id="my-loan-applications-title"
              className="text-sm font-semibold text-slate-900"
            >
              Your applications
            </h2>
            {loadingApplications && (
              <LoaderCircle
                size={14}
                className="animate-spin text-slate-500"
                aria-label="Loading applications"
              />
            )}
          </div>

          {!loadingApplications && applications.length === 0 ? (
            <div className="mt-4 rounded-lg border border-dashed border-slate-300 bg-white px-5 py-8 text-center">
              <p className="text-sm text-slate-500">No applications yet.</p>
              <p className="mt-1 text-xs text-slate-400">
                Submit the form above to get started.
              </p>
            </div>
          ) : (
            <ul className="mt-4 space-y-3">
              {applications.map((application) => (
                <li
                  key={application.id}
                  className="flex flex-wrap items-start justify-between gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3.5"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900">
                      {application.creditFacility}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      <span className="tabular-nums">
                        {formatMoney(application.loanAmount)}
                      </span>{" "}
                      · {application.durationMonths} months ·{" "}
                      {new Date(application.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${
                      statusStyles[application.status] || statusStyles.pending
                    }`}
                  >
                    {application.status === "pending" && (
                      <Clock3 size={11} aria-hidden="true" />
                    )}
                    {statusLabels[application.status] || application.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

function StepCard({ step, title, description, children }) {
  return (
    <section className="overflow-hidden rounded-xl bg-white shadow-sm">
      <div className="border-b border-slate-100 px-5 py-4 sm:px-6">
        <div className="flex items-start gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
            {description && (
              <p className="mt-0.5 text-xs text-slate-500">{description}</p>
            )}
          </div>
        </div>
      </div>
      <div className="space-y-5 px-5 py-5 sm:px-6">{children}</div>
    </section>
  );
}

function Field({ label, htmlFor, required, hint, children }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={htmlFor} className="text-sm font-medium text-slate-800">
          {label}
        </label>
        {hint && <span className="text-xs text-slate-500">{hint}</span>}
      </div>
      {children}
    </div>
  );
}

function UploadSlot({
  id,
  icon: Icon,
  label,
  hint,
  inputRef,
  file,
  error,
  onChange,
  onDropFile,
  onClear,
}) {
  const [dragging, setDragging] = useState(false);

  const handleDragOver = (event) => {
    event.preventDefault();
    if (!dragging) setDragging(true);
  };
  const handleDragLeave = (event) => {
    if (event.currentTarget.contains(event.relatedTarget)) return;
    setDragging(false);
  };
  const handleDrop = (event) => {
    event.preventDefault();
    setDragging(false);
    const dropped = event.dataTransfer.files?.[0];
    if (dropped) onDropFile(dropped);
  };

  const isImage = file && file.type.startsWith("image/");
  const FileIcon = isImage ? ImageIcon : FileText;

  const stateClasses = error
    ? "border-rose-300 bg-rose-50/40"
    : dragging
      ? "border-[#0b3b8c] bg-[#0b3b8c]/5"
      : file
        ? "border-emerald-300 bg-emerald-50/40"
        : "border-slate-300 bg-white hover:border-[#0b3b8c]/60 hover:bg-slate-50";

  return (
    <div>
      <label
        htmlFor={id}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative flex cursor-pointer flex-col rounded-xl border-2 border-dashed p-4 transition-colors ${stateClasses} ${focusRing}`}
      >
        <input
          ref={inputRef}
          id={id}
          type="file"
          accept={ACCEPTED_ID_TYPES.join(",")}
          onChange={onChange}
          className="sr-only"
        />

        {!file ? (
          <>
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0b3b8c]/10 text-[#0b3b8c]">
              <Icon size={18} aria-hidden="true" />
            </span>
            <p className="mt-3 text-sm font-medium text-slate-900">{label}</p>
            <p className="mt-0.5 text-xs text-slate-500">{hint}</p>

            <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-[#0b3b8c]">
              <UploadCloud size={13} aria-hidden="true" />
              {dragging ? "Drop to upload" : "Click to upload"}
              <span className="font-normal text-slate-400">or drag</span>
            </p>
          </>
        ) : (
          <>
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                <FileIcon size={18} aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-slate-900">
                  {file.name}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {formatFileSize(file.size)} · {label}
                </p>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  onClear();
                }}
                aria-label={`Remove ${label}`}
                className={`shrink-0 rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 ${focusRing}`}
              >
                <X size={14} aria-hidden="true" />
              </button>
            </div>
            <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-emerald-700">
              <CheckCircle2 size={13} aria-hidden="true" />
              Uploaded — click to replace
            </p>
          </>
        )}
      </label>

      {error && (
        <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-rose-600">
          <AlertCircle size={12} aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  );
}