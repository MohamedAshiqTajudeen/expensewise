import React, { useState } from "react";
import { useApp } from "../lib/context";
import { Bell, LogOut, User as UserIcon, Check, CheckSquare, Sun, Moon } from "lucide-react";

interface HeaderProps {
  onNav: (tab: string) => void;
  activeTab: string;
}

export const Header: React.FC<HeaderProps> = ({ onNav, activeTab }) => {
  const { user, logout, notifications, markNotificationRead, markAllNotificationsRead, theme, updateTheme } = useApp();
  const [showNotifs, setShowNotifs] = useState(false);

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return (
    <header className="sticky top-0 z-40 flex h-16 w-full items-center justify-between border-b border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 px-6 shadow-xs transition-colors duration-200">
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-indigo-50 dark:bg-indigo-950 p-2 text-indigo-600 dark:text-indigo-400">
          <span className="font-bold text-lg leading-none">EW</span>
        </div>
        <div>
          <h1 className="font-semibold text-slate-800 dark:text-slate-100 leading-tight">ExpenseWise</h1>
          <p className="hidden text-xs text-slate-400 dark:text-slate-500 sm:block">Track every expense with modern insights</p>
        </div>
      </div>

      {user && (
        <div className="flex items-center gap-4">
          {/* Theme toggler */}
          <button
            onClick={() => updateTheme(theme === "light" ? "dark" : "light")}
            className="rounded-full p-2 text-slate-400 dark:text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all cursor-pointer"
            title={`Switch to ${theme === "light" ? "Dark" : "Light"} Mode`}
          >
            {theme === "light" ? (
              <Moon className="h-5 w-5" />
            ) : (
              <Sun className="h-5 w-5 text-yellow-500" />
            )}
          </button>

          {/* Notifications Bell with count */}
          <div className="relative col-bell">
            <button
              onClick={() => setShowNotifs(!showNotifs)}
              className="relative rounded-full p-2 text-slate-400 dark:text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all cursor-pointer"
              title="Notifications"
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute top-[2px] right-[2px] flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white leading-none animate-pulse">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Notification Dropdown */}
            {showNotifs && (
              <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xl ring-1 ring-slate-900/5 transition-all">
                <div className="mb-3 flex items-center justify-between border-b border-slate-50 dark:border-slate-800 pb-2">
                  <span className="font-semibold text-slate-800 dark:text-slate-100 text-sm">Notifications ({unreadCount} unread)</span>
                  {unreadCount > 0 && (
                    <button
                      onClick={() => markAllNotificationsRead()}
                      className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <CheckSquare className="h-3 w-3" /> Mark all read
                    </button>
                  )}
                </div>

                <div className="max-h-64 overflow-y-auto space-y-2.5">
                  {notifications.length === 0 ? (
                    <div className="py-6 text-center text-xs text-slate-400 dark:text-slate-500">
                      You are all caught up! No recent budget alerts.
                    </div>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n.notification_id}
                        className={`group relative rounded-xl p-3 border text-xs transition-all ${
                          n.is_read
                            ? "border-slate-50 dark:border-slate-800/50 bg-slate-50/50 dark:bg-slate-800/30 text-slate-400 dark:text-slate-500"
                            : "border-indigo-50 dark:border-indigo-950 bg-indigo-50/30 dark:bg-indigo-950/20 text-slate-700 dark:text-slate-300"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className={`font-semibold ${n.is_read ? "text-slate-500 dark:text-slate-400" : "text-slate-800 dark:text-slate-100"}`}>
                            {n.title}
                          </p>
                          {!n.is_read && (
                            <button
                              onClick={() => markNotificationRead(n.notification_id)}
                              className="rounded-full bg-indigo-100 dark:bg-indigo-900 p-0.5 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-200 cursor-pointer"
                              title="Mark read"
                            >
                              <Check className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                        <p className="mt-1 leading-relaxed">{n.message}</p>
                        <p className="mt-1 text-[9px] text-slate-400 dark:text-slate-500">
                          {new Date(n.created_at).toLocaleDateString(undefined, {
                            month: "short",
                            day: "numeric",
                            hour: "numeric",
                            minute: "2-digit"
                          })}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User profile actions */}
          <div className="flex items-center gap-3 border-l border-slate-100 dark:border-slate-800 pl-4 font-medium text-slate-600 dark:text-slate-400">
            <button
              onClick={() => onNav("profile")}
              className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold tracking-tight transition-all cursor-pointer ${
                activeTab === "profile"
                  ? "bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-450"
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
              }`}
            >
              {user?.profile_photo ? (
                <img
                  src={user.profile_photo}
                  alt={user.name}
                  referrerPolicy="no-referrer"
                  className="h-5 w-5 rounded-full object-cover ring-2 ring-indigo-500/50"
                />
              ) : (
                <UserIcon className="h-4 w-4" />
              )}
              <span className="hidden md:inline">{user?.name}</span>
            </button>

            <button
              onClick={logout}
              className="rounded-full p-2 text-slate-400 hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-red-500 transition-all cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
