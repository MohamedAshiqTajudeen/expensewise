import React, { createContext, useContext, useState, useEffect } from "react";
import { User, Expense, Budget, Notification, AIInsights } from "../types";

interface AppContextType {
  user: User | null;
  token: string | null;
  expenses: Expense[];
  budgets: Budget[];
  notifications: Notification[];
  insights: AIInsights | null;
  loading: boolean;
  insightsLoading: boolean;
  theme: "light" | "dark";
  updateTheme: (newTheme: "light" | "dark") => Promise<void>;
  updateProfile: (name: string, email: string, country: string, currency: string, profile_photo?: string) => Promise<{ success: boolean; error?: string }>;
  parseNLExpense: (text: string) => Promise<any | null>;
  login: (token: string, user: User) => void;
  logout: () => void;
  fetchExpenses: () => Promise<void>;
  fetchBudgets: () => Promise<void>;
  fetchNotifications: () => Promise<void>;
  fetchInsights: () => Promise<void>;
  addExpense: (expense: Omit<Expense, "expense_id" | "user_id" | "created_at">) => Promise<boolean>;
  editExpense: (expense_id: string, updatedFields: Partial<Expense>) => Promise<boolean>;
  deleteExpense: (expense_id: string) => Promise<boolean>;
  setBudget: (monthly_budget: number, month: number, year: number) => Promise<boolean>;
  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [insights, setInsights] = useState<AIInsights | null>(null);
  const [loading, setLoading] = useState(true);
  const [insightsLoading, setInsightsLoading] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");

