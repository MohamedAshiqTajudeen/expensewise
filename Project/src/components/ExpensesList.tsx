import React, { useState } from "react";
import { useApp, formatCurrency } from "../lib/context";
import { Plus, Search, Filter, Edit, Trash2, Calendar, Wallet, FileText, CheckCircle, X } from "lucide-react";
import { Expense } from "../types";

export const ExpensesList: React.FC = () => {
  const { expenses, addExpense, editExpense, deleteExpense, user } = useApp();

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedPayMethod, setSelectedPayMethod] = useState("All");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  // Create state variables
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);

  // Form states
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");
  const [description, setDescription] = useState("");
  const [payMethod, setPayMethod] = useState("Cash");
  const [expenseDate, setExpenseDate] = useState(new Date().toISOString().split("T")[0]);

  // Error/Success notices
  const [formError, setFormError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Categories & payment methods supported
  const categories = ["Food", "Transport", "Shopping", "Education", "Health", "Bills", "Entertainment", "Others"];
  const paymentMethods = ["Cash", "Card", "UPI", "Net Banking"];

  // Handle Form clear
  const resetForm = () => {
    setAmount("");
    setCategory("Food");
    setDescription("");
    setPayMethod("Cash");
    setExpenseDate(new Date().toISOString().split("T")[0]);
    setFormError("");
  };

  // Submit Add handler
  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setSuccessMsg("");

    if (!amount || Number(amount) <= 0) {
      setFormError("Please enter a valid amount greater than 0");
      return;
    }

    const val = Number(amount);
    const ok = await addExpense({
      amount: val,
      category,
      description,
      payment_method: payMethod,
      expense_date: expenseDate,
    });

    if (ok) {
      setSuccessMsg("Expense logged successfully!");
      resetForm();
      setTimeout(() => {
        setSuccessMsg("");
        setShowAddForm(false);
      }, 1500);
    } else {
      setFormError("Failed to add expense. Session might have expired.");
    }
  };

  // Submit Edit handler
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setSuccessMsg("");

    if (!editingExpense) return;

    if (!amount || Number(amount) <= 0) {
      setFormError("Please enter a valid amount greater than 0");
      return;
    }

    const val = Number(amount);
    const ok = await editExpense(editingExpense.expense_id, {
      amount: val,
      category,
      description,
      payment_method: payMethod,
      expense_date: expenseDate,
    });

    if (ok) {
      setSuccessMsg("Expense updated successfully!");
      setTimeout(() => {
        setSuccessMsg("");
        setEditingExpense(null);
        resetForm();
      }, 1500);
    } else {
      setFormError("Failed to update expense. Please check your inputs.");
    }
  };

  // Trigger Edit Mode
  const startEdit = (expense: Expense) => {
    setEditingExpense(expense);
    setAmount(expense.amount.toString());
    setCategory(expense.category);
    setDescription(expense.description);
    setPayMethod(expense.payment_method);
    setExpenseDate(expense.expense_date);
    setShowAddForm(false);
  };

  // Remove expense handler
  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this expense history entry?")) {
      await deleteExpense(id);
    }
  };

  // Apply filters
  const filteredExpenses = expenses.filter((e) => {
    const textMatch =
      e.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.category.toLowerCase().includes(searchTerm.toLowerCase());
    
    const catMatch = selectedCategory === "All" || e.category === selectedCategory;
    const payMatch = selectedPayMethod === "All" || e.payment_method === selectedPayMethod;
    
    const dFromMatch = !dateFrom || new Date(e.expense_date) >= new Date(dateFrom);
    const dToMatch = !dateTo || new Date(e.expense_date) <= new Date(dateTo);

    return textMatch && catMatch && payMatch && dFromMatch && dToMatch;
  });

  return (
    <div className="space-y-6 transition-colors duration-200">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Expense Registry</h2>
          <p className="text-xs text-slate-400 dark:text-slate-500">View, search, filter and log all your outgoing expenses.</p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setEditingExpense(null);
            setShowAddForm(!showAddForm);
          }}
          className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-indigo-600/15 hover:bg-indigo-700 transition-all cursor-pointer"
        >
          {showAddForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {showAddForm ? "Cancel Logging" : "Log New Expense"}
        </button>
      </div>

      {/* Add / Edit Form Block */}
      {(showAddForm || editingExpense) && (
        <div className="rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm ring-1 ring-slate-900/5 transition-all">
          <h3 className="font-semibold text-slate-800 dark:text-slate-100 text-sm mb-4">
            {editingExpense ? "Edit Outgoing History" : "New Outgoing Record Details"}
          </h3>

          <form onSubmit={editingExpense ? handleEditSubmit : handleAddSubmit} className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {/* Amount */}
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-slate-400 dark:text-slate-500">Amount ({user?.currency || "USD"})</label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-slate-400 dark:text-slate-600 text-xs font-semibold">{user?.currency || "USD"}</span>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 py-2 pl-12 pr-3 text-xs outline-none focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-900 dark:text-slate-100"
                />
              </div>
            </div>

            {/* Category */}
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-slate-400 dark:text-slate-500">Category Group</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 py-2.5 px-3 text-xs outline-none focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-900 text-slate-700 dark:text-slate-200"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            {/* Payment Method */}
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-slate-400 dark:text-slate-500">Payment Option</label>
              <select
                value={payMethod}
                onChange={(e) => setPayMethod(e.target.value)}
                className="w-full rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 py-2.5 px-3 text-xs outline-none focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-900 text-slate-700 dark:text-slate-200"
              >
                {paymentMethods.map((pm) => (
                  <option key={pm} value={pm}>{pm}</option>
                ))}
              </select>
            </div>

            {/* Date */}
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-slate-400 dark:text-slate-500">Transaction Date</label>
              <input
                type="date"
                required
                value={expenseDate}
                onChange={(e) => setExpenseDate(e.target.value)}
                className="w-full rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 py-2 px-3 text-xs outline-none focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-900 dark:text-slate-100"
              />
            </div>

            {/* Description */}
            <div className="space-y-1 md:col-span-2 lg:col-span-3">
              <label className="text-[11px] font-medium text-slate-400 dark:text-slate-500">Memo / Description</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Weekly Groceries, Gas station invoice etc..."
                className="w-full rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 py-2.5 px-3 text-xs outline-none focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-900 dark:text-slate-100"
              />
            </div>

            <div className="flex items-end lg:col-span-1">
              <button
                type="submit"
                className="w-full rounded-xl bg-indigo-600 dark:bg-indigo-700 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700 dark:hover:bg-indigo-600 cursor-pointer"
              >
                {editingExpense ? "Save Updates" : "Register Expense"}
              </button>
            </div>
          </form>

          {/* Toast / Status messages */}
          {formError && <p className="mt-2 text-xs font-medium text-red-500">{formError}</p>}
          {successMsg && (
            <div className="mt-2 flex items-center gap-1 text-xs font-semibold text-emerald-500">
              <CheckCircle className="h-4 w-4" /> {successMsg}
            </div>
          )}
        </div>
      )}

      {/* FILTER PANEL */}
      <div className="rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30 p-4 space-y-3 transition-colors">
        <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
          <Filter className="h-4 w-4 text-slate-400 dark:text-slate-600" />
          <span className="font-semibold text-xs">Filter Panel</span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400 dark:text-slate-600" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search memo..."
              className="w-full rounded-xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 py-2 pl-9 pr-3 text-xs outline-none focus:border-indigo-500 dark:text-slate-100"
            />
          </div>

          {/* Category */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="rounded-xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 py-2 px-3 text-xs outline-none focus:border-indigo-500 text-slate-700 dark:text-slate-300"
          >
            <option value="All">All Categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          {/* Pay Method */}
          <select
            value={selectedPayMethod}
            onChange={(e) => setSelectedPayMethod(e.target.value)}
            className="rounded-xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 py-2 px-3 text-xs outline-none focus:border-indigo-500 text-slate-700 dark:text-slate-300"
          >
            <option value="All">All Payments</option>
            {paymentMethods.map((pm) => (
              <option key={pm} value={pm}>{pm}</option>
            ))}
          </select>

          {/* Date From */}
          <div className="flex items-center gap-2 rounded-xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 py-1">
            <span className="text-[10px] text-slate-400 dark:text-slate-500">From</span>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="w-full bg-transparent text-xs outline-none text-slate-600 dark:text-slate-300"
            />
          </div>

          {/* Date To */}
          <div className="flex items-center gap-2 rounded-xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 py-1">
            <span className="text-[10px] text-slate-400 dark:text-slate-500">To</span>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="w-full bg-transparent text-xs outline-none text-slate-600 dark:text-slate-300"
            />
          </div>
        </div>
      </div>

      {/* RECENT RECORDS LIST / TABLE */}
      <div className="rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden transition-colors">
        <div className="overflow-x-auto">
          <table className="w-full table-auto border-collapse text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/40 text-slate-400 dark:text-slate-500 uppercase font-semibold text-[10px]">
              <tr>
                <th className="px-6 py-3.5">Transaction Info</th>
                <th className="px-6 py-3.5">Category</th>
                <th className="px-6 py-3.5">Payment Method</th>
                <th className="px-6 py-3.5">Transaction Date</th>
                <th className="px-6 py-3.5 text-right">Amount</th>
                <th className="px-6 py-3.5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-600 dark:text-slate-300 font-medium whitespace-nowrap">
              {filteredExpenses.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400 dark:text-slate-500">
                    <div className="max-w-xs mx-auto space-y-2">
                      <p className="font-semibold text-slate-500 dark:text-slate-400">No Expenses Recorded</p>
                      <p className="text-[11px]">Match search keywords or click &quot;Log New Expense&quot; above to setup financial tracking history!</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredExpenses.map((e) => (
                  <tr key={e.expense_id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                    <td className="px-6 py-4 flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400">
                        <FileText className="h-4 w-4" />
                      </div>
                      <div className="overflow-hidden">
                        <p className="truncate text-slate-800 dark:text-slate-200 text-xs font-semibold">{e.description || "Unspecified expense details"}</p>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">ID: {e.expense_id}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-[10px] text-slate-600 dark:text-slate-300">
                        {e.category}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-slate-500 dark:text-slate-400">{e.payment_method}</span>
                    </td>
                    <td className="px-6 py-4 text-slate-500 dark:text-slate-400">
                      <div className="flex items-center gap-1.5 font-mono">
                        <Calendar className="h-3.5 w-3.5 text-slate-400 dark:text-slate-650" />
                        {e.expense_date}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right font-semibold text-slate-950 dark:text-slate-100 font-mono">
                      {formatCurrency(e.amount, user)}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => startEdit(e)}
                          className="rounded-lg p-1 text-slate-400 dark:text-slate-500 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
                          title="Edit"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(e.expense_id)}
                          className="rounded-lg p-1 text-slate-400 dark:text-slate-500 hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-red-500 transition-all cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
