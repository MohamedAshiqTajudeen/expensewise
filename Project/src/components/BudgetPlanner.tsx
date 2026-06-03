import React, { useState } from "react";
import { useApp, formatCurrency } from "../lib/context";
import { Coins, CheckCircle, TrendingUp, Sparkles, AlertCircle } from "lucide-react";

export const BudgetPlanner: React.FC = () => {
  const { budgets, expenses, setBudget, user } = useApp();

  const [activeYear, setActiveYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [budgetVal, setBudgetVal] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [errMsg, setErrMsg] = useState("");

  const monthsList = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  // Helper to calculate total spending for a month & year
  const getSpentForMonthYear = (month: number, year: number) => {
    return expenses
      .filter((e) => {
        const d = new Date(e.expense_date);
        return d.getMonth() + 1 === month && d.getFullYear() === year;
      })
      .reduce((sum, e) => sum + e.amount, 0);
  };

  // Find active budget
  const getBudgetForMonthYear = (month: number, year: number) => {
    return budgets.find((b) => b.month === month && b.year === year)?.monthly_budget || 0;
  };

  // Submit Handler
  const handleSaveBudget = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrMsg("");
    setStatusMsg("");

    if (!budgetVal || Number(budgetVal) < 0) {
      setErrMsg("Please enter a valid positive budget value.");
      return;
    }

    const val = Number(budgetVal);
    const ok = await setBudget(val, selectedMonth, activeYear);
    if (ok) {
      setStatusMsg(`Successfully updated budget for ${monthsList[selectedMonth - 1]} ${activeYear}!`);
      setBudgetVal("");
      setTimeout(() => setStatusMsg(""), 2500);
    } else {
      setErrMsg("Failed to configure budget targets.");
    }
  };

  const spentThisMonth = getSpentForMonthYear(selectedMonth, activeYear);
  const budgetThisMonth = getBudgetForMonthYear(selectedMonth, activeYear);
  const remainingThisMonth = budgetThisMonth - spentThisMonth;
  const ratioThisMonth = budgetThisMonth > 0 ? (spentThisMonth / budgetThisMonth) * 100 : 0;

  return (
    <div className="space-y-6 transition-colors duration-200">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Monthly Budgets Planner</h2>
        <p className="text-xs text-slate-400 dark:text-slate-500">Allocate and adjust monthly budgets to avoid overspending alerts.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Current Active Target Card */}
        <div className="rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs space-y-4 md:col-span-1 transition-colors">
          <div className="flex items-center gap-2.5 text-indigo-600 dark:text-indigo-400">
            <Coins className="h-4.5 w-4.5" />
            <h3 className="font-semibold text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">Configure Target</h3>
          </div>

          <form onSubmit={handleSaveBudget} className="space-y-3.5">
            {/* Year Selector */}
            <div className="space-y-1">
              <label className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase">Select Year</label>
              <select
                value={activeYear}
                onChange={(e) => setActiveYear(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-100 dark:border-slate-850 bg-slate-50/55 dark:bg-slate-950/50 py-2 px-3 text-xs outline-none focus:border-indigo-500 dark:text-slate-200"
              >
                <option value={activeYear - 1}>{activeYear - 1}</option>
                <option value={activeYear}>{activeYear}</option>
                <option value={activeYear + 1}>{activeYear + 1}</option>
              </select>
            </div>

            {/* Month Selector */}
            <div className="space-y-1">
              <label className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase">Select Month</label>
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-100 dark:border-slate-855 bg-slate-50/55 dark:bg-slate-950/50 py-2 px-3 text-xs outline-none focus:border-indigo-500 dark:text-slate-200"
              >
                {monthsList.map((m, idx) => (
                  <option key={m} value={idx + 1}>{m}</option>
                ))}
              </select>
            </div>

            {/* Budget Limit Value */}
            <div className="space-y-1">
              <label className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase">Limit Target ({user?.currency || "USD"})</label>
              <input
                type="number"
                step="5"
                placeholder="e.g. 500"
                required
                value={budgetVal}
                onChange={(e) => setBudgetVal(e.target.value)}
                className="w-full rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 py-2 px-3 text-xs outline-none focus:border-indigo-500 dark:text-slate-100"
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="w-full rounded-xl bg-indigo-600 dark:bg-indigo-700 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700 dark:hover:bg-indigo-600 transition-all shadow-md shadow-indigo-600/10 cursor-pointer text-center"
            >
              Set Monthly Limit
            </button>
          </form>

          {/* Messages */}
          {statusMsg && (
            <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/20 p-2.5 flex items-center gap-1.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 border border-emerald-100/50 dark:border-emerald-900/30">
              <CheckCircle className="h-4 w-4" />
              <span>{statusMsg}</span>
            </div>
          )}
          {errMsg && (
            <div className="rounded-xl bg-red-50 dark:bg-red-950/20 p-2.5 flex items-center gap-1.5 text-[11px] font-semibold text-red-600 dark:text-red-400 border border-red-100/50 dark:border-red-900/30">
              <AlertCircle className="h-4 w-4" />
              <span>{errMsg}</span>
            </div>
          )}
        </div>

        {/* Current State Indicator */}
        <div className="rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs space-y-5 md:col-span-2 transition-colors">
          <div className="flex items-center justify-between border-b border-slate-50 dark:border-slate-800 pb-3">
            <h4 className="font-semibold text-slate-700 dark:text-slate-200 text-sm">
              Status for {monthsList[selectedMonth - 1]} {activeYear}
            </h4>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950 px-2.5 py-1 text-[10px] font-semibold text-indigo-600 dark:text-indigo-400">
              <TrendingUp className="h-3 w-3" />
              Overview
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/30 p-3.5">
              <p className="text-[10px] font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase">Configured Budget</p>
              <p className="mt-1 text-lg font-bold text-slate-900 dark:text-slate-100 font-mono">{formatCurrency(budgetThisMonth, user)}</p>
            </div>

            <div className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/30 p-3.5">
              <p className="text-[10px] font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase">Spent Amount</p>
              <p className="mt-1 text-lg font-bold text-red-500 dark:text-red-400 font-mono">{formatCurrency(spentThisMonth, user)}</p>
            </div>

            <div className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/30 p-3.5">
              <p className="text-[10px] font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase">Remaining Budget</p>
              <p className={`mt-1 text-lg font-bold font-mono ${remainingThisMonth >= 0 ? "text-emerald-500 dark:text-emerald-400" : "text-red-500 dark:text-red-450"}`}>
                {formatCurrency(remainingThisMonth, user)}
              </p>
            </div>
          </div>

          {/* Progress bar */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span>Budget Usage Tracker</span>
              <span>{ratioThisMonth.toFixed(1)}% Limit Used</span>
            </div>
            <div className="h-3 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                style={{ width: `${Math.min(ratioThisMonth, 100)}%` }}
                className={`h-full rounded-full transition-all duration-500 ${
                  ratioThisMonth >= 100
                    ? "bg-red-500"
                    : ratioThisMonth >= 80
                    ? "bg-amber-500"
                    : "bg-emerald-500"
                }`}
              />
            </div>
          </div>

          {ratioThisMonth >= 100 ? (
            <p className="text-xs text-red-500 dark:text-red-400 font-semibold leading-relaxed">
              ⚠️ Warning: You have fully exceeded the budget of this month. Plan your expenditures with the AI advisor coach.
            </p>
          ) : ratioThisMonth >= 80 ? (
            <p className="text-xs text-amber-500 dark:text-amber-400 font-semibold leading-relaxed">
              ⚠️ Budget usage is above 80%. Consider holding non-essential spending.
            </p>
          ) : (
            <p className="text-xs text-slate-400 dark:text-slate-500 flex items-center gap-1.5 font-medium leading-relaxed">
              <Sparkles className="h-4 w-4 text-emerald-500 shrink-0" /> Spends are healthy and under specified limits. Nice planning!
            </p>
          )}
        </div>
      </div>

      {/* Grid of All Months Allocations */}
      <div className="rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs transition-colors">
        <h3 className="font-semibold text-slate-800 dark:text-slate-100 text-sm mb-4">Historical Allocations Tracker ({activeYear})</h3>
        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
          {monthsList.map((m, monthIdx) => {
            const mNum = monthIdx + 1;
            const bAmt = getBudgetForMonthYear(mNum, activeYear);
            const sAmt = getSpentForMonthYear(mNum, activeYear);
            const pct = bAmt > 0 ? (sAmt / bAmt) * 100 : 0;

            return (
              <div
                key={m}
                onClick={() => setSelectedMonth(mNum)}
                className={`rounded-xl border p-4 cursor-pointer transition-all ${
                  selectedMonth === mNum
                    ? "border-indigo-600 dark:border-indigo-500 bg-indigo-50/20 dark:bg-indigo-950/20"
                    : "border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-800 dark:text-slate-200 text-xs">{m}</span>
                  {bAmt > 0 ? (
                    <span className="font-mono text-[10px] font-bold text-slate-450 dark:text-slate-400">{formatCurrency(bAmt, user)}</span>
                  ) : (
                    <span className="text-[10px] text-slate-300 dark:text-slate-600">Not set</span>
                  )}
                </div>

                {bAmt > 0 ? (
                  <div className="mt-3 space-y-1">
                    <div className="flex justify-between text-[10px] text-slate-450 dark:text-slate-500 font-medium">
                      <span>Spent: {formatCurrency(sAmt, user)}</span>
                      <span>{pct.toFixed(0)}%</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-50 dark:bg-slate-800 overflow-hidden">
                      <div
                        style={{ width: `${Math.min(pct, 100)}%` }}
                        className={`h-full rounded-full ${
                          pct >= 100 ? "bg-red-500" : pct >= 80 ? "bg-amber-500" : "bg-emerald-500"
                        }`}
                      />
                    </div>
                  </div>
                ) : (
                  <p className="mt-3 text-[10px] text-slate-400 dark:text-slate-600">No budget configured.</p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
