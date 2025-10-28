import type { MonthlyBudgetSummary } from '../components/features/user/Information/services/monthlyBudgetService';

const BUDGET_MONTH_KEY_PREFIX = 'qltc.selectedBudgetMonth';
const BUDGET_SUMMARY_KEY_PREFIX = 'qltc.monthlyBudgetSummary';
const BUDGET_EVENT_NAME = 'qltc:budget-summary-change';

export type BudgetEventDetail = {
  month: string;
  summary: MonthlyBudgetSummary | null;
  source?: string;
  userId?: string | number | null;
};

const hasBrowserStorage = () =>
  typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';

const resolveUserKey = (userId?: string | number | null) => {
  if (userId === null || userId === undefined) {
    return 'default';
  }
  return String(userId);
};

const monthStorageKey = (userId?: string | number | null) =>
  `${BUDGET_MONTH_KEY_PREFIX}.${resolveUserKey(userId)}`;

const summaryStorageKey = (month: string, userId?: string | number | null) =>
  `${BUDGET_SUMMARY_KEY_PREFIX}.${resolveUserKey(userId)}.${month}`;

export const getStoredBudgetMonth = (userId?: string | number | null): string | null => {
  if (!hasBrowserStorage()) {
    return null;
  }
  return window.localStorage.getItem(monthStorageKey(userId));
};

export const setStoredBudgetMonth = (month: string, userId?: string | number | null) => {
  if (!hasBrowserStorage()) {
    return;
  }
  window.localStorage.setItem(monthStorageKey(userId), month);
};

export const getStoredBudgetSummary = (
  month: string,
  userId?: string | number | null
): MonthlyBudgetSummary | null => {
  if (!hasBrowserStorage()) {
    return null;
  }

  const rawValue = window.localStorage.getItem(summaryStorageKey(month, userId));

  if (!rawValue) {
    return null;
  }

  try {
    return JSON.parse(rawValue) as MonthlyBudgetSummary;
  } catch {
    return null;
  }
};

export const setStoredBudgetSummary = (
  month: string,
  summary: MonthlyBudgetSummary,
  userId?: string | number | null
) => {
  if (!hasBrowserStorage()) {
    return;
  }
  window.localStorage.setItem(summaryStorageKey(month, userId), JSON.stringify(summary));
};

export const clearStoredBudgetSummary = (month: string, userId?: string | number | null) => {
  if (!hasBrowserStorage()) {
    return;
  }
  window.localStorage.removeItem(summaryStorageKey(month, userId));
};

export const broadcastBudgetEvent = (detail: BudgetEventDetail) => {
  if (!hasBrowserStorage()) {
    return;
  }
  window.dispatchEvent(new CustomEvent<BudgetEventDetail>(BUDGET_EVENT_NAME, { detail }));
};

export const subscribeBudgetEvent = (
  listener: (detail: BudgetEventDetail) => void
): (() => void) => {
  if (!hasBrowserStorage()) {
    return () => {};
  }

  const handler = (event: Event) => {
    if (!(event instanceof CustomEvent)) {
      return;
    }

    listener(event.detail as BudgetEventDetail);
  };

  window.addEventListener(BUDGET_EVENT_NAME, handler as EventListener);

  return () => {
    window.removeEventListener(BUDGET_EVENT_NAME, handler as EventListener);
  };
};

export const getBudgetEventName = () => BUDGET_EVENT_NAME;

export default {
  getStoredBudgetMonth,
  setStoredBudgetMonth,
  getStoredBudgetSummary,
  setStoredBudgetSummary,
  clearStoredBudgetSummary,
  broadcastBudgetEvent,
  subscribeBudgetEvent,
  getBudgetEventName,
};
