import { useEffect, useRef, useState } from 'react';
import { useAppSelector } from '../../../../hooks/useRedux';
import {
  getMonthlyBudgetSummary,
  type MonthlyBudgetSummary,
} from '../../../features/user/Information/services/monthlyBudgetService';
import {
  broadcastBudgetEvent,
  getStoredBudgetMonth,
  getStoredBudgetSummary,
  setStoredBudgetMonth,
  setStoredBudgetSummary,
  subscribeBudgetEvent,
  type BudgetEventDetail,
} from '../../../../utils/budgetStorage';
import MonthPicker from '../../../ui/MonthPicker/MonthPicker';

const currencyFormatter = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
});

const defaultSummary: MonthlyBudgetSummary = {
  record: null,
  totalBudget: 0,
  spent: 0,
  remaining: 0,
};

const getCurrentMonthKey = () => new Date().toISOString().slice(0, 7);
const toMonthKey = (value: string) =>
  value?.trim().length >= 7 ? value.trim().slice(0, 7) : value.trim();

type ChangeSource = 'set-budget' | 'budget-cards' | 'external' | null;

const BudgetCards = () => {
  const user = useAppSelector((state) => state.userAuth.user);

  const [selectedMonth, setSelectedMonth] = useState<string>(getCurrentMonthKey());
  const [summary, setSummary] = useState<MonthlyBudgetSummary>(defaultSummary);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const selectedMonthRef = useRef<string>(selectedMonth);
  const changeSourceRef = useRef<ChangeSource>(null);

  useEffect(() => {
    if (!user) {
      setSummary(defaultSummary);
      setSelectedMonth(getCurrentMonthKey());
      setFetchError(null);
      changeSourceRef.current = null;
      return;
    }

    const storedMonth = getStoredBudgetMonth(user.id) ?? getCurrentMonthKey();
    const storedSummary = getStoredBudgetSummary(storedMonth, user.id) ?? defaultSummary;

    selectedMonthRef.current = storedMonth;
    setSelectedMonth(storedMonth);
    setSummary(storedSummary);
    setFetchError(null);
    changeSourceRef.current = null;
  }, [user, user?.id]);

  useEffect(() => {
    selectedMonthRef.current = selectedMonth;
  }, [selectedMonth]);

  useEffect(() => {
    const userId = user?.id;
    if (userId === null || userId === undefined) {
      return;
    }

    let isMounted = true;
    const currentSource = changeSourceRef.current;

    const fetchSummary = async () => {
      setFetchError(null);

      try {
        const nextSummary = await getMonthlyBudgetSummary(userId, selectedMonth);

        if (!isMounted) {
          return;
        }

        setSummary(nextSummary);
        setStoredBudgetMonth(selectedMonth, userId);
        setStoredBudgetSummary(selectedMonth, nextSummary, userId);

        if (currentSource === 'budget-cards') {
          broadcastBudgetEvent({
            source: 'budget-cards',
            month: selectedMonth,
            summary: nextSummary,
            userId,
          });
        }
      } catch (error) {
        if (!isMounted) {
          return;
        }

        const fallbackSummary =
          getStoredBudgetSummary(selectedMonth, userId) ?? defaultSummary;
        setSummary(fallbackSummary);

        const message =
          error instanceof Error
            ? error.message
            : 'Khong the tai du lieu ngan sach. Vui long thu lai.';
        setFetchError(message);
      } finally {
        if (isMounted) {
          changeSourceRef.current = null;
        }
      }
    };

    void fetchSummary();

    return () => {
      isMounted = false;
    };
  }, [selectedMonth, user?.id]);

  useEffect(() => {
    const unsubscribe = subscribeBudgetEvent((detail: BudgetEventDetail) => {
      if (!detail || detail.source === 'budget-cards') {
        return;
      }

      const currentUserId = user?.id ?? null;
      const detailUserId =
        detail.userId === undefined || detail.userId === null ? null : String(detail.userId);

      if (
        detailUserId !== null &&
        (currentUserId === null || String(currentUserId) !== detailUserId)
      ) {
        return;
      }

      const incomingMonth = toMonthKey(detail.month);

      if (detail.summary && incomingMonth) {
        setSummary(detail.summary);
        setStoredBudgetSummary(incomingMonth, detail.summary, currentUserId);
      }

      if (incomingMonth && incomingMonth !== selectedMonthRef.current) {
        changeSourceRef.current = (detail.source as ChangeSource) ?? 'external';
        setStoredBudgetMonth(incomingMonth, currentUserId);
        setSelectedMonth(incomingMonth);
      }

      setFetchError(null);
    });

    return unsubscribe;
  }, [user?.id]);

  const handleMonthChange = (value: string) => {
    const monthKey = toMonthKey(value);

    if (!monthKey || monthKey === selectedMonthRef.current) {
      return;
    }

    changeSourceRef.current = 'budget-cards';
    setSelectedMonth(monthKey);
    setFetchError(null);
  };

  const remainingValue = summary.remaining ?? 0;
  const formattedAbsRemaining = currencyFormatter.format(Math.abs(remainingValue));
  const signPrefix = remainingValue > 0 ? '+' : remainingValue < 0 ? '-' : '';
  const formattedRemaining = signPrefix
    ? `${signPrefix} ${formattedAbsRemaining}`
    : formattedAbsRemaining;
  const remainingColorClass =
    remainingValue > 0 ? 'text-green-400' : remainingValue < 0 ? 'text-red-400' : 'text-yellow-500';

  return (
    <section className="space-y-4">
      <div className="rounded-xl bg-[#0b0f1a]/90 border border-yellow-500/20 p-6 shadow-lg ring-1 ring-yellow-500/10 text-center backdrop-blur-sm">
        <p className="mb-3 text-gray-300 text-sm font-medium tracking-wide">So tien con lai</p>
        <span className={`text-2xl font-bold ${remainingColorClass}`}>
          {formattedRemaining}
        </span>
      </div>

      <div className="rounded-xl bg-[#0b0f1a]/90 border border-yellow-500/20 p-6 shadow-lg ring-1 ring-yellow-500/10 backdrop-blur-sm">
        <div className="flex items-center justify-center gap-2 mb-4">
          <span className="text-gray-300 text-sm font-medium tracking-wide">Chon thang</span>
        </div>
        <MonthPicker
          value={selectedMonth}
          onChange={handleMonthChange}
          className="max-w-xs mx-auto"
        />
        {fetchError && (
          <p className="mt-3 text-sm text-red-400 text-center" role="alert">
            {fetchError}
          </p>
        )}
      </div>
    </section>
  );
};

export default BudgetCards;
