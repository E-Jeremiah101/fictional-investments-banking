// import { useEffect, useMemo, useRef, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import {
//   User,
//   Lock,
//   KeyRound,
//   Eye,
//   EyeOff,
//   CheckCircle2,
//   AlertCircle,
//   ShieldCheck,
//   Mail,
//   Phone,
//   MapPin,
//   Home,
//   Users,
//   Trash2,
//   LogOut,
//   ChevronRight,
//   Info,
//   X,
//   Save,
//   Loader2,
//   Camera,
// } from "lucide-react";
// import { useAuth } from "../context/AuthContext";
// import { getMyAccount, updateMyProfile } from "../services/accountService";
// import api from "../services/axios.js";
// import UserAvatar from "../components/UserAvatar";

// const inputClass =
//   "w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-[14px] text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#0b3b8c] focus:ring-2 focus:ring-[#0b3b8c]/15";

// /* ---------- shared ---------- */

// function useAutoDismiss(state, setState, ms = 4500) {
//   useEffect(() => {
//     if (!state.message) return;
//     const t = window.setTimeout(
//       () => setState((s) => ({ ...s, message: "" })),
//       ms,
//     );
//     return () => window.clearTimeout(t);
//   }, [state.message, setState, ms]);
// }

// function Feedback({ state }) {
//   if (!state.message) return null;
//   const ok = state.type === "success";
//   const Icon = ok ? CheckCircle2 : AlertCircle;
//   return (
//     <div
//       role={ok ? "status" : "alert"}
//       className={`mt-3 flex items-start gap-2 rounded-lg border px-3 py-2.5 text-[12.5px] ${
//         ok
//           ? "border-emerald-200 bg-emerald-50 text-emerald-800"
//           : "border-rose-200 bg-rose-50 text-rose-800"
//       }`}
//     >
//       <Icon
//         size={15}
//         className={`mt-0.5 shrink-0 ${ok ? "text-emerald-600" : "text-rose-600"}`}
//       />
//       <span>{state.message}</span>
//     </div>
//   );
// }

// function PasswordInput({
//   id,
//   label,
//   value,
//   onChange,
//   placeholder,
//   autoComplete,
//   minLength,
//   required = true,
//   error,
// }) {
//   const [visible, setVisible] = useState(false);
//   return (
//     <div>
//       <label
//         htmlFor={id}
//         className="mb-1.5 block text-[12.5px] font-semibold text-gray-700"
//       >
//         {label}
//       </label>
//       <div className="relative">
//         <input
//           id={id}
//           type={visible ? "text" : "password"}
//           value={value}
//           onChange={onChange}
//           placeholder={placeholder}
//           className={`${inputClass} pr-10 ${error ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/15" : ""}`}
//           autoComplete={autoComplete}
//           minLength={minLength}
//           required={required}
//         />
//         <button
//           type="button"
//           onClick={() => setVisible((v) => !v)}
//           aria-label={visible ? "Hide password" : "Show password"}
//           className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-gray-400 hover:text-gray-700"
//         >
//           {visible ? <EyeOff size={15} /> : <Eye size={15} />}
//         </button>
//       </div>
//       {error && (
//         <p className="mt-1 flex items-center gap-1.5 text-[11.5px] text-rose-700">
//           <AlertCircle size={12} />
//           {error}
//         </p>
//       )}
//     </div>
//   );
// }

// function PinInput({ id, label, value, onChange, placeholder, error }) {
//   return (
//     <div>
//       <label
//         htmlFor={id}
//         className="mb-1.5 block text-[12.5px] font-semibold text-gray-700"
//       >
//         {label}
//       </label>
//       <input
//         id={id}
//         type="password"
//         inputMode="numeric"
//         pattern="[0-9]*"
//         maxLength={4}
//         value={value}
//         onChange={onChange}
//         placeholder={placeholder}
//         className={`${inputClass} text-center text-[18px] font-bold tracking-[0.5em] ${error ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/15" : ""}`}
//         required
//       />
//       {error && (
//         <p className="mt-1 flex items-center gap-1.5 text-[11.5px] text-rose-700">
//           <AlertCircle size={12} />
//           {error}
//         </p>
//       )}
//     </div>
//   );
// }

// /* ---------- nav ---------- */

// const SECTIONS = [
//   { id: "profile", label: "Profile", icon: User, hint: "Personal details" },
//   {
//     id: "security",
//     label: "Security",
//     icon: ShieldCheck,
//     hint: "Password & PIN",
//   },
//   {
//     id: "danger",
//     label: "Danger zone",
//     icon: Trash2,
//     hint: "Logout & account",
//   },
// ];

// /* ---------- main ---------- */

// export default function Settings() {
//   const {
//     user,
//     updateUser,
//     logout,
//     refreshUser,
//     loading: userLoading,
//   } = useAuth();
//   const navigate = useNavigate();

//   const [active, setActive] = useState("profile");
//   const [account, setAccount] = useState(null);
//   const [loadingAccount, setLoadingAccount] = useState(true);

//   const reloadAccount = async () => {
//     try {
//       const data = await getMyAccount();
//       setAccount(data || null);
//     } catch (err) {
//       console.error("Unable to load account information.", err);
//     }
//   };

//   useEffect(() => {
//     let live = true;
//     (async () => {
//       try {
//         const data = await getMyAccount();
//         if (live) setAccount(data || null);
//       } catch (err) {
//         console.error("Unable to load account information.", err);
//       } finally {
//         if (live) setLoadingAccount(false);
//       }
//     })();
//     return () => {
//       live = false;
//     };
//   }, []);

//   const handleLogout = async () => {
//     try {
//       await logout();
//       navigate("/login", { replace: true });
//     } catch (err) {
//       console.error("Logout failed:", err);
//     }
//   };

//   const handleSaved = async (updated) => {
//     if (updated) updateUser?.(updated);
//     await refreshUser?.();
//     await reloadAccount();
//   };

//   return (
//     <div className="space-y-6">
//       <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
//         {/* Left nav — flat list, no card chrome */}
//         <aside className="h-max lg:sticky lg:top-24">
//           <nav className="flex gap-1 overflow-x-auto lg:flex-col lg:gap-0.5 lg:overflow-visible">
//             {SECTIONS.map(({ id, label, icon: Icon }) => {
//               const isActive = active === id;
//               return (
//                 <button
//                   key={id}
//                   type="button"
//                   onClick={() => setActive(id)}
//                   className={`flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[13px] font-medium transition lg:w-full ${
//                     isActive
//                       ? "bg-[#0b3b8c]/10 text-[#0b3b8c]"
//                       : "text-slate-600 hover:bg-slate-100"
//                   }`}
//                 >
//                   <Icon size={16} />
//                   {label}
//                 </button>
//               );
//             })}
//           </nav>
//         </aside>

