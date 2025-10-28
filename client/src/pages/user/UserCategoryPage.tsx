import { useEffect, useRef, useState } from 'react';
import CategoryToolbar from '../../components/features/user/Category/components/CategoryToolbar/CategoryToolbar';
import CategoryCard from '../../components/features/user/Category/components/CategoryCard/CategoryCard';
import { useAppSelector } from '../../hooks/useRedux';
import {
  listCategories,
  getMonthlyCategoryRecord,
  mapRecordToBudgets,
  saveCategoryEntry,
  type CategoryRecord,
  type CategoryBudget,
} from '../../components/features/user/Category/services/monthlyCategoryService';
import {
  getStoredBudgetMonth,
  subscribeBudgetEvent,
  type BudgetEventDetail,
} from '../../utils/budgetStorage';

const getCurrentMonthKey = () => new Date().toISOString().slice(0, 7);
const toMonthKey = (value?: string | null) => {
  if (!value) {
    return '';
  }
  const trimmed = value.trim();
  return trimmed.length >= 7 ? trimmed.slice(0, 7) : trimmed;
};

const emptyMessage = 'Chua co danh muc nao cho thang nay.';

export default function UserCategoryPage() {
  const user = useAppSelector((state) => state.userAuth.user);

  const [monthKey, setMonthKey] = useState<string>(getCurrentMonthKey());
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [categoryBudgets, setCategoryBudgets] = useState<CategoryBudget[]>([]);
  const [isFetching, setIsFetching] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const monthKeyRef = useRef<string>(monthKey);

  useEffect(() => {
    monthKeyRef.current = monthKey;
  }, [monthKey]);

  useEffect(() => {
    if (!user) {
      setCategories([]);
      setCategoryBudgets([]);
      setErrorMessage(null);
      return;
    }

    const storedMonth = getStoredBudgetMonth(user.id);
    const resolvedMonth = toMonthKey(storedMonth) || getCurrentMonthKey();

    monthKeyRef.current = resolvedMonth;
    setMonthKey(resolvedMonth);
  }, [user, user?.id]);

  useEffect(() => {
    if (!user) {
      return;
    }

    let isMounted = true;

    const fetchData = async () => {
      setIsFetching(true);
      try {
        const [categoryList, record] = await Promise.all([
          listCategories(),
          getMonthlyCategoryRecord(user.id, monthKey),
        ]);

        if (!isMounted) {
          return;
        }

        setCategories(categoryList);
        setCategoryBudgets(mapRecordToBudgets(record, categoryList));
        setErrorMessage(null);
      } catch (error) {
        if (!isMounted) {
          return;
        }

        const message =
          error instanceof Error
            ? error.message
            : 'Khong the tai danh muc. Vui long thu lai.';
        setCategories([]);
        setCategoryBudgets([]);
        setErrorMessage(message);
      } finally {
        if (isMounted) {
          setIsFetching(false);
        }
      }
    };

    void fetchData();

    return () => {
      isMounted = false;
    };
  }, [user, user?.id, monthKey]);

  useEffect(() => {
    if (!user) {
      return;
    }

    const unsubscribe = subscribeBudgetEvent((detail: BudgetEventDetail) => {
      const currentUserId =
        user.id === undefined || user.id === null ? null : String(user.id);
      const detailUserId =
        detail.userId === undefined || detail.userId === null ? null : String(detail.userId);

      if (detailUserId !== null && currentUserId !== null && detailUserId !== currentUserId) {
        return;
      }

      const incomingMonth = toMonthKey(detail.month);

      if (incomingMonth && incomingMonth !== monthKeyRef.current) {
        monthKeyRef.current = incomingMonth;
        setMonthKey(incomingMonth);
      }
    });

    return unsubscribe;
  }, [user]);

  const handleAddCategory = async (categoryId: string, budget: number) => {
    if (!user) {
      throw new Error('Vui long dang nhap de them danh muc.');
    }

    if (!monthKey) {
      throw new Error('Khong the xac dinh thang hien tai.');
    }

    if (!categoryId) {
      throw new Error('Vui long chon danh muc truoc khi them.');
    }

    if (categories.length === 0) {
      throw new Error('Khong co danh muc hop le de them.');
    }

    try {
      setIsSaving(true);
      const updatedRecord = await saveCategoryEntry({
        userId: user.id,
        monthKey,
        categoryId,
        budget,
      });
      setCategoryBudgets(mapRecordToBudgets(updatedRecord, categories));
      setErrorMessage(null);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Khong the luu danh muc. Vui long thu lai.';
      setErrorMessage(message);
      throw new Error(message);
    } finally {
      setIsSaving(false);
    }
  };

  if (!user) {
    return (
      <section className="rounded-2xl bg-white p-5 shadow-md">
        <p className="text-sm text-slate-600">Vui long dang nhap de quan ly danh muc chi tieu.</p>
      </section>
    );
  }

  const shouldDisableToolbar = isFetching || isSaving || categories.length === 0;

  const renderContent = () => {
    if (isFetching && categoryBudgets.length === 0) {
      return <p className="text-sm text-slate-500">Dang tai danh muc...</p>;
    }

    if (categoryBudgets.length === 0) {
      return <p className="text-sm text-slate-500">{emptyMessage}</p>;
    }

    return (
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {categoryBudgets.map((item) => (
          <CategoryCard
            key={`${item.monthlyCategoryId}-${item.id}`}
            name={item.name}
            budget={item.budget}
          />
        ))}
      </div>
    );
  };

  return (
    <section className="rounded-2xl bg-white p-5 shadow-md">
      <div className="mb-4 flex items-center gap-2">
        <span className="text-slate-500 text-sm">*</span>
        <h2 className="text-2xl font-semibold text-slate-900">
          Quan ly danh muc (Theo thang)
        </h2>
      </div>

      <CategoryToolbar
        categories={categories}
        disabled={shouldDisableToolbar}
        isLoading={isFetching}
        isSaving={isSaving}
        onAddCategory={handleAddCategory}
      />

      {errorMessage && (
        <p className="mt-3 text-sm text-red-600" role="alert">
          {errorMessage}
        </p>
      )}

      <div className="mt-6">{renderContent()}</div>
    </section>
  );
}
