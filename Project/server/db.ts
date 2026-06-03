import fs from "fs";
import path from "path";

// Define DB file path
const DB_FILE = path.join(process.cwd(), "data-expensewise.json");

// Define interfaces mimicking the backend schema exactly
export interface User {
  user_id: string;
  name: string;
  email: string;
  password_hash: string; // bcrypt
  role: "Admin" | "User";
  country?: string;
  currency?: string;
  theme?: "light" | "dark";
  profile_photo?: string;
  created_at: string;
  updated_at: string;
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
  month: number; // 1-12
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

export interface DatabaseSchema {
  users: User[];
  expenses: Expense[];
  budgets: Budget[];
  categories: Category[];
  notifications: Notification[];
}

// Default seeded categories for professional tracking
const DEFAULT_CATEGORIES: Category[] = [
  { category_id: "cat_1", category_name: "Food", icon: "Utensils", created_at: new Date().toISOString() },
  { category_id: "cat_2", category_name: "Transport", icon: "Car", created_at: new Date().toISOString() },
  { category_id: "cat_3", category_name: "Shopping", icon: "ShoppingBag", created_at: new Date().toISOString() },
  { category_id: "cat_4", category_name: "Education", icon: "GraduationCap", created_at: new Date().toISOString() },
  { category_id: "cat_5", category_name: "Health", icon: "Heart", created_at: new Date().toISOString() },
  { category_id: "cat_6", category_name: "Bills", icon: "Receipt", created_at: new Date().toISOString() },
  { category_id: "cat_7", category_name: "Entertainment", icon: "Tv", created_at: new Date().toISOString() },
  { category_id: "cat_8", category_name: "Others", icon: "CircleEllipsis", created_at: new Date().toISOString() }
];

export class Database {
  private static data: DatabaseSchema = {
    users: [],
    expenses: [],
    budgets: [],
    categories: DEFAULT_CATEGORIES,
    notifications: []
  };

  static init() {
    try {
      const parentDir = path.dirname(DB_FILE);
      if (!fs.existsSync(parentDir)) {
        fs.mkdirSync(parentDir, { recursive: true });
      }

      if (fs.existsSync(DB_FILE)) {
        const fileContent = fs.readFileSync(DB_FILE, "utf-8");
        Database.data = JSON.parse(fileContent);
        // Ensure default categories are seeded if empty
        if (!Database.data.categories || Database.data.categories.length === 0) {
          Database.data.categories = DEFAULT_CATEGORIES;
          Database.save();
        }
      } else {
        Database.save();
      }
    } catch (error) {
      console.error("Failed to initialize database:", error);
    }
  }

