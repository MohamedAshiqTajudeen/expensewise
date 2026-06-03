import React from "react";
import { useApp } from "../lib/context";
import { Sparkles, BrainCircuit, ShieldCheck, HeartPulse, RefreshCw } from "lucide-react";

export const AiInsightsPanel: React.FC = () => {
  const { insights, insightsLoading, fetchInsights } = useApp();

  return (
    <div className="space-y-6 transition-colors duration-200">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <BrainCircuit className="h-5 w-5 text-indigo-600 dark:text-indigo-400 animate-pulse" />
            AI Wealth Coach
          </h2>
          <p className="text-xs text-slate-400 dark:text-slate-500">Gemini-driven pattern detection, savings advice and behavioral tips.</p>
        </div>
        <button
          onClick={() => fetchInsights()}
          disabled={insightsLoading}
          className="flex items-center gap-1.5 rounded-full border border-slate-100 dark:border-slate-850 bg-white dark:bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 transition-all cursor-pointer"
        >
          <RefreshCw className={`h-3 w-3 ${insightsLoading ? "animate-spin" : ""}`} />
          Run Analysis
        </button>
      </div>

      {insightsLoading ? (
        <div className="rounded-2xl border border-indigo-50 dark:border-indigo-950 bg-indigo-50/5 dark:bg-indigo-950/5 p-6 text-center space-y-4 shadow-sm animate-pulse">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
            <Sparkles className="h-5 w-5 animate-spin" />
          </div>
          <div className="space-y-2 max-w-sm mx-auto">
            <p className="text-xs font-semibold text-indigo-900 dark:text-indigo-300">Gemini is checking your financial statements...</p>
            <p className="text-[11px] text-indigo-400 dark:text-indigo-550">Evaluating transaction limits, balance sheets and category ratios.</p>
          </div>
          <div className="h-2 max-w-xs bg-indigo-100 dark:bg-indigo-900 rounded-full mx-auto" />
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-3">
          {/* Insights Grid */}
          <div className="rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs space-y-4 md:col-span-2 transition-colors">
            <div className="flex items-center gap-2 font-semibold text-slate-800 dark:text-slate-100 text-sm border-b border-slate-50 dark:border-slate-800 pb-2">
              <ShieldCheck className="h-4.5 w-4.5 text-indigo-600 dark:text-indigo-400" />
              <h4>Observations & Patterns Detected</h4>
            </div>

            <div className="space-y-3">
              {insights?.insights && insights.insights.length > 0 ? (
                insights.insights.map((insight, idx) => (
                  <div key={idx} className="flex gap-3 rounded-xl bg-slate-50/50 dark:bg-slate-950/30 p-3.5 text-xs text-slate-600 dark:text-slate-300 transition-colors">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-50 dark:bg-indigo-950 font-bold text-[10px] text-indigo-600 dark:text-indigo-400">
                      {idx + 1}
                    </span>
                    <p className="leading-relaxed">{insight}</p>
                  </div>
                ))
              ) : (
                <div className="py-8 text-center text-xs text-slate-400 dark:text-slate-500">
                  No active observation details detected. Click &quot;Run Analysis&quot; or log more transactions to evaluate spending patterns.
                </div>
              )}
            </div>

            {/* Recommendations Sub block */}
            <div className="pt-4 border-t border-slate-50 dark:border-slate-800 space-y-3">
              <div className="flex items-center gap-2 font-semibold text-slate-800 dark:text-slate-100 text-sm">
                <HeartPulse className="h-4.5 w-4.5 text-emerald-500" />
                <h4>Tactical Recommendations</h4>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {insights?.recommendations && insights.recommendations.length > 0 ? (
                   insights.recommendations.map((rec, idx) => (
                    <div key={idx} className="rounded-xl border border-emerald-100 dark:border-emerald-950/40 bg-emerald-55/10 dark:bg-emerald-950/10 p-3 text-xs text-slate-600 dark:text-slate-300">
                      <p className="font-semibold text-emerald-700 dark:text-emerald-400 mb-1">Recommendation {idx + 1}</p>
                      <p className="leading-relaxed">{rec}</p>
                    </div>
                  ))
                ) : (
                  <div className="py-4 text-center text-xs text-slate-400 dark:text-slate-500 sm:col-span-2">
                    Submit expenses to let Gemini suggest targeted reductions.
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Saving plan side block */}
          <div className="rounded-2xl border border-indigo-100 dark:border-indigo-900 bg-indigo-600 dark:bg-indigo-850 p-6 text-white shadow-md shadow-indigo-600/15 flex flex-col justify-between md:col-span-1 transition-colors">
            <div className="space-y-3">
              <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/50 dark:bg-indigo-800/40 text-indigo-100">
                <Sparkles className="h-5 w-5" />
              </div>
              <h3 className="font-bold text-base leading-tight">Your Custom Saving Plan</h3>
              <p className="text-[11px] leading-relaxed text-indigo-100/95 dark:text-indigo-200">
                {insights?.savingPlan || "Configure a monthly spending goal in the planner. Gemini coach will build a dedicated savings plan once budget trends emerge!"}
              </p>
            </div>

            <div className="mt-6 border-t border-indigo-500/45 dark:border-indigo-805/40 pt-4 text-[10px] text-indigo-200">
              Generated in real-time using Gemini model context.
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
