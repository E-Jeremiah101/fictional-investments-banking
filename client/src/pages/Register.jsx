import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  Lock,
  ChevronRight,
  Check,
  Eye,
  EyeOff,
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { bankCountries } from "../data/bankCountries.js";
import logo from "../assets/PrimeStoneNoBg.png";
import loginBackground from "../assets/login-background.jpg";

const initialFormData = {
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  confirmPassword: "",
  phoneNumber: "",
  houseAddress: "",
  city: "",
  state: "",
  zipCode: "",
  country: "",
  nextOfKinName: "",
  nextOfKinRelationship: "",
  nextOfKinPhone: "",
  monthlySalary: "",
  accountType: "checking",
  accountCategory: "personal",
  transactionPin: "",
};

const inputClassName =
  "w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-[#0b3b8c] focus:ring-1 focus:ring-[#0b3b8c]";

const steps = [
  {
    key: "personal",
    label: "Personal",
    title: "Applicant details",
  },
  {
    key: "contact",
    label: "Contact",
    title: "Contact & residency",
  },
  {
    key: "account",
    label: "Account",
    title: "Account selection",
  },
  {
    key: "security",
    label: "Security",
    title: "Login & security",
  },
];

const passwordRules = [
  { key: "length", label: "At least 8 characters", test: (v) => v.length >= 8 },
  { key: "upper", label: "One uppercase letter", test: (v) => /[A-Z]/.test(v) },
  { key: "lower", label: "One lowercase letter", test: (v) => /[a-z]/.test(v) },
  { key: "number", label: "One number", test: (v) => /[0-9]/.test(v) },
  {
    key: "special",
    label: "One special character",
    test: (v) => /[^A-Za-z0-9]/.test(v),
  },
];

function FormField({
  id,
  label,
  hint,
  type = "text",
  required,
  children,
  ...inputProps
}) {
  return (
    <div className="min-w-0">
      <label
        htmlFor={id}
        className="mb-1.5 block text-xs font-medium text-slate-700"
      >
        {label}
      </label>
      {children || (
        <input
          id={id}
          name={id}
          type={type}
          required={required}
          className={inputClassName}
          {...inputProps}
        />
      )}
      {hint && (
        <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
          {hint}
        </p>
      )}
    </div>
  );
}

function FormSection({ title, note, children }) {
  return (
    <fieldset className="min-w-0 space-y-4">
      <legend className="mb-3 w-full border-b border-slate-200 pb-1.5 text-xs font-semibold text-slate-900">
        {title}
      </legend>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">{children}</div>
      {note && (
        <p className="border-l-2 border-slate-300 pl-3 text-[11px] leading-relaxed text-slate-500">
          {note}
        </p>
      )}
    </fieldset>
  );
}

