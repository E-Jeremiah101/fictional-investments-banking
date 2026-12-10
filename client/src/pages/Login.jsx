import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Lock,
  ChevronRight,
  Delete,
  LoaderCircle,
  Eye,
  EyeOff,
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import logo from "../assets/PrimeStoneNoBg.png";
import loginBackground from "../assets/login-background.jpg";

const inputClassName =
  "w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-[#0b3b8c] focus:ring-1 focus:ring-[#0b3b8c]";

function Field({ id, label, required, hint, children }) {
  return (
    <div className="min-w-0">
      <label
        htmlFor={id}
        className="mb-1.5 block text-xs font-medium text-slate-700"
      >
        {label}
      </label>
      {children}
      {hint && (
        <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
          {hint}
        </p>
      )}
    </div>
  );
}

function PinDots({ length = 4, filled = 0, error = false }) {
  return (
    <div
      className={`flex items-center justify-center gap-4 ${error ? "animate-pin-shake" : ""}`}
    >
      {Array.from({ length }).map((_, i) => {
        const isFilled = i < filled;
        return (
          <span
            key={i}
            className={`flex h-4 w-4 items-center justify-center rounded-full border-2 transition ${
              error
                ? "border-rose-500 bg-rose-500"
                : isFilled
                  ? "border-[#0b3b8c] bg-[#0b3b8c]"
                  : "border-slate-300 bg-transparent"
            }`}
          />
        );
      })}
    </div>
  );
}

function PinKeypad({ onDigit, onDelete, disabled }) {
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"];

  return (
    <div className="mx-auto grid w-full max-w-[280px] grid-cols-3 gap-3">
      {keys.map((key) => {
        if (key === "") {
          return <div key="blank" aria-hidden="true" />;
        }
        if (key === "del") {
          return (
            <button
              key="del"
              type="button"
              disabled={disabled}
              onClick={onDelete}
              aria-label="Delete last digit"
              className="flex h-14 items-center justify-center rounded-full text-slate-700 transition hover:bg-slate-100 active:bg-slate-200 disabled:opacity-40"
            >
              <Delete size={22} />
            </button>
          );
        }
        return (
          <button
            key={key}
            type="button"
            disabled={disabled}
            onClick={() => onDigit(key)}
            className="flex h-14 items-center justify-center rounded-full text-2xl font-light text-slate-900 transition hover:bg-slate-100 active:bg-slate-200 disabled:opacity-40"
          >
            {key}
          </button>
        );
      })}
    </div>
  );
}

function PinEntryScreen({
  title,
  subtitle,
  pin,
  setPin,
  onSubmit,
  submitting,
  error,
  onBack,
}) {
  useEffect(() => {
    if (pin.length === 4 && !submitting) {
      onSubmit();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pin]);

  const handleDigit = (digit) => {
    if (pin.length >= 4) return;
    setPin(pin + digit);
  };

  const handleDelete = () => {
    setPin(pin.slice(0, -1));
  };

  return (
    <div className="flex flex-col items-center px-6 py-10">
      <div className="mb-1 flex h-11 w-11 items-center justify-center rounded-full bg-[#0b3b8c]/10 text-[#0b3b8c]">
        <Lock size={18} />
      </div>
      <h2 className="mt-3 text-center text-base font-semibold text-slate-900">
        {title}
      </h2>
      <p className="mt-1.5 max-w-xs text-center text-xs leading-relaxed text-slate-500">
        {subtitle}
      </p>

      <div className="mt-8 mb-2">
        <PinDots filled={pin.length} error={Boolean(error)} />
      </div>

      {error && (
        <p
          role="alert"
          className="mb-2 max-w-xs text-center text-xs font-medium text-rose-600"
        >
          {error}
        </p>
      )}

      {submitting && (
        <div
          role="status"
          aria-live="polite"
          className="mt-4 flex items-center gap-2 text-xs font-medium text-slate-600"
        >
          <LoaderCircle size={14} className="animate-spin" />
          Verifying PIN…
        </div>
      )}

      <div className="mt-6 w-full">
        <PinKeypad
          onDigit={handleDigit}
          onDelete={handleDelete}
          disabled={submitting}
        />
      </div>

      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="mt-6 text-xs font-medium text-[#0b3b8c] underline-offset-4 hover:underline"
        >
          Back to email & password
        </button>
      )}
    </div>
  );
}

