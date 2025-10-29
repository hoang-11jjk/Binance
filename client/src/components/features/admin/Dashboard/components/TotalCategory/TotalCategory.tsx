const TotalCategory = () => {
  return (
    <div className="box-border w-[328.32px] h-[91px] bg-white border border-zinc-200 rounded-[10px] px-5 py-4 flex flex-col gap-2">
      <div className="text-xs font-medium text-zinc-500 uppercase tracking-wide">CATEGORY</div>
      <div className="flex items-center justify-between">
        <div className="text-[32px] font-bold text-zinc-900">500</div>
        <div className="flex items-center gap-1 text-sm font-semibold text-red-500">
          + 14%
          <svg
            className="w-4 h-4 rotate-180"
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

export default TotalCategory;
