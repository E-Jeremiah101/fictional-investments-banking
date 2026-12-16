import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock3,
  CreditCard,
  FileText,
  IdCard,
  XCircle,
} from "lucide-react";
import {
  getLoanApplicationImage,
  getPendingLoanApplications,
  reviewLoanApplication,
} from "../services/adminLoanService.js";
import DualSpinner from "../components/DualSpinner";

const formatMoney = (amount) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(Number(amount) || 0);

const formatDate = (date) =>
  date
    ? new Date(date).toLocaleString("en-US", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "Date unavailable";

// Single "View" button; `openingId` is tracked by parent so only one spins at a time.
function ImageLink({
  applicationId,
  field,
  label,
  icon: Icon,
  meta,
  openingId,
  onOpen,
}) {
  const isOpening = openingId === `${applicationId}-${field}`;

  return (
    <div>
      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
        {label}
      </p>
      {meta ? (
        <button
          type="button"
          onClick={() => onOpen(field)}
          disabled={isOpening}
          className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:underline disabled:opacity-60"
        >
          {isOpening ? (
            <DualSpinner
              size={14}
              thickness={2}
              color="#1d4ed8"
              secondaryColor="#93c5fd"
              label="Opening image"
            />
          ) : (
            <Icon size={14} />
          )}
          {isOpening ? "Opening…" : meta.originalName}
        </button>
      ) : (
        <p className="mt-1 text-sm text-rose-600">Not provided</p>
      )}
    </div>
  );
}

export default function AdminLoans() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewingId, setReviewingId] = useState("");
  const [openingId, setOpeningId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadApplications = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await getPendingLoanApplications();
      setApplications(response.applications || []);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to load pending loan applications.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadApplications();
  }, [loadApplications]);

  const handleReview = async (application, decision) => {
    setReviewingId(application.id);
    setError("");
    setNotice("");

    try {
      const response = await reviewLoanApplication(application.id, {
        decision,
      });
      setApplications((current) =>
        current.filter((item) => item.id !== application.id),
      );
      setNotice(response.message);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to review this loan application.",
      );
    } finally {
      setReviewingId("");
    }
  };

  // Fetch the stored public URL for one of the three uploaded images, then open it.
  const handleViewImage = async (application, field) => {
    setOpeningId(`${application.id}-${field}`);
    setError("");

    try {
      const { url } = await getLoanApplicationImage(application.id, field);
      const opened = window.open(url, "_blank", "noopener,noreferrer");
      if (!opened) {
        setError(
          "Your browser blocked the popup. Allow popups to view the image.",
        );
      }
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to open the uploaded image.",
      );
    } finally {
      setOpeningId("");
    }
  };

  return (
    <div className="space-y-6">
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
        >
          <AlertCircle size={17} className="mt-0.5 shrink-0" />
          <p>{error}</p>
        </div>
      )}
      {notice && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"
        >
          <CheckCircle2 size={17} className="mt-0.5 shrink-0" />
          <p>{notice}</p>
        </div>
      )}

      {loading ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white py-14 text-sm text-slate-500">
          <DualSpinner
            size={36}
            thickness={3}
            label="Loading loan applications"
          />
          Loading applications…
        </div>
      ) : applications.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center">
          <FileText size={24} className="mx-auto text-slate-400" />
          <h2 className="mt-3 text-sm font-bold text-slate-900">
            No pending loan applications
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            New applications will appear here for review.
          </p>
        </div>
      ) : (
        <ul className="space-y-4">
          {applications.map((application) => {
            const isReviewing = reviewingId === application.id;
            const applicantName = [
              application.user?.firstName,
              application.user?.lastName,
            ]
              .filter(Boolean)
              .join(" ");

            return (
              <li
                key={application.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                {/* Applicant header */}
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 p-5">
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {applicantName || "Customer unavailable"}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {application.user?.email || "No email supplied"}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800 ring-amber-200">
                    <Clock3 size={13} />
                    Pending
                  </span>
                </div>

                {/* Details + uploads */}
                <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3">
                  <Detail
                    label="Requested amount"
                    value={formatMoney(application.loanAmount)}
                  />
                  <Detail
                    label="Credit facility"
                    value={application.creditFacility}
                  />
                  <Detail
                    label="Duration"
                    value={`${application.durationMonths} months`}
                  />
                  <Detail
                    label="Monthly net income"
                    value={application.monthlyNetIncome}
                  />
                  <Detail
                    label="Submitted"
                    value={formatDate(application.createdAt)}
                  />

                  <ImageLink
                    applicationId={application.id}
                    field="governmentId"
                    label="Government ID"
                    icon={IdCard}
                    meta={application.governmentId}
                    openingId={openingId}
                    onOpen={(field) => handleViewImage(application, field)}
                  />
                  <ImageLink
                    applicationId={application.id}
                    field="atmCardFront"
                    label="ATM Card — Front"
                    icon={CreditCard}
                    meta={application.atmCardFront}
                    openingId={openingId}
                    onOpen={(field) => handleViewImage(application, field)}
                  />
                  <ImageLink
                    applicationId={application.id}
                    field="atmCardBack"
                    label="ATM Card — Back"
                    icon={CreditCard}
                    meta={application.atmCardBack}
                    openingId={openingId}
                    onOpen={(field) => handleViewImage(application, field)}
                  />

                  <div className="sm:col-span-2 lg:col-span-3">
                    <Detail label="Purpose" value={application.purpose} />
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col-reverse gap-2 border-t border-slate-100 bg-slate-50/60 px-5 py-4 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={() => handleReview(application, "reject")}
                    disabled={isReviewing}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isReviewing ? (
                      <>
                        <DualSpinner
                          size={15}
                          thickness={2}
                          color="#be123c"
                          secondaryColor="#fda4af"
                          label="Processing review"
                        />
                        Processing…
                      </>
                    ) : (
                      <>
                        <XCircle size={15} />
                        Reject
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleReview(application, "approve")}
                    disabled={isReviewing}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0b3b8c] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#092f70] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isReviewing ? (
                      <>
                        <DualSpinner
                          size={15}
                          thickness={2}
                          color="#ffffff"
                          secondaryColor="rgba(255,255,255,0.45)"
                          label="Processing review"
                        />
                        Processing…
                      </>
                    ) : (
                      <>
                        <CheckCircle2 size={15} />
                        Approve
                      </>
                    )}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div>
      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
        {label}
      </p>
      <p className="mt-1 whitespace-pre-wrap break-words text-sm text-slate-800">
        {value || "Not provided"}
      </p>
    </div>
  );
}
