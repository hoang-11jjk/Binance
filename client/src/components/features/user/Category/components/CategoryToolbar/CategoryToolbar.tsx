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
    ? 'Loading categories...'
    : categories.length > 0
    ? 'Select a category'
    : 'No categories available';

  const disableInputs = disabled || categories.length === 0;
  const disableButton =
    disableInputs ||
    isSaving ||
    !selectedCategoryId ||
    !budgetValue ||
    Number(budgetValue) <= 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
      {/* Category Select */}
      <div className="relative md:col-span-4">
        <select
          className="h-11 w-full rounded-xl border border-gray-700 bg-gray-800/60 px-4 pr-10 text-gray-200 shadow-sm focus:border-yellow-500 focus:ring-2 focus:ring-yellow-500/30 disabled:cursor-not-allowed disabled:opacity-60 transition-all appearance-none"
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
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </span>
      </div>

      {/* Budget Input */}
      <div className="md:col-span-4">
        <NormalInput
          className="h-11 w-full"
          placeholder="Limit (VND)"
          value={formattedBudget}
          onChange={(event: React.ChangeEvent<HTMLInputElement>) => onBudgetChange(sanitizeDigits(event.target.value))}
          disabled={disableInputs}
          inputMode="numeric"
        />
      </div>

      {/* Action Buttons */}
      <div className="md:col-span-4 flex items-center gap-3 justify-end">
        <button
          type="button"
          onClick={onSubmit}
          disabled={disableButton}
          className="h-11 px-6 rounded-xl bg-yellow-500 text-gray-900 font-semibold hover:bg-yellow-400 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 transition-all shadow-lg shadow-yellow-500/20 whitespace-nowrap"
        >
          {isSaving ? (isEditing ? 'Updating...' : 'Adding...') : isEditing ? 'Update' : 'Add category'}
        </button>

        {isEditing && onCancelEdit && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="h-11 px-5 rounded-xl border border-gray-700 text-gray-300 font-medium hover:bg-gray-800 hover:border-gray-600 active:scale-[0.98] disabled:opacity-50 transition-all"
            disabled={isSaving}
          >
            Cancel
          </button>
        )}
      </div>
    </div>
  );
};

export default CategoryToolbar;
