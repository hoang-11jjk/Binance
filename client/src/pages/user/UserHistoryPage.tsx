import { useCallback, useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../../hooks/useRedux';
import HistoryToolbar from '../../components/features/user/History/components/HistoryToolbar/HistoryToolbar';
import TableToolbar from '../../components/features/user/History/components/Transactions/TableToolbar';
import TransactionTable from '../../components/features/user/History/components/Transactions/TransactionTable';
import Pagination from '../../components/features/user/History/components/Transactions/Pagination';
import type { Transaction } from '../../components/features/user/History/components/Transactions/TableRow';
import {
  listCategories,
  ensureMonthlyCategoryRecord,
  getMonthlyCategoryRecord,
  type CategoryRecord,
  type MonthlyCategoryItem,
} from '../../components/features/user/Category/services/monthlyCategoryService';
import {
  fetchTransactions,
  addTransaction,
  removeTransaction,
  selectTransactions,
  selectIsLoading,
  selectIsSaving,
  selectError,
} from '../../slices/user/transactionSlice';
import {
  getStoredBudgetMonth,
  getStoredBudgetSummary,
  setStoredBudgetMonth,
  setStoredBudgetSummary,
  broadcastBudgetEvent,
  subscribeBudgetEvent,
  type BudgetEventDetail,
} from '../../utils/budgetStorage';
import { getMonthlyBudgetSummary } from '../../components/features/user/Information/services/monthlyBudgetService';
import type { TransactionRecord as TransactionEntity } from '../../components/features/user/History/services/transactionService';
import ModalBudgetWarning from '../../components/ui/ModalBudgetWarning/ModalBudgetWarning';

const ITEMS_PER_PAGE = 5;
const getCurrentMonthKey = () => new Date().toISOString().slice(0, 7);
const toMonthKey = (value?: string | null) => {
  if (!value) {
    return getCurrentMonthKey();
  }
  const trimmed = value.trim();
  if (trimmed.length >= 7) {
    return trimmed.slice(0, 7);
  }
  return trimmed || getCurrentMonthKey();
};

const UserHistoryPage = () => {
  const dispatch = useAppDispatch();

  // Redux state
  const transactions = useAppSelector(selectTransactions);
  const isLoading = useAppSelector(selectIsLoading);
  const isSaving = useAppSelector(selectIsSaving);
  const error = useAppSelector(selectError);
  const user = useAppSelector((state) => state.userAuth.user);

  // Local state
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [isFetchingCategories, setIsFetchingCategories] = useState<boolean>(false);
  const [categoryError, setCategoryError] = useState<string | null>(null);
  const [historyCategories, setHistoryCategories] = useState<Array<{ id: string | number; name: string }>>([]);
  const [isResolvingHistoryCategories, setIsResolvingHistoryCategories] = useState<boolean>(false);
  const [categoryLimits, setCategoryLimits] = useState<Record<string, number>>({});
  const [warningOpen, setWarningOpen] = useState<boolean>(false);
  const [warningText, setWarningText] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('date');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [activeMonth, setActiveMonth] = useState<string>(getCurrentMonthKey());

  // Fetch categories once
  useEffect(() => {
    let isMounted = true;

    const fetchCategories = async () => {
      setIsFetchingCategories(true);
      try {
        const result = await listCategories();
        if (!isMounted) {
          return;
        }
        setCategories(result);
        setCategoryError(null);
      } catch (fetchError) {
        if (!isMounted) {
          return;
        }
        const message =
          fetchError instanceof Error
            ? fetchError.message
            : 'Unable to load categories. Please try again.';
        setCategories([]);
        setCategoryError(message);
        console.error(fetchError);
      } finally {
        if (isMounted) {
          setIsFetchingCategories(false);
        }
      }
    };

    void fetchCategories();

    return () => {
      isMounted = false;
    };
  }, []);

  // Keep the active month aligned with stored preferences when user changes
  useEffect(() => {
    if (!user?.id) {
      setActiveMonth(getCurrentMonthKey());
      return;
    }
    const storedMonth = getStoredBudgetMonth(user.id) ?? getCurrentMonthKey();
    setActiveMonth(storedMonth);
  }, [user?.id]);

  const loadMonthData = useCallback(
    async (userId: string | number, monthKey: string) => {
      const normalizedMonth = toMonthKey(monthKey);
      try {
        const summary = await getMonthlyBudgetSummary(userId, normalizedMonth);
        const monthlyCategoryId = summary.record?.id;

        setStoredBudgetMonth(normalizedMonth, userId);
        setStoredBudgetSummary(normalizedMonth, summary, userId);

        await dispatch(
          fetchTransactions(
            monthlyCategoryId !== undefined && monthlyCategoryId !== null
              ? { monthlyCategoryId }
              : { monthKey: normalizedMonth }
          )
        );

        return summary;
      } catch (loadError) {
        const fallbackSummary = getStoredBudgetSummary(normalizedMonth, userId);
        const monthlyCategoryId = fallbackSummary?.record?.id;

        await dispatch(
          fetchTransactions(
            monthlyCategoryId !== undefined && monthlyCategoryId !== null
              ? { monthlyCategoryId }
              : { monthKey: normalizedMonth }
          )
        );

        throw loadError;
      }
    },
    [dispatch]
  );

  // Fetch transactions whenever active month or user changes
  useEffect(() => {
    if (!user?.id) {
      return;
    }

    let isMounted = true;

    const monthToLoad = toMonthKey(activeMonth);

    const run = async () => {
      try {
        await loadMonthData(user.id, monthToLoad);
      } catch (errorLoading) {
        if (isMounted) {
          console.error(errorLoading);
        }
      }
    };

    void run();

    return () => {
      isMounted = false;
    };
  }, [activeMonth, loadMonthData, user?.id]);

  // Reset pagination when month changes
  useEffect(() => {
    setCurrentPage(1);
  }, [activeMonth]);

  // Resolve allowed categories for the active month (only categories set in Category page for this month)
  useEffect(() => {
    const run = async () => {
      if (!user?.id) {
        setHistoryCategories([]);
        return;
      }
      const monthKey = toMonthKey(activeMonth);
      try {
        setIsResolvingHistoryCategories(true);
        const record = await getMonthlyCategoryRecord(user.id, monthKey);
        if (!record || !Array.isArray(record.categories) || record.categories.length === 0) {
          setHistoryCategories([]);
          return;
        }

        // Build options by joining monthly record items with full categories list for names
        const map = new Map<string, CategoryRecord>();
        categories.forEach((c) => map.set(String(c.id), c));

        const options = record.categories
          .map((item: MonthlyCategoryItem) => {
            const key = String(item.categoryId);
            const cat = map.get(key);
            if (!cat) return null;
            return { id: cat.id, name: cat.name };
          })
          .filter(Boolean) as Array<{ id: string | number; name: string }>;

        setHistoryCategories(options);
        // Build category limit map
        const limitMap: Record<string, number> = {};
        record.categories.forEach((item: MonthlyCategoryItem) => {
          limitMap[String(item.categoryId)] = Number(item.budget ?? 0);
        });
        setCategoryLimits(limitMap);
      } catch (e) {
        // If resolving fails, keep previous allowed list and surface an error once
        setCategoryError(
          e instanceof Error ? e.message : "Unable to load this month's categories."
        );
      } finally {
        setIsResolvingHistoryCategories(false);
      }
    };

    // Trigger when month changes, user changes, or base categories list updates
    void run();
  }, [activeMonth, user?.id, categories]);

  // Listen for budget/month changes from other components
  useEffect(() => {
    if (!user?.id) {
      return;
    }

    const unsubscribe = subscribeBudgetEvent((detail: BudgetEventDetail) => {
      if (!detail) {
        return;
      }

      const currentUserId = String(user.id);
      const detailUserId =
        detail.userId === undefined || detail.userId === null ? null : String(detail.userId);

      if (detailUserId && detailUserId !== currentUserId) {
        return;
      }

      const nextMonth = toMonthKey(detail.month);

      if (nextMonth === activeMonth) {
        void loadMonthData(user.id, nextMonth).catch((eventError) => {
          console.error(eventError);
        });
      } else {
        setActiveMonth(nextMonth);
      }
    });

    return unsubscribe;
  }, [activeMonth, loadMonthData, user?.id]);

  const handleAddExpense = async (categoryId: string, amount: number, note: string) => {
    if (!user?.id) {
      window.alert('Please sign in to add transactions.');
      return;
    }

    // Enforce: expense for a category must not exceed its monthly limit
    const limit = Number(categoryLimits[String(categoryId)] ?? 0);
    if (limit > 0) {
      const spentSoFar = transactions
        .filter((t: TransactionEntity) => String(t.categoryId) === String(categoryId))
        .reduce((sum, t) => sum + Number(t.budget ?? 0), 0);
      const nextSpent = spentSoFar + amount;
      if (nextSpent > limit) {
        const catName =
          historyCategories.find((c) => String(c.id) === String(categoryId))?.name ?? 'Category';
        setWarningText(
          `Category "${catName}" has exceeded the limit: ${nextSpent.toLocaleString('vi-VN')} / ${limit.toLocaleString('vi-VN')} VND.`
        );
        setWarningOpen(true);
        return;
      }
    }

    try {
      const monthKey = toMonthKey(activeMonth);
      const record = await ensureMonthlyCategoryRecord(user.id, monthKey);

      await dispatch(
        addTransaction({
          categoryId,
          amount,
          note: note.trim(),
          monthlyCategoryId: record.id,
        })
      ).unwrap();

      const nextSummary = await getMonthlyBudgetSummary(user.id, monthKey);
      setStoredBudgetMonth(monthKey, user.id);
      setStoredBudgetSummary(monthKey, nextSummary, user.id);
      broadcastBudgetEvent({
        source: 'history',
        month: monthKey,
        summary: nextSummary,
        userId: user.id,
      });

      setCurrentPage(1);
    } catch (addError) {
      const message =
        addError instanceof Error ? addError.message : 'Unable to add transaction.';
      window.alert(message);
    }
  };

  const handleDelete = async (id: string | number) => {
    if (!user?.id) {
      return;
    }

    if (!window.confirm('Are you sure you want to delete this transaction?')) {
      return;
    }

    try {
      await dispatch(removeTransaction(id)).unwrap();

      const monthKey = toMonthKey(activeMonth);
      const nextSummary = await getMonthlyBudgetSummary(user.id, monthKey);
      setStoredBudgetMonth(monthKey, user.id);
      setStoredBudgetSummary(monthKey, nextSummary, user.id);
      broadcastBudgetEvent({
        source: 'history',
        month: monthKey,
        summary: nextSummary,
        userId: user.id,
      });
    } catch (deleteError) {
      const message =
        deleteError instanceof Error ? deleteError.message : 'Unable to delete transaction.';
      window.alert(message);
    }
  };

  const resolveCategoryName = (t: TransactionEntity): string => {
    const fromApi = t.category;
    // If API already provided a readable name, use it
    if (fromApi && isNaN(Number(fromApi))) return fromApi;
    // Fallback: join with categories list (handles string/number id)
    const match = categories.find((c) => String(c.id) === String(t.categoryId));
    return match?.name ?? String(fromApi ?? t.categoryId ?? '');
  };

  const tableTransactions: Transaction[] = transactions.map((t: TransactionEntity, index) => ({
    id: t.id,
    stt: index + 1,
    category: resolveCategoryName(t),
    budget: t.budget,
    note: t.note,
  }));

  const filteredTransactions = tableTransactions.filter(
    (transactionItem) =>
      transactionItem.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      transactionItem.note.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalPages = Math.ceil(filteredTransactions.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedTransactions = filteredTransactions.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  return (
    <section className="">
      {/* History Toolbar */}
      <HistoryToolbar
        categories={historyCategories}
        isLoadingCategories={isFetchingCategories || isResolvingHistoryCategories}
        onAddExpense={handleAddExpense}
        disabled={isSaving}
      />
      {(categoryError || error) && (
        <p className="mt-2 text-sm text-red-400">{categoryError || error}</p>
      )}

      {/* Table Section */}
      <div className="py-3 px-5 mt-6 bg-[#0b0f1a]/90 border border-yellow-500/10 rounded-xl shadow-lg ring-1 ring-yellow-500/10 overflow-hidden">
        <div className="">
          <TableToolbar
            sortBy={sortBy}
            searchQuery={searchQuery}
            onSortChange={setSortBy}
            onSearchChange={setSearchQuery}
          />

          {isLoading ? (
            <div className="py-12 text-center text-gray-400">Loading transactions...</div>
          ) : (
            <TransactionTable transactions={paginatedTransactions} onDelete={handleDelete} />
          )}

          <div className="mt-4 mr-5 flex justify-end">
            {filteredTransactions.length > 0 && (
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />
            )}
          </div>
        </div>
      </div>

      <ModalBudgetWarning
        open={warningOpen}
        description={<p>{warningText}</p>}
        onClose={() => setWarningOpen(false)}
      />
    </section>
  );
};

export default UserHistoryPage;