function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const formRef = useRef(null);
  const [formData, setFormData] = useState(initialFormData);
  const [currentStep, setCurrentStep] = useState(0);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPin, setShowPin] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
  };

  const handleContinue = () => {
    if (formRef.current?.reportValidity()) {
      setCurrentStep((step) => Math.min(step + 1, steps.length - 1));
    }
  };

  const passwordChecks = passwordRules.map((rule) => ({
    ...rule,
    passed: rule.test(formData.password),
  }));
  const isPasswordStrong = passwordChecks.every((r) => r.passed);
  const passwordsMatch =
    formData.password.length > 0 &&
    formData.password === formData.confirmPassword;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!isPasswordStrong) {
      setError("Please make sure your password meets all the requirements.");
      return;
    }
    if (!passwordsMatch) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);

    try {
      const { confirmPassword, ...payload } = formData;
      await register({
        ...payload,
        monthlySalary: Number(formData.monthlySalary),
      });
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to create your account. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const isLast = currentStep === steps.length - 1;

  return (
    <div className="min-h-screen bg-white">
      <div className="grid min-h-screen lg:grid-cols-[2fr_3fr]">
        {/* Left: background image panel */}
        <div className="relative overflow-hidden">
          <img
            src={loginBackground}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-[#0b3b8c]/90 via-[#0b3b8c]/75 to-[#061a3d]/90" />

          {/* Desktop content */}
          <div className="relative hidden h-full flex-col justify-between p-10 text-white lg:flex">
            <Link
              to="/"
              className="flex items-center gap-3"
              aria-label="Go to home"
            >
              <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-lg bg-white/10 backdrop-blur-sm">
                <img
                  src={logo}
                  alt="PrimeStone Capital"
                  className="h-full w-full object-contain p-1.5"
                />
              </div>
              <div className="leading-tight">
                <p className="text-sm font-semibold">PrimeStone Capital</p>
                <p className="text-[10px] uppercase tracking-[0.15em] text-white/60">
                  Online banking
                </p>
              </div>
            </Link>

            <div className="max-w-md">
              <h1 className="text-2xl font-medium leading-tight tracking-tight">
                Create your account in minutes.
              </h1>

              {/* Vertical stepper */}
              <ol className="mt-8 space-y-4">
                {steps.map((s, index) => {
                  const isComplete = index < currentStep;
                  const isCurrent = index === currentStep;
                  return (
                    <li key={s.key} className="flex items-start gap-3">
                      <span
                        className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold transition ${
                          isComplete
                            ? "bg-white text-[#0b3b8c]"
                            : isCurrent
                              ? "bg-white/20 text-white ring-1 ring-white/40"
                              : "bg-white/10 text-white/50"
                        }`}
                      >
                        {isComplete ? (
                          <Check size={12} strokeWidth={3} />
                        ) : (
                          index + 1
                        )}
                      </span>
                      <div className="min-w-0">
                        <p
                          className={`text-sm font-medium ${
                            isCurrent
                              ? "text-white"
                              : isComplete
                                ? "text-white/90"
                                : "text-white/50"
                          }`}
                        >
                          {s.title}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>

            <div className="flex items-center gap-2 text-xs text-white/60"></div>
          </div>

          {/* Mobile hero */}
          <div className="relative flex flex-col justify-between px-5 py-5 text-white lg:hidden">
            <Link
              to="/"
              className="flex items-center gap-3 "
              aria-label="Go to home"
            >
              <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-lg bg-white/10 backdrop-blur-sm">
                <img
                  src={logo}
                  alt="PrimeStone Capital"
                  className="h-full w-full object-contain "
                />
              </div>
              <div className="leading-tight">
                <p className="text-sm font-semibold">PrimeStone Capital</p>
                <p className="text-[10px] uppercase tracking-widest text-white/60">
                  Online banking
                </p>
              </div>
            </Link>

            <div className="mt-4 flex items-center justify-between gap-3"></div>
            <div className="mt-9 flex items-center justify-between gap-3">
              <h1 className="text-xl font-medium leading-tight tracking-tight">
                Create your account in minutes.
              </h1>
            </div>
          </div>
        </div>

        {/* Right: form panel */}
        <div className="flex flex-col bg-white">
          {/* Desktop top bar */}
          <div className="hidden border-b border-slate-200 px-8 py-4 lg:flex lg:items-center lg:justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Personal Account Application
              </p>
            </div>
            <Link
              to="/login"
              className="rounded-md border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              Sign in
            </Link>
          </div>

          {/* Mobile progress bar */}
          <div className="border-b border-slate-200 bg-white px-5 py-3 lg:hidden">
            <div className="flex items-center gap-1.5">
              {steps.map((s, index) => (
                <div
                  key={s.key}
                  className={`h-1 flex-1 rounded-full transition ${
                    index <= currentStep ? "bg-[#0b3b8c]" : "bg-slate-200"
                  }`}
                />
              ))}
            </div>
            <p className="mt-2 text-xs font-medium text-slate-900">
              {steps[currentStep].title}
            </p>
          </div>

          {/* Form */}
          <div className="flex flex-1 flex-col overflow-y-auto">
            <div className="mx-auto w-full max-w-xl flex-1 px-5 py-6 sm:px-8 sm:py-8">
              <form ref={formRef} onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-7">
                  {currentStep === 0 && (
                    <FormSection title="Personal information">
                      <FormField
                        id="firstName"
                        label="First name"
                        required
                        autoComplete="given-name"
                        maxLength={50}
                        value={formData.firstName}
                        onChange={handleChange}
                        placeholder="e.g. John"
                      />
                      <FormField
                        id="lastName"
                        label="Last name"
                        required
                        autoComplete="family-name"
                        maxLength={50}
                        value={formData.lastName}
                        onChange={handleChange}
                        placeholder="e.g. Doe"
                      />
                    </FormSection>
                  )}

                  {currentStep === 1 && (
                    <>
                      <FormSection title="Contact details">
                        <FormField
                          id="phoneNumber"
                          label="Phone number"
                          type="tel"
                          autoComplete="tel"
                          required
                          maxLength={30}
                          value={formData.phoneNumber}
                          onChange={handleChange}
                          placeholder="+1 (555) 010-0100"
                        />
                        <div className="sm:col-span-2">
                          <FormField
                            id="houseAddress"
                            label="House address"
                            autoComplete="street-address"
                            required
                            maxLength={150}
                            value={formData.houseAddress}
                            onChange={handleChange}
                            placeholder="Street number and name, apt/unit"
                          />
                        </div>
                        <FormField
                          id="city"
                          label="City"
                          autoComplete="address-level2"
                          required
                          maxLength={80}
                          value={formData.city}
                          onChange={handleChange}
                        />
                        <FormField
                          id="state"
                          label="State / province / region"
                          autoComplete="address-level1"
                          required
                          maxLength={80}
                          value={formData.state}
                          onChange={handleChange}
                        />
                        <FormField
                          id="zipCode"
                          label="ZIP / postal code"
                          autoComplete="postal-code"
                          required
                          maxLength={20}
                          value={formData.zipCode}
                          onChange={handleChange}
                        />
                        <FormField id="country" label="Country" required>
                          <select
                            id="country"
                            name="country"
                            autoComplete="country-name"
                            required
                            value={formData.country}
                            onChange={handleChange}
                            className={inputClassName}
                          >
                            <option value="">Select a country</option>
                            {bankCountries.map((country) => (
                              <option key={country.code} value={country.name}>
                                {country.name}
                              </option>
                            ))}
                          </select>
                        </FormField>
                      </FormSection>

                      <FormSection title="Next of kin">
                        <FormField
                          id="nextOfKinName"
                          label="Full name"
                          required
                          maxLength={100}
                          value={formData.nextOfKinName}
                          onChange={handleChange}
                        />
                        <FormField
                          id="nextOfKinRelationship"
                          label="Relationship"
                          required
                          maxLength={50}
                          value={formData.nextOfKinRelationship}
                          onChange={handleChange}
                          placeholder="For example, parent"
                        />
                        <FormField
                          id="nextOfKinPhone"
                          label="Phone number"
                          type="tel"
                          required
                          maxLength={30}
                          value={formData.nextOfKinPhone}
                          onChange={handleChange}
                          placeholder="+1 (555) 010-0100"
                        />
                      </FormSection>
                    </>
                  )}

                  {currentStep === 2 && (
                    <FormSection title="Account setup">
                      <FormField id="accountType" label="Account type" required>
                        <select
                          id="accountType"
                          name="accountType"
                          required
                          value={formData.accountType}
                          onChange={handleChange}
                          className={inputClassName}
                        >
                          <option value="checking">Everyday Checking</option>
                          <option value="savings">High-Yield Savings</option>
                        </select>
                      </FormField>
                      <FormField
                        id="accountCategory"
                        label="Account category"
                        required
                      >
                        <select
                          id="accountCategory"
                          name="accountCategory"
                          required
                          value={formData.accountCategory}
                          onChange={handleChange}
                          className={inputClassName}
                        >
                          <option value="personal">Personal</option>
                          <option value="student">Student</option>
                          <option value="business">Business</option>
                        </select>
                      </FormField>
                      <FormField
                        id="monthlySalary"
                        label="Monthly salary / income (USD)"
                        type="number"
                        min="0"
                        step="0.01"
                        required
                        value={formData.monthlySalary}
                        onChange={handleChange}
                        placeholder="0.00"
                      />

                      {/* Transaction PIN with eye reveal */}
                      <div className="min-w-0">
                        <label
                          htmlFor="transactionPin"
                          className="mb-1.5 block text-xs font-medium text-slate-700"
                        >
                          Transaction PIN
                        </label>
                        <div className="relative">
                          <input
                            id="transactionPin"
                            name="transactionPin"
                            type={showPin ? "text" : "password"}
                            inputMode="numeric"
                            autoComplete="new-password"
                            pattern="[0-9]{4}"
                            maxLength={4}
                            minLength={4}
                            required
                            value={formData.transactionPin}
                            onChange={(event) => {
                              const value = event.target.value
                                .replace(/\D/g, "")
                                .slice(0, 4);
                              setFormData((previous) => ({
                                ...previous,
                                transactionPin: value,
                              }));
                            }}
                            placeholder="••••"
                            title="Enter exactly 4 digits."
                            className={`${inputClassName} pr-10`}
                          />
                          <button
                            type="button"
                            onClick={() => setShowPin((v) => !v)}
                            aria-label={showPin ? "Hide PIN" : "Show PIN"}
                            className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-slate-500 hover:text-slate-700"
                          >
                            {showPin ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                        <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                          Required to authorize transactions. Do not share this
                          PIN.
                        </p>
                      </div>
                    </FormSection>
                  )}

                  {currentStep === 3 && (
                    <>
                      <FormSection title="Login credentials">
                        <FormField
                          id="email"
                          label="Email address"
                          type="email"
                          autoComplete="email"
                          required
                          value={formData.email}
                          onChange={handleChange}
                          placeholder="you@example.com"
                        />

                        {/* Password with eye toggle */}
                        <div className="min-w-0">
                          <label
                            htmlFor="password"
                            className="mb-1.5 block text-xs font-medium text-slate-700"
                          >
                            Password
                          </label>
                          <div className="relative">
                            <input
                              id="password"
                              name="password"
                              type={showPassword ? "text" : "password"}
                              autoComplete="new-password"
                              minLength={8}
                              required
                              value={formData.password}
                              onChange={handleChange}
                              placeholder="Create a strong password"
                              className={`${inputClassName} pr-10`}
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword((v) => !v)}
                              aria-label={
                                showPassword ? "Hide password" : "Show password"
                              }
                              className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-slate-500 hover:text-slate-700"
                            >
                              {showPassword ? (
                                <EyeOff size={16} />
                              ) : (
                                <Eye size={16} />
                              )}
                            </button>
                          </div>
                        </div>

                        {/* Confirm password with eye toggle */}
                        <div className="min-w-0">
                          <label
                            htmlFor="confirmPassword"
                            className="mb-1.5 block text-xs font-medium text-slate-700"
                          >
                            Confirm password
                          </label>
                          <div className="relative">
                            <input
                              id="confirmPassword"
                              name="confirmPassword"
                              type={showConfirmPassword ? "text" : "password"}
                              autoComplete="new-password"
                              minLength={8}
                              required
                              value={formData.confirmPassword}
                              onChange={handleChange}
                              placeholder="Re-enter your password"
                              className={`${inputClassName} pr-10 ${
                                formData.confirmPassword.length > 0 &&
                                !passwordsMatch
                                  ? "border-rose-400 focus:border-rose-400 focus:ring-rose-300"
                                  : ""
                              }`}
                            />
                            <button
                              type="button"
                              onClick={() => setShowConfirmPassword((v) => !v)}
                              aria-label={
                                showConfirmPassword
                                  ? "Hide password"
                                  : "Show password"
                              }
                              className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-slate-500 hover:text-slate-700"
                            >
                              {showConfirmPassword ? (
                                <EyeOff size={16} />
                              ) : (
                                <Eye size={16} />
                              )}
                            </button>
                          </div>
                          {formData.confirmPassword.length > 0 &&
                            !passwordsMatch && (
                              <p className="mt-1 text-[11px] text-rose-600">
                                Passwords do not match.
                              </p>
                            )}
                        </div>

                        {/* Password requirements checklist */}
                        <div className="rounded-md border border-slate-200 bg-slate-50 p-3.5 sm:col-span-2">
                          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-600">
                            Password requirements
                          </p>
                          <ul className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                            {passwordChecks.map((rule) => (
                              <li
                                key={rule.key}
                                className={`flex items-center gap-1.5 text-[11px] transition ${
                                  rule.passed
                                    ? "text-emerald-700"
                                    : "text-slate-500"
                                }`}
                              >
                                <span
                                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
                                    rule.passed
                                      ? "bg-emerald-100 text-emerald-700"
                                      : "bg-slate-200 text-slate-400"
                                  }`}
                                >
                                  <Check size={10} strokeWidth={3} />
                                </span>
                                {rule.label}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </FormSection>

                    
                    </>
                  )}

                  {error && (
                    <div
                      role="alert"
                      className="rounded-md border-l-2 border-rose-500 bg-rose-50 px-3 py-2.5 text-xs text-rose-800"
                    >
                      {error}
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex flex-col-reverse gap-2 border-t border-slate-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    {currentStep > 0 && (
                      <button
                        type="button"
                        onClick={() => setCurrentStep((s) => s - 1)}
                        className="w-full rounded-md border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 sm:w-auto"
                      >
                        Back
                      </button>
                    )}
                  </div>
                  {!isLast ? (
                    <button
                      type="button"
                      onClick={handleContinue}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-[#0b3b8c] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0a3478] sm:w-auto"
                    >
                      Continue
                      <ChevronRight size={15} />
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={
                        submitting || !isPasswordStrong || !passwordsMatch
                      }
                      className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#0b3b8c] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0a3478] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                    >
                      {submitting ? "Creating account…" : "Create account"}
                    </button>
                  )}
                </div>
              </form>

              <p className="mt-6 text-center text-sm text-slate-600">
                Already registered?{" "}
                <Link
                  to="/login"
                  className="font-semibold text-[#0b3b8c] underline-offset-4 hover:underline"
                >
                  Sign in
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Register;