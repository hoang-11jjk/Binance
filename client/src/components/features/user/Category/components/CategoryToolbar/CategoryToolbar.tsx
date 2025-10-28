import type { CategoryRecord } from '../../services/monthlyCategoryService';

const numberFormatter = new Intl.NumberFormat('vi-VN');
const sanitizeDigits = (value: string) => value.replace(/[^\d]/g, '');

type CategoryToolbarProps = {
  categories: CategoryRecord[];
  disabled?: boolean;
  isLoading?: boolean;
  isSaving?: boolean;
  isEditing?: boolean;
  selectedCategoryId: string;
  budgetValue: string;
  onSelectCategory: (categoryId: string) => void;
  onBudgetChange: (value: string) => void;
  onSubmit: () => void;
  onCancelEdit?: () => void;
};

const CategoryToolbar = ({
  categories,
  disabled = false,
  isLoading = false,
  isSaving = false,
  isEditing = false,
  selectedCategoryId,
  budgetValue,
  onSelectCategory,
  onBudgetChange,
  onSubmit,
  onCancelEdit,
}: CategoryToolbarProps) => {
  const formattedBudget = budgetValue ? numberFormatter.format(Number(budgetValue)) : '';

  const placeholder = isLoading
    ? 'Dang tai danh muc...'
    : categories.length > 0
    ? 'Chon danh muc'
    : 'Khong co danh muc';

  const disableInputs = disabled || categories.length === 0;
  const disableButton =
    disableInputs ||
    isSaving ||
    !selectedCategoryId ||
    !budgetValue ||
    Number(budgetValue) <= 0;

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="relative">
        <select
          className="h-11 w-72 rounded-xl border border-slate-300 bg-white px-4 pr-10 text-slate-700 shadow-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:bg-slate-100"
          value={selectedCategoryId}
          onChange={(event) => onSelectCategory(event.target.value)}
          disabled={disableInputs}
        >
          <option value="">{placeholder}</option>
          {categories.map((category) => (
            <option key={category.id} value={String(category.id)}>
              {category.name}
            </option>
          ))}
        </select>
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
          v
        </span>
      </div>

      <input
        className="h-11 w-72 rounded-xl border border-slate-300 bg-white px-4 text-slate-700 shadow-sm placeholder-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:bg-slate-100"
        placeholder="Gioi han (VND)"
        value={formattedBudget}
        onChange={(event) => onBudgetChange(sanitizeDigits(event.target.value))}
        disabled={disableInputs}
        inputMode="numeric"
      />

      <button
        type="button"
        onClick={onSubmit}
        disabled={disableButton}
        className="h-11 rounded-xl bg-indigo-600 px-5 text-white font-medium hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isSaving ? (isEditing ? 'Dang cap nhat...' : 'Dang them...') : isEditing ? 'Cap nhat' : 'Them danh muc'}
      </button>

      {isEditing && onCancelEdit && (
        <button
          type="button"
          onClick={onCancelEdit}
          className="h-11 rounded-xl border border-slate-300 px-4 text-slate-600 hover:bg-slate-100 disabled:opacity-60"
          disabled={isSaving}
        >
          Huy
        </button>
      )}
    </div>
  );
};

export default CategoryToolbar;
