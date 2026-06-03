import React, { useState } from "react";
import { AppProvider, useApp, formatCurrency } from "./lib/context";
import { Header } from "./components/Header";
import { Sidebar } from "./components/Sidebar";
import { LandingPage } from "./components/LandingPage";
import { AuthScreens } from "./components/AuthScreens";
import { ExpensesList } from "./components/ExpensesList";
import { BudgetPlanner } from "./components/BudgetPlanner";
import { AnalyticsCharts } from "./components/AnalyticsCharts";
import { AiInsightsPanel } from "./components/AiInsightsPanel";
import { ProfileSettings } from "./components/ProfileSettings";
import {
  DollarSign,
  TrendingDown,
  Calendar,
  Wallet,
  Sparkles,
  Home,
  Receipt,
  PiggyBank,
  BrainCircuit,
  User,
  PlusCircle,
  FileText
} from "lucide-react";

function AppContent() {
  const { user, token, expenses, budgets, addExpense } = useApp();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [authView, setAuthView] = useState<"landing" | "auth">("landing");

  // State for dashboard quick log modal or drawer
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [quickAmount, setQuickAmount] = useState("");
  const [quickCategory, setQuickCategory] = useState("Food");
  const [quickDesc, setQuickDesc] = useState("");

  const handleQuickAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickAmount || Number(quickAmount) <= 0) return;

    const ok = await addExpense({
      amount: Number(quickAmount),
      category: quickCategory,
      description: quickDesc,
      payment_method: "Cash",
      expense_date: new Date().toISOString().split("T")[0],
    });

    if (ok) {
      setQuickAmount("");
      setQuickDesc("");
      setShowQuickAdd(false);
    }
  };

  // Determine core metrics
  const now = new Date();
  const todayStr = now.toISOString().split("T")[0];
  const curMonth = now.getMonth() + 1;
  const curYear = now.getFullYear();

  const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);

  const todaySpent = expenses
    .filter((e) => e.expense_date === todayStr)
    .reduce((sum, e) => sum + e.amount, 0);

  const monthlySpent = expenses
    .filter((e) => {
      const d = new Date(e.expense_date);
      return d.getMonth() + 1 === curMonth && d.getFullYear() === curYear;
    })
    .reduce((sum, e) => sum + e.amount, 0);

  const curBudget = budgets.find((b) => b.month === curMonth && b.year === curYear)?.monthly_budget || 0;
  const remainingBudget = curBudget - monthlySpent;
  const budgetRatio = curBudget > 0 ? (monthlySpent / curBudget) * 100 : 0;

  // Unauthorised states
  if (!token) {
    if (authView === "landing") {
      return (
        <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-slate-950 transition-colors">
          <Header onNav={() => {}} activeTab="" />
          <LandingPage
            onLogin={() => setAuthView("auth")}
            onRegister={() => setAuthView("auth")}
          />
        </div>
      );
    }
    return (
      <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-slate-950 transition-colors">
        <Header onNav={() => {}} activeTab="" />
        <div className="py-2 px-6 bg-white dark:bg-slate-900 border-b border-slate-50 dark:border-slate-850 flex items-center justify-between">
          <button
            onClick={() => setAuthView("landing")}
            className="text-xs text-slate-500 dark:text-slate-400 hover:text-indigo-655 font-medium cursor-pointer"
          >
            ← Back to Product Info
          </button>
        </div>
        <AuthScreens />
      </div>
    );
  }

  // Authorised views
  const renderTabContent = () => {
    switch (activeTab) {
      case "dashboard":
        return (
          <div className="space-y-6">
            {/* Header greeting */}
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between animate-fade-in">
              <div>
                <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Welcome back, {user?.name}!</h2>
                <p className="text-xs text-slate-400 dark:text-slate-500">Here is the general summary of your expenditures and alerts.</p>
              </div>

              <button
                onClick={() => setShowQuickAdd(true)}
                className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 dark:bg-slate-800 px-4 py-2 text-xs font-semibold text-white shadow-md hover:bg-slate-800 dark:hover:bg-slate-700 transition-all cursor-pointer"
              >
                <PlusCircle className="h-4 w-4" /> Quick Log Spend
              </button>
            </div>

            {/* Metric cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs flex items-center justify-between transition-colors">
                <div>
                  <p className="text-[10px] font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase">Monthly Expenses</p>
                  <p className="mt-1.5 text-2xl font-bold text-slate-900 dark:text-slate-100 font-mono">{formatCurrency(monthlySpent, user)}</p>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 dark:bg-red-950/30 text-red-500">
                  <TrendingDown className="h-5 w-5" />
                </div>
              </div>

              <div className="rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs flex items-center justify-between transition-colors">
                <div>
                  <p className="text-[10px] font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase">Today&apos;s Expense</p>
                  <p className="mt-1.5 text-2xl font-bold text-slate-900 dark:text-slate-100 font-mono">{formatCurrency(todaySpent, user)}</p>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400">
                  <Calendar className="h-5 w-5" />
                </div>
              </div>

              <div className="rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs flex items-center justify-between transition-colors">
                <div>
                  <p className="text-[10px] font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase">Active Limit</p>
                  <p className="mt-1.5 text-2xl font-bold text-slate-900 dark:text-slate-100 font-mono">{formatCurrency(curBudget, user)}</p>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 dark:bg-amber-950/30 text-amber-500 dark:text-amber-400">
                  <DollarSign className="h-5 w-5" />
                </div>
              </div>

              <div className="rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs flex items-center justify-between transition-colors">
                <div>
                  <p className="text-[10px] font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase">Remaining Budget</p>
                  <p className={`mt-1.5 text-2xl font-bold font-mono ${remainingBudget >= 0 ? "text-emerald-500" : "text-red-500"}`}>
                    {formatCurrency(remainingBudget, user)}
                  </p>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/30 text-emerald-500 dark:text-emerald-450">
                  <Wallet className="h-5 w-5" />
                </div>
              </div>
            </div>

            {/* Quick add modal */}
            {showQuickAdd && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
                <div className="w-full max-w-sm rounded-[24px] border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
                  <div className="flex items-center justify-between border-b border-slate-50 dark:border-slate-800 pb-3">
                    <h3 className="font-bold text-slate-800 dark:text-slate-100 text-sm">Quick Log Spend</h3>
                    <button
                      onClick={() => setShowQuickAdd(false)}
                      className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-xs font-semibold cursor-pointer"
                    >
                      Close
                    </button>
                  </div>

                  <form onSubmit={handleQuickAddSubmit} className="mt-4 space-y-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase">Amount ({user?.currency || "USD"})</label>
                      <input
                        type="number"
                        step="0.01"
                        required
                        placeholder="0.00"
                        value={quickAmount}
                        onChange={(e) => setQuickAmount(e.target.value)}
                        className="w-full rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 py-2.5 px-3 text-xs outline-none focus:border-indigo-500 dark:text-slate-100"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase">Category Group</label>
                      <select
                        value={quickCategory}
                        onChange={(e) => setQuickCategory(e.target.value)}
                        className="w-full rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 py-2.5 px-3 text-xs outline-none focus:border-indigo-500 text-slate-700 dark:text-slate-300 pointer-events-auto"
                      >
                        <option value="Food">Food</option>
                        <option value="Transport">Transport</option>
                        <option value="Shopping">Shopping</option>
                        <option value="Education">Education</option>
                        <option value="Health">Health</option>
                        <option value="Bills">Bills</option>
                        <option value="Entertainment">Entertainment</option>
                        <option value="Others">Others</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase">Memo / Description</label>
                      <input
                        type="text"
                        placeholder="Taxi, lunch, groceries..."
                        value={quickDesc}
                        onChange={(e) => setQuickDesc(e.target.value)}
                        className="w-full rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 py-2.5 px-3 text-xs outline-none focus:border-indigo-500 dark:text-slate-100"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full rounded-xl bg-indigo-600 py-3 text-xs font-bold text-white hover:bg-indigo-700 transition-colors cursor-pointer text-center"
                    >
                      Save Transaction
                    </button>
                  </form>
                </div>
              </div>
            )}

            {/* Dashboard Visual Charts */}
            <div className="grid gap-6 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <AnalyticsCharts />
              </div>

              {/* Sidebar overview items: notifications feed + mini budget prog */}
              <div className="space-y-6 lg:col-span-1">
                {/* Mini Budget prog */}
                <div className="rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs space-y-4 transition-colors">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-xs uppercase tracking-wider">Month Budget Progress</h3>
                    <span className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-455 bg-indigo-50 dark:bg-indigo-950 px-2 py-0.5 rounded-full">
                      {budgetRatio.toFixed(0)}%
                    </span>
                  </div>

                  {curBudget === 0 ? (
                    <div className="py-6 text-center space-y-2">
                      <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">No budget configured for this month!</p>
                      <button
                        onClick={() => setActiveTab("budget")}
                        className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                      >
                        Set Budget target
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="h-3 w-full rounded-full bg-slate-100 dark:bg-slate-850 overflow-hidden">
                        <div
                          style={{ width: `${Math.min(budgetRatio, 100)}%` }}
                          className={`h-full rounded-full transition-all duration-300 ${
                            budgetRatio >= 100 ? "bg-red-500" : budgetRatio >= 80 ? "bg-amber-500" : "bg-emerald-500"
                          }`}
                        />
                      </div>
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 leading-relaxed font-medium">
                        Total spent of <span className="font-semibold text-slate-700 dark:text-slate-300">{formatCurrency(monthlySpent, user)}</span> out of limit of <span className="font-semibold text-slate-700 dark:text-slate-300">{formatCurrency(curBudget, user)}</span>. Remaining: <span className="font-semibold text-slate-700 dark:text-slate-200">{formatCurrency(remainingBudget, user)}</span>.
                      </p>
                    </div>
                  )}
                </div>

                {/* AI Advice Summary preview */}
                <div className="rounded-2xl border border-slate-100 dark:border-slate-800 bg-indigo-50/30 dark:bg-indigo-950/10 p-5 shadow-xs space-y-3 transition-colors">
                  <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
                    <Sparkles className="h-4.5 w-4.5" />
                    <h3 className="font-bold text-xs uppercase tracking-wider">AI Coach Alert</h3>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Optimize budget targets with real-time pattern analysis check. Run an automated assessment inside the dedicated tab!
                  </p>
                  <button
                    onClick={() => setActiveTab("insights")}
                    className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    Launch Wealth Coach →
                  </button>
                </div>
              </div>
            </div>

            {/* Recent Expenses List preview summary */}
            <div className="rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs transition-colors">
              <div className="flex items-center justify-between border-b border-slate-50 dark:border-slate-800 pb-3 mb-4">
                <h3 className="font-bold text-slate-800 dark:text-slate-100 text-sm">Recent Transactions Log</h3>
                <button
                  onClick={() => setActiveTab("expenses")}
                  className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                >
                  Manage Registry →
                </button>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {expenses.length === 0 ? (
                  <p className="py-6 text-center text-xs text-slate-400 dark:text-slate-500">No logs on record yet.</p>
                ) : (
                  expenses.slice(0, 5).map((e) => (
                    <div key={e.expense_id} className="flex items-center justify-between py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-455">
                          <FileText className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">{e.description || "Unspecified entry"}</p>
                          <p className="text-[9px] text-slate-400 dark:text-slate-550 font-mono font-medium">{e.expense_date} • {e.category}</p>
                        </div>
                      </div>
                      <span className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">{formatCurrency(e.amount, user)}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        );
      case "expenses":
        return <ExpensesList />;
      case "budget":
        return <BudgetPlanner />;
      case "insights":
        return <AiInsightsPanel />;
      case "profile":
        return <ProfileSettings />;
      default:
        return <ExpensesList />;
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-slate-950 transition-colors duration-200">
      <Header onNav={(tab) => { setActiveTab(tab); }} activeTab={activeTab} />
      
      <div className="flex">
        {/* Sidebar Left layout for Desktop */}
        <Sidebar activeTab={activeTab} onNav={(tab) => { setActiveTab(tab); }} />

        {/* Content panel */}
        <main className="flex-1 p-6 md:p-8 max-w-7xl mx-auto overflow-hidden pb-24 md:pb-8">
          {renderTabContent()}
        </main>
      </div>

      {/* MOBILE BOTTOM NAVIGATION */}
      <div className="fixed bottom-0 left-0 right-0 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-lg p-2 flex items-center justify-around z-40 md:hidden">
        <button
          onClick={() => setActiveTab("dashboard")}
          className={`flex flex-col items-center gap-0.5 justify-center py-1 px-3 rounded-xl transition-all cursor-pointer ${
            activeTab === "dashboard" ? "text-indigo-600" : "text-slate-400 hover:text-slate-650"
          }`}
        >
          <Home className="h-5 w-5" />
          <span className="text-[9px] font-semibold font-sans">Home</span>
        </button>

        <button
          onClick={() => setActiveTab("expenses")}
          className={`flex flex-col items-center gap-0.5 justify-center py-1 px-3 rounded-xl transition-all cursor-pointer ${
            activeTab === "expenses" ? "text-indigo-600" : "text-slate-400 hover:text-slate-650"
          }`}
        >
          <Receipt className="h-5 w-5" />
          <span className="text-[9px] font-semibold font-sans">Registry</span>
        </button>

        <button
          onClick={() => setActiveTab("budget")}
          className={`flex flex-col items-center gap-0.5 justify-center py-1 px-3 rounded-xl transition-all cursor-pointer ${
            activeTab === "budget" ? "text-indigo-600" : "text-slate-400 hover:text-slate-650"
          }`}
        >
          <PiggyBank className="h-5 w-5" />
          <span className="text-[9px] font-semibold font-sans">Budgets</span>
        </button>

        <button
          onClick={() => setActiveTab("insights")}
          className={`flex flex-col items-center gap-0.5 justify-center py-1 px-3 rounded-xl transition-all cursor-pointer ${
            activeTab === "insights" ? "text-indigo-600" : "text-slate-400 hover:text-slate-650"
          }`}
        >
          <BrainCircuit className="h-5 w-5" />
          <span className="text-[9px] font-semibold font-sans">AI Advisor</span>
        </button>

        <button
          onClick={() => setActiveTab("profile")}
          className={`flex flex-col items-center gap-0.5 justify-center py-1 px-3 rounded-xl transition-all cursor-pointer ${
            activeTab === "profile" ? "text-indigo-600" : "text-slate-400 hover:text-slate-650"
          }`}
        >
          <User className="h-5 w-5" />
          <span className="text-[9px] font-semibold font-sans">Settings</span>
        </button>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
