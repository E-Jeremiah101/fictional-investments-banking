// import { useState, useEffect, useRef } from "react";
// import { Link, useNavigate } from "react-router-dom";
// import {
//   ShieldCheck,
//   Lock,
//   ChevronRight,
//   Delete,
//   LoaderCircle,
// } from "lucide-react";
// import { useAuth } from "../context/AuthContext.jsx";
// import logo from "../assets/PrimeStoneNoBg.png";

// const inputClassName =
//   "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-[#0b3b8c] focus:ring-2 focus:ring-[#0b3b8c]/15";

// function Field({ id, label, required, hint, children }) {
//   return (
//     <div className="min-w-0">
//       <label
//         htmlFor={id}
//         className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-600"
//       >
//         {label}
//         {required }
//       </label>
//       {children}
//       {hint && (
//         <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
//           {hint}
//         </p>
//       )}
//     </div>
//   );
// }

// function PinDots({ length = 4, filled = 0, error = false, reveal = false }) {
//   return (
//     <div
//       className={`flex items-center justify-center gap-4 ${error ? "animate-pin-shake" : ""}`}
//     >
//       {Array.from({ length }).map((_, i) => {
//         const isFilled = i < filled;
//         return (
//           <span
//             key={i}
//             className={`flex h-4 w-4 items-center justify-center rounded-full border-2 transition ${
//               error
//                 ? "border-rose-500 bg-rose-500"
//                 : isFilled
//                   ? "border-[#0b3b8c] bg-[#0b3b8c]"
//                   : "border-slate-300 bg-transparent"
//             }`}
//           >
//             {isFilled && reveal && (
//               <span className="text-[9px] font-bold leading-none text-white">
//                 {""}
//               </span>
//             )}
//           </span>
//         );
//       })}
//     </div>
//   );
// }

// function PinKeypad({ onDigit, onDelete, disabled }) {
//   const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"];

//   return (
//     <div className="mx-auto grid w-full max-w-[280px] grid-cols-3 gap-3">
//       {keys.map((key) => {
//         if (key === "") {
//           return <div key="blank" aria-hidden="true" />;
//         }
//         if (key === "del") {
//           return (
//             <button
//               key="del"
//               type="button"
//               disabled={disabled}
//               onClick={onDelete}
//               aria-label="Delete last digit"
//               className="flex h-14 items-center justify-center rounded-full text-slate-700 transition hover:bg-slate-100 active:bg-slate-200 disabled:opacity-40"
//             >
//               <Delete size={22} />
//             </button>
//           );
//         }
//         return (
//           <button
//             key={key}
//             type="button"
//             disabled={disabled}
//             onClick={() => onDigit(key)}
//             className="flex h-14 items-center justify-center rounded-full text-2xl font-light text-slate-900 transition hover:bg-slate-100 active:bg-slate-200 disabled:opacity-40"
//           >
//             {key}
//           </button>
//         );
//       })}
//     </div>
//   );
// }

// function PinEntryScreen({
//   title,
//   subtitle,
//   pin,
//   setPin,
//   onSubmit,
//   submitting,
//   error,
//   onBack,
// }) {
//   const [showDigits, setShowDigits] = useState(false);
//   const hideTimer = useRef(null);

//   useEffect(() => {
//     if (pin.length === 4 && !submitting) {
//       onSubmit();
//     }
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [pin]);

//   useEffect(() => {
//     return () => clearTimeout(hideTimer.current);
//   }, []);

//   const handleDigit = (digit) => {
//     if (pin.length >= 4) return;
//     setPin(pin + digit);
//   };

//   const handleDelete = () => {
//     setPin(pin.slice(0, -1));
//   };

//   const revealDigits = () => {
//     setShowDigits(true);
//     clearTimeout(hideTimer.current);
//     hideTimer.current = setTimeout(() => setShowDigits(false), 700);
//   };

//   return (
//     <div className="flex flex-col items-center px-4 py-8 sm:py-10">
//       <div className="mb-1 flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-600">
//         <Lock size={20} />
//       </div>
//       <h2 className="mt-2 text-center text-base font-bold text-slate-900">
//         {title}
//       </h2>
//       <p className="mt-1 max-w-xs text-center text-xs leading-relaxed text-slate-500">
//         {subtitle}
//       </p>

//       <button
//         type="button"
//         onClick={revealDigits}
//         className="mt-7 mb-2 rounded-lg px-3 py-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0b3b8c]/30"
//         aria-label="Show entered digits"
//       >
//         <PinDots
//           filled={pin.length}
//           error={Boolean(error)}
//           reveal={showDigits}
//         />
//       </button>