//         <section className="min-w-0">
//           {active === "profile" && (
//             <ProfilePanel
//               user={user}
//               account={account}
//               loading={loadingAccount || userLoading}
//               onSaved={handleSaved}
//             />
//           )}
//           {active === "security" && <SecurityPanel />}
//           {active === "danger" && <DangerPanel onLogout={handleLogout} />}
//         </section>
//       </div>
//     </div>
//   );
// }

// /* ---------- panel shell ---------- */

// function Panel({ title, description, children }) {
//   return (
//     <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
//       <div className="border-b border-slate-100 px-5 py-4">
//         <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
//         {description && (
//           <p className="mt-0.5 text-xs text-slate-500">{description}</p>
//         )}
//       </div>
//       <div className="px-5 py-2">{children}</div>
//     </div>
//   );
// }

// /* ---------- flat row ---------- */

// function Row({ icon: Icon, label, value, onClick, locked = false }) {
//   const empty = !value;
//   const Comp = onClick && !locked ? "button" : "div";

//   return (
//     <Comp
//       type={Comp === "button" ? "button" : undefined}
//       onClick={onClick}
//       className={`flex w-full items-center gap-3 border-b border-slate-100 py-3.5 text-left last:border-b-0 ${
//         Comp === "button" ? "group transition hover:bg-slate-50/60" : ""
//       }`}
//     >
//       <Icon
//         size={16}
//         className={`shrink-0 ${locked ? "text-slate-300" : "text-slate-400"}`}
//       />
//       <div className="min-w-0 flex-1">
//         <p className="text-[11px] text-slate-500">{label}</p>
//         <p
//           className={`mt-0.5 truncate text-[13.5px] ${
//             empty ? "italic text-slate-400" : "font-medium text-slate-800"
//           }`}
//         >
//           {empty ? "Not provided" : value}
//         </p>
//       </div>
//       {locked ? (
//         <Lock size={13} className="shrink-0 text-slate-300" />
//       ) : onClick ? (
//         <ChevronRight
//           size={16}
//           className="shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-slate-500"
//         />
//       ) : null}
//     </Comp>
//   );
// }

// /* ---------- profile ---------- */

// function ProfilePanel({ user, account, loading, onSaved }) {
//   if (loading) return <SkeletonProfile />;

//   return (
//     <div className="space-y-5 mb-15">
//       <ProfilePhotoSection user={user} onSaved={onSaved} />
//       <IdentitySection user={user} onSaved={onSaved} />
//       <AddressSection user={user} onSaved={onSaved} />
//       <NextOfKinSection user={user} onSaved={onSaved} />
//       <BankingSection account={account} />
//     </div>
//   );
// }

// function ProfilePhotoSection({ user, onSaved }) {
//   const inputRef = useRef(null);
//   const [state, setState] = useState({ loading: false, message: "", type: "" });
//   useAutoDismiss(state, setState);

//   const handleUpload = async (event) => {
//     const file = event.target.files?.[0];
//     if (!file) return;

//     if (file.size > 5 * 1024 * 1024) {
//       setState({
//         loading: false,
//         message: "Profile photo must be 5 MB or smaller.",
//         type: "error",
//       });
//       event.target.value = "";
//       return;
//     }

//     setState({ loading: true, message: "", type: "" });
//     const formData = new FormData();
//     formData.append("photo", file);

//     try {
//       const response = await api.post("/account/profile-photo", formData);
//       onSaved?.(response.data.user);
//       setState({
//         loading: false,
//         message: "Profile photo updated successfully.",
//         type: "success",
//       });
//     } catch (error) {
//       setState({
//         loading: false,
//         message:
//           error.response?.data?.message ||
//           "Unable to update your profile photo right now.",
//         type: "error",
//       });
//     } finally {
//       event.target.value = "";
//     }
//   };

//   return (
//     <div >
//       <div className="flex flex-wrap items-center gap-4 py-3">
//         <UserAvatar user={user} className="h-20 w-20 text-xl" />
//         <div className="flex-1">
//           <p className="text-sm font-medium uppercase text-slate-800">
//             {user?.lastName} {user?.firstName}
//           </p>

//           <input
//             ref={inputRef}
//             type="file"
//             accept="image/jpeg,image/png,image/webp"
//             onChange={handleUpload}
//             className="sr-only"
//           />
//           <button
//             type="button"
//             onClick={() => inputRef.current?.click()}
//             disabled={state.loading}
//             className="mt-3 inline-flex items-center gap-2 rounded-lg bg-[#0b3b8c] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#092f70] disabled:cursor-not-allowed disabled:opacity-60"
//           >
//             {state.loading ? (
//               <Loader2 size={14} className="animate-spin" />
//             ) : (
//               <Camera size={14} />
//             )}
//             {user?.profilePhotoUrl ? "Update photo" : "Upload photo"}
//           </button>
//           <Feedback state={state} />
//         </div>
//       </div>
//     </div>
//   );
// }

// function IdentitySection({ user, onSaved }) {
//   return (
//     <Panel title="Identity">
//       <Row icon={User} label="First name" value={user?.firstName} locked />
//       <Row icon={User} label="Last name" value={user?.lastName} locked />
//       <EditableRow
//         icon={Mail}
//         label="Email address"
//         value={user?.email}
//         field={{
//           name: "email",
//           type: "email",
//           placeholder: "you@example.com",
//           autoComplete: "email",
//           required: true,
//           validate: (v) =>
//             /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
//               ? ""
//               : "Enter a valid email address.",
//         }}
//         onSaved={onSaved}
//       />
//       <EditableRow
//         icon={Phone}
//         label="Phone number"
//         value={user?.phoneNumber}
//         field={{
//           name: "phoneNumber",
//           type: "tel",
//           placeholder: "+234 800 000 0000",
//           autoComplete: "tel",
//         }}
//         onSaved={onSaved}
//       />
//     </Panel>
//   );
// }

