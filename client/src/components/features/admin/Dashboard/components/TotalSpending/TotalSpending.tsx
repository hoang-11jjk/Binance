type TotalSpendingProps = {
  value: number;
  change: number;
};

const TotalSpending = ({ value, change }: TotalSpendingProps) => {
  const isPositive = change >= 0;
  const formatVND = (n: number) => n.toLocaleString('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 });
  return (
    <div className="box-border w-[328.32px] h-[91px] bg-card border border-border rounded-[10px] px-5 py-4 flex flex-col gap-2">
      <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide">SPENDING</div>
      <div className="flex items-center justify-between">
        <div className="text-[32px] font-bold text-card-foreground">{formatVND(value)}</div>
        <div className={`flex items-center gap-1 text-sm font-semibold ${isPositive ? 'text-green-500' : 'text-red-500'}`}>
          {isPositive ? '+' : ''} {Math.abs(change)}%
          <svg
            className={`w-4 h-4 ${isPositive ? '' : 'rotate-180'}`}
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="18 15 12 9 6 15" />
          </svg>
        </div>
      </div>
    </div>
  );
};

export default TotalSpending;