//       {error && (
//         <p
//           role="alert"
//           className="mb-2 max-w-xs text-center text-[11px] font-medium text-rose-600"
//         >
//           {error}
//         </p>
//       )}

//       {submitting && (
//         <div
//           role="status"
//           aria-live="polite"
//           className="mt-4 flex items-center gap-2 text-xs font-medium text-slate-600"
//         >
//           <LoaderCircle size={14} className="animate-spin" />
//           Verifying PIN…
//         </div>
//       )}

//       <div className="mt-4 w-full">
//         <PinKeypad
//           onDigit={handleDigit}
//           onDelete={handleDelete}
//           disabled={submitting}
//         />
//       </div>

//       {onBack && (
//         <button
//           type="button"
//           onClick={onBack}
//           className="mt-6 text-xs font-semibold text-[#0b3b8c] underline"
//         >
//           Back to email & password
//         </button>
//       )}
//     </div>
//   );
// }

// function Login() {
//   const navigate = useNavigate();
//   const { login, verifyTransactionPin } = useAuth();

//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [challengeToken, setChallengeToken] = useState("");
//   const [pinSetupRequired, setPinSetupRequired] = useState(false);
//   const [pin, setPin] = useState("");
//   const [error, setError] = useState("");
//   const [submitting, setSubmitting] = useState(false);

