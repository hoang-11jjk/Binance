type CategoryCardProps = {
  name: string;
  budget: number;
  onEdit?: () => void;
  onDelete?: () => void;
  disabled?: boolean;
};

const currencyFormatter = new Intl.NumberFormat('vi-VN');

const CategoryCard = ({ name, budget, onEdit, onDelete, disabled = false }: CategoryCardProps) => {
  const normalizedBudget = Number.isFinite(budget) ? Math.max(budget, 0) : 0;
  const formattedBudget = `${currencyFormatter.format(normalizedBudget)} VND`;

  const handleEdit = () => {
    if (!disabled) {
      onEdit?.();
    }
  };

  const handleDelete = () => {
    if (!disabled) {
      onDelete?.();
    }
  };

  return (
    <div className="relative box-border h-[110px] w-full rounded-xl border border-yellow-500/20 bg-[#0b0f1a]/80 px-4 py-3 shadow-lg shadow-black/20 transition-all hover:shadow-xl hover:shadow-yellow-500/10 hover:border-yellow-500/40">
      <div className="flex h-full items-center gap-4 pr-10">
        <div className="flex h-[60px] w-[60px] items-center justify-center rounded-lg bg-yellow-500/10 text-yellow-500 border border-yellow-500/30">
          <span className="text-lg font-semibold leading-none">VN</span>
        </div>

        <div className="min-w-0">
          <p className="truncate text-lg font-semibold text-gray-200">{name}</p>
          <p className="text-sm text-yellow-500">{formattedBudget}</p>
        </div>
      </div>

      <div className="absolute right-2 top-2 flex flex-col items-center gap-2">
        <button
          type="button"
          aria-label="Delete category"
          onClick={handleDelete}
          disabled={disabled || !onDelete}
          className="flex h-7 w-7 items-center justify-center rounded-full border border-gray-700 text-gray-400 transition hover:border-red-500 hover:text-red-500 hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <svg
            viewBox="0 0 16 16"
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <path d="M3 3 L13 13" />
            <path d="M13 3 L3 13" />
          </svg>
        </button>

        <button
          type="button"
          aria-label="Edit category"
          onClick={handleEdit}
          disabled={disabled || !onEdit}
          className="flex h-7 w-7 items-center justify-center rounded-full border border-gray-700 text-gray-400 transition hover:border-yellow-500 hover:text-yellow-500 hover:bg-yellow-500/10 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default CategoryCard;