  static save() {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(Database.data, null, 2), "utf-8");
    } catch (error) {
      console.error("Failed to save database:", error);
    }
  }

  // Users Table Helpers
  static getUsers(): User[] {
    return Database.data.users || [];
  }

  static findUserByEmail(email: string): User | undefined {
    return Database.getUsers().find((u) => u.email.toLowerCase() === email.toLowerCase());
  }

  static findUserById(id: string): User | undefined {
    return Database.getUsers().find((u) => u.user_id === id);
  }

  static createUser(user: Omit<User, "user_id" | "created_at" | "updated_at">): User {
    const newUser: User = {
      ...user,
      user_id: `usr_${Math.random().toString(36).substr(2, 9)}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    if (!Database.data.users) Database.data.users = [];
    Database.data.users.push(newUser);
    Database.save();
    return newUser;
  }

  static updateUserPassword(userId: string, passwordHash: string): boolean {
    const user = Database.findUserById(userId);
    if (user) {
      user.password_hash = passwordHash;
      user.updated_at = new Date().toISOString();
      Database.save();
      return true;
    }
    return false;
  }

  static updateUserTheme(userId: string, theme: "light" | "dark"): boolean {
    const user = Database.findUserById(userId);
    if (user) {
      user.theme = theme;
      user.updated_at = new Date().toISOString();
      Database.save();
      return true;
    }
    return false;
  }

  static updateUserProfile(userId: string, fields: { name: string; email: string; country: string; currency: string; profile_photo?: string }): User | null {
    const user = Database.findUserById(userId);
    if (user) {
      const oldCurrency = user.currency || "USD";
      const newCurrency = fields.currency || "USD";

      user.name = fields.name;
      user.email = fields.email;
      user.country = fields.country;
      user.currency = newCurrency;
      if (fields.profile_photo !== undefined) {
        user.profile_photo = fields.profile_photo;
      }
      user.updated_at = new Date().toISOString();

      // If currency changed, perform real currency conversion on expenses & budgets
      if (oldCurrency !== newCurrency) {
        const EXCHANGE_RATES: { [key: string]: number } = {
          USD: 1.0,
          INR: 83.0,
          EUR: 0.92,
          GBP: 0.79,
          AED: 3.67,
          SGD: 1.34,
          AUD: 1.51,
          CAD: 1.36,
        };

        const fromRate = EXCHANGE_RATES[oldCurrency] || 1.0;
        const toRate = EXCHANGE_RATES[newCurrency] || 1.0;
        const rate = toRate / fromRate;

        // Update active expenses
        if (Database.data.expenses) {
          Database.data.expenses.forEach((e) => {
            if (e.user_id === userId) {
              e.amount = Math.round(e.amount * rate * 100) / 100;
            }
          });
        }

        // Update budgets
        if (Database.data.budgets) {
          Database.data.budgets.forEach((b) => {
            if (b.user_id === userId) {
              b.monthly_budget = Math.round(b.monthly_budget * rate * 100) / 100;
            }
          });
        }
      }

      Database.save();
      return user;
    }
    return null;
  }

  // Expenses Table Helpers
  static getExpenses(): Expense[] {
    return Database.data.expenses || [];
  }

  static getExpensesByUser(userId: string): Expense[] {
    return Database.getExpenses().filter((e) => e.user_id === userId);
  }

  static addExpense(expense: Omit<Expense, "expense_id" | "created_at">): Expense {
    const newExpense: Expense = {
      ...expense,
      expense_id: `exp_${Math.random().toString(36).substr(2, 9)}`,
      created_at: new Date().toISOString()
    };
    if (!Database.data.expenses) Database.data.expenses = [];
    Database.data.expenses.push(newExpense);
    Database.save();
    return newExpense;
  }

  static updateExpense(expenseId: string, updatedFields: Partial<Omit<Expense, "expense_id" | "user_id" | "created_at">>): Expense | null {
    const list = Database.getExpenses();
    const idx = list.findIndex((e) => e.expense_id === expenseId);
    if (idx !== -1) {
      const updated = { ...list[idx], ...updatedFields };
      list[idx] = updated;
      Database.save();
      return updated;
    }
    return null;
  }

  static deleteExpense(expenseId: string): boolean {
    const initialLen = Database.data.expenses.length;
    Database.data.expenses = Database.data.expenses.filter((e) => e.expense_id !== expenseId);
    if (Database.data.expenses.length !== initialLen) {
      Database.save();
      return true;
    }
    return false;
  }

  // Budgets Table Helpers
  static getBudgets(): Budget[] {
    return Database.data.budgets || [];
  }

  static getBudgetsByUser(userId: string): Budget[] {
    return Database.getBudgets().filter((b) => b.user_id === userId);
  }

  static findBudget(userId: string, month: number, year: number): Budget | undefined {
    return Database.getBudgets().find((b) => b.user_id === userId && b.month === month && b.year === year);
  }

  static setBudget(userId: string, monthly_budget: number, month: number, year: number): Budget {
    const budgets = Database.getBudgets();
    const existingIdx = budgets.findIndex((b) => b.user_id === userId && b.month === month && b.year === year);
    
    if (existingIdx !== -1) {
      budgets[existingIdx].monthly_budget = monthly_budget;
      budgets[existingIdx].created_at = new Date().toISOString();
      Database.save();
      return budgets[existingIdx];
    } else {
      const newBudget: Budget = {
        budget_id: `bdg_${Math.random().toString(36).substr(2, 9)}`,
        user_id: userId,
        monthly_budget,
        month,
        year,
        created_at: new Date().toISOString()
      };
      if (!Database.data.budgets) Database.data.budgets = [];
      Database.data.budgets.push(newBudget);
      Database.save();
      return newBudget;
    }
  }

  // Categories Table Helpers
  static getCategories(): Category[] {
    return Database.data.categories || [];
  }

  // Notifications Table Helpers
  static getNotifications(): Notification[] {
    return Database.data.notifications || [];
  }

  static getNotificationsByUser(userId: string): Notification[] {
    return Database.getNotifications().filter((n) => n.user_id === userId);
  }

  static createNotification(userId: string, title: string, message: string): Notification {
    const newNotif: Notification = {
      notification_id: `ntf_${Math.random().toString(36).substr(2, 9)}`,
      user_id: userId,
      title,
      message,
      is_read: false,
      created_at: new Date().toISOString()
    };
    if (!Database.data.notifications) Database.data.notifications = [];
    Database.data.notifications.push(newNotif);
    Database.save();
    return newNotif;
  }

  static markNotificationAsRead(notificationId: string): boolean {
    const notifs = Database.getNotifications();
    const idx = notifs.findIndex((n) => n.notification_id === notificationId);
    if (idx !== -1) {
      notifs[idx].is_read = true;
      Database.save();
      return true;
    }
    return false;
  }

  static markAllNotificationsRead(userId: string): void {
    const notifs = Database.getNotifications();
    notifs.forEach((n) => {
      if (n.user_id === userId) {
        n.is_read = true;
      }
    });
    Database.save();
  }
}

// Auto-initialize DB on module import
Database.init();
