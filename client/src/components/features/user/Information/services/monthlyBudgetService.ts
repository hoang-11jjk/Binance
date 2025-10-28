import apiRequest from "../../../../../api/apiRequest";

export type MonthlyBudgetRecord = {
  id: string | number;
  userId: string | number;
  month: string;
  balence?: number;
  totalBudget?: number;
  categories?: unknown;
};

type TransactionRecord = {
  id: string | number;
  total: number;
  monthlyCategoryId: string | number;
};

export type MonthlyBudgetSummary = {
  record: MonthlyBudgetRecord | null;
  totalBudget: number;
  spent: number;
  remaining: number;
};

export type SaveMonthlyBudgetPayload = {
  userId: string | number;
  monthKey: string;
  totalBudget: number;
  existingId?: string | number | null;
};

const toMonthKey = (value: string): string => {
  const trimmedValue = value.trim();
  if (trimmedValue.length >= 7) {
    return trimmedValue.slice(0, 7);
  }
  return trimmedValue;
};

const toStoredMonth = (monthKey: string): string => `${monthKey}-01`;

const fetchTransactionsTotal = async (
  monthlyCategoryId: string | number
): Promise<number> => {
  const idQuery = encodeURIComponent(String(monthlyCategoryId));
  const transactions = await apiRequest<TransactionRecord[]>(
    `transactions?monthlyCategoryId=${idQuery}`,
    "GET"
  );
  return transactions.reduce(
    (sum, transaction) => sum + Number(transaction.total ?? 0),
    0
  );
};

const normalizeSummary = async (
  record: MonthlyBudgetRecord | null
): Promise<MonthlyBudgetSummary> => {
  if (!record) {
    return {
      record: null,
      totalBudget: 0,
      spent: 0,
      remaining: 0,
    };
  }

  const totalBudget =
    typeof record.totalBudget === "number"
      ? record.totalBudget
      : Number(record.balence ?? 0);
  const spent = await fetchTransactionsTotal(record.id);
  const remaining = Math.max(totalBudget - spent, 0);

  if (record.totalBudget !== totalBudget || record.balence !== remaining) {
    try {
      await apiRequest<MonthlyBudgetRecord>(
        `monthlyCategories/${record.id}`,
        "PATCH",
        {
          totalBudget,
          balence: remaining,
        }
      );
    } catch {
      // Best effort sync; ignore failures so the UI can still render.
    }
  }

  return {
    record: {
      ...record,
      totalBudget,
      balence: remaining,
    },
    totalBudget,
    spent,
    remaining,
  };
};

const fetchMonthlyBudgetRecord = async (
  userId: string | number,
  monthKey: string
): Promise<MonthlyBudgetRecord | null> => {
  const userQuery = encodeURIComponent(String(userId));
  const monthQuery = encodeURIComponent(monthKey);

  const records = await apiRequest<MonthlyBudgetRecord[]>(
    `monthlyCategories?userId=${userQuery}&month_like=${monthQuery}`,
    "GET"
  );

  if (records.length === 0) {
    return null;
  }

  const storedMonth = toStoredMonth(monthKey);
  const exactMatch = records.find(
    (item) => item.month === storedMonth || item.month?.startsWith(monthKey)
  );

  return exactMatch ?? records[0];
};

export const getMonthlyBudgetSummary = async (
  userId: string | number,
  monthKey: string
): Promise<MonthlyBudgetSummary> => {
  if (!monthKey) {
    return {
      record: null,
      totalBudget: 0,
      spent: 0,
      remaining: 0,
    };
  }

  const normalizedMonth = toMonthKey(monthKey);
  const record = await fetchMonthlyBudgetRecord(userId, normalizedMonth);
  return normalizeSummary(record);
};

export const saveMonthlyBudget = async ({
  userId,
  monthKey,
  totalBudget,
  existingId = null,
}: SaveMonthlyBudgetPayload): Promise<MonthlyBudgetSummary> => {
  const normalizedMonth = toMonthKey(monthKey);
  const storedMonth = toStoredMonth(normalizedMonth);

  let record: MonthlyBudgetRecord;

  if (existingId !== null && existingId !== undefined) {
    record = await apiRequest<MonthlyBudgetRecord>(
      `monthlyCategories/${existingId}`,
      "PATCH",
      {
        userId,
        month: storedMonth,
        totalBudget,
        balence: totalBudget,
      }
    );
  } else {
    record = await apiRequest<MonthlyBudgetRecord>(
      "monthlyCategories",
      "POST",
      {
        userId,
        month: storedMonth,
        totalBudget,
        balence: totalBudget,
        categories: [],
      }
    );
  }

  // After saving, recalculate the balance based on existing transactions.
  const spent = await fetchTransactionsTotal(record.id);
  const remaining = Math.max(totalBudget - spent, 0);

  if (record.balence !== remaining) {
    try {
      record = await apiRequest<MonthlyBudgetRecord>(
        `monthlyCategories/${record.id}`,
        "PATCH",
        {
          balence: remaining,
        }
      );
    } catch {
      record = {
        ...record,
        balence: remaining,
      };
    }
  }

  return {
    record: {
      ...record,
      totalBudget,
      balence: remaining,
    },
    totalBudget,
    spent,
    remaining,
  };
};

export default {
  getMonthlyBudgetSummary,
  saveMonthlyBudget,
};
