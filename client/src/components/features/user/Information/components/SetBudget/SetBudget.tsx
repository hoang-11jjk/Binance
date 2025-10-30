import { useEffect, useRef, useState, type FormEvent } from 'react';
import NormalInput from '../../../../../ui/Input/NormalInput';
import { useAppSelector } from '../../../../../../hooks/useRedux';
import {
  getMonthlyBudgetSummary,
  saveMonthlyBudget,
  type MonthlyBudgetSummary,
} from '../../services/monthlyBudgetService';
import {
  broadcastBudgetEvent,
  getStoredBudgetMonth,
  getStoredBudgetSummary,
  setStoredBudgetMonth,
  setStoredBudgetSummary,
  subscribeBudgetEvent,
  type BudgetEventDetail,
} from '../../../../../../utils/budgetStorage';

const numberFormatter = new Intl.NumberFormat('vi-VN');

const defaultSummary: MonthlyBudgetSummary = {
  record: null,
  totalBudget: 0,
  spent: 0,
  remaining: 0,
};

const getCurrentMonthKey = () => new Date().toISOString().slice(0, 7);
const sanitizeDigits = (value: string) => value.replace(/[^\d]/g, '');
const formatNumberInput = (digitsValue: string) =>
  digitsValue ? numberFormatter.format(Number(digitsValue)) : '';
const toMonthKey = (value: string) =>
  value?.trim().length >= 7 ? value.trim().slice(0, 7) : value.trim();

type ChangeSource = 'set-budget' | 'budget-cards' | 'external' | null;

const SetBudget = () => {
  const user = useAppSelector((state) => state.userAuth.user);

  const [selectedMonth, setSelectedMonth] = useState<string>(getCurrentMonthKey());
  const [budgetInput, setBudgetInput] = useState<string>('');
  const [, setSummary] = useState<MonthlyBudgetSummary>(defaultSummary);
  const [existingRecordId, setExistingRecordId] = useState<string | number | null>(null);
  const [isFetching, setIsFetching] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  const selectedMonthRef = useRef<string>(selectedMonth);
  const changeSourceRef = useRef<ChangeSource>(null);

  useEffect(() => {
    selectedMonthRef.current = selectedMonth;
  }, [selectedMonth]);

  useEffect(() => {
    if (!user) {
      setSummary(defaultSummary);
      setExistingRecordId(null);
      setBudgetInput('');
      return;
    }

    const storedMonth = getStoredBudgetMonth(user.id) ?? getCurrentMonthKey();
    const storedSummary = getStoredBudgetSummary(storedMonth, user.id) ?? defaultSummary;

    selectedMonthRef.current = storedMonth;
    setSelectedMonth(storedMonth);
    setSummary(storedSummary);
    setExistingRecordId(storedSummary.record?.id ?? null);
    setBudgetInput(
      storedSummary.totalBudget > 0 ? Math.round(storedSummary.totalBudget).toString() : ''
    );
    changeSourceRef.current = null;
  }, [user, user?.id]);

  useEffect(() => {
    const userId = user?.id;
    if (userId === null || userId === undefined) {
      return;
    }

    let isMounted = true;
    const currentSource = changeSourceRef.current;

    const fetchSummary = async () => {
      setIsFetching(true);

      try {
        const nextSummary = await getMonthlyBudgetSummary(userId, selectedMonth);

        if (!isMounted) {
          return;
        }

        setSummary(nextSummary);
        setExistingRecordId(nextSummary.record?.id ?? null);
        setBudgetInput(
          nextSummary.totalBudget > 0 ? Math.round(nextSummary.totalBudget).toString() : ''
        );

        setStoredBudgetMonth(selectedMonth, userId);
        setStoredBudgetSummary(selectedMonth, nextSummary, userId);

        if (currentSource === 'set-budget') {
          broadcastBudgetEvent({
            source: 'set-budget',
            month: selectedMonth,
            summary: nextSummary,
            userId,
          });
        }
      } catch (error) {
        if (!isMounted) {
          return;
        }

        const message =
          error instanceof Error
            ? error.message
            : 'Khong the tai du lieu ngan sach. Vui long thu lai.';
        window.alert(message);

        setSummary(defaultSummary);
        setExistingRecordId(null);
        setBudgetInput('');
      } finally {
        if (isMounted) {
          setIsFetching(false);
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
      if (!detail || detail.source === 'set-budget') {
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
        setExistingRecordId(detail.summary.record?.id ?? null);
        setBudgetInput(
          detail.summary.totalBudget > 0
            ? Math.round(detail.summary.totalBudget).toString()
            : ''
        );

        setStoredBudgetMonth(incomingMonth, currentUserId);
        setStoredBudgetSummary(incomingMonth, detail.summary, currentUserId);
      }

      if (incomingMonth && incomingMonth !== selectedMonthRef.current) {
        const validSources: ChangeSource[] = ['set-budget', 'budget-cards', 'external', null];
        changeSourceRef.current = validSources.includes(detail.source as ChangeSource)
          ? (detail.source as ChangeSource)
          : 'external';
        setSelectedMonth(incomingMonth);
      }
    });

    return unsubscribe;
  }, [user?.id]);

  if (!user) {
    return (
      <div className="rounded-xl bg-[#0b0f1a]/90 p-6 shadow ring-1 ring-yellow-500/10 border border-yellow-500/10">
        <p className="text-sm text-gray-300">
          Vui long dang nhap de thiet lap ngan sach chi tieu.
        </p>
      </div>
    );
  }

  const formattedInputValue = formatNumberInput(budgetInput);
  const disableForm = isFetching || isSaving;
  const handleBudgetChange = (value: string) => {
    const digitsOnly = sanitizeDigits(value);
    setBudgetInput(digitsOnly);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const userId = user.id;
    const digitsOnly = sanitizeDigits(budgetInput);
    const parsedAmount = digitsOnly.length > 0 ? Number(digitsOnly) : NaN;

    if (!digitsOnly || Number.isNaN(parsedAmount) || parsedAmount <= 0) {
      window.alert('Vui long nhap so tien chi tieu cua thang.');
      return;
    }

    try {
      setIsSaving(true);

      const nextSummary = await saveMonthlyBudget({
        userId,
        monthKey: selectedMonth,
        totalBudget: parsedAmount,
        existingId: existingRecordId,
      });

      setSummary(nextSummary);
      setExistingRecordId(nextSummary.record?.id ?? null);
      setBudgetInput(Math.round(nextSummary.totalBudget).toString());

      setStoredBudgetMonth(selectedMonth, userId);
      setStoredBudgetSummary(selectedMonth, nextSummary, userId);
      broadcastBudgetEvent({
        source: 'set-budget',
        month: selectedMonth,
        summary: nextSummary,
        userId,
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Khong the luu ngan sach. Vui long thu lai sau.';
      window.alert(message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="rounded-xl bg-[#0b0f1a]/90 p-6 shadow ring-1 ring-yellow-500/10 border border-yellow-500/10">
      <form onSubmit={handleSubmit}>
        <div className="flex items-center justify-center gap-3">
          <span className="text-gray-300 text-sm">Ngan sach thang:</span>
          <NormalInput
            type="text"
            inputMode="numeric"
            placeholder="VD: 5000000"
            value={formattedInputValue}
            onChange={(event) => handleBudgetChange(event.target.value)}
            disabled={disableForm}
            className="w-48"
          />
          <button
            type="submit"
            disabled={disableForm}
            className="rounded-md bg-yellow-500 px-4 py-2 text-gray-900 font-medium transition hover:bg-yellow-400 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSaving ? 'Dang luu...' : 'Luu'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default SetBudget;