// function AddressSection({ user, onSaved }) {
//   const fields = [
//     {
//       name: "country",
//       label: "Country",
//       icon: MapPin,
//       placeholder: "e.g. Nigeria",
//       autoComplete: "country-name",
//     },
//     {
//       name: "state",
//       label: "State / Region",
//       icon: MapPin,
//       placeholder: "e.g. Lagos",
//       autoComplete: "address-level1",
//     },
//     {
//       name: "city",
//       label: "City",
//       icon: MapPin,
//       placeholder: "e.g. Ikeja",
//       autoComplete: "address-level2",
//     },
//     {
//       name: "houseAddress",
//       label: "Street address",
//       icon: Home,
//       placeholder: "e.g. 12 Adeola Odeku St",
//       autoComplete: "street-address",
//     },
//     {
//       name: "zipCode",
//       label: "ZIP / Postal code",
//       icon: Home,
//       placeholder: "e.g. 100001",
//       autoComplete: "postal-code",
//     },
//   ];

//   return (
//     <Panel title="Address">
//       {fields.map((f) => (
//         <EditableRow
//           key={f.name}
//           icon={f.icon}
//           label={f.label}
//           value={user?.[f.name]}
//           field={{
//             name: f.name,
//             placeholder: f.placeholder,
//             autoComplete: f.autoComplete,
//           }}
//           onSaved={onSaved}
//         />
//       ))}
//     </Panel>
//   );
// }

// function NextOfKinSection({ user, onSaved }) {
//   const fields = [
//     {
//       name: "nextOfKinName",
//       label: "Full name",
//       icon: Users,
//       placeholder: "e.g. John Doe",
//     },
//     {
//       name: "nextOfKinRelationship",
//       label: "Relationship",
//       icon: Users,
//       placeholder: "e.g. Sister, Father, Spouse",
//     },
//     {
//       name: "nextOfKinPhone",
//       label: "Phone number",
//       icon: Phone,
//       placeholder: "+1 344 000 0000",
//       type: "tel",
//     },
//   ];

//   return (
//     <Panel title="Next of kin">
//       {fields.map((f) => (
//         <EditableRow
//           key={f.name}
//           icon={f.icon}
//           label={f.label}
//           value={user?.[f.name]}
//           field={{
//             name: f.name,
//             type: f.type || "text",
//             placeholder: f.placeholder,
//           }}
//           onSaved={onSaved}
//         />
//       ))}
//     </Panel>
//   );
// }

// function BankingSection({ account }) {
//   return (
//     <Panel title="Banking">
//       <Row
//         icon={ShieldCheck}
//         label="Account number"
//         value={account?.accountNumber}
//         locked
//       />
//       <Row
//         icon={ShieldCheck}
//         label="Account name"
//         value={account?.accountName}
//         locked
//       />
//       <Row
//         icon={ShieldCheck}
//         label="Account type"
//         value={
//           account?.accountType
//             ? account.accountType.charAt(0).toUpperCase() +
//               account.accountType.slice(1)
//             : ""
//         }
//         locked
//       />
//       <Row
//         icon={ShieldCheck}
//         label="Account status"
//         value={
//           account?.accountStatus
//             ? account.accountStatus.charAt(0).toUpperCase() +
//               account.accountStatus.slice(1)
//             : ""
//         }
//         locked
//       />
//     </Panel>
//   );
// }

// /* ---------- editable row ---------- */

// function EditableRow({ icon, label, value, field, onSaved }) {
//   const [open, setOpen] = useState(false);
//   return (
//     <>
//       <Row
//         icon={icon}
//         label={label}
//         value={value}
//         onClick={() => setOpen(true)}
//       />
//       {open && (
//         <FieldEditorModal
//           title={label}
//           field={field}
//           initialValue={value ?? ""}
//           onClose={() => setOpen(false)}
//           onSaved={(updated) => {
//             setOpen(false);
//             onSaved?.(updated);
//           }}
//         />
//       )}
//     </>
//   );
// }

// function FieldEditorModal({ title, field, initialValue, onClose, onSaved }) {
//   const [value, setValue] = useState(initialValue);
//   const [state, setState] = useState({
//     loading: false,
//     message: "",
//     type: "",
//   });
//   const [error, setError] = useState("");

//   useAutoDismiss(state, setState);

//   const submit = async (event) => {
//     event.preventDefault();
//     const trimmed = value.trim();

//     if (field.required && !trimmed) {
//       setError(`${title} is required.`);
//       return;
//     }
//     if (field.validate) {
//       const msg = field.validate(trimmed);
//       if (msg) {
//         setError(msg);
//         return;
//       }
//     }
//     setError("");

//     if (trimmed === (initialValue ?? "").trim()) {
//       setState({
//         loading: false,
//         message: "No changes to save.",
//         type: "error",
//       });
//       return;
//     }

//     setState({ loading: true, message: "", type: "" });
//     try {
//       const updated = await updateMyProfile({ [field.name]: trimmed });
//       onSaved?.(updated);
//     } catch (err) {
//       setState({
//         loading: false,
//         message: err.response?.data?.message || "Unable to save your change.",
//         type: "error",
//       });
//     }
//   };

//   return (
//     <div
//       className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 p-4 sm:items-center"
//       onClick={onClose}
//     >
//       <div
//         className="w-full max-w-sm rounded-xl bg-white p-5 shadow-xl"
//         onClick={(e) => e.stopPropagation()}
//       >
//         <div className="mb-4 flex items-start justify-between gap-3">
//           <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
//           <button
//             type="button"
//             onClick={onClose}
//             className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
//             aria-label="Close"
//           >
//             <X size={16} />
//           </button>
//         </div>

//         <form onSubmit={submit} className="space-y-3">
//           <input
//             type={field.type || "text"}
//             value={value}
//             onChange={(e) => setValue(e.target.value)}
//             placeholder={field.placeholder}
//             autoComplete={field.autoComplete}
//             autoFocus
//             className={`${inputClass} ${error ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/15" : ""}`}
//           />
//           {error && (
//             <p className="flex items-center gap-1.5 text-[11.5px] text-rose-700">
//               <AlertCircle size={12} />
//               {error}
//             </p>
//           )}

//           <Feedback state={state} />

//           <div className="flex justify-end gap-2 pt-1">
//             <button
//               type="button"
//               onClick={onClose}
//               className="rounded-lg px-3 py-2 text-[12.5px] font-medium text-slate-600 hover:bg-slate-100"
//             >
//               Cancel
//             </button>
//             <button
//               type="submit"
//               disabled={state.loading}
//               className="inline-flex items-center gap-1.5 rounded-lg bg-[#0b3b8c] px-3 py-2 text-[12.5px] font-semibold text-white transition hover:bg-[#092f70] disabled:opacity-60"
//             >
//               {state.loading ? (
//                 <>
//                   <Loader2 size={13} className="animate-spin" />
//                   Saving
//                 </>
//               ) : (
//                 <>
//                   <Save size={13} />
//                   Save
//                 </>
//               )}
//             </button>
//           </div>
//         </form>
//       </div>
//     </div>
//   );
// }

