type CategoryCardProps = {
  name: string;
  budget: number;
};

const currencyFormatter = new Intl.NumberFormat('vi-VN');

const CategoryCard = ({ name, budget }: CategoryCardProps) => {
  const normalizedBudget = Number.isFinite(budget) ? Math.max(budget, 0) : 0;
  const formattedBudget = `${currencyFormatter.format(normalizedBudget)} VND`;

  return (
    <div className="relative box-border h-[100px] w-full rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
      <div className="flex h-full items-center gap-4">
        <div className="flex h-[60px] w-[60px] items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
          <span className="text-lg font-semibold leading-none">VN</span>
        </div>

        <div className="min-w-0">
          <p className="truncate text-lg font-semibold text-slate-900">{name}</p>
          <p className="text-sm text-slate-500">{formattedBudget}</p>
        </div>
      </div>
    </div>
  );
};

export default CategoryCard;
