import React from "react";
import { LayoutDashboard, Wallet, PiggyBank, Sparkles, User, Landmark } from "lucide-react";
import { useApp } from "../lib/context";

interface SidebarProps {
  activeTab: string;
  onNav: (tab: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, onNav }) => {
  const { user } = useApp();

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "expenses", label: "Expense Registry", icon: Wallet },
    { id: "budget", label: "Monthly Budgets", icon: PiggyBank },
    { id: "insights", label: "AI Advisor Expert", icon: Sparkles },
    { id: "profile", label: "Profile & Security", icon: User },
  ];

  return (
    <aside className="sticky top-16 hidden h-[calc(100vh-64px)] w-64 flex-col border-r border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 justify-between md:flex transition-colors duration-200">
      <div className="space-y-6">
        <div>
          <p className="px-3 text-[10px] font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase">
            Main Panel
          </p>
          <nav className="mt-2 space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onNav(item.id)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all duration-200 cursor-pointer ${
                    isActive
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/10"
                      : "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200"
                  }`}
                >
                  <Icon className="h-4.5 w-4.5" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Informative Budget Widget */}
        {user && (
          <div className="rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 p-4 transition-colors">
            <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
              <Landmark className="h-4 w-4" />
              <span className="font-semibold text-xs">Security Note</span>
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400 dark:text-slate-500 font-medium">
              Your financial records are compiled with secure salted hashes. Use the JWT signing features to configure your session safely.
            </p>
          </div>
        )}
      </div>

      {user && (
        <div className="border-t border-slate-100 dark:border-slate-800 pt-4">
          <div className="flex items-center gap-2.5 px-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-950 font-bold text-indigo-600 dark:text-indigo-400 text-sm ring-2 ring-indigo-100 dark:ring-indigo-950/40">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <p className="truncate text-xs font-semibold text-slate-800 dark:text-slate-200">{user.name}</p>
              <p className="truncate text-[10px] text-slate-400 dark:text-slate-500 font-mono font-medium">{user.email}</p>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
};
