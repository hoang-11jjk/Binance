import apiRequest from "../../../../../api/apiRequest";

export interface DashboardStats {
  totalUsers: number;
  totalCategories: number;
  totalBudget: number;
  totalSpending: number;
  userGrowth: number; // % tăng trưởng user (placeholder 0)
  categoryGrowth: number; // % tăng trưởng category (placeholder 0)
  budgetGrowth: number; // % MoM budget = (curr-prev)/prev
  spendingGrowth: number; // % MoM spending = (curr-prev)/prev
}

type UserEntity = {
  id: string | number;
  status?: boolean;
};

type CategoryEntity = {
  id: string | number;
  status?: boolean;
  active?: boolean;
};

type MonthlyCategoryRecord = {
  id: string | number;
  month?: string; // e.g., 2025-10-01
  totalBudget?: number;
};

type TransactionRecord = {
  id: string | number;
  total: number;
  createdDate?: string; // e.g., 2025-10-29
};

const getCurrentMonthKey = (): string => new Date().toISOString().slice(0, 7); // YYYY-MM
const getPrevMonthKey = (yyyyMm: string): string => {
  const [yStr, mStr] = yyyyMm.split('-');
  const y = Number(yStr);
  const m = Number(mStr);
  const d = new Date(y, m - 2, 1); // previous month
  return d.toISOString().slice(0, 7);
};

const safeSum = (arr: Array<number | undefined | null>): number =>
  arr.reduce<number>((s, v) => s + (v != null ? Number(v) : 0), 0);

const percentChange = (curr: number, prev: number): number => {
  if (!prev) return curr > 0 ? 100 : 0;
  return Math.round(((curr - prev) / prev) * 100);
};

export const getDashboardStats = async (): Promise<DashboardStats> => {
  // Fetch all needed resources in parallel for client-side aggregation
  const [users, categories, monthly, transactions] = await Promise.all([
    apiRequest<UserEntity[]>('/users', 'GET'),
    apiRequest<CategoryEntity[]>('/categories', 'GET'),
    apiRequest<MonthlyCategoryRecord[]>('/monthlyCategories', 'GET'),
    apiRequest<TransactionRecord[]>('/transactions', 'GET'),
  ]);

  // Filters
  const activeUsers = users.filter((u) => u.status !== false);
  const activeCategories = categories.filter((c) => c.active !== false && c.status !== false);

  // Totals (global)
  const totalUsers = activeUsers.length;
  const totalCategories = activeCategories.length;
  const totalBudget = safeSum(monthly.map((m) => m.totalBudget));
  const totalSpending = safeSum(transactions.map((t) => t.total));

  // Month-over-month growth for budget and spending
  const monthKey = getCurrentMonthKey();
  const prevKey = getPrevMonthKey(monthKey);

  const budgetCurr = safeSum(
    monthly
      .filter((m) => (m.month ? m.month.startsWith(monthKey) : false))
      .map((m) => m.totalBudget)
  );
  const budgetPrev = safeSum(
    monthly
      .filter((m) => (m.month ? m.month.startsWith(prevKey) : false))
      .map((m) => m.totalBudget)
  );

  const spendingCurr = safeSum(
    transactions
      .filter((t) => (t.createdDate ? t.createdDate.startsWith(monthKey) : false))
      .map((t) => t.total)
  );
  const spendingPrev = safeSum(
    transactions
      .filter((t) => (t.createdDate ? t.createdDate.startsWith(prevKey) : false))
      .map((t) => t.total)
  );

  const budgetGrowth = percentChange(budgetCurr, budgetPrev);
  const spendingGrowth = percentChange(spendingCurr, spendingPrev);

  // For users and categories growth, keep 0 unless you later add time-based data
  const userGrowth = 0;
  const categoryGrowth = 0;

  return {
    totalUsers,
    totalCategories,
    totalBudget,
    totalSpending,
    userGrowth,
    categoryGrowth,
    budgetGrowth,
    spendingGrowth,
  };
};

// ================== Report Money Series (for Chart) ==================
export type RangeKey = '12M' | '6M' | '30D' | '7D';

export interface ReportPoint {
  date: string; // ISO date string; for monthly, first day of month; for daily, exact day
  value: number; // primary series (e.g., budget or spending depending on design)
  value2: number; // secondary series
}

const pad2 = (n: number) => (n < 10 ? `0${n}` : String(n));

const getLastNMonths = (n: number): string[] => {
  const out: string[] = [];
  const today = new Date();
  // go to first day of current month
  const d = new Date(today.getFullYear(), today.getMonth(), 1);
  for (let i = n - 1; i >= 0; i--) {
    const m = new Date(d.getFullYear(), d.getMonth() - i, 1);
    out.push(`${m.getFullYear()}-${pad2(m.getMonth() + 1)}`); // YYYY-MM
  }
  return out;
};

const getLastNDays = (n: number): string[] => {
  const out: string[] = [];
  const start = new Date();
  start.setDate(start.getDate() - (n - 1));
  for (let i = 0; i < n; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    out.push(`${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`); // YYYY-MM-DD
  }
  return out;
};

const daysInMonth = (year: number, monthIndex0: number) => new Date(year, monthIndex0 + 1, 0).getDate();

export const getReportMoneySeries = async (range: RangeKey): Promise<ReportPoint[]> => {
  const [monthly, transactions] = await Promise.all([
    apiRequest<MonthlyCategoryRecord[]>('/monthlyCategories', 'GET'),
    apiRequest<TransactionRecord[]>('/transactions', 'GET'),
  ]);

  if (range === '12M' || range === '6M') {
    const months = getLastNMonths(range === '12M' ? 12 : 6);
    return months.map((ym) => {
      const budget = monthly
        .filter((m) => (m.month ? m.month.startsWith(ym) : false))
        .reduce((s, m) => s + (m.totalBudget ?? 0), 0);
      const spending = transactions
        .filter((t) => (t.createdDate ? t.createdDate.startsWith(ym) : false))
        .reduce((s, t) => s + (t.total ?? 0), 0);
      return {
        date: `${ym}-01`,
        value: Math.round(budget), // Primary: totalBudget per month
        value2: Math.round(spending), // Secondary: totalSpending per month
      };
    });
  }

  // Daily ranges: 30D or 7D
  const days = getLastNDays(range === '30D' ? 30 : 7);
  return days.map((day) => {
    const [yStr, mStr] = day.split('-');
    const y = Number(yStr);
    const m0 = Number(mStr) - 1;
    const ym = `${yStr}-${mStr}`; // YYYY-MM
    const dailySpending = transactions
      .filter((t) => t.createdDate === day)
      .reduce((s, t) => s + (t.total ?? 0), 0);
    const monthlyBudget = monthly
      .filter((mc) => (mc.month ? mc.month.startsWith(ym) : false))
      .reduce((s, mc) => s + (mc.totalBudget ?? 0), 0);
    const perDayBudget = monthlyBudget / daysInMonth(y, m0);
    return {
      date: day,
      value: Math.round(dailySpending), // Primary: spending per day
      value2: Math.round(perDayBudget), // Secondary: estimated per-day budget
    };
  });
};