// function SkeletonProfile() {
//   return (
//     <div className="space-y-5">
//       {[0, 1, 2, 3].map((i) => (
//         <div
//           key={i}
//           className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
//         >
//           <div className="mb-3 h-4 w-24 animate-pulse rounded bg-slate-100" />
//           {[0, 1, 2].map((j) => (
//             <div key={j} className="h-12 animate-pulse rounded bg-slate-50" />
//           ))}
//         </div>
//       ))}
//     </div>
//   );
// }

// /* ---------- security ---------- */

// function SecurityPanel() {
//   const [tab, setTab] = useState("password");

//   return (
//     <Panel

//     >
//       <div className="mb-5 flex gap-1 border-b border-slate-100">
//         {[
//           { id: "password", label: "Password", icon: Lock },
//           { id: "pin", label: "Transaction PIN", icon: KeyRound },
//         ].map(({ id, label, icon: Icon }) => {
//           const isActive = tab === id;
//           return (
//             <button
//               key={id}
//               type="button"
//               onClick={() => setTab(id)}
//               className={`inline-flex items-center gap-2 border-b-2 px-3 pb-2.5 pt-1 text-[13px] font-semibold transition ${
//                 isActive
//                   ? "border-[#0b3b8c] text-[#0b3b8c]"
//                   : "border-transparent text-slate-500 hover:text-slate-800"
//               }`}
//             >
//               <Icon size={15} />
//               {label}
//             </button>
//           );
//         })}
//       </div>

//       <div className="pb-4">
//         {tab === "password" ? <ChangePasswordForm /> : <ChangePinForm />}
//       </div>
//     </Panel>
//   );
// }

// function ChangePasswordForm() {
//   const [form, setForm] = useState({
//     currentPassword: "",
//     newPassword: "",
//     confirmPassword: "",
//   });
//   const [state, setState] = useState({
//     loading: false,
//     message: "",
//     type: "",
//   });
//   const [errors, setErrors] = useState({});

//   useAutoDismiss(state, setState);

//   const strength = useMemo(() => {
//     const p = form.newPassword;
//     let score = 0;
//     if (p.length >= 8) score++;
//     if (/[A-Z]/.test(p)) score++;
//     if (/[a-z]/.test(p)) score++;
//     if (/\d/.test(p)) score++;
//     if (/[^A-Za-z0-9]/.test(p)) score++;
//     return score;
//   }, [form.newPassword]);

//   const strengthLabel = [
//     "Too weak",
//     "Weak",
//     "Fair",
//     "Good",
//     "Strong",
//     "Excellent",
//   ][strength];
//   const strengthColor = [
//     "bg-rose-400",
//     "bg-rose-400",
//     "bg-amber-400",
//     "bg-amber-400",
//     "bg-emerald-400",
//     "bg-emerald-500",
//   ][strength];

//   const validate = () => {
//     const e = {};
//     if (!form.currentPassword)
//       e.currentPassword = "Enter your current password.";
//     if (form.newPassword.length < 8)
//       e.newPassword = "Use at least 8 characters.";
//     if (form.newPassword && form.newPassword === form.currentPassword)
//       e.newPassword = "New password must differ from current password.";
//     if (form.confirmPassword !== form.newPassword)
//       e.confirmPassword = "Passwords do not match.";
//     setErrors(e);
//     return Object.keys(e).length === 0;
//   };

//   const submit = async (event) => {
//     event.preventDefault();
//     setState({ loading: true, message: "", type: "" });
//     if (!validate()) {
//       setState({ loading: false, message: "", type: "" });
//       return;
//     }
//     try {
//       const res = await api.post("/auth/change-password", form);
//       setState({
//         loading: false,
//         message: res.data.message || "Password updated successfully.",
//         type: "success",
//       });
//       setForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
//       setErrors({});
//     } catch (err) {
//       setState({
//         loading: false,
//         message:
//           err.response?.data?.message ||
//           "Unable to change your password right now.",
//         type: "error",
//       });
//     }
//   };

//   return (
//     <form onSubmit={submit} className="max-w-md space-y-4">
//       <PasswordInput
//         id="currentPassword"
//         label="Current password"
//         value={form.currentPassword}
//         onChange={(e) =>
//           setForm((c) => ({ ...c, currentPassword: e.target.value }))
//         }
//         placeholder="Enter your current password"
//         autoComplete="current-password"
//         error={errors.currentPassword}
//       />

//       <div>
//         <PasswordInput
//           id="newPassword"
//           label="New password"
//           value={form.newPassword}
//           onChange={(e) =>
//             setForm((c) => ({ ...c, newPassword: e.target.value }))
//           }
//           placeholder="Enter a new password"
//           autoComplete="new-password"
//           minLength={8}
//           error={errors.newPassword}
//         />
//         {form.newPassword && (
//           <div className="mt-2">
//             <div className="flex h-1.5 gap-1">
//               {[1, 2, 3, 4, 5].map((i) => (
//                 <div
//                   key={i}
//                   className={`flex-1 rounded-full transition ${
//                     i <= strength ? strengthColor : "bg-slate-200"
//                   }`}
//                 />
//               ))}
//             </div>
//             <p className="mt-1 text-[11px] text-slate-500">
//               Strength:{" "}
//               <span className="font-semibold text-slate-700">
//                 {strengthLabel}
//               </span>
//             </p>
//           </div>
//         )}
//       </div>

//       <PasswordInput
//         id="confirmPassword"
//         label="Confirm password"
//         value={form.confirmPassword}
//         onChange={(e) =>
//           setForm((c) => ({ ...c, confirmPassword: e.target.value }))
//         }
//         placeholder="Confirm your new password"
//         autoComplete="new-password"
//         minLength={8}
//         error={errors.confirmPassword}
//       />

//       <Feedback state={state} />

//       <div className="flex justify-end pt-1">
//         <button
//           type="submit"
//           disabled={state.loading}
//           className="inline-flex items-center gap-2 rounded-lg bg-[#0b3b8c] px-4 py-2.5 text-[13px] font-semibold text-white transition hover:bg-[#092f70] disabled:cursor-not-allowed disabled:opacity-60"
//         >
//           {state.loading ? "Updating password…" : "Update password"}
//         </button>
//       </div>
//     </form>
//   );
// }

// function ChangePinForm() {
//   const [form, setForm] = useState({
//     currentPassword: "",
//     newPin: "",
//     confirmPin: "",
//   });
//   const [state, setState] = useState({
//     loading: false,
//     message: "",
//     type: "",
//   });
//   const [errors, setErrors] = useState({});

