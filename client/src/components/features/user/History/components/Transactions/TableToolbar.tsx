import { FileText, Search } from 'lucide-react';

type TableToolbarProps = {
  sortBy: string;
  searchQuery: string;
  onSortChange: (value: string) => void;
  onSearchChange: (value: string) => void;
};

const TableToolbar = ({ sortBy, searchQuery, onSortChange, onSearchChange }: TableToolbarProps) => {
  return (
    <div className="flex items-center justify-between mb-5">
      {/* Title */}
      <div className="flex items-center gap-2">
        <FileText className="h-5 w-5 text-slate-900" />
        <h2 className="text-lg font-normal text-slate-900">Lịch sử giao dịch (theo tháng)</h2>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-2">
        {/* Sort Dropdown */}
        <div className="relative">
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
            className="h-[38px] w-[172px] rounded-lg border border-[#DEE2E6] bg-[#F9FAFB] px-4 pr-8 text-sm text-[#111827] appearance-none cursor-pointer transition-colors focus:outline-none focus:border-indigo-500"
          >
            <option value="date">Sắp xếp theo giá</option>
            <option value="amount">Sắp xếp theo số tiền</option>
            <option value="category">Sắp xếp theo danh mục</option>
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400">
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>

        {/* Search Input */}
        <div className="relative">
          <input
            type="text"
            placeholder="tìm nội dung"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="h-[38px] w-[160px] rounded-lg border border-[#DEE2E6] bg-[#F9FAFB] px-4 text-sm text-slate-700 placeholder:text-[#9CA3AF] transition-colors focus:outline-none focus:border-indigo-500"
          />
        </div>

        {/* Search Button */}
        <button
          type="button"
          className="h-[38px] w-[38px] rounded-lg bg-[#1D4ED8] border border-[#DEE2E6] flex items-center justify-center text-white transition-colors hover:bg-[#1e40af]"
        >
          <Search className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

export default TableToolbar;
