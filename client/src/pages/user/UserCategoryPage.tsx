import { useEffect, useRef, useState } from 'react';
import CategoryToolbar from '../../components/features/user/Category/components/CategoryToolbar/CategoryToolbar';
import CategoryCard from '../../components/features/user/Category/components/CategoryCard/CategoryCard';
import ModalConfirmDanger from '../../components/ui/ModalConfirmDanger/ModalConfirmDanger';
import ModalBudgetWarning from '../../components/ui/ModalBudgetWarning/ModalBudgetWarning';
import { useAppSelector } from '../../hooks/useRedux';
import {
  listCategories,
  getMonthlyCategoryRecord,
  mapRecordToBudgets,
  saveCategoryEntry,
  type CategoryRecord,
  type CategoryBudget,
  removeCategoryEntry,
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
  const [monthlyTotalBudget, setMonthlyTotalBudget] = useState<number>(0);
  const [isFetching, setIsFetching] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('');
  const [budgetInput, setBudgetInput] = useState<string>('');
  const [editingEntry, setEditingEntry] = useState<CategoryBudget | null>(null);
  const [pendingDelete, setPendingDelete] = useState<CategoryBudget | null>(null);
  const [warningOpen, setWarningOpen] = useState<boolean>(false);
  const [warningText, setWarningText] = useState<string>('');

  const monthKeyRef = useRef<string>(monthKey);

  useEffect(() => {
    monthKeyRef.current = monthKey;
  }, [monthKey]);

  useEffect(() => {
    if (!user) {
      setCategories([]);
      setCategoryBudgets([]);
      setErrorMessage(null);
      setPendingDelete(null);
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
  setMonthlyTotalBudget(Number(record?.totalBudget ?? 0));
        setErrorMessage(null);
        setEditingEntry(null);
        setSelectedCategoryId('');
        setBudgetInput('');
        setPendingDelete(null);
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

  const handleSubmitCategory = async () => {
    if (!user) {
      window.alert('Vui long dang nhap de them danh muc.');
      return;
    }

    if (!monthKey) {
      window.alert('Khong the xac dinh thang hien tai.');
      return;
    }

    const trimmedCategoryId = selectedCategoryId.trim();
    const digitsOnly = budgetInput.trim();
    const parsedBudget = Number(digitsOnly);

    if (!trimmedCategoryId) {
      window.alert('Vui long chon danh muc.');
      return;
    }

    if (!digitsOnly || Number.isNaN(parsedBudget) || parsedBudget <= 0) {
      window.alert('Vui long nhap han muc hop le.');
      return;
    }

    if (categories.length === 0) {
      window.alert('Khong co danh muc hop le de them.');
      return;
    }

    const originalEntry = editingEntry;

    // Enforce: sum of category budgets cannot exceed monthly total budget (if set)
    const currentSumExcluding = categoryBudgets
      .filter((b) => !(originalEntry && String(b.id) === String(originalEntry.id)))
      .reduce((sum, b) => sum + Number(b.budget ?? 0), 0);
    const nextSum = currentSumExcluding + parsedBudget;
    if (Number(monthlyTotalBudget) > 0 && nextSum > Number(monthlyTotalBudget)) {
      const over = nextSum - Number(monthlyTotalBudget);
      const catName = categories.find((c) => String(c.id) === trimmedCategoryId)?.name ?? 'Danh muc';
      setWarningText(
        `Danh muc "${catName}" se khin tong han muc vuot qua ngan sach thang: ${nextSum.toLocaleString('vi-VN')} / ${Number(monthlyTotalBudget).toLocaleString('vi-VN')} VND (vuot ${over.toLocaleString('vi-VN')} VND).`
      );
      setWarningOpen(true);
      return;
    }

    try {
      setIsSaving(true);

      if (
        originalEntry &&
        String(originalEntry.categoryId) !== trimmedCategoryId &&
        originalEntry.monthlyCategoryId
      ) {
        await removeCategoryEntry(originalEntry.monthlyCategoryId, originalEntry.id);
      }

      const updatedRecord = await saveCategoryEntry({
        userId: user.id,
        monthKey,
        categoryId: trimmedCategoryId,
        budget: parsedBudget,
      });
      setCategoryBudgets(mapRecordToBudgets(updatedRecord, categories));
      setErrorMessage(null);
      setSelectedCategoryId('');
      setBudgetInput('');
      setEditingEntry(null);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Khong the luu danh muc. Vui long thu lai.';
      setErrorMessage(message);
      window.alert(message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleEditCategory = (entry: CategoryBudget) => {
    setSelectedCategoryId(String(entry.categoryId));
    setBudgetInput(Math.round(entry.budget ?? 0).toString());
    setEditingEntry(entry);
  };

  const handleCancelEdit = () => {
    setSelectedCategoryId('');
    setBudgetInput('');
    setEditingEntry(null);
  };

  const handleDeleteCategoryRequest = (entry: CategoryBudget) => {
    setPendingDelete(entry);
  };

  const handleCancelDelete = () => {
    if (isSaving) {
      return;
    }
    setPendingDelete(null);
  };

  const handleConfirmDelete = async () => {
    if (!user || !pendingDelete) {
      return;
    }

    try {
      setIsSaving(true);
      const updatedRecord = await removeCategoryEntry(
        pendingDelete.monthlyCategoryId,
        pendingDelete.id
      );
      setCategoryBudgets(mapRecordToBudgets(updatedRecord, categories));
      setErrorMessage(null);

      if (editingEntry && String(editingEntry.id) === String(pendingDelete.id)) {
        handleCancelEdit();
      }

      setPendingDelete(null);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Khong the xoa danh muc. Vui long thu lai.';
      setErrorMessage(message);
      window.alert(message);
    } finally {
      setIsSaving(false);
    }
  };

  if (!user) {
    return (
      <section className="rounded-2xl bg-[#0b0f1a]/90 border border-yellow-500/10 p-5 shadow-lg ring-1 ring-yellow-500/10">
        <p className="text-sm text-gray-300">Vui long dang nhap de quan ly danh muc chi tieu.</p>
      </section>
    );
  }

  const shouldDisableToolbar = isFetching || isSaving || categories.length === 0;

  const renderContent = () => {
    if (isFetching && categoryBudgets.length === 0) {
      return <p className="text-sm text-gray-400">Dang tai danh muc...</p>;
    }

    if (categoryBudgets.length === 0) {
      return <p className="text-sm text-gray-400">{emptyMessage}</p>;
    }

    return (
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {categoryBudgets.map((item) => (
          <CategoryCard
            key={`${item.monthlyCategoryId}-${item.id}`}
            name={item.name}
            budget={item.budget}
            onEdit={() => handleEditCategory(item)}
            onDelete={() => handleDeleteCategoryRequest(item)}
            disabled={isSaving}
          />
        ))}
      </div>
    );
  };

  return (
    <section className="rounded-2xl bg-[#0b0f1a]/90 border border-yellow-500/10 p-5 shadow-lg ring-1 ring-yellow-500/10">
      <div className="mb-4 flex items-center gap-2">
        <span className="text-yellow-500 text-sm">📊</span>
        <h2 className="text-2xl font-bold text-yellow-500 tracking-wide">
          Quan ly danh muc (Theo thang)
        </h2>
      </div>

      <CategoryToolbar
        categories={categories}
        disabled={shouldDisableToolbar}
        isLoading={isFetching}
        isSaving={isSaving}
        isEditing={editingEntry !== null}
        selectedCategoryId={selectedCategoryId}
        budgetValue={budgetInput}
        onSelectCategory={(value) => setSelectedCategoryId(value)}
        onBudgetChange={(value) => setBudgetInput(value)}
        onSubmit={handleSubmitCategory}
        onCancelEdit={editingEntry ? handleCancelEdit : undefined}
      />

      {errorMessage && (
        <p className="mt-3 text-sm text-red-400" role="alert">
          {errorMessage}
        </p>
      )}

      <div className="mt-6">{renderContent()}</div>

      <ModalConfirmDanger
        open={pendingDelete !== null}
        description={
          pendingDelete
            ? `Ban co chac muon xoa danh muc "${pendingDelete.name}"?`
            : 'Ban co chac muon xoa danh muc nay?'
        }
        confirmLabel="Xoa"
        cancelLabel="Huy"
        isProcessing={isSaving}
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />

      <ModalBudgetWarning
        open={warningOpen}
        description={<p>{warningText}</p>}
        onClose={() => setWarningOpen(false)}
      />
    </section>
  );
}