//   useAutoDismiss(state, setState);

//   const validate = () => {
//     const e = {};
//     if (!form.currentPassword)
//       e.currentPassword = "Enter your current password.";
//     if (!/^\d{4}$/.test(form.newPin))
//       e.newPin = "PIN must be exactly 4 digits.";
//     if (form.newPin !== form.confirmPin) e.confirmPin = "PINs do not match.";
//     setErrors(e);
//     return Object.keys(e).length === 0;
//   };

//   const submit = async (event) => {
//     event.preventDefault();
//     setState({ loading: true, message: "", type: "" });
//     if (!validate()) {
//       setState({ loading: false, message: "", type: "" });
//       return;
//     }
//     try {
//       const res = await api.post("/auth/change-transaction-pin", form);
//       setState({
//         loading: false,
//         message: res.data.message || "Transaction PIN updated successfully.",
//         type: "success",
//       });
//       setForm({ currentPassword: "", newPin: "", confirmPin: "" });
//       setErrors({});
//     } catch (err) {
//       setState({
//         loading: false,
//         message:
//           err.response?.data?.message ||
//           "Unable to update your transaction PIN right now.",
//         type: "error",
//       });
//     }
//   };

//   return (
//     <form onSubmit={submit} className="max-w-md space-y-4">
//       <PasswordInput
//         id="pinCurrentPassword"
//         label="Current password"
//         value={form.currentPassword}
//         onChange={(e) =>
//           setForm((c) => ({ ...c, currentPassword: e.target.value }))
//         }
//         placeholder="Enter your current password"
//         autoComplete="current-password"
//         error={errors.currentPassword}
//       />

//       <div className="grid gap-4 sm:grid-cols-2">
//         <PinInput
//           id="newPin"
//           label="New PIN"
//           value={form.newPin}
//           onChange={(e) =>
//             setForm((c) => ({
//               ...c,
//               newPin: e.target.value.replace(/\D/g, "").slice(0, 4),
//             }))
//           }
//           placeholder="••••"
//           error={errors.newPin}
//         />
//         <PinInput
//           id="confirmPin"
//           label="Confirm PIN"
//           value={form.confirmPin}
//           onChange={(e) =>
//             setForm((c) => ({
//               ...c,
//               confirmPin: e.target.value.replace(/\D/g, "").slice(0, 4),
//             }))
//           }
//           placeholder="••••"
//           error={errors.confirmPin}
//         />
//       </div>

//       <p className="text-[11.5px] text-slate-500">
//         Your 4-digit PIN is required to authorize withdrawals and trades. Don't
//         share it with anyone.
//       </p>

//       <Feedback state={state} />

//       <div className="flex justify-end pt-1">
//         <button
//           type="submit"
//           disabled={state.loading}
//           className="inline-flex items-center gap-2 rounded-lg bg-[#0b3b8c] px-4 py-2.5 text-[13px] font-semibold text-white transition hover:bg-[#092f70] disabled:cursor-not-allowed disabled:opacity-60"
//         >
//           {state.loading ? "Updating PIN…" : "Update transaction PIN"}
//         </button>
//       </div>
//     </form>
//   );
// }

// /* ---------- danger zone ---------- */

// function DangerPanel({ onLogout }) {
//   const [loading, setLoading] = useState(false);

//   const handleSignOut = async () => {
//     setLoading(true);
//     try {
//       await onLogout();
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <Panel

//     >
//       <div className="space-y-1 py-2">
//         <button
//           type="button"
//           onClick={handleSignOut}
//           disabled={loading}
//           className="flex w-full items-center gap-3 border-b border-slate-100 py-3.5 text-left transition hover:bg-slate-50/60 disabled:opacity-60"
//         >
//           <LogOut size={16} className="shrink-0 text-amber-600" />
//           <div className="min-w-0 flex-1">
//             <p className="text-[13.5px] font-medium text-slate-800">
//               {loading ? "Signing out…" : "Sign out of this device"}
//             </p>
//             <p className="mt-0.5 text-[11.5px] text-slate-500">
//               You will need to log in again to use the app.
//             </p>
//           </div>
//           <ChevronRight size={16} className="shrink-0 text-slate-300" />
//         </button>

//         <div className="flex w-full items-start gap-3 py-3.5">
//           <Trash2 size={16} className="mt-0.5 shrink-0 text-rose-500" />
//           <div className="min-w-0 flex-1">
//             <p className="text-[13.5px] font-medium text-slate-800">
//               Delete account
//             </p>
//             <p className="mt-0.5 text-[11.5px] text-slate-500">
//               Permanently remove your account and data.
//             </p>
//             <button
//               type="button"
//               disabled
//               className="mt-2 cursor-not-allowed rounded-lg border border-rose-200 px-2.5 py-1 text-[11.5px] font-semibold text-rose-600 opacity-60"
//               title="Currently unavailablle "
//             >
//               Delete Account
//             </button>
//           </div>
//         </div>
//       </div>
//     </Panel>
//   );
// }
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  User,
  Lock,
  KeyRound,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Mail,
  Phone,
  MapPin,
  Home,
  Users,
  Trash2,
  LogOut,
  ChevronRight,
  Info,
  X,
  Save,
  Loader2,
  Camera,
} from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { getMyAccount, updateMyProfile } from "../services/accountService";
import api from "../services/axios.js";
import UserAvatar from "../components/UserAvatar";

const inputClass =
  "w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-[14px] text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#0b3b8c] focus:ring-2 focus:ring-[#0b3b8c]/15";

/* ---------- shared ---------- */

function PasswordInput({
  id,
  label,
  value,
  onChange,
  placeholder,
  autoComplete,
  minLength,
  required = true,
  error,
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-[12.5px] font-semibold text-gray-700"
      >
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={`${inputClass} pr-10 ${error ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/15" : ""}`}
          autoComplete={autoComplete}
          minLength={minLength}
          required={required}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-gray-400 hover:text-gray-700"
        >
          {visible ? <EyeOff size={15} /> : <Eye size={15} />}
        </button>
      </div>
      {error && (
        <p className="mt-1 flex items-center gap-1.5 text-[11.5px] text-rose-700">
          <AlertCircle size={12} />
          {error}
        </p>
      )}
    </div>
  );
}

function PinInput({ id, label, value, onChange, placeholder, error }) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-[12.5px] font-semibold text-gray-700"
      >
        {label}
      </label>
      <input
        id={id}
        type="password"
        inputMode="numeric"
        pattern="[0-9]*"
        maxLength={4}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`${inputClass} text-center text-[18px] font-bold tracking-[0.5em] ${error ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/15" : ""}`}
        required
      />
      {error && (
        <p className="mt-1 flex items-center gap-1.5 text-[11.5px] text-rose-700">
          <AlertCircle size={12} />
          {error}
        </p>
      )}
    </div>
  );
}

