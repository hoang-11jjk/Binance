import type { CategoryRecord } from '../../services/monthlyCategoryService';
import NormalInput from '@/components/ui/Input/NormalInput';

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
          className="h-11 w-72 rounded-xl border border-gray-700 bg-gray-800/60 px-4 pr-10 text-gray-200 shadow-sm focus:border-yellow-500 focus:ring-2 focus:ring-yellow-500/30 disabled:cursor-not-allowed disabled:opacity-60"
          value={selectedCategoryId}
          onChange={(event) => onSelectCategory(event.target.value)}
          disabled={disableInputs}
        >
          <option value="">{placeholder}</option>
          {categories.map((category) => (
            <option className="bg-gray-900" key={category.id} value={String(category.id)}>
              {category.name}
            </option>
          ))}
        </select>
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
          v
        </span>
      </div>

      <NormalInput
        className="h-11 w-72"
        placeholder="Gioi han (VND)"
        value={formattedBudget}
        onChange={(event: React.ChangeEvent<HTMLInputElement>) => onBudgetChange(sanitizeDigits(event.target.value))}
        disabled={disableInputs}
        inputMode="numeric"
      />

      <button
        type="button"
        onClick={onSubmit}
        disabled={disableButton}
        className="h-11 rounded-xl bg-yellow-500 px-5 text-gray-900 font-medium hover:bg-yellow-400 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isSaving ? (isEditing ? 'Dang cap nhat...' : 'Dang them...') : isEditing ? 'Cap nhat' : 'Them danh muc'}
      </button>

      {isEditing && onCancelEdit && (
        <button
          type="button"
          onClick={onCancelEdit}
          className="h-11 rounded-xl border border-gray-700 px-4 text-gray-300 hover:bg-gray-800 disabled:opacity-60"
          disabled={isSaving}
        >
          Huy
        </button>
      )}
    </div>
  );
};

export default CategoryToolbar;