  // Parse local storage on boot
  useEffect(() => {
    const savedToken = localStorage.getItem("expensewise_token");
    const savedUser = localStorage.getItem("expensewise_user");
    const savedTheme = localStorage.getItem("expensewise_theme") as "light" | "dark" | null;
    
    if (savedTheme) {
      setTheme(savedTheme);
    }

    if (savedToken && savedUser) {
      setToken(savedToken);
      const parsedUser = JSON.parse(savedUser) as User;
      setUser(parsedUser);
      if (parsedUser.theme) {
        setTheme(parsedUser.theme);
      }
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    localStorage.setItem("expensewise_theme", theme);
  }, [theme]);

  // Fetch lists whenever auth session changes
  useEffect(() => {
    if (token) {
      Promise.all([fetchExpenses(), fetchBudgets(), fetchNotifications(), fetchInsights()]);
    } else {
      setExpenses([]);
      setBudgets([]);
      setNotifications([]);
      setInsights(null);
    }
  }, [token]);

  // Authenticated headers helper
  const getHeaders = () => {
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
  };

  const login = (sessionToken: string, sessionUser: User) => {
    localStorage.setItem("expensewise_token", sessionToken);
    localStorage.setItem("expensewise_user", JSON.stringify(sessionUser));
    setToken(sessionToken);
    setUser(sessionUser);
    if (sessionUser.theme) {
      setTheme(sessionUser.theme);
    }
  };

  const logout = () => {
    localStorage.removeItem("expensewise_token");
    localStorage.removeItem("expensewise_user");
    setToken(null);
    setUser(null);
  };

  const updateTheme = async (newTheme: "light" | "dark") => {
    setTheme(newTheme);
    localStorage.setItem("expensewise_theme", newTheme);

    // If logged in, update on backend too
    if (token) {
      try {
        const res = await fetch("/api/auth/theme", {
          method: "PUT",
          headers: getHeaders(),
          body: JSON.stringify({ theme: newTheme }),
        });
        if (res.ok) {
          // Update saved user locally too
          if (user) {
            const updatedUser = { ...user, theme: newTheme };
            setUser(updatedUser);
            localStorage.setItem("expensewise_user", JSON.stringify(updatedUser));
          }
        }
      } catch (err) {
        console.error("Failed to commit theme preference on backend:", err);
      }
    }
  };

  const updateProfile = async (
    name: string,
    email: string,
    country: string,
    currency: string,
    profile_photo?: string
  ): Promise<{ success: boolean; error?: string }> => {
    if (!token) return { success: false, error: "Authentication session expired." };
    try {
      const res = await fetch("/api/auth/profile", {
        method: "PUT",
        headers: getHeaders(),
        body: JSON.stringify({ name, email, country, currency, profile_photo }),
      });
      const data = await res.json();
      if (res.ok) {
        setUser(data.user);
        localStorage.setItem("expensewise_user", JSON.stringify(data.user));
        // Re-fetch lists because currency conversions have been executed
        await Promise.all([fetchExpenses(), fetchBudgets(), fetchNotifications(), fetchInsights()]);
        return { success: true };
      } else {
        return { success: false, error: data.error || "Profile updating failed." };
      }
    } catch (err: any) {
      return { success: false, error: err.message || "Failed to edit user profile due to connection issues." };
    }
  };

  const parseNLExpense = async (text: string): Promise<any | null> => {
    if (!token) return null;
    try {
      const res = await fetch("/api/ai/parse-expense", {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({ text }),
      });
      if (res.ok) {
        const payload = await res.json();
        return payload.data;
      }
    } catch (err) {
      console.error("Failed to parse natural language expense:", err);
    }
    return null;
  };

  const fetchExpenses = async () => {
    if (!token) return;
    try {
      const res = await fetch("/api/expenses", { headers: getHeaders() });
      if (res.ok) {
        const data = await res.json();
        setExpenses(data);
      }
    } catch (err) {
      console.error("Failed to load expenses:", err);
    }
  };

  const fetchBudgets = async () => {
    if (!token) return;
    try {
      const res = await fetch("/api/budgets", { headers: getHeaders() });
      if (res.ok) {
        const data = await res.json();
        setBudgets(data);
      }
    } catch (err) {
      console.error("Failed to load budgets:", err);
    }
  };

  const fetchNotifications = async () => {
    if (!token) return;
    try {
      const res = await fetch("/api/notifications", { headers: getHeaders() });
      if (res.ok) {
        const data = await res.json();
        setNotifications(data);
      }
    } catch (err) {
      console.error("Failed to load notifications:", err);
    }
  };

  const fetchInsights = async () => {
    if (!token) return;
    try {
      setInsightsLoading(true);
      const res = await fetch("/api/dashboard/insights", { headers: getHeaders() });
      if (res.ok) {
        const data = await res.json();
        setInsights(data);
      }
    } catch (err) {
      console.error("Failed to load AI insights:", err);
    } finally {
      setInsightsLoading(false);
    }
  };

  const addExpense = async (expenseData: Omit<Expense, "expense_id" | "user_id" | "created_at">) => {
    if (!token) return false;
    try {
      const res = await fetch("/api/expenses", {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(expenseData),
      });
      if (res.ok) {
        await fetchExpenses();
        await fetchNotifications();
        // Refresh insights gently in background
        fetchInsights();
        return true;
      }
    } catch (err) {
      console.error("Failed to insert expense:", err);
    }
    return false;
  };

  const editExpense = async (expense_id: string, updatedFields: Partial<Expense>) => {
    if (!token) return false;
    try {
      const res = await fetch(`/api/expenses/${expense_id}`, {
        method: "PUT",
        headers: getHeaders(),
        body: JSON.stringify(updatedFields),
      });
      if (res.ok) {
        await fetchExpenses();
        await fetchNotifications();
        fetchInsights();
        return true;
      }
    } catch (err) {
      console.error("Failed to patch expense:", err);
    }
    return false;
  };

  const deleteExpense = async (expense_id: string) => {
    if (!token) return false;
    try {
      const res = await fetch(`/api/expenses/${expense_id}`, {
        method: "DELETE",
        headers: getHeaders(),
      });
      if (res.ok) {
        setExpenses((prev) => prev.filter((e) => e.expense_id !== expense_id));
        fetchInsights();
        return true;
      }
    } catch (err) {
      console.error("Failed to remove expense:", err);
    }
    return false;
  };

  const setBudget = async (monthly_budget: number, month: number, year: number) => {
    if (!token) return false;
    try {
      const res = await fetch("/api/budgets", {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({ monthly_budget, month, year }),
      });
      if (res.ok) {
        await fetchBudgets();
        await fetchNotifications();
        fetchInsights();
        return true;
      }
    } catch (err) {
      console.error("Failed to configure budget:", err);
    }
    return false;
  };

  const markNotificationRead = async (id: string) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/notifications/${id}/read`, {
        method: "POST",
        headers: getHeaders(),
      });
      if (res.ok) {
        setNotifications((prev) =>
          prev.map((n) => (n.notification_id === id ? { ...n, is_read: true } : n))
        );
      }
    } catch (err) {
      console.error("Failed to dismiss notification:", err);
    }
  };

  const markAllNotificationsRead = async () => {
    if (!token) return;
    try {
      const res = await fetch("/api/notifications/read-all", {
        method: "POST",
        headers: getHeaders(),
      });
      if (res.ok) {
        setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      }
    } catch (err) {
      console.error("Failed to read all notifications:", err);
    }
  };

  return (
    <AppContext.Provider
      value={{
        user,
        token,
        expenses,
        budgets,
        notifications,
        insights,
        loading,
        insightsLoading,
        theme,
        updateTheme,
        updateProfile,
        parseNLExpense,
        login,
        logout,
        fetchExpenses,
        fetchBudgets,
        fetchNotifications,
        fetchInsights,
        addExpense,
        editExpense,
        deleteExpense,
        setBudget,
        markNotificationRead,
        markAllNotificationsRead,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used inside AppProvider helper context.");
  }
  return context;
};

export function formatCurrency(amount: number, user: { currency?: string } | null | undefined): string {
  const currency = user?.currency || "USD";
  const symbolMap: { [key: string]: string } = {
    INR: "₹",
    USD: "$",
    GBP: "£",
    AED: "AED ",
    EUR: "€",
    CAD: "C$",
    AUD: "A$",
    SGD: "S$",
    JPY: "¥"
  };
  const symbol = symbolMap[currency] || (currency + " ");
  const val = typeof amount === "number" ? amount : parseFloat(amount) || 0;
  return `${symbol}${val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
