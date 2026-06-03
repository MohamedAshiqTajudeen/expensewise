export interface User {
  user_id: string;
  name: string;
  email: string;
  role: "Admin" | "User";
  country?: string;
  currency?: string;
  theme?: "light" | "dark";
  token?: string;
  created_at?: string;
  profile_photo?: string;
}

export interface Expense {
  expense_id: string;
  user_id: string;
  amount: number;
  category: string;
  description: string;
  payment_method: string;
  expense_date: string; // YYYY-MM-DD
  created_at: string;
}

export interface Budget {
  budget_id: string;
  user_id: string;
  monthly_budget: number;
  month: number;
  year: number;
  created_at: string;
}

export interface Category {
  category_id: string;
  category_name: string;
  icon: string;
  created_at: string;
}

export interface Notification {
  notification_id: string;
  user_id: string;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface AIInsights {
  insights: string[];
  recommendations: string[];
  savingPlan: string;
}
