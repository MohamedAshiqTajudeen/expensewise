import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;

// Lazy initialize Gemini client
let ai: GoogleGenAI | null = null;
if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
  try {
    ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  } catch (err) {
    console.error("Gemini initialization failed:", err);
  }
}

export async function generateSmartAnalytics(expenses: any[], budgetAmount: number, userName: string): Promise<{
  insights: string[];
  recommendations: string[];
  savingPlan: string;
}> {
  const fallback = {
    insights: [
      "No budget configuration details setup yet or API offline.",
      "Check that your categories resemble your daily goals standard.",
      "Try adding a few more expenses to receive deeper analytics insights."
    ],
    recommendations: [
      "Set up a monthly budget to keep tabs on limit alerts.",
      "Identify discretionary spending categories early to trim unwanted overhead."
    ],
    savingPlan: "Create static savings milestones like 20% savings margin of the monthly incoming budget goal."
  };

  if (!ai) {
    return fallback;
  }

  try {
    // Structure context nicely for standard model input
    const context = {
      userName,
      monthlyBudget: budgetAmount,
      totalExpensesCount: expenses.length,
      expensesSummary: expenses.map((e) => ({
        amount: e.amount,
        category: e.category,
        description: e.description,
        date: e.expense_date,
      })),
    };

    const prompt = `You are ExpenseWise Personal Wealth Coach. Given the following personal expenses context:
${JSON.stringify(context, null, 2)}

Produce a clean, professional financial planning JSON object matching this schema exactly without markdown formatting headers list, simple raw JSON:
{
  "insights": ["String listing 3 customized, highly professional observation items about their current spending patterns"],
  "recommendations": ["String listing 2 smart financial recommendations for limiting overhead, specific to their database categories"],
  "savingPlan": "One concise paragraph describing a smart financial saving target based on current patterns"
}
Ensure standard, concise, positive, encouragement-oriented financial advice. No markdown. If there are no expenses, generate standard tips for setting up a budget successfully.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const resultText = response.text?.trim() || "";
    if (resultText) {
      try {
        const parsed = JSON.parse(resultText);
        return {
          insights: Array.isArray(parsed.insights) ? parsed.insights : fallback.insights,
          recommendations: Array.isArray(parsed.recommendations) ? parsed.recommendations : fallback.recommendations,
          savingPlan: typeof parsed.savingPlan === "string" ? parsed.savingPlan : fallback.savingPlan,
        };
      } catch (perr) {
        console.error("Failed to parse Gemini response as JSON. Raw text code:", resultText);
      }
    }
    return fallback;
  } catch (error) {
    console.error("Gemini API execution failed:", error);
    return fallback;
  }
}

export async function parseNLExpense(
  text: string,
  categories: string[],
  userCountry: string,
  userCurrency: string,
  nowDateStr: string
): Promise<{
  amount: number;
  category: string;
  description: string;
  expense_date: string;
} | null> {
  if (!ai) {
    // Basic regex-based fallback offline parsing if AI is not initialized
    try {
      const matchNum = text.match(/\d+(\.\d+)?/);
      const amount = matchNum ? parseFloat(matchNum[0]) : 0;
      let category = "Others";
      const lower = text.toLowerCase();
      if (lower.includes("food") || lower.includes("burger") || lower.includes("pizza") || lower.includes("eat") || lower.includes("restaurant") || lower.includes("lunch") || lower.includes("dinner")) {
        category = "Food";
      } else if (lower.includes("petrol") || lower.includes("taxi") || lower.includes("ride") || lower.includes("bus") || lower.includes("fuel") || lower.includes("transport")) {
        category = "Transport";
      } else if (lower.includes("rent") || lower.includes("bill") || lower.includes("electric") || lower.includes("water") || lower.includes("phone")) {
        category = "Bills";
      } else if (lower.includes("movie") || lower.includes("ticket") || lower.includes("game") || lower.includes("play")) {
        category = "Entertainment";
      } else if (lower.includes("shopping") || lower.includes("shirt") || lower.includes("cloth")) {
        category = "Shopping";
      } else if (lower.includes("school") || lower.includes("book") || lower.includes("course") || lower.includes("education")) {
        category = "Education";
      } else if (lower.includes("medicine") || lower.includes("doctor") || lower.includes("hospital") || lower.includes("health")) {
        category = "Health";
      }

      // Simple clean up description
      let description = text.replace(/\d+/g, "").replace(/rs|inr|usd|bucks|INR|USD/g, "").trim();
      if (description.length > 50) description = description.substring(0, 50);

      return {
        amount,
        category,
        description: description || "Expense",
        expense_date: nowDateStr,
      };
    } catch {
      return null;
    }
  }

  try {
    const prompt = `You are a precise transaction parser. Extract standard transactional data from this user entry text: "${text}".
Current contextual state values:
- Allowed categories list: ${JSON.stringify(categories)}
- User location: "${userCountry}"
- Base currency: "${userCurrency}"
- Reference target date (defaults to this unless mentioned otherwise): "${nowDateStr}"

Extract and auto-detect parameters. If no category matches perfectly, choose the most logical fit from the list or 'Others'.
If amount has text descriptions like '400 rs', '1.2k', or others, resolve them to actual numbers.

Output a single raw JSON response matching this schema:
{
  "amount": number,
  "category": "string",
  "description": "string",
  "expense_date": "YYYY-MM-DD"
}
Ensure returned JSON contains exactly these keys and no wrapper formatting, markdowns, or headings. Raw JSON only.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const body = response.text?.trim() || "";
    if (body) {
      try {
        const parsed = JSON.parse(body);
        return {
          amount: typeof parsed.amount === "number" ? parsed.amount : parseFloat(parsed.amount) || 0,
          category: categories.includes(parsed.category) ? parsed.category : "Others",
          description: parsed.description || "NL Log Entry",
          expense_date: parsed.expense_date || nowDateStr,
        };
      } catch (err) {
        console.error("Failed to parse Gemini NL response:", body, err);
      }
    }
    return null;
  } catch (error) {
    console.error("parseNLExpense failed:", error);
    return null;
  }
}
