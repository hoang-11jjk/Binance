import { FileText, Search } from 'lucide-react';
import NormalInput from '@/components/ui/Input/NormalInput';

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
        <FileText className="h-5 w-5 text-gray-200" />
        <h2 className="text-lg font-normal text-gray-200">Lịch sử giao dịch (theo tháng)</h2>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-2">
        {/* Sort Dropdown */}
        <div className="relative">
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
            className="h-[38px] w-[172px] rounded-lg border border-gray-700 bg-gray-800/60 px-4 pr-8 text-sm text-gray-200 appearance-none cursor-pointer transition-colors focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-500/30"
          >
            <option value="date">Sắp xếp theo giá</option>
            <option value="amount">Sắp xếp theo số tiền</option>
            <option value="category">Sắp xếp theo danh mục</option>
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400">
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>

        {/* Search Input */}
        <div className="relative">
          <NormalInput
            type="text"
            placeholder="tìm nội dung"
            value={searchQuery}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => onSearchChange(e.target.value)}
            className="h-[38px] w-40"
          />
        </div>

        {/* Search Button */}
        <button
          type="button"
          className="h-[38px] w-[38px] rounded-lg bg-yellow-500 border border-gray-700 flex items-center justify-center text-gray-900 transition-colors hover:bg-yellow-400"
        >
          <Search className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

export default TableToolbar;