//   const submitPin = async () => {
//     if (pin.length !== 4 || submitting) return;
//     setError("");
//     setSubmitting(true);
//     try {
//       await verifyTransactionPin(challengeToken, pin);
//       navigate("/dashboard", { replace: true });
//     } catch (err) {
//       setError(
//         err.response?.data?.message || "Incorrect PIN. Please try again.",
//       );
//       // Let the shake animation play, then clear the PIN for a fresh attempt
//       setTimeout(() => setPin(""), 450);
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   const handleSubmit = async (event) => {
//     event.preventDefault();
//     setError("");
//     setSubmitting(true);

//     try {
//       if (challengeToken) {
//         await verifyTransactionPin(challengeToken, pin);
//         navigate("/dashboard", { replace: true });
//       } else {
//         const response = await login(email, password);
//         if (!response.challengeToken) {
//           throw new Error("Unable to start secure login.");
//         }
//         setPassword("");
//         setChallengeToken(response.challengeToken);
//         setPinSetupRequired(response.pinSetupRequired === true);
//       }
//     } catch (err) {
//       setError(
//         err.response?.data?.message || "Unable to log in. Please try again.",
//       );
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   const returnToCredentials = () => {
//     setChallengeToken("");
//     setPinSetupRequired(false);
//     setPin("");
//     setError("");
//   };

//   return (
//     <div className="min-h-screen overflow-x-hidden bg-[#f6f8fb] text-slate-800">
//       <header className="border-b border-slate-200 bg-white">
//         <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-3 py-3 sm:px-4">
//           <Link
//             to="/dashboard"
//             className="flex items-center gap-3 px-6 py-2 transition "
//             aria-label="Go to dashboard"
//           >
//             <div className="flex h-12 w-12 items-center justify-center rounded-xl overflow-hidden">
//               <img
//                 src={logo}
//                 alt="PrimeStone Capital"
//                 className="h-full w-full object-contain p-1.5"
//               />
//             </div>
//             <div className="leading-tight">
//               <p className="text-[15px] font-bold">PrimeStone Capital</p>
//               <p className="text-[10px] uppercase tracking-widest text-slate-400">
//                 Online banking
//               </p>
//             </div>
//           </Link>
//           <div className="flex shrink-0 items-center gap-2 sm:gap-4">
//             <Link
//               to="/register"
//               className="rounded-lg border border-[#0b3b8c] px-3 py-2 text-[11px] font-semibold text-[#0b3b8c] transition hover:bg-[#0b3b8c] hover:text-white"
//             >
//               Open account
//             </Link>
//           </div>
//         </div>
//       </header>

//       <main className="mx-auto grid max-w-5xl grid-cols-1 gap-6 px-3 py-6 sm:px-4">
//         <div className="mx-auto w-full max-w-md">
//           <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
//             <div className="border-b border-slate-100 px-4 py-4 sm:px-5">
//               <div className="flex items-start justify-between gap-3">
//                 <div className="min-w-0">
//                   <h2 className="text-base font-bold text-slate-900">
//                     {challengeToken
//                       ? pinSetupRequired
//                         ? "Set your transaction PIN"
//                         : ""
//                       : "Sign in to your account"}
//                   </h2>
//                   <p className="mt-1 text-xs text-slate-500">
//                     {challengeToken
//                       ? pinSetupRequired
//                         ? "Create a 4-digit PIN to finish setting up your account."
//                         : ""
//                       : "Access your PrimeStone Capital account."}
//                   </p>
//                 </div>
//                 <ShieldCheck
//                   size={26}
//                   className="hidden shrink-0 text-slate-300 sm:block"
//                 />
//               </div>
//             </div>

//             {challengeToken ? (
//               <PinEntryScreen
//                 title={
//                   pinSetupRequired
//                     ? "Create a 4-digit PIN"
//                     : "Enter your 4-digit PIN"
//                 }
//                 subtitle={
//                   pinSetupRequired
//                     ? "You'll use this PIN to authorize transfers and confirm sensitive actions."
//                     : "Enter the transaction PIN you set when opening your account."
//                 }
//                 pin={pin}
//                 setPin={setPin}
//                 onSubmit={submitPin}
//                 submitting={submitting}
//                 error={error}
//                 onBack={returnToCredentials}
//               />
//             ) : (
//               <form onSubmit={handleSubmit}>
//                 <div className="space-y-5 px-4 py-5 sm:px-6">
//                   <fieldset className="min-w-0 space-y-4">
//                     <div className="grid grid-cols-1 gap-4">
//                       <Field id="email" label="Email address" required>
//                         <input
//                           id="email"
//                           type="email"
//                           autoComplete="email"
//                           required
//                           value={email}
//                           onChange={(event) => setEmail(event.target.value)}
//                           className={inputClassName}
//                           placeholder="you@example.com"
//                         />
//                       </Field>
//                       <Field id="password" label="Password" required>
//                         <input
//                           id="password"
//                           type="password"
//                           autoComplete="current-password"
//                           required
//                           value={password}
//                           onChange={(event) => setPassword(event.target.value)}
//                           className={inputClassName}
//                           placeholder="Enter your password"
//                         />
//                       </Field>
//                     </div>
//                   </fieldset>

//                   {error && (
//                     <div
//                       role="alert"
//                       className="rounded-lg border-l-4 border-rose-500 bg-rose-50 px-3 py-2 text-xs text-rose-800"
//                     >
//                       {error}
//                     </div>
//                   )}
//                 </div>

//                 <div className="flex flex-col-reverse gap-2 border-t border-slate-100 bg-slate-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-5">
//                   <div className="sm:flex-1">
//                     <span className="hidden text-[11px] text-slate-500 sm:inline">
//                       Don't have an account?{" "}
//                       <Link
//                         to="/register"
//                         className="font-semibold text-[#0b3b8c] underline"
//                       >
//                         Open one
//                       </Link>
//                     </span>
//                   </div>
//                   <button
//                     type="submit"
//                     disabled={submitting}
//                     className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0b3b8c] px-5 py-2.5 text-xs font-semibold tracking-wide text-white transition hover:bg-[#0a3478] disabled:opacity-60 sm:w-auto"
//                   >
//                     {submitting ? (
//                       <>
//                         <LoaderCircle size={14} className="animate-spin" />
//                         Signing in…
//                       </>
//                     ) : (
//                       <>
//                         Sign In
//                         <ChevronRight size={14} />
//                       </>
//                     )}
//                   </button>
//                 </div>
//               </form>
//             )}
//           </div>

//           {!challengeToken && (
//             <p className="mt-4 text-center text-xs text-slate-600 sm:hidden">
//               Don't have an account?{" "}
//               <Link
//                 to="/register"
//                 className="font-semibold text-[#0b3b8c] underline"
//               >
//                 Open one
//               </Link>
//             </p>
//           )}
//         </div>
//       </main>
//     </div>
//   );
// }

// export default Login;
import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  Lock,
  ChevronRight,
  Delete,
  LoaderCircle,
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
        {required }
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
  const [challengeToken, setChallengeToken] = useState("");
  const [pinSetupRequired, setPinSetupRequired] = useState(false);
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submitPin = async () => {
    if (pin.length !== 4 || submitting) return;
    setError("");
    setSubmitting(true);
    try {
      await verifyTransactionPin(challengeToken, pin);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message || "Incorrect PIN. Please try again.",
      );
      setTimeout(() => setPin(""), 450);
    } finally {
      setSubmitting(false);
    }
  };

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

            {/* py-6 to pt6 and added pb-3 */}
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

            <div className="mt-6">
              
            </div>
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
                      : "Enter the transaction PIN you set when opening your account."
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

                    <Field id="password" label="Password" required>
                      <input
                        id="password"
                        type="password"
                        autoComplete="current-password"
                        required
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        className={inputClassName}
                        placeholder="Enter your password"
                      />
                    </Field>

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