/* ---------- nav ---------- */

const SECTIONS = [
  { id: "profile", label: "Profile", icon: User, hint: "Personal details" },
  {
    id: "security",
    label: "Security",
    icon: ShieldCheck,
    hint: "Password & PIN",
  },
  {
    id: "danger",
    label: "Danger zone",
    icon: Trash2,
    hint: "Logout & account",
  },
];

/* ---------- main ---------- */

export default function Settings() {
  const {
    user,
    updateUser,
    logout,
    refreshUser,
    loading: userLoading,
  } = useAuth();
  const navigate = useNavigate();

  const [active, setActive] = useState("profile");
  const [account, setAccount] = useState(null);
  const [loadingAccount, setLoadingAccount] = useState(true);

  const reloadAccount = async () => {
    try {
      const data = await getMyAccount();
      setAccount(data || null);
    } catch (err) {
      console.error("Unable to load account information.", err);
    }
  };

  useEffect(() => {
    let live = true;
    (async () => {
      try {
        const data = await getMyAccount();
        if (live) setAccount(data || null);
      } catch (err) {
        console.error("Unable to load account information.", err);
      } finally {
        if (live) setLoadingAccount(false);
      }
    })();
    return () => {
      live = false;
    };
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  const handleSaved = async (updated) => {
    if (updated) updateUser?.(updated);
    await refreshUser?.();
    await reloadAccount();
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
        <aside className="h-max lg:sticky lg:top-24">
          <nav className="flex gap-1 overflow-x-auto lg:flex-col lg:gap-0.5 lg:overflow-visible">
            {SECTIONS.map(({ id, label, icon: Icon }) => {
              const isActive = active === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActive(id)}
                  className={`flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[13px] font-medium transition lg:w-full ${
                    isActive
                      ? "bg-[#0b3b8c]/10 text-[#0b3b8c]"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  <Icon size={16} />
                  {label}
                </button>
              );
            })}
          </nav>
        </aside>

        <section className="min-w-0">
          {active === "profile" && (
            <ProfilePanel
              user={user}
              account={account}
              loading={loadingAccount || userLoading}
              onSaved={handleSaved}
            />
          )}
          {active === "security" && <SecurityPanel />}
          {active === "danger" && <DangerPanel onLogout={handleLogout} />}
        </section>
      </div>
    </div>
  );
}

/* ---------- panel shell ---------- */

function Panel({ title, description, children }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-5 py-4">
        <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
        {description && (
          <p className="mt-0.5 text-xs text-slate-500">{description}</p>
        )}
      </div>
      <div className="px-5 py-2">{children}</div>
    </div>
  );
}

/* ---------- flat row ---------- */

function Row({ icon: Icon, label, value, onClick, locked = false }) {
  const empty = !value;
  const Comp = onClick && !locked ? "button" : "div";

  return (
    <Comp
      type={Comp === "button" ? "button" : undefined}
      onClick={onClick}
      className={`flex w-full items-center gap-3 border-b border-slate-100 py-3.5 text-left last:border-b-0 ${
        Comp === "button" ? "group transition hover:bg-slate-50/60" : ""
      }`}
    >
      <Icon
        size={16}
        className={`shrink-0 ${locked ? "text-slate-300" : "text-slate-400"}`}
      />
      <div className="min-w-0 flex-1">
        <p className="text-[11px] text-slate-500">{label}</p>
        <p
          className={`mt-0.5 truncate text-[13.5px] ${
            empty ? "italic text-slate-400" : "font-medium text-slate-800"
          }`}
        >
          {empty ? "Not provided" : value}
        </p>
      </div>
      {locked ? (
        <Lock size={13} className="shrink-0 text-slate-300" />
      ) : onClick ? (
        <ChevronRight
          size={16}
          className="shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-slate-500"
        />
      ) : null}
    </Comp>
  );
}

/* ---------- profile ---------- */

function ProfilePanel({ user, account, loading, onSaved }) {
  if (loading) return <SkeletonProfile />;

  return (
    <div className="space-y-5 mb-15">
      <ProfilePhotoSection user={user} onSaved={onSaved} />
      <IdentitySection user={user} onSaved={onSaved} />
      <AddressSection user={user} onSaved={onSaved} />
      <NextOfKinSection user={user} onSaved={onSaved} />
      <BankingSection account={account} />
    </div>
  );
}

function ProfilePhotoSection({ user, onSaved }) {
  const inputRef = useRef(null);
  const [loading, setLoading] = useState(false);

  const handleUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Profile photo must be 5 MB or smaller.");
      event.target.value = "";
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append("photo", file);

    try {
      const response = await api.post("/account/profile-photo", formData);
      onSaved?.(response.data.user);
      toast.success("Profile photo updated successfully.");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to update your profile photo right now.",
      );
    } finally {
      setLoading(false);
      event.target.value = "";
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-4 py-3">
        <UserAvatar user={user} className="h-20 w-20 text-xl" />
        <div className="flex-1">
          <p className="text-sm font-medium uppercase text-slate-800">
            {user?.lastName} {user?.firstName}
          </p>

          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleUpload}
            className="sr-only"
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={loading}
            className="mt-3 inline-flex items-center gap-2 rounded-lg bg-[#0b3b8c] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#092f70] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <Camera size={14} />
            )}
            {user?.profilePhotoUrl ? "Update photo" : "Upload photo"}
          </button>
        </div>
      </div>
    </div>
  );
}

function IdentitySection({ user, onSaved }) {
  return (
    <Panel title="Identity">
      <Row icon={User} label="First name" value={user?.firstName} locked />
      <Row icon={User} label="Last name" value={user?.lastName} locked />
      <EditableRow
        icon={Mail}
        label="Email address"
        value={user?.email}
        field={{
          name: "email",
          type: "email",
          placeholder: "you@example.com",
          autoComplete: "email",
          required: true,
          validate: (v) =>
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
              ? ""
              : "Enter a valid email address.",
        }}
        onSaved={onSaved}
      />
      <EditableRow
        icon={Phone}
        label="Phone number"
        value={user?.phoneNumber}
        field={{
          name: "phoneNumber",
          type: "tel",
          placeholder: "+234 800 000 0000",
          autoComplete: "tel",
        }}
        onSaved={onSaved}
      />
    </Panel>
  );
}

function AddressSection({ user, onSaved }) {
  const fields = [
    {
      name: "country",
      label: "Country",
      icon: MapPin,
      placeholder: "e.g. Nigeria",
      autoComplete: "country-name",
    },
    {
      name: "state",
      label: "State / Region",
      icon: MapPin,
      placeholder: "e.g. Lagos",
      autoComplete: "address-level1",
    },
    {
      name: "city",
      label: "City",
      icon: MapPin,
      placeholder: "e.g. Ikeja",
      autoComplete: "address-level2",
    },
    {
      name: "houseAddress",
      label: "Street address",
      icon: Home,
      placeholder: "e.g. 12 Adeola Odeku St",
      autoComplete: "street-address",
    },
    {
      name: "zipCode",
      label: "ZIP / Postal code",
      icon: Home,
      placeholder: "e.g. 100001",
      autoComplete: "postal-code",
    },
  ];

  return (
    <Panel title="Address">
      {fields.map((f) => (
        <EditableRow
          key={f.name}
          icon={f.icon}
          label={f.label}
          value={user?.[f.name]}
          field={{
            name: f.name,
            placeholder: f.placeholder,
            autoComplete: f.autoComplete,
          }}
          onSaved={onSaved}
        />
      ))}
    </Panel>
  );
}

function NextOfKinSection({ user, onSaved }) {
  const fields = [
    {
      name: "nextOfKinName",
      label: "Full name",
      icon: Users,
      placeholder: "e.g. John Doe",
    },
    {
      name: "nextOfKinRelationship",
      label: "Relationship",
      icon: Users,
      placeholder: "e.g. Sister, Father, Spouse",
    },
    {
      name: "nextOfKinPhone",
      label: "Phone number",
      icon: Phone,
      placeholder: "+1 344 000 0000",
      type: "tel",
    },
  ];

  return (
    <Panel title="Next of kin">
      {fields.map((f) => (
        <EditableRow
          key={f.name}
          icon={f.icon}
          label={f.label}
          value={user?.[f.name]}
          field={{
            name: f.name,
            type: f.type || "text",
            placeholder: f.placeholder,
          }}
          onSaved={onSaved}
        />
      ))}
    </Panel>
  );
}

function BankingSection({ account }) {
  return (
    <Panel title="Banking">
      <Row
        icon={ShieldCheck}
        label="Account number"
        value={account?.accountNumber}
        locked
      />
      <Row
        icon={ShieldCheck}
        label="Account name"
        value={account?.accountName}
        locked
      />
      <Row
        icon={ShieldCheck}
        label="Account type"
        value={
          account?.accountType
            ? account.accountType.charAt(0).toUpperCase() +
              account.accountType.slice(1)
            : ""
        }
        locked
      />
      <Row
        icon={ShieldCheck}
        label="Account status"
        value={
          account?.accountStatus
            ? account.accountStatus.charAt(0).toUpperCase() +
              account.accountStatus.slice(1)
            : ""
        }
        locked
      />
    </Panel>
  );
}

/* ---------- editable row ---------- */

function EditableRow({ icon, label, value, field, onSaved }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Row
        icon={icon}
        label={label}
        value={value}
        onClick={() => setOpen(true)}
      />
      {open && (
        <FieldEditorModal
          title={label}
          field={field}
          initialValue={value ?? ""}
          onClose={() => setOpen(false)}
          onSaved={(updated) => {
            setOpen(false);
            onSaved?.(updated);
          }}
        />
      )}
    </>
  );
}

function FieldEditorModal({ title, field, initialValue, onClose, onSaved }) {
  const [value, setValue] = useState(initialValue);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    const trimmed = value.trim();

    if (field.required && !trimmed) {
      setError(`${title} is required.`);
      return;
    }
    if (field.validate) {
      const msg = field.validate(trimmed);
      if (msg) {
        setError(msg);
        return;
      }
    }
    setError("");

    if (trimmed === (initialValue ?? "").trim()) {
      toast.error("No changes to save.");
      return;
    }

    setLoading(true);
    try {
      const updated = await updateMyProfile({ [field.name]: trimmed });
      toast.success(`${title} updated successfully.`);
      onSaved?.(updated);
      
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to save your change.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 p-4 sm:items-center"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-xl bg-white p-5 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={submit} className="space-y-3">
          <input
            type={field.type || "text"}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={field.placeholder}
            autoComplete={field.autoComplete}
            autoFocus
            className={`${inputClass} ${error ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/15" : ""}`}
          />
          {error && (
            <p className="flex items-center gap-1.5 text-[11.5px] text-rose-700">
              <AlertCircle size={12} />
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-3 py-2 text-[12.5px] font-medium text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0b3b8c] px-3 py-2 text-[12.5px] font-semibold text-white transition hover:bg-[#092f70] disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 size={13} className="animate-spin" />
                  Saving
                </>
              ) : (
                <>
                  <Save size={13} />
                  Save
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function SkeletonProfile() {
  return (
    <div className="space-y-5">
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <div className="mb-3 h-4 w-24 animate-pulse rounded bg-slate-100" />
          {[0, 1, 2].map((j) => (
            <div key={j} className="h-12 animate-pulse rounded bg-slate-50" />
          ))}
        </div>
      ))}
    </div>
  );
}

/* ---------- security ---------- */

function SecurityPanel() {
  const [tab, setTab] = useState("password");

  return (
    <Panel>
      <div className="mb-5 flex gap-1 border-b border-slate-100">
        {[
          { id: "password", label: "Password", icon: Lock },
          { id: "pin", label: "Transaction PIN", icon: KeyRound },
        ].map(({ id, label, icon: Icon }) => {
          const isActive = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-2 border-b-2 px-3 pb-2.5 pt-1 text-[13px] font-semibold transition ${
                isActive
                  ? "border-[#0b3b8c] text-[#0b3b8c]"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              <Icon size={15} />
              {label}
            </button>
          );
        })}
      </div>

      <div className="pb-4">
        {tab === "password" ? <ChangePasswordForm /> : <ChangePinForm />}
      </div>
    </Panel>
  );
}

function ChangePasswordForm() {
  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const strength = useMemo(() => {
    const p = form.newPassword;
    let score = 0;
    if (p.length >= 8) score++;
    if (/[A-Z]/.test(p)) score++;
    if (/[a-z]/.test(p)) score++;
    if (/\d/.test(p)) score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;
    return score;
  }, [form.newPassword]);

  const strengthLabel = [
    "Too weak",
    "Weak",
    "Fair",
    "Good",
    "Strong",
    "Excellent",
  ][strength];
  const strengthColor = [
    "bg-rose-400",
    "bg-rose-400",
    "bg-amber-400",
    "bg-amber-400",
    "bg-emerald-400",
    "bg-emerald-500",
  ][strength];

  const validate = () => {
    const e = {};
    if (!form.currentPassword)
      e.currentPassword = "Enter your current password.";
    if (form.newPassword.length < 8)
      e.newPassword = "Use at least 8 characters.";
    if (form.newPassword && form.newPassword === form.currentPassword)
      e.newPassword = "New password must differ from current password.";
    if (form.confirmPassword !== form.newPassword)
      e.confirmPassword = "Passwords do not match.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    if (!validate()) {
      setLoading(false);
      return;
    }
    try {
      const res = await api.post("/auth/change-password", form);
      toast.success(res.data.message || "Password updated successfully.");
      setForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setErrors({});
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          "Unable to change your password right now.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="max-w-md space-y-4">
      <PasswordInput
        id="currentPassword"
        label="Current password"
        value={form.currentPassword}
        onChange={(e) =>
          setForm((c) => ({ ...c, currentPassword: e.target.value }))
        }
        placeholder="Enter your current password"
        autoComplete="current-password"
        error={errors.currentPassword}
      />

      <div>
        <PasswordInput
          id="newPassword"
          label="New password"
          value={form.newPassword}
          onChange={(e) =>
            setForm((c) => ({ ...c, newPassword: e.target.value }))
          }
          placeholder="Enter a new password"
          autoComplete="new-password"
          minLength={8}
          error={errors.newPassword}
        />
        {form.newPassword && (
          <div className="mt-2">
            <div className="flex h-1.5 gap-1">
              {[1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className={`flex-1 rounded-full transition ${
                    i <= strength ? strengthColor : "bg-slate-200"
                  }`}
                />
              ))}
            </div>
            <p className="mt-1 text-[11px] text-slate-500">
              Strength:{" "}
              <span className="font-semibold text-slate-700">
                {strengthLabel}
              </span>
            </p>
          </div>
        )}
      </div>

      <PasswordInput
        id="confirmPassword"
        label="Confirm password"
        value={form.confirmPassword}
        onChange={(e) =>
          setForm((c) => ({ ...c, confirmPassword: e.target.value }))
        }
        placeholder="Confirm your new password"
        autoComplete="new-password"
        minLength={8}
        error={errors.confirmPassword}
      />

      <div className="flex justify-end pt-1">
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg bg-[#0b3b8c] px-4 py-2.5 text-[13px] font-semibold text-white transition hover:bg-[#092f70] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Updating password…" : "Update password"}
        </button>
      </div>
    </form>
  );
}

function ChangePinForm() {
  const [form, setForm] = useState({
    currentPassword: "",
    newPin: "",
    confirmPin: "",
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.currentPassword)
      e.currentPassword = "Enter your current password.";
    if (!/^\d{4}$/.test(form.newPin))
      e.newPin = "PIN must be exactly 4 digits.";
    if (form.newPin !== form.confirmPin) e.confirmPin = "PINs do not match.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    if (!validate()) {
      setLoading(false);
      return;
    }
    try {
      const res = await api.post("/auth/change-transaction-pin", form);
      toast.success(
        res.data.message || "Transaction PIN updated successfully.",
      );
      setForm({ currentPassword: "", newPin: "", confirmPin: "" });
      setErrors({});
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          "Unable to update your transaction PIN right now.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="max-w-md space-y-4">
      <PasswordInput
        id="pinCurrentPassword"
        label="Current password"
        value={form.currentPassword}
        onChange={(e) =>
          setForm((c) => ({ ...c, currentPassword: e.target.value }))
        }
        placeholder="Enter your current password"
        autoComplete="current-password"
        error={errors.currentPassword}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <PinInput
          id="newPin"
          label="New PIN"
          value={form.newPin}
          onChange={(e) =>
            setForm((c) => ({
              ...c,
              newPin: e.target.value.replace(/\D/g, "").slice(0, 4),
            }))
          }
          placeholder="••••"
          error={errors.newPin}
        />
        <PinInput
          id="confirmPin"
          label="Confirm PIN"
          value={form.confirmPin}
          onChange={(e) =>
            setForm((c) => ({
              ...c,
              confirmPin: e.target.value.replace(/\D/g, "").slice(0, 4),
            }))
          }
          placeholder="••••"
          error={errors.confirmPin}
        />
      </div>

      <p className="text-[11.5px] text-slate-500">
        Your 4-digit PIN is required to authorize withdrawals and trades. Don't
        share it with anyone.
      </p>

      <div className="flex justify-end pt-1">
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg bg-[#0b3b8c] px-4 py-2.5 text-[13px] font-semibold text-white transition hover:bg-[#092f70] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Updating PIN…" : "Update transaction PIN"}
        </button>
      </div>
    </form>
  );
}

/* ---------- danger zone ---------- */

function DangerPanel({ onLogout }) {
  const [loading, setLoading] = useState(false);

  const handleSignOut = async () => {
    setLoading(true);
    try {
      await onLogout();
    } finally {
      setLoading(false);
    }
  };

  return (
    <Panel>
      <div className="space-y-1 py-2">
        <button
          type="button"
          onClick={handleSignOut}
          disabled={loading}
          className="flex w-full items-center gap-3 border-b border-slate-100 py-3.5 text-left transition hover:bg-slate-50/60 disabled:opacity-60"
        >
          <LogOut size={16} className="shrink-0 text-amber-600" />
          <div className="min-w-0 flex-1">
            <p className="text-[13.5px] font-medium text-slate-800">
              {loading ? "Signing out…" : "Sign out of this device"}
            </p>
            <p className="mt-0.5 text-[11.5px] text-slate-500">
              You will need to log in again to use the app.
            </p>
          </div>
          <ChevronRight size={16} className="shrink-0 text-slate-300" />
        </button>

        <div className="flex w-full items-start gap-3 py-3.5">
          <Trash2 size={16} className="mt-0.5 shrink-0 text-rose-500" />
          <div className="min-w-0 flex-1">
            <p className="text-[13.5px] font-medium text-slate-800">
              Delete account
            </p>
            <p className="mt-0.5 text-[11.5px] text-slate-500">
              Permanently remove your account and data.
            </p>
            <button
              type="button"
              disabled
              className="mt-2 cursor-not-allowed rounded-lg border border-rose-200 px-2.5 py-1 text-[11.5px] font-semibold text-rose-600 opacity-60"
              title="Currently unavailablle "
            >
              Delete Account
            </button>
          </div>
        </div>
      </div>
    </Panel>
  );
}