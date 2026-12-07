import { useState } from "react";
import { Link } from "react-router-dom";
import { LoaderCircle, ChevronRight } from "lucide-react";
import api from "../services/axios.js";
import logo from "../assets/PrimeStoneNoBg.png";
import loginBackground from "../assets/login-background.jpg";

const inputClassName =
  "w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-[#0b3b8c] focus:ring-1 focus:ring-[#0b3b8c]";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setSubmitting(true);
    try {
      const res = await api.post("/auth/forgot-password", { email });
      setMessage(res.data.message);
      setEmail("");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to send reset email.");
    } finally {
      setSubmitting(false);
    }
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

          {/* Desktop content */}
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
                Recover your account
              </h1>
              <p className="mt-4 text-sm leading-6 text-white/70">
                We'll help you get back in securely.
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs text-white/60"></div>
          </div>

          {/* Mobile hero */}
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
                  className="h-full w-full object-contain"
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
                Recover your account
              </h1>
            </div>
          </div>
        </div>

        {/* Right: form panel */}
        <div className="flex flex-col bg-white">
          <div className="flex flex-1 items-center justify-center px-5 pb-10 sm:px-8">
            <div className="w-full max-w-sm">
              <div className="mb-8">
                <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
                  Forgot password?
                </h2>
                <p className="mt-1.5 text-sm text-slate-500">
                  Enter your email and we'll send you a link to reset your
                  password.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="min-w-0">
                  <label
                    htmlFor="email"
                    className="mb-1.5 block text-xs font-medium text-slate-700"
                  >
                    Email address
                  </label>
                  <input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className={inputClassName}
                  />
                </div>

                {message && (
                  <div className="rounded-md border-l-2 border-emerald-500 bg-emerald-50 px-3 py-2.5 text-xs text-emerald-800">
                    {message}
                  </div>
                )}
                {error && (
                  <div className="rounded-md border-l-2 border-rose-500 bg-rose-50 px-3 py-2.5 text-xs text-rose-800">
                    {error}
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
                      Sending…
                    </>
                  ) : (
                    <>
                      Send reset link
                      <ChevronRight size={15} />
                    </>
                  )}
                </button>
              </form>

              <p className="mt-8 text-center text-sm text-slate-600">
                Remembered it?{" "}
                <Link
                  to="/login"
                  className="font-semibold text-[#0b3b8c] underline-offset-4 hover:underline"
                >
                  Back to sign in
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
