import React, { useState } from "react";
import { useApp } from "../lib/context";
import { Mail, Lock, User as UserIcon, Send, ShieldCheck, KeyRound, AlertCircle, ArrowLeft, Globe } from "lucide-react";

export const AuthScreens: React.FC = () => {
  const { login } = useApp();

  const [mode, setMode] = useState<"login" | "register" | "verify">("login");
  
  // Registration and validation fields
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [country, setCountry] = useState("India");
  const [verifyCode, setVerifyCode] = useState("");

  const [errorText, setErrorText] = useState("");
  const [noticeText, setNoticeText] = useState("");
  const [loading, setLoading] = useState(false);

  // Country currency map
  const countryCurrencyMap: { [key: string]: { code: string; symbol: string } } = {
    "India": { code: "INR", symbol: "₹" },
    "United States": { code: "USD", symbol: "$" },
    "United Kingdom": { code: "GBP", symbol: "£" },
    "UAE": { code: "AED", symbol: "AED" },
    "Canada": { code: "CAD", symbol: "C$" },
    "Eurozone": { code: "EUR", symbol: "€" },
    "Australia": { code: "AUD", symbol: "A$" },
    "Japan": { code: "JPY", symbol: "¥" },
  };

  // Client-side email validate helper
  const validateEmailClient = (checkEmail: string) => {
    const emailLower = checkEmail.toLowerCase().trim();
    if (!emailLower) return { isValid: false, error: "Email is required." };
    const regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!regex.test(emailLower)) {
      return { isValid: false, error: "Invalid email format. Format should be user@domain.com" };
    }
    const invalidDomains = ["gmil.com", "gml.com", "gamil.com", "gmial.com", "hotml.com", "yaho.com", "yhoo.com"];
    const parts = emailLower.split("@");
    const domain = parts[1];
    if (invalidDomains.includes(domain)) {
      let correction = "gmail.com";
      if (domain === "hotml.com") correction = "hotmail.com";
      if (domain === "yaho.com" || domain === "yhoo.com") correction = "yahoo.com";
      return { isValid: false, error: `Invalid email domain. Did you mean @${correction}?` };
    }
    return { isValid: true };
  };

  // Password characteristics
  const passLength = password.length >= 8;
  const passUpper = /[A-Z]/.test(password);
  const passLower = /[a-z]/.test(password);
  const passNum = /[0-9]/.test(password);
  const passSpecial = /[^A-Za-z0-9]/.test(password);

  // Submit Login Handler
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText("");
    setNoticeText("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (res.ok) {
        login(data.token, data.user);
      } else {
        setErrorText(data.error || "Login credentials do not match any profile.");
      }
    } catch (err) {
      setErrorText("Database synchronization timed out. Please retry.");
    } finally {
      setLoading(false);
    }
  };

  // Submit Registration Handler
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText("");
    setNoticeText("");

    // Email validation
    const emailCheck = validateEmailClient(email);
    if (!emailCheck.isValid) {
      setErrorText(emailCheck.error || "Invalid email address format.");
      return;
    }

    // Password validation & match checks
    if (!password) {
      setErrorText("Password is required.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorText("Passwords do not match");
      return;
    }

    if (!passLength) {
      setErrorText("Password must be at least 8 characters long");
      return;
    }

    if (!passUpper) {
      setErrorText("Password must contain at least one uppercase letter");
      return;
    }

    if (!passLower) {
      setErrorText("Password must contain at least one lowercase letter");
      return;
    }

    if (!passNum) {
      setErrorText("Password must contain at least one number");
      return;
    }

    if (!passSpecial) {
      setErrorText("Password must contain at least one special character");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, country }),
      });

      const data = await res.json();
      if (res.ok) {
        setNoticeText("Verification simulation token sent.");
        setMode("verify"); // Transition directly to verification screen
      } else {
        setErrorText(data.error || "Profile validation failed.");
      }
    } catch (err) {
      setErrorText("Registration database could not be reached.");
    } finally {
      setLoading(false);
    }
  };

  // Confirm Verification Code (Required flow: Register -> Verification -> Login/Dashboard)
  const handleVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code: verifyCode }),
      });

      const data = await res.json();
      if (res.ok) {
        login(data.token, data.user);
      } else {
        setErrorText(data.error || "Invalid verification code.");
      }
    } catch (err) {
      setErrorText("Failed to verify confirmation logs.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-64px)] items-center justify-center bg-[#F8FAFC] dark:bg-slate-950 px-4 py-8 transition-colors duration-200">
      <div className="w-full max-w-md rounded-3xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 shadow-xl ring-1 ring-slate-900/5 transition-colors">
        
        {/* LOGO TITLE IN AUTH */}
        <div className="text-center space-y-1 mb-6">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 font-bold text-lg ring-4 ring-indigo-50 dark:ring-indigo-950/50">
            EW
          </div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 tracking-tight">ExpenseWise Portal</h2>
          <p className="text-xs text-slate-400 dark:text-slate-500">Track every expense with modern insights</p>
        </div>

        {/* LOGIN MODE VIEW */}
        {mode === "login" && (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-300 dark:text-slate-600" />
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 py-2.5 pl-10 pr-3 text-xs outline-none focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-900 dark:text-slate-200"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-300 dark:text-slate-600" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 py-2.5 pl-10 pr-3 text-xs outline-none focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-900 dark:text-slate-200"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-indigo-600 py-3 text-xs font-semibold text-white shadow-md shadow-indigo-600/10 hover:bg-indigo-700 disabled:opacity-50 transition-all cursor-pointer"
            >
              {loading ? "Authenticating..." : "Sign In to Dashboard"}
            </button>

            <p className="text-center text-xs text-slate-400 dark:text-slate-500">
              Don&apos;t have an account?{" "}
              <button
                type="button"
                onClick={() => {
                  setErrorText("");
                  setPassword("");
                  setConfirmPassword("");
                  setMode("register");
                }}
                className="font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
              >
                Register Here
              </button>
            </p>
          </form>
        )}

        {/* REGISTER MODE VIEW */}
        {mode === "register" && (
          <form onSubmit={handleRegisterSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase">Full Name</label>
              <div className="relative">
                <UserIcon className="absolute left-3 top-2.5 h-4 w-4 text-slate-300 dark:text-slate-600" />
                <input
                  type="text"
                  required
                  placeholder="Albin Sparks"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 py-2.5 pl-10 pr-3 text-xs outline-none focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-900 dark:text-slate-200"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-300 dark:text-slate-600" />
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 py-2.5 pl-10 pr-3 text-xs outline-none focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-900 dark:text-slate-200"
                />
              </div>
            </div>

            {/* Country Selector */}
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase">Country</label>
              <div className="relative">
                <Globe className="absolute left-3 top-2.5 h-4 w-4 text-slate-300 dark:text-slate-600" />
                <select
                  required
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 py-2.5 pl-10 pr-3 text-xs outline-none focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-900 dark:text-slate-700 dark:focus:text-slate-200 text-slate-700"
                >
                  {Object.keys(countryCurrencyMap).map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 pl-1">
                Currency auto-assigned: <span className="font-semibold text-indigo-600 dark:text-indigo-400">{countryCurrencyMap[country]?.code} ({countryCurrencyMap[country]?.symbol})</span>
              </p>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase">Secure Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-300 dark:text-slate-600" />
                <input
                  type="password"
                  required
                  placeholder="Must meet strength checks below"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 py-2.5 pl-10 pr-3 text-xs outline-none focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-900 dark:text-slate-200"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase">Confirm Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-300 dark:text-slate-600" />
                <input
                  type="password"
                  required
                  placeholder="Repeat your secure password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 py-2.5 pl-10 pr-3 text-xs outline-none focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-900 dark:text-slate-200"
                />
              </div>
            </div>

            {/* Password Feedback */}
            <div className="space-y-1.5 rounded-xl bg-slate-50/50 dark:bg-slate-950/40 p-3 border border-slate-100 dark:border-slate-800 text-[10px] sm:text-[11px] transition-colors">
              <p className="font-semibold text-slate-500 dark:text-slate-400">Security Specifications Checklist:</p>
              <div className="grid grid-cols-2 gap-x-2 gap-y-1 font-medium">
                <div className="flex items-center gap-1.5">
                  <span className={`h-1.5 w-1.5 rounded-full shrink-0 transition-colors ${passLength ? "bg-emerald-500 shadow-sm" : "bg-slate-300 dark:bg-slate-700"}`} />
                  <span className={passLength ? "text-emerald-600 dark:text-emerald-400 font-medium" : "text-slate-400 dark:text-slate-500"}>At least 8 chars</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className={`h-1.5 w-1.5 rounded-full shrink-0 transition-colors ${passUpper ? "bg-emerald-500 shadow-sm" : "bg-slate-300 dark:bg-slate-700"}`} />
                  <span className={passUpper ? "text-emerald-600 dark:text-emerald-400 font-medium" : "text-slate-400 dark:text-slate-500"}>Uppercase (A-Z)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className={`h-1.5 w-1.5 rounded-full shrink-0 transition-colors ${passLower ? "bg-emerald-500 shadow-sm" : "bg-slate-300 dark:bg-slate-700"}`} />
                  <span className={passLower ? "text-emerald-600 dark:text-emerald-400 font-medium" : "text-slate-400 dark:text-slate-500"}>Lowercase (a-z)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className={`h-1.5 w-1.5 rounded-full shrink-0 transition-colors ${passNum ? "bg-emerald-500 shadow-sm" : "bg-slate-300 dark:bg-slate-700"}`} />
                  <span className={passNum ? "text-emerald-600 dark:text-emerald-400 font-medium" : "text-slate-400 dark:text-slate-500"}>One number (0-9)</span>
                </div>
                <div className="col-span-2 flex items-center gap-1.5 mt-0.5">
                  <span className={`h-1.5 w-1.5 rounded-full shrink-0 transition-colors ${passSpecial ? "bg-emerald-500 shadow-sm" : "bg-slate-300 dark:bg-slate-700"}`} />
                  <span className={passSpecial ? "text-emerald-600 dark:text-emerald-400 font-medium" : "text-slate-400 dark:text-slate-500"}>Special character (e.g. @, $, !, %, *, #)</span>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-indigo-600 py-3 text-xs font-semibold text-white shadow-md shadow-indigo-600/10 hover:bg-indigo-700 disabled:opacity-50 transition-all cursor-pointer"
            >
              {loading ? "Creating Profile..." : "Create Free Account"}
            </button>

            <p className="text-center text-xs text-slate-400 dark:text-slate-500">
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => {
                  setErrorText("");
                  setPassword("");
                  setConfirmPassword("");
                  setMode("login");
                }}
                className="font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
              >
                Sign In
              </button>
            </p>
          </form>
        )}

        {/* VERIFICATION TRANSITION MODE (Register -> Verify Screen -> Dashboard) */}
        {mode === "verify" && (
          <form onSubmit={handleVerifySubmit} className="space-y-5">
            <div className="rounded-xl bg-indigo-50/50 dark:bg-indigo-950/25 p-4 border border-indigo-100 dark:border-indigo-900/50 space-y-2 text-center">
              <ShieldCheck className="h-6 w-6 text-indigo-600 dark:text-indigo-400 mx-auto" />
              <h4 className="font-semibold text-xs text-indigo-900 dark:text-indigo-300 uppercase tracking-wide">Validation Training Simulation</h4>
              <p className="text-[11px] text-indigo-700 dark:text-indigo-400 leading-relaxed">
                We have generated a simulation validation token. Insert code <span className="font-bold bg-white dark:bg-slate-850 px-2 py-0.5 rounded-md border border-indigo-200 dark:border-indigo-800 font-mono text-slate-800 dark:text-slate-200">123456</span> to complete authentication.
              </p>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase">Verification Code</label>
              <div className="relative">
                <KeyRound className="absolute left-3 top-2.5 h-4 w-4 text-slate-300 dark:text-slate-600" />
                <input
                  type="text"
                  required
                  maxLength={6}
                  placeholder="123456"
                  value={verifyCode}
                  onChange={(e) => setVerifyCode(e.target.value)}
                  className="w-full rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 py-2.5 pl-10 pr-3 text-xs outline-none focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-900 dark:text-slate-200 font-mono tracking-widest text-center font-bold"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-slate-900 dark:bg-slate-850 py-3 text-xs font-semibold text-white hover:bg-slate-800 dark:hover:bg-slate-800 disabled:opacity-50 transition-all cursor-pointer"
            >
              Verify & Log In
            </button>

            <button
              type="button"
              onClick={() => setMode("register")}
              className="w-full flex items-center justify-center gap-1.5 text-xs text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 font-medium cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Registration
            </button>
          </form>
        )}

        {/* Dynamic Error Status Alerts */}
        {errorText && (
          <div className="mt-4 flex items-center gap-2 rounded-xl bg-red-50 dark:bg-red-950/30 p-3 text-xs font-semibold text-red-600 dark:text-red-400">
            <AlertCircle className="h-4.5 w-4.5 shrink-0" />
            <span>{errorText}</span>
          </div>
        )}
      </div>
    </div>
  );
};
