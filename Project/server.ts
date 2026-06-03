import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { Database } from "./server/db.js";
import {
  authenticateJWT,
  AuthenticatedRequest,
  generateToken,
  hashPassword,
  comparePassword,
} from "./server/auth.js";
import { generateSmartAnalytics, parseNLExpense } from "./server/gemini.js";

// Ensure DB is initialized
Database.init();

const COUNTRY_CURRENCY_MAP: { [key: string]: string } = {
  "India": "INR",
  "United States": "USD",
  "United Kingdom": "GBP",
  "UAE": "AED",
  "Canada": "CAD",
  "Eurozone": "EUR",
  "Australia": "AUD",
  "Japan": "JPY",
};

const CURRENCY_SYMBOLS: { [key: string]: string } = {
  INR: "₹",
  USD: "$",
  GBP: "£",
  AED: "AED ",
  EUR: "€",
  CAD: "C$",
  AUD: "A$",
  JPY: "¥"
};

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  // Body parser limit checks
  app.use(express.json());

  // Utility to check budget threshold and trigger notifications
  function checkBudgetThresholds(userId: string, dateStr: string) {
    try {
      const date = new Date(dateStr);
      const month = date.getMonth() + 1; // 1-12
      const year = date.getFullYear();

      // Find budget
      const budget = Database.findBudget(userId, month, year);
      if (!budget) return;

      const budgetAmount = budget.monthly_budget;
      if (budgetAmount <= 0) return;

      // Sum expenses for this month/year
      const userExpenses = Database.getExpensesByUser(userId);
      const monthlyTotal = userExpenses
        .filter((e) => {
          const eDate = new Date(e.expense_date);
          return eDate.getMonth() + 1 === month && eDate.getFullYear() === year;
        })
        .reduce((sum, e) => sum + e.amount, 0);

      const ratio = monthlyTotal / budgetAmount;

      // Get existing notifications to avoid repetitive alerts
      const existingNotifs = Database.getNotificationsByUser(userId);
      const user = Database.findUserById(userId);
      const currencyCode = user?.currency || "USD";
      const symbol = CURRENCY_SYMBOLS[currencyCode] || "$";

      // 100% Limit Alert
      if (ratio >= 1.0) {
        const title100 = `Budget Exceeded Alert (100%)`;
        const msg100 = `Warning! Your total monthly spending for ${month}/${year} is ${symbol}${monthlyTotal.toFixed(2)}, exceeding your budget of ${symbol}${budgetAmount.toFixed(2)}.`;
        
        const hasAlert = existingNotifs.some(
          (n) => n.title === title100 && n.message.includes(`${month}/${year}`)
        );
        if (!hasAlert) {
          Database.createNotification(userId, title100, msg100);
        }
      } 
      // 80% Limit Warning
      else if (ratio >= 0.8) {
        const title80 = `Budget Limit Warning (80%)`;
        const msg80 = `Watch out! Your total spending for ${month}/${year} has reached ${symbol}${monthlyTotal.toFixed(2)}, which is over 80% of your ${symbol}${budgetAmount.toFixed(2)} budget.`;
        
        const hasAlert = existingNotifs.some(
          (n) => n.title === title80 && n.message.includes(`${month}/${year}`)
        );
        if (!hasAlert) {
          Database.createNotification(userId, title80, msg80);
        }
      }
    } catch (err) {
      console.error("Budget threshold calculation failed:", err);
    }
  }

  // ==========================================
  // AUTHENTICATION APIs
  // ==========================================

  // Register
  app.post("/api/auth/register", (req, res) => {
    try {
      const { name, email, password, country } = req.body;
      if (!name || !email || !password || !country) {
        return res.status(400).json({ error: "Name, email, password and country are required fields." });
      }

      // Email Validation Format & Typos
      const emailLower = email.trim().toLowerCase();
      const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
      if (!emailRegex.test(emailLower)) {
        return res.status(400).json({ error: "Invalid email format. Format should be user@domain.com" });
      }

      // Typos
      const invalidDomains = ["gmil.com", "gml.com", "gamil.com", "gmial.com", "hotml.com", "yaho.com", "yhoo.com"];
      const parts = emailLower.split("@");
      const domain = parts[1];
      if (invalidDomains.includes(domain)) {
        let correction = "gmail.com";
        if (domain === "hotml.com") correction = "hotmail.com";
        if (domain === "yaho.com" || domain === "yhoo.com") correction = "yahoo.com";
        return res.status(400).json({ error: `Invalid email domain. Did you mean @${correction}?` });
      }

      // Password Validation: 8 chars, 1 upper, 1 lower, 1 digit, 1 special
      const hasLength = password.length >= 8;
      const hasUpper = /[A-Z]/.test(password);
      const hasLower = /[a-z]/.test(password);
      const hasNumber = /[0-9]/.test(password);
      const hasSpecial = /[^A-Za-z0-9]/.test(password);

      if (!hasLength || !hasUpper || !hasLower || !hasNumber || !hasSpecial) {
        return res.status(400).json({
          error: "Password must be at least 8 characters long, and contain at least one uppercase letter, one lowercase letter, one number, and one special character."
        });
      }

      const existing = Database.findUserByEmail(email);
      if (existing) {
        return res.status(400).json({ error: "Email already registered." });
      }

      // Map Currency Code
      const currency = COUNTRY_CURRENCY_MAP[country] || "USD";

      // Hash password
      const password_hash = hashPassword(password);
      
      // Store pending registration simulation info
      const demoVerifyCode = "123456"; // Simulating static demo code
      const newUser = Database.createUser({
        name,
        email,
        password_hash,
        role: "User",
        country,
        currency,
        theme: "light", // Default theme
      });

      // Send response including simulated code info
      res.status(201).json({
        message: "Registration successful. Please complete mock validation code.",
        verificationCode: demoVerifyCode,
        userId: newUser.user_id,
        email: newUser.email,
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message || "Registration failed." });
    }
  });

  // Verify Registration Verification Code
  app.post("/api/auth/verify-email", (req, res) => {
    try {
      const { email, code } = req.body;
      if (!email || !code) {
        return res.status(400).json({ error: "Email and confirmation code are required." });
      }

      if (code !== "123456") {
        return res.status(400).json({ error: "Invalid validation verification code. Use '123456' for training simulation." });
      }

      const user = Database.findUserByEmail(email);
      if (!user) {
        return res.status(404).json({ error: "User profile not found." });
      }

      const token = generateToken(user);
      res.json({
        message: "Email successfully validated.",
        token,
        user: {
          user_id: user.user_id,
          name: user.name,
          email: user.email,
          role: user.role,
          country: user.country || "United States",
          currency: user.currency || "USD",
          theme: user.theme || "light",
          profile_photo: user.profile_photo || "",
        },
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message || "Verification code checking failed." });
    }
  });

  // Login
  app.post("/api/auth/login", (req, res) => {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ error: "Email and password are required." });
      }

      const user = Database.findUserByEmail(email);
      if (!user || !comparePassword(password, user.password_hash)) {
        return res.status(401).json({ error: "Incorrect email credentials or password matches." });
      }

      const token = generateToken(user);
      res.json({
        token,
        user: {
          user_id: user.user_id,
          name: user.name,
          email: user.email,
          role: user.role,
          country: user.country || "United States",
          currency: user.currency || "USD",
          theme: user.theme || "light",
          profile_photo: user.profile_photo || "",
        },
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message || "Login failed." });
    }
  });

  // Get current session Profile
  app.get("/api/auth/me", authenticateJWT, (req: AuthenticatedRequest, res) => {
    try {
      const user = Database.findUserById(req.user!.user_id);
      if (!user) {
        return res.status(404).json({ error: "User profile not found." });
      }
      res.json({
        user_id: user.user_id,
        name: user.name,
        email: user.email,
        role: user.role,
        country: user.country || "United States",
        currency: user.currency || "USD",
        theme: user.theme || "light",
        profile_photo: user.profile_photo || "",
        created_at: user.created_at,
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message || "Failed to fetch profile." });
    }
  });

  // Save user profile settings
  app.put("/api/auth/profile", authenticateJWT, (req: AuthenticatedRequest, res) => {
    try {
      const { name, email, country, currency, profile_photo } = req.body;
      if (!name || !email || !country || !currency) {
        return res.status(400).json({ error: "Name, email, country and currency are required." });
      }

      // Email Format & Domain Typo Checks
      const emailLower = email.trim().toLowerCase();
      const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
      if (!emailRegex.test(emailLower)) {
        return res.status(400).json({ error: "Invalid email format. Format should be user@domain.com" });
      }

      // Typos
      const invalidDomains = ["gmil.com", "gml.com", "gamil.com", "gmial.com", "hotml.com", "yaho.com", "yhoo.com"];
      const parts = emailLower.split("@");
      const domain = parts[1];
      if (invalidDomains.includes(domain)) {
        let correction = "gmail.com";
        if (domain === "hotml.com") correction = "hotmail.com";
        if (domain === "yaho.com" || domain === "yhoo.com") correction = "yahoo.com";
        return res.status(400).json({ error: `Invalid email domain. Did you mean @${correction}?` });
      }

      // Check email duplicate of OTHER users
      const existing = Database.findUserByEmail(email);
      if (existing && existing.user_id !== req.user!.user_id) {
        return res.status(400).json({ error: "Email already taken by another user." });
      }

      const updatedUser = Database.updateUserProfile(req.user!.user_id, {
        name,
        email,
        country,
        currency,
        profile_photo,
      });

      if (!updatedUser) {
        return res.status(404).json({ error: "User profile not found." });
      }

      res.json({
        message: "Profile updated successfully.",
        user: {
          user_id: updatedUser.user_id,
          name: updatedUser.name,
          email: updatedUser.email,
          role: updatedUser.role,
          country: updatedUser.country || "United States",
          currency: updatedUser.currency || "USD",
          theme: updatedUser.theme || "light",
          profile_photo: updatedUser.profile_photo || "",
        }
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message || "Failed to update profile settings." });
    }
  });

  // Change Profile Password
  app.put("/api/auth/change-password", authenticateJWT, (req: AuthenticatedRequest, res) => {
    try {
      const { oldPassword, newPassword } = req.body;
      if (!oldPassword || !newPassword) {
        return res.status(400).json({ error: "Old and new passwords are required." });
      }

      const user = Database.findUserById(req.user!.user_id);
      if (!user) {
        return res.status(404).json({ error: "User session not found." });
      }

      if (!comparePassword(oldPassword, user.password_hash)) {
        return res.status(400).json({ error: "Your old password matches are invalid." });
      }

      const verifiedHash = hashPassword(newPassword);
      Database.updateUserPassword(user.user_id, verifiedHash);
      res.json({ message: "Password updated successfully." });
    } catch (err: any) {
      res.status(500).json({ error: err.message || "Failed to update profile password." });
    }
  });

  // Save user theme preference
  app.put("/api/auth/theme", authenticateJWT, (req: AuthenticatedRequest, res) => {
    try {
      const { theme } = req.body;
      if (theme !== "light" && theme !== "dark") {
        return res.status(400).json({ error: "Theme must be 'light' or 'dark'." });
      }

      const ok = Database.updateUserTheme(req.user!.user_id, theme);
      if (ok) {
        res.json({ success: true, message: "Theme preference saved successfully." });
      } else {
        res.status(404).json({ error: "User profile not found." });
      }
    } catch (err: any) {
      res.status(500).json({ error: err.message || "Failed to update theme preference." });
    }
  });

  // Parse natural language expense via Gemini
  app.post("/api/ai/parse-expense", authenticateJWT, async (req: AuthenticatedRequest, res) => {
    try {
      const { text } = req.body;
      if (!text || typeof text !== "string") {
        return res.status(400).json({ error: "Entry text is required." });
      }

      const user = Database.findUserById(req.user!.user_id);
      const userCountry = user?.country || "United States";
      const userCurrency = user?.currency || "USD";
      const categories = Database.getCategories().map((c) => c.category_name);

      const nowDateStr = new Date().toISOString().split("T")[0];

      const extracted = await parseNLExpense(
        text,
        categories,
        userCountry,
        userCurrency,
        nowDateStr
      );

      if (extracted) {
        res.json({ success: true, data: extracted });
      } else {
        res.status(422).json({ error: "Unable to parse expense transaction details. Please check amount information." });
      }
    } catch (err: any) {
      res.status(500).json({ error: err.message || "Failed to process AI expense extraction." });
    }
  });

  // ==========================================
  // EXPENSE APIs
  // ==========================================

  // Get Expenses
  app.get("/api/expenses", authenticateJWT, (req: AuthenticatedRequest, res) => {
    try {
      const list = Database.getExpensesByUser(req.user!.user_id);
      res.json(list.sort((a, b) => new Date(b.expense_date).getTime() - new Date(a.expense_date).getTime()));
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Create Expense
  app.post("/api/expenses", authenticateJWT, (req: AuthenticatedRequest, res) => {
    try {
      const { amount, category, description, payment_method, expense_date } = req.body;
      if (!amount || !category || !expense_date) {
        return res.status(400).json({ error: "Amount, category and date are required." });
      }

      const expense = Database.addExpense({
        user_id: req.user!.user_id,
        amount: Number(amount),
        category,
        description: description || "",
        payment_method: payment_method || "Cash",
        expense_date,
      });

      // Trigger automatic budget checks on new items added
      checkBudgetThresholds(req.user!.user_id, expense_date);

      res.status(201).json(expense);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Edit Expense
  app.put("/api/expenses/:id", authenticateJWT, (req: AuthenticatedRequest, res) => {
    try {
      const expenseId = req.params.id;
      const { amount, category, description, payment_method, expense_date } = req.body;
      
      const list = Database.getExpensesByUser(req.user!.user_id);
      const exists = list.some((e) => e.expense_id === expenseId);
      if (!exists) {
        return res.status(404).json({ error: "Expense entry not found or unauthorized access." });
      }

      const updated = Database.updateExpense(expenseId, {
        amount: amount !== undefined ? Number(amount) : undefined,
        category,
        description,
        payment_method,
        expense_date,
      });

      if (expense_date || amount) {
        // Recalculate spending thresholds
        checkBudgetThresholds(req.user!.user_id, expense_date || updated?.expense_date || "");
      }

      res.json(updated);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Delete Expense
  app.delete("/api/expenses/:id", authenticateJWT, (req: AuthenticatedRequest, res) => {
    try {
      const expenseId = req.params.id;
      const list = Database.getExpensesByUser(req.user!.user_id);
      const exists = list.some((e) => e.expense_id === expenseId);
      if (!exists) {
        return res.status(404).json({ error: "Expense entry not found." });
      }

      Database.deleteExpense(expenseId);
      res.json({ success: true, message: "Expense deleted." });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // ==========================================
  // BUDGETS APIs
  // ==========================================

  // Get active user budgets
  app.get("/api/budgets", authenticateJWT, (req: AuthenticatedRequest, res) => {
    try {
      const list = Database.getBudgetsByUser(req.user!.user_id);
      res.json(list);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Save budget
  app.post("/api/budgets", authenticateJWT, (req: AuthenticatedRequest, res) => {
    try {
      const { monthly_budget, month, year } = req.body;
      if (monthly_budget === undefined || !month || !year) {
        return res.status(400).json({ error: "Amount, month and year are required parameters." });
      }

      const budget = Database.setBudget(
        req.user!.user_id,
        Number(monthly_budget),
        Number(month),
        Number(year)
      );

      // Re-eval on set
      const curDateStr = `${year}-${String(month).padStart(2, "0")}-01`;
      checkBudgetThresholds(req.user!.user_id, curDateStr);

      res.json(budget);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // ==========================================
  // CATEGORIES API
  // ==========================================
  app.get("/api/categories", (req, res) => {
    res.json(Database.getCategories());
  });

  // ==========================================
  // NOTIFICATIONS APIs
  // ==========================================
  app.get("/api/notifications", authenticateJWT, (req: AuthenticatedRequest, res) => {
    try {
      const list = Database.getNotificationsByUser(req.user!.user_id);
      res.json(list.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()));
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/notifications/read-all", authenticateJWT, (req: AuthenticatedRequest, res) => {
    try {
      Database.markAllNotificationsRead(req.user!.user_id);
      res.json({ success: true, message: "All notifications marked as read." });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/notifications/:id/read", authenticateJWT, (req: AuthenticatedRequest, res) => {
    try {
      const exists = Database.markNotificationAsRead(req.params.id);
      if (exists) {
        res.json({ success: true });
      } else {
        res.status(404).json({ error: "Notification not found." });
      }
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // ==========================================
  // AI ADVISORY insights (Gemini integrated)
  // ==========================================
  app.get("/api/dashboard/insights", authenticateJWT, async (req: AuthenticatedRequest, res) => {
    try {
      const user = Database.findUserById(req.user!.user_id);
      const expenses = Database.getExpensesByUser(req.user!.user_id);
      
      const now = new Date();
      const curMonth = now.getMonth() + 1;
      const curYear = now.getFullYear();
      
      // Fetch budget
      const budget = Database.findBudget(req.user!.user_id, curMonth, curYear);
      const budgetAmount = budget ? budget.monthly_budget : 0;

      const aiAnalytics = await generateSmartAnalytics(
        expenses,
        budgetAmount,
        user ? user.name : "Valued User"
      );

      res.json(aiAnalytics);
    } catch (err: any) {
      res.status(500).json({ error: err.message || "Failed to parse dashboard smart insights." });
    }
  });

  // ==========================================
  // VITE DEVELOPMENT MIDDLEWARE OR PROD BIND
  // ==========================================
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[ExpenseWise] Server booted successfully. Listening on http://localhost:${PORT}`);
  });
}

startServer();
