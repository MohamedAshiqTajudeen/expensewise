import React from "react";
import { Sparkles, Wallet, ArrowRight, BrainCircuit, Activity } from "lucide-react";

interface LandingPageProps {
  onLogin: () => void;
  onRegister: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onLogin, onRegister }) => {
  return (
    <div className="bg-[#F8FAFC] dark:bg-slate-950 min-h-[calc(100vh-64px)] flex flex-col justify-center transition-colors duration-200">
      <div className="max-w-4xl mx-auto px-6 py-12 text-center space-y-12">
        {/* Animated tag */}
        <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 dark:bg-indigo-950/50 px-4 py-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 ring-2 ring-indigo-100/50 dark:ring-indigo-950/30">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Intelligent Wealth & Spends Dashboard</span>
        </div>

        {/* Hero title */}
        <div className="space-y-4 max-w-2xl mx-auto">
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-950 dark:text-slate-100 sm:text-5xl leading-tight">
            Track every transaction, understand every <span className="text-indigo-600 dark:text-indigo-400">expense</span>.
          </h1>
          <p className="text-base text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
            Gain full control of your expenditures, plan recurring budgets, receive smart warnings, and get personalized financial recommendations from Gemini AI.
          </p>
        </div>

        {/* Call to Actions buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={onRegister}
            className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-7 py-3.5 font-bold text-xs text-white shadow-lg shadow-indigo-600/15 hover:bg-indigo-700 transition-all cursor-pointer hover:translate-y-[-1px]"
          >
            Create Free Account
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            onClick={onLogin}
            className="w-full sm:w-auto rounded-xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 px-7 py-3.5 font-bold text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all cursor-pointer"
          >
            Sign In Portal
          </button>
        </div>

        {/* Bento/Features bullet list layout */}
        <div className="grid gap-6 sm:grid-cols-3 pt-6 text-left max-w-3xl mx-auto animate-fade-in">
          <div className="rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs space-y-2.5 transition-colors">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400">
              <Wallet className="h-5 w-5" />
            </div>
            <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-sm">Strict Spends Registry</h3>
            <p className="text-xs text-slate-400 dark:text-slate-500 leading-relaxed font-medium">
              Log daily transactions by category and payment option, then search and filter through them dynamically.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs space-y-2.5 transition-colors">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 dark:bg-slate-800 text-amber-500 dark:text-amber-400">
              <Activity className="h-5 w-5" />
            </div>
            <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-sm">Budget Alerts (80% & 100%)</h3>
            <p className="text-xs text-slate-400 dark:text-slate-500 leading-relaxed font-medium">
              Configure strict monthly boundaries and obtain immediate warnings when total outgoings reach the limit.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs space-y-2.5 transition-colors">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 dark:bg-slate-800 text-emerald-500 dark:text-emerald-450">
              <BrainCircuit className="h-5 w-5" />
            </div>
            <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-sm">Gemini AI Wealth Coach</h3>
            <p className="text-xs text-slate-400 dark:text-slate-500 leading-relaxed font-medium">
              Evaluate expense patterns to obtain specific suggestions and an automated savings program.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
