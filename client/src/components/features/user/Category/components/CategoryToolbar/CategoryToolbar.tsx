import { useState } from "react";
import * as RSelect from "@radix-ui/react-select";
import { ChevronDown, Check } from "lucide-react";
import type { CategoryRecord } from "../../services/monthlyCategoryService";

const numberFormatter = new Intl.NumberFormat("vi-VN");
const sanitizeDigits = (value: string) => value.replace(/[^\d]/g, "");
const parseBudget = (value: string): number => {
  if (!value) return 0;
  const parsed = Number(value);
  return Number.isNaN(parsed) ? 0 : parsed;
};

type CategoryToolbarProps = {
  categories: CategoryRecord[];
  disabled?: boolean;
  isLoading?: boolean;
  isSaving?: boolean;
  onAddCategory: (categoryId: string, budget: number) => Promise<void>;
};

const CategoryToolbar = ({
  categories,
  disabled = false,
  isLoading = false,
  isSaving = false,
  onAddCategory,
}: CategoryToolbarProps) => {
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("");
  const [budgetInput, setBudgetInput] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const handleBudgetChange = (value: string) => {
    setBudgetInput(sanitizeDigits(value));
  };

  const resetForm = () => {
    setSelectedCategoryId("");
    setBudgetInput("");
  };

  const handleAddCategory = async () => {
    const trimmedCategoryId = selectedCategoryId.trim();
    const digitsOnly = budgetInput.trim();
    const parsedBudget = parseBudget(digitsOnly);

    if (!trimmedCategoryId) {
      window.alert("Vui long chon danh muc.");
      return;
    }

    if (!digitsOnly || parsedBudget <= 0) {
      window.alert("Vui long nhap han muc hop le.");
      return;
    }

    try {
      setIsSubmitting(true);
      await onAddCategory(trimmedCategoryId, parsedBudget);
      resetForm();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Khong the them danh muc. Vui long thu lai.";
      window.alert(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const formattedBudget = budgetInput
    ? numberFormatter.format(Number(budgetInput))
    : "";

  const placeholder = isLoading
    ? "Dang tai danh muc..."
    : categories.length > 0
    ? "Chon danh muc"
    : "Khong co danh muc";

  const disableInputs = disabled || categories.length === 0;
  const disableButton = disableInputs || isSaving || isSubmitting;

  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* Select (Radix UI) */}
      <RSelect.Root
        value={selectedCategoryId}
        onValueChange={(val) => setSelectedCategoryId(val)}
        disabled={disableInputs}
      >
        <RSelect.Trigger
          className={`
      group relative inline-flex h-11 w-72 items-center justify-between
      rounded-xl border-2 border-slate-300 bg-white px-4 text-slate-700 shadow-sm
      transition-all duration-300 ease-in-out
      focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 focus:shadow-lg
      hover:border-indigo-400 hover:shadow-md
      disabled:cursor-not-allowed disabled:bg-slate-100 disabled:opacity-60
    `}
        >
          {/* Hiện placeholder khi value === "" */}
          <RSelect.Value placeholder={placeholder} />
          <RSelect.Icon>
            <ChevronDown className="h-5 w-5 text-slate-400 group-hover:text-indigo-500 transition-colors duration-300" />
          </RSelect.Icon>
        </RSelect.Trigger>

        <RSelect.Portal>
          <RSelect.Content
            sideOffset={6}
            className="
        z-50 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl
        animate-in fade-in-0 zoom-in-95 duration-200
      "
          >
            <RSelect.Viewport className="p-1">
              {categories.map((category) => (
                <RSelect.Item
                  key={category.id}
                  value={String(category.id)} // ⚠️ không để value rỗng
                  className="
              relative flex cursor-pointer select-none items-center
              rounded-lg px-4 py-2 text-sm text-slate-700 outline-none
              data-[highlighted]:bg-indigo-50 data-[highlighted]:text-indigo-600
              data-[state=checked]:font-semibold
            "
                >
                  <RSelect.ItemText>{category.name}</RSelect.ItemText>
                  <RSelect.ItemIndicator className="absolute right-3">
                    <Check className="h-4 w-4 text-indigo-600" />
                  </RSelect.ItemIndicator>
                </RSelect.Item>
              ))}
            </RSelect.Viewport>
          </RSelect.Content>
        </RSelect.Portal>
      </RSelect.Root>

      {/* Budget input */}
      <input
        className="h-11 w-72 rounded-xl border-2 border-slate-300 bg-white px-4 text-slate-700 shadow-sm placeholder-slate-400 transition-all duration-300 ease-in-out focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 focus:shadow-lg hover:border-indigo-400 hover:shadow-md disabled:cursor-not-allowed disabled:bg-slate-100 disabled:opacity-60"
        placeholder="Gioi han (VND)"
        value={formattedBudget}
        onChange={(event) => handleBudgetChange(event.target.value)}
        disabled={disableInputs}
        inputMode="numeric"
      />

      {/* Submit button */}
      <button
        type="button"
        onClick={handleAddCategory}
        disabled={disableButton}
        className="h-11 rounded-xl bg-indigo-600 px-5 text-white font-medium shadow-md transition-all duration-300 ease-in-out hover:bg-indigo-700 hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100"
      >
        {isSaving || isSubmitting ? "Dang them..." : "Them danh muc"}
      </button>
    </div>
  );
};

export default CategoryToolbar;
