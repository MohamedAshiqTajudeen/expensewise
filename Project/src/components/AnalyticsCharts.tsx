import React from "react";
import { useApp, formatCurrency } from "../lib/context";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  AreaChart,
  Area,
} from "recharts";
import { PieChart as PieIcon, BarChart2, CalendarDays } from "lucide-react";

export const AnalyticsCharts: React.FC = () => {
  const { expenses, user, theme } = useApp();
  const isDark = theme === "dark";

  // 1. Process Category Breakdown
  const categorySummary: { [key: string]: number } = {};
  expenses.forEach((e) => {
    categorySummary[e.category] = (categorySummary[e.category] || 0) + e.amount;
  });

  const categoryData = Object.keys(categorySummary).map((cat) => ({
    name: cat,
    value: parseFloat(categorySummary[cat].toFixed(2)),
  }));

  // Palette colours for categories
  const COLORS = ["#4F46E5", "#10B981", "#F59E0B", "#0EA5E9", "#F43F5E", "#8B5CF6", "#EC4899", "#64748B"];

  // 2. Process Monthly history (Last 6 Months Trend)
  const monthlySummary: { [key: string]: number } = {};
  
  // Pre-populate last 6 months to make chart beautiful even if empty
  const monthsNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const now = new Date();
  
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${monthsNames[d.getMonth()]} ${d.getFullYear()}`;
    monthlySummary[key] = 0;
  }

  expenses.forEach((e) => {
    const d = new Date(e.expense_date);
    const key = `${monthsNames[d.getMonth()]} ${d.getFullYear()}`;
    if (monthlySummary[key] !== undefined) {
      monthlySummary[key] += e.amount;
    }
  });

  const trendData = Object.keys(monthlySummary).map((key) => ({
    month: key,
    amount: parseFloat(monthlySummary[key].toFixed(2)),
  }));

  // 3. Process Daily Spends For current month
  const dailySummary: { [key: string]: number } = {};
  const currentMonthNum = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  expenses.forEach((e) => {
    const d = new Date(e.expense_date);
    if (d.getMonth() + 1 === currentMonthNum && d.getFullYear() === currentYear) {
      const day = d.getDate();
      dailySummary[day] = (dailySummary[day] || 0) + e.amount;
    }
  });

  const dailyData = Array.from({ length: 31 }, (_, i) => {
    const day = i + 1;
    return {
      day: `Day ${day}`,
      amount: parseFloat((dailySummary[day] || 0).toFixed(2)),
    };
  }).filter((d, index) => {
    // Show up to day 31, but focus on logged dates
    const dayNum = index + 1;
    return dayNum <= now.getDate() || dailySummary[dayNum] > 0;
  });

  // Dynamic grid color
  const gridColor = isDark ? "#1e293b" : "#f1f5f9";
  const tooltipBg = isDark ? "#0f172a" : "#ffffff";
  const tooltipBorder = isDark ? "#1e293b" : "#f1f5f9";
  const tooltipText = isDark ? "#f8fafc" : "#0f172a";

  return (
    <div className="space-y-6 transition-colors duration-200">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Analytics & Reports</h2>
        <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">Deep dive into category distributions, monthly limits and financial trends.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Category breakdown (Donut) */}
        <div className="rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs space-y-4 transition-colors">
          <div className="flex items-center justify-between border-b border-slate-50 dark:border-slate-850 pb-3">
            <div className="flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200">
              <PieIcon className="h-4.5 w-4.5 text-indigo-500" />
              <span className="text-sm">Category-Wise Distribution</span>
            </div>
            <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase font-semibold tracking-wider">All Time</span>
          </div>

          <div className="h-64 w-full">
            {categoryData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-slate-400 dark:text-slate-500">
                Log some active expenses to view Category breakdowns.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: any) => [formatCurrency(Number(value), user), "Amount"]}
                    contentStyle={{
                      backgroundColor: tooltipBg,
                      borderColor: tooltipBorder,
                      borderRadius: "12px",
                      color: tooltipText,
                      fontSize: "11px"
                    }}
                  />
                  <Legend
                    verticalAlign="bottom"
                    height={36}
                    iconSize={10}
                    iconType="circle"
                    wrapperStyle={{ fontSize: "10px", color: isDark ? "#94a3b8" : "#64748b" }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Bar breakdown (Monthly summary) */}
        <div className="rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs space-y-4 transition-colors">
          <div className="flex items-center justify-between border-b border-slate-50 dark:border-slate-850 pb-3">
            <div className="flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200">
              <BarChart2 className="h-4.5 w-4.5 text-indigo-500 animate-pulse" />
              <span className="text-sm">6-Month Spending Trend</span>
            </div>
            <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase font-semibold tracking-wider">Monthly total</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                <XAxis dataKey="month" tickLine={false} axisLine={false} stroke={isDark ? "#475569" : "#94a3b8"} style={{ fontSize: "10px" }} />
                <YAxis tickLine={false} axisLine={false} stroke={isDark ? "#475569" : "#94a3b8"} style={{ fontSize: "10px" }} />
                <Tooltip
                  formatter={(value: any) => [formatCurrency(Number(value), user), "Total Spent"]}
                  contentStyle={{
                    backgroundColor: tooltipBg,
                    borderColor: tooltipBorder,
                    borderRadius: "12px",
                    color: tooltipText,
                    fontSize: "11px"
                  }}
                />
                <Bar dataKey="amount" radius={[8, 8, 0, 0]}>
                  {trendData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill="#4F46E5" />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Daily Spends tracking (Area Chart) */}
      <div className="rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs space-y-4 transition-colors">
        <div className="flex items-center justify-between border-b border-slate-50 dark:border-slate-850 pb-3">
          <div className="flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200">
            <CalendarDays className="h-4.5 w-4.5 text-indigo-500" />
            <span className="text-sm">Current Month Daily Outgoings</span>
          </div>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase font-semibold tracking-wider">Dynamic wave</span>
        </div>

        <div className="h-64 w-full">
          {expenses.length === 0 ? (
            <div className="flex h-full items-center justify-center text-xs text-slate-400 dark:text-slate-500">
              Log daily spends to view active wave dynamics.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#4F46E5" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                <XAxis dataKey="day" tickLine={false} axisLine={false} stroke={isDark ? "#475569" : "#94a3b8"} style={{ fontSize: "10px" }} />
                <YAxis tickLine={false} axisLine={false} stroke={isDark ? "#475569" : "#94a3b8"} style={{ fontSize: "10px" }} />
                <Tooltip
                  formatter={(value: any) => [formatCurrency(Number(value), user), "Amount"]}
                  contentStyle={{
                    backgroundColor: tooltipBg,
                    borderColor: tooltipBorder,
                    borderRadius: "12px",
                    color: tooltipText,
                    fontSize: "11px"
                  }}
                />
                <Area type="monotone" dataKey="amount" stroke="#4F46E5" strokeWidth={2.5} fillOpacity={1} fill="url(#colorAmount)" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
};