function Login() {
  const navigate = useNavigate();
  const { login, verifyTransactionPin } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [challengeToken, setChallengeToken] = useState("");
  const [pinSetupRequired, setPinSetupRequired] = useState(false);
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const errorTimerRef = useRef(null);

  // const submitPin = async () => {
  //   if (pin.length !== 4 || submitting) return;
  //   setError("");
  //   setSubmitting(true);
  //   try {
  //     await verifyTransactionPin(challengeToken, pin);
  //     navigate("/dashboard", { replace: true });
  //   } catch (err) {
  //     setError(
  //       err.response?.data?.message || "Incorrect PIN. Please try again.",
  //     );
  //     // Clear the PIN immediately so the user can re-enter a fresh attempt.
  //     setPin("");
  //   } finally {
  //     setSubmitting(false);
  //   }
  // };
const submitPin = async () => {
  if (pin.length !== 4 || submitting) return;
  setError("");
  setSubmitting(true);

  if (errorTimerRef.current) {
    clearTimeout(errorTimerRef.current);
    errorTimerRef.current = null;
  }

  try {
    await verifyTransactionPin(challengeToken, pin);
    navigate("/dashboard", { replace: true });
  } catch (err) {
    setError(err.response?.data?.message || "Incorrect PIN. Please try again.");
    setPin("");
    errorTimerRef.current = window.setTimeout(() => {
      setError("");
      errorTimerRef.current = null;
    }, 2000);
  } finally {
    setSubmitting(false);
  }
};
useEffect(() => {
  return () => {
    if (errorTimerRef.current) clearTimeout(errorTimerRef.current);
  };
}, []);


  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      if (challengeToken) {
        await verifyTransactionPin(challengeToken, pin);
        navigate("/dashboard", { replace: true });
      } else {
        const response = await login(email, password);
        if (!response.challengeToken) {
          throw new Error("Unable to start secure login.");
        }
        setPassword("");
        setChallengeToken(response.challengeToken);
        setPinSetupRequired(response.pinSetupRequired === true);
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to log in. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const returnToCredentials = () => {
    if (errorTimerRef.current) {
      clearTimeout(errorTimerRef.current);
      errorTimerRef.current = null;
    }
    setChallengeToken("");
    setPinSetupRequired(false);
    setPin("");
    setError("");
  };
  return (
    <div className="min-h-screen bg-white">
      <div className="grid min-h-screen lg:grid-cols-2">
        {/* Left: background image panel */}
        <div className="relative overflow-hidden">
          <img
            src={loginBackground}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-[#0b3b8c]/90 via-[#0b3b8c]/75 to-[#061a3d]/90" />

          {/* Desktop content — full layout */}
          <div className="relative hidden h-full flex-col justify-between p-12 text-white lg:flex">
            <div className="flex items-center gap-3">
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
            </div>

            <div className="max-w-md">
              <h1 className="text-3xl font-medium leading-tight tracking-tight">
                Access your account
              </h1>
              <p className="mt-4 text-sm leading-6 text-white/70">
                Stay in control of your finances
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs text-white/60"></div>
          </div>

          {/* Mobile hero — compact banner */}
          <div className="relative flex flex-col justify-between px-5 pt-6 pb-3 text-white lg:hidden">
            <Link
              to="/"
              className="flex items-center gap-3"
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

            <div className="mt-6"></div>
            <div className="mt-6">
              <h1 className="text-xl font-medium leading-tight tracking-tight">
                Access your account
              </h1>
            </div>
          </div>
        </div>

        {/* Right: form panel */}
        <div className="flex flex-col bg-white">
          <div className="flex flex-1 items-center justify-center px-5 pb-10 sm:px-8">
            <div className="w-full max-w-sm">
              {challengeToken ? (
                <PinEntryScreen
                  title={
                    pinSetupRequired
                      ? "Create a 4-digit PIN"
                      : "Enter your 4-digit PIN"
                  }
                  subtitle={
                    pinSetupRequired
                      ? "You'll use this PIN to authorize transfers and confirm sensitive actions."
                      : ""
                  }
                  pin={pin}
                  setPin={setPin}
                  onSubmit={submitPin}
                  submitting={submitting}
                  error={error}
                  onBack={returnToCredentials}
                />
              ) : (
                <>
                  <div className="mb-8">
                    <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
                      Sign in
                    </h2>
                    <p className="mt-1.5 text-sm text-slate-500">
                      Welcome back. Please enter your details.
                    </p>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-5">
                    <Field id="email" label="Email address" required>
                      <input
                        id="email"
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        className={inputClassName}
                        placeholder="you@example.com"
                      />
                    </Field>

                    <div className="min-w-0">
                      <div className="mb-1.5 flex items-center justify-between">
                        <label
                          htmlFor="password"
                          className="block text-xs font-medium text-slate-700"
                        >
                          Password
                        </label>
                        <Link
                          to="/forgot-password"
                          className="text-xs font-medium text-[#0b3b8c] underline-offset-4 hover:underline"
                        >
                          Forgot password?
                        </Link>
                      </div>
                      <div className="relative">
                        <input
                          id="password"
                          type={showPassword ? "text" : "password"}
                          autoComplete="current-password"
                          required
                          value={password}
                          onChange={(event) => setPassword(event.target.value)}
                          className={`${inputClassName} pr-10`}
                          placeholder="Enter your password"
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

                    {error && (
                      <div
                        role="alert"
                        className="flex items-start gap-2 rounded-md border-l-2 border-rose-500 bg-rose-50 px-3 py-2.5 text-xs text-rose-800"
                      >
                        <span>{error}</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#0b3b8c] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0a3478] disabled:opacity-60"
                    >
                      {submitting ? (
                        <>
                          <LoaderCircle size={15} className="animate-spin" />
                          Signing in…
                        </>
                      ) : (
                        <>
                          Sign in
                          <ChevronRight size={15} />
                        </>
                      )}
                    </button>
                  </form>

                  <p className="mt-8 text-center text-sm text-slate-600">
                    Don't have an account?{" "}
                    <Link
                      to="/register"
                      className="font-semibold text-[#0b3b8c] underline-offset-4 hover:underline"
                    >
                      Open one
                    </Link>
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;