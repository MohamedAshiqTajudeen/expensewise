import React, { useState, useEffect } from "react";
import { useApp } from "../lib/context";
import { ShieldAlert, Key, User, Landmark, CheckCircle, Smartphone, Sun, Moon, Globe, Camera, Save } from "lucide-react";

const AVATAR_PRESETS = [
  { name: "Classic Felix", url: "https://api.dicebear.com/7.x/adventurer/svg?seed=Felix" },
  { name: "Sunset Aria", url: "https://api.dicebear.com/7.x/adventurer/svg?seed=Aria" },
  { name: "Midnight Leo", url: "https://api.dicebear.com/7.x/adventurer/svg?seed=Leo" },
  { name: "Ocean Luna", url: "https://api.dicebear.com/7.x/adventurer/svg?seed=Luna" },
  { name: "Pink Anya", url: "https://api.dicebear.com/7.x/adventurer/svg?seed=Anya" },
];

export const ProfileSettings: React.FC = () => {
  const { user, token, theme, updateTheme, updateProfile } = useApp();

  // Profile Form States
  const [profileName, setProfileName] = useState(user?.name || "");
  const [profileEmail, setProfileEmail] = useState(user?.email || "");
  const [profileCountry, setProfileCountry] = useState(user?.country || "United States");
  const [profileCurrency, setProfileCurrency] = useState(user?.currency || "USD");
  const [profilePhoto, setProfilePhoto] = useState(user?.profile_photo || "");

  // Password Update States
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Feedback Messages
  const [profileFeedback, setProfileFeedback] = useState("");
  const [profileError, setProfileError] = useState("");
  const [passwordFeedback, setPasswordFeedback] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const [savingProfile, setSavingProfile] = useState(false);

  // Sync state if user changes
  useEffect(() => {
    if (user) {
      setProfileName(user.name || "");
      setProfileEmail(user.email || "");
      setProfileCountry(user.country || "United States");
      setProfileCurrency(user.currency || "USD");
      setProfilePhoto(user.profile_photo || "");
    }
  }, [user]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileFeedback("");
    setProfileError("");

    if (!profileName.trim()) {
      setProfileError("Registry Name is required.");
      return;
    }

    if (!profileEmail.trim()) {
      setProfileError("Email address is required.");
      return;
    }

    setSavingProfile(true);
    try {
      const res = await updateProfile(
        profileName.trim(),
        profileEmail.trim().toLowerCase(),
        profileCountry,
        profileCurrency,
        profilePhoto.trim()
      );

      if (res.success) {
        setProfileFeedback("Profile details saved successfully. Any currency alterations have converted existing data.");
      } else {
        setProfileError(res.error || "Profile updating failed. Please check inputs.");
      }
    } catch (err: any) {
      setProfileError("Error calling backend to save profile details.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordFeedback("");
    setPasswordError("");

    if (newPassword !== confirmPassword) {
      setPasswordError("New password and confirmation fields do not match!");
      return;
    }

    // Password validation spec checks
    const passLength = newPassword.length >= 8;
    const passUpper = /[A-Z]/.test(newPassword);
    const passLower = /[a-z]/.test(newPassword);
    const passNum = /[0-9]/.test(newPassword);
    const passSpecial = /[^A-Za-z0-9]/.test(newPassword);

    if (!passLength || !passUpper || !passLower || !passNum || !passSpecial) {
      setPasswordError("New password must be at least 8 characters, and contain at least one uppercase, lowercase, numeric, and special character.");
      return;
    }

    try {
      const res = await fetch("/api/auth/change-password", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ oldPassword, newPassword }),
      });

      const data = await res.json();
      if (res.ok) {
        setPasswordFeedback("Password updated safely. Make sure to remember your new login credentials.");
        setOldPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        setPasswordError(data.error || "Execution failed. Check original password accuracy.");
      }
    } catch (err: any) {
      setPasswordError("Connection timed out. Try again later.");
    }
  };

  return (
    <div className="space-y-6 transition-colors duration-200">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Profile & Settings</h2>
        <p className="text-xs text-slate-400 dark:text-slate-500">View session details, edit profile parameters, change currency, and manage credentials.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Profile Details Edit Card */}
        <div className="rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs space-y-4 lg:col-span-2 transition-colors">
          <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 border-b border-slate-50 dark:border-slate-850 pb-3">
            <User className="h-4.5 w-4.5" />
            <h3 className="font-bold text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">Modify Identity & Currency</h3>
          </div>

          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-6 items-start">
              {/* Profile Photo Display with quick select option */}
              <div className="flex flex-col items-center gap-3 w-full sm:w-1/4 shrink-0 bg-slate-50/50 dark:bg-slate-950/40 p-4 rounded-xl border border-slate-100 dark:border-slate-800 transition-all">
                <div className="relative">
                  {profilePhoto ? (
                    <img
                      src={profilePhoto}
                      alt="Avatar Preview"
                      referrerPolicy="no-referrer"
                      className="h-16 w-16 rounded-full object-cover ring-4 ring-indigo-100 dark:ring-indigo-950/50"
                    />
                  ) : (
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-200 dark:bg-slate-800 font-bold text-slate-500 dark:text-slate-300 text-xl ring-4 ring-slate-100 dark:ring-slate-900/50">
                      {profileName.charAt(0).toUpperCase() || "U"}
                    </div>
                  )}
                  <span className="absolute bottom-0 right-0 rounded-full bg-indigo-600 p-1 text-white ring-2 ring-white dark:ring-slate-900">
                    <Camera className="h-3 w-3" />
                  </span>
                </div>
                <div className="text-center">
                  <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase">Profile Icon</span>
                </div>
              </div>

              {/* Text Fields */}
              <div className="grid gap-4 sm:grid-cols-2 w-full">
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase">Registry Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter your full name"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="w-full rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 py-2 px-3 text-xs outline-none focus:border-indigo-500 dark:text-slate-100"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase">Email Address</label>
                  <input
                    type="email"
                    required
                    placeholder="user@domain.com"
                    value={profileEmail}
                    onChange={(e) => setProfileEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 py-2 px-3 text-xs outline-none focus:border-indigo-500 dark:text-slate-100"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase font-medium">Home Country</label>
                  <select
                    value={profileCountry}
                    onChange={(e) => {
                      setProfileCountry(e.target.value);
                      // Auto-select corresponding currency for user convenience
                      const COUNTRY_CURRENCY_MAP: { [key: string]: string } = {
                        "India": "INR",
                        "United States": "USD",
                        "United Kingdom": "GBP",
                        "UAE": "AED",
                        "Canada": "CAD",
                        "Eurozone": "EUR",
                        "Australia": "AUD",
                        "Singapore": "SGD",
                      };
                      if (COUNTRY_CURRENCY_MAP[e.target.value]) {
                        setProfileCurrency(COUNTRY_CURRENCY_MAP[e.target.value]);
                      }
                    }}
                    className="w-full rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 py-2 px-3 text-xs outline-none focus:border-indigo-500 dark:text-slate-100 cursor-pointer"
                  >
                    <option value="India">India</option>
                    <option value="United States">United States</option>
                    <option value="United Kingdom">United Kingdom</option>
                    <option value="UAE">UAE</option>
                    <option value="Canada">Canada</option>
                    <option value="Eurozone">Eurozone</option>
                    <option value="Australia">Australia</option>
                    <option value="Singapore">Singapore</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase flex items-center gap-1">
                    <span>Base Currency</span>
                    <span className="text-[9px] font-normal text-amber-500">(Alters logged figures)</span>
                  </label>
                  <select
                    value={profileCurrency}
                    onChange={(e) => setProfileCurrency(e.target.value)}
                    className="w-full rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 py-2 px-3 text-xs outline-none focus:border-indigo-500 dark:text-slate-100 font-mono cursor-pointer"
                  >
                    <option value="INR">INR (₹)</option>
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                    <option value="AED">AED (AED)</option>
                    <option value="SGD">SGD (S$)</option>
                    <option value="AUD">AUD (A$)</option>
                    <option value="CAD">CAD (C$)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Custom Photo URL Input */}
            <div className="space-y-1">
              <label className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase">Profile Photo URL (optional)</label>
              <input
                type="text"
                placeholder="https://example.com/photo.jpg"
                value={profilePhoto}
                onChange={(e) => setProfilePhoto(e.target.value)}
                className="w-full rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 py-2 px-3 text-xs outline-none focus:border-indigo-500 dark:text-slate-100"
              />
            </div>

            {/* Predefined Avatars row */}
            <div className="space-y-1.5 pt-1">
              <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase">Or select standard avatar preset:</span>
              <div className="flex flex-wrap gap-3">
                {AVATAR_PRESETS.map((p) => {
                  const isSelected = profilePhoto === p.url;
                  return (
                    <button
                      key={p.name}
                      type="button"
                      onClick={() => setProfilePhoto(p.url)}
                      className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-all hover:bg-slate-50 dark:hover:bg-slate-800 ${
                        isSelected
                          ? "border-indigo-600 bg-indigo-50/60 text-indigo-600 dark:bg-indigo-950/30 dark:text-indigo-400"
                          : "border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400"
                      }`}
                    >
                      <img src={p.url} className="h-4 w-4 rounded-full" alt="" referrerPolicy="no-referrer" />
                      <span>{p.name.split(" ")[1]}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end pt-3 border-t border-slate-50 dark:border-slate-850">
              <button
                type="submit"
                disabled={savingProfile}
                className="rounded-xl flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 px-5 py-2.5 text-xs font-semibold text-white transition-all cursor-pointer shadow-md shadow-indigo-600/10 hover:translate-y-[-1px]"
              >
                <Save className="h-4 w-4" />
                {savingProfile ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>

          {profileFeedback && (
            <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/20 p-3.5 flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400 border border-emerald-100/50 dark:border-emerald-900/30 animate-fade-in">
              <CheckCircle className="h-4.5 w-4.5 shrink-0" />
              <span>{profileFeedback}</span>
            </div>
          )}
          {profileError && (
            <div className="rounded-xl bg-red-50 dark:bg-red-950/20 p-3.5 flex items-center gap-2 text-xs font-semibold text-red-600 dark:text-red-400 border border-red-100/50 dark:border-red-900/30 animate-fade-in">
              <ShieldAlert className="h-4.5 w-4.5 shrink-0" />
              <span>{profileError}</span>
            </div>
          )}
        </div>

        {/* Sidebar Cards */}
        <div className="space-y-6 lg:col-span-1">
          {/* Change password section */}
          <div className="rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs space-y-4 transition-colors">
            <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 border-b border-slate-50 dark:border-slate-855 pb-3">
              <Key className="h-4.5 w-4.5" />
              <h3 className="font-bold text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">Security Credentials</h3>
            </div>

            <form onSubmit={handleUpdatePassword} className="space-y-3">
              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-slate-400 dark:text-slate-500">Current Password</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 py-2 px-3 text-xs outline-none focus:border-indigo-500 dark:text-slate-100"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-slate-400 dark:text-slate-500">New Password</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 py-2 px-3 text-xs outline-none focus:border-indigo-500 dark:text-slate-100"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-slate-400 dark:text-slate-500">Confirm New Password</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 py-2 px-3 text-xs outline-none focus:border-indigo-500 dark:text-slate-100"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 px-5 py-2.5 text-xs font-semibold text-white transition-all cursor-pointer text-center"
                >
                  Sync Password
                </button>
              </div>
            </form>

            {passwordFeedback && (
              <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/20 p-2.5 flex items-center gap-1.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 border border-emerald-100/50 dark:border-emerald-900/30">
                <CheckCircle className="h-4 w-4 shrink-0" />
                <span>{passwordFeedback}</span>
              </div>
            )}
            {passwordError && (
              <div className="rounded-xl bg-red-50 dark:bg-red-950/20 p-2.5 flex items-center gap-1.5 text-[11px] font-semibold text-red-600 dark:text-red-400 border border-red-100/50 dark:border-red-900/30">
                <ShieldAlert className="h-4 w-4 shrink-0" />
                <span>{passwordError}</span>
              </div>
            )}
          </div>

          {/* Theme Preference Card Section inside Profile & Settings */}
          <div className="rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs space-y-4 transition-colors">
            <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 border-b border-slate-50 dark:border-slate-855 pb-3">
              <Smartphone className="h-4.5 w-4.5" />
              <h3 className="font-bold text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">Theme Preference</h3>
            </div>
            
            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => updateTheme("light")}
                className={`flex items-center justify-center gap-1.5 rounded-xl p-2.5 text-xs font-semibold border transition-all cursor-pointer ${
                  theme === "light"
                    ? "border-indigo-600 bg-indigo-50/50 text-indigo-600 ring-2 ring-indigo-50"
                    : "border-slate-100 dark:border-slate-800 bg-slate-50/20 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                }`}
              >
                <Sun className="h-4.5 w-4.5" />
                Light
              </button>
              <button
                type="button"
                onClick={() => updateTheme("dark")}
                className={`flex items-center justify-center gap-1.5 rounded-xl p-2.5 text-xs font-semibold border transition-all cursor-pointer ${
                  theme === "dark"
                    ? "border-indigo-500 bg-indigo-950/25 text-indigo-400 ring-2 ring-indigo-950/30"
                    : "border-slate-100 dark:border-slate-800 bg-slate-50/20 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                <Moon className="h-4.5 w-4.5" />
                Dark
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Policies */}
      <div className="rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs space-y-4 transition-colors">
        <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 border-b border-slate-50 dark:border-slate-855 pb-3">
          <Landmark className="h-4.5 w-4.5" />
          <h3 className="font-bold text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">Security & Workspace Policies</h3>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          By registering on ExpenseWise, you agree to keep track of transactions in real-time. Session tokens expire in 7d. Your data is compiled via secure salted hashes.
        </p>
      </div>
    </div>
  );
};
