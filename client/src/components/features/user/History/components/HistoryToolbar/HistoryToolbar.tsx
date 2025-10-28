import { useEffect, useState } from 'react';

const numberFormatter = new Intl.NumberFormat('vi-VN');
const sanitizeDigits = (value: string) => value.replace(/[^\d]/g, '');

type HistoryCategoryOption = {
  id: string | number;
  name: string;
};

type HistoryToolbarProps = {
  categories?: HistoryCategoryOption[];
  isLoadingCategories?: boolean;
  onAddExpense?: (categoryId: string, amount: number, note: string) => void | Promise<void>;
  disabled?: boolean;
};

const HistoryToolbar = ({
  categories = [],
  isLoadingCategories = false,
  onAddExpense,
  disabled = false,
}: HistoryToolbarProps) => {
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('');
  const [amountInput, setAmountInput] = useState<string>('');
  const [note, setNote] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  useEffect(() => {
    if (categories.length === 0) {
      if (selectedCategoryId !== '') {
        setSelectedCategoryId('');
      }
      return;
    }

    const exists = categories.some(
      (category) => String(category.id) === selectedCategoryId
    );

    if (!exists && selectedCategoryId !== '') {
      setSelectedCategoryId('');
    }
  }, [categories, selectedCategoryId]);

  const handleAmountChange = (value: string) => {
    setAmountInput(sanitizeDigits(value));
  };

  const handleAddExpense = async () => {
    const digitsOnly = amountInput.trim();
    const parsedAmount = digitsOnly ? Number(digitsOnly) : 0;

    if (!selectedCategoryId) {
      window.alert('Vui long chon danh muc chi tieu.');
      return;
    }

    if (!digitsOnly || parsedAmount <= 0) {
      window.alert('Vui long nhap so tien hop le.');
      return;
    }

    try {
      setIsSubmitting(true);
      await onAddExpense?.(selectedCategoryId, parsedAmount, note.trim());
      setAmountInput('');
      setNote('');
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Khong the them chi tieu. Vui long thu lai.';
      window.alert(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const formattedAmount = amountInput ? numberFormatter.format(Number(amountInput)) : '';
  const disableInputs = disabled || isSubmitting;
  const disableCategorySelect =
    disableInputs || isLoadingCategories || categories.length === 0;
  const isAmountValid = amountInput.trim().length > 0 && Number(amountInput) > 0;
  const disableAddButton =
    disableInputs ||
    isLoadingCategories ||
    categories.length === 0 ||
    !selectedCategoryId ||
    !isAmountValid;

  const categoryPlaceholder = isLoadingCategories
    ? 'Dang tai danh muc...'
    : categories.length > 0
    ? 'Chon danh muc'
    : 'Khong co danh muc';

  return (
    <div className="w-full bg-white rounded-xl shadow-[0px_8px_16px_rgba(0,0,0,0.15)] px-6 py-6">
      <div className="flex items-center gap-3">
        {/* Amount Input - Số tiền */}
        <div className="w-[192px]">
          <input
            type="text"
            placeholder="Số tiền"
            value={formattedAmount}
            onChange={(event) => handleAmountChange(event.target.value)}
            disabled={disableInputs}
            className="w-full h-[42px] px-2 bg-white border border-[#DEE2E6] rounded-md text-slate-800 placeholder:text-[#9CA3AF] text-base font-normal transition-all duration-200 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-200 disabled:bg-slate-50 disabled:cursor-not-allowed"
          />
        </div>

        {/* Category Select - Tiền chi tiêu */}
        <div className="w-[180px]">
          <div className="relative">
            <select
              value={selectedCategoryId}
              onChange={(event) => setSelectedCategoryId(event.target.value)}
              disabled={disableCategorySelect}
              className="w-full h-[42px] appearance-none bg-[#EFEFEF] border border-[#DEE2E6] rounded-md px-3 pr-8 text-[#212529] text-base font-normal transition-all duration-200 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-200 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <option value="">{categoryPlaceholder}</option>
              {categories.map((category) => (
                <option key={category.id} value={String(category.id)}>
                  {category.name}
                </option>
              ))}
            </select>
            <span className="pointer-events-none absolute inset-y-0 right-2 flex items-center text-slate-400">
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </span>
          </div>
        </div>

        {/* Note Input - Ghi chú */}
        <div className="flex-1">
          <input
            type="text"
            placeholder="Ghi chú"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            disabled={disableInputs}
            className="w-full h-[42px] px-2 bg-white border border-[#DEE2E6] rounded-md text-slate-800 placeholder:text-[#9CA3AF] text-base font-normal transition-all duration-200 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-200 disabled:bg-slate-50 disabled:cursor-not-allowed"
          />
        </div>

        {/* Add Button - Thêm */}
        <div className="w-[150px]">
          <button
            type="button"
            onClick={handleAddExpense}
            disabled={disableAddButton}
            className="w-full h-[42px] bg-[#6366F1] rounded-md text-white text-base font-normal transition-all duration-200 hover:bg-indigo-700 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isSubmitting ? 'Đang thêm...' : 'Thêm'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default HistoryToolbar;
