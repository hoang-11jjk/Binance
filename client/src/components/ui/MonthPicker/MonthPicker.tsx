import { useState, useRef, useEffect } from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';

type MonthPickerProps = {
  value: string; // Format: "YYYY-MM"
  onChange: (value: string) => void;
  disabled?: boolean;
  className?: string;
};

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const MONTHS_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];

export default function MonthPicker({ value, onChange, disabled = false, className = '' }: MonthPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [viewYear, setViewYear] = useState<number>(new Date().getFullYear());
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Parse current value
  const [selectedYear, selectedMonth] = value.split('-').map(Number);

  useEffect(() => {
    if (selectedYear) {
      setViewYear(selectedYear);
    }
  }, [selectedYear]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  const handleMonthSelect = (monthIndex: number) => {
    const month = String(monthIndex + 1).padStart(2, '0');
    onChange(`${viewYear}-${month}`);
    setIsOpen(false);
  };

  const handlePrevYear = () => {
    setViewYear((prev) => prev - 1);
  };

  const handleNextYear = () => {
    setViewYear((prev) => prev + 1);
  };

  const formattedDisplay = selectedYear && selectedMonth
    ? `${MONTHS[selectedMonth - 1]} ${selectedYear}`
    : 'Select Month';

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-lg border border-yellow-500/30 bg-gray-800/60 text-gray-200 transition-all hover:bg-gray-800 hover:border-yellow-500/50 focus:outline-none focus:ring-2 focus:ring-yellow-500/50 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <span className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-yellow-500" />
          <span className="font-medium">{formattedDisplay}</span>
        </span>
        <ChevronLeft
          className={`h-4 w-4 text-gray-400 transition-transform duration-200 ${
            isOpen ? 'rotate-90' : '-rotate-90'
          }`}
        />
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute z-50 mt-2 w-full min-w-[320px] rounded-xl border border-yellow-500/30 bg-[#0b0f1a]/98 shadow-2xl shadow-black/50 backdrop-blur-md animate-in fade-in slide-in-from-top-2 duration-200">
          {/* Year Navigator */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-800">
            <button
              type="button"
              onClick={handlePrevYear}
              className="p-2 rounded-lg text-gray-400 hover:bg-gray-800 hover:text-yellow-500 transition-colors"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <span className="text-lg font-bold text-yellow-500">{viewYear}</span>
            <button
              type="button"
              onClick={handleNextYear}
              className="p-2 rounded-lg text-gray-400 hover:bg-gray-800 hover:text-yellow-500 transition-colors"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          {/* Month Grid */}
          <div className="grid grid-cols-3 gap-2 p-4">
            {MONTHS_SHORT.map((month, index) => {
              const isSelected = selectedYear === viewYear && selectedMonth === index + 1;
              const isCurrent = new Date().getFullYear() === viewYear && new Date().getMonth() === index;

              return (
                <button
                  key={month}
                  type="button"
                  onClick={() => handleMonthSelect(index)}
                  className={`
                    px-4 py-3 rounded-lg font-medium text-sm transition-all
                    ${
                      isSelected
                        ? 'bg-yellow-500 text-gray-900 shadow-lg shadow-yellow-500/30'
                        : isCurrent
                        ? 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/30'
                        : 'bg-gray-800/40 text-gray-300 hover:bg-gray-800 hover:text-yellow-500'
                    }
                  `}
                >
                  {month}
                </button>
              );
            })}
          </div>

          {/* Footer */}
          <div className="px-4 py-3 border-t border-gray-800 flex justify-between items-center">
            <button
              type="button"
              onClick={() => {
                const now = new Date();
                const month = String(now.getMonth() + 1).padStart(2, '0');
                const year = now.getFullYear();
                onChange(`${year}-${month}`);
                setIsOpen(false);
              }}
              className="text-sm text-gray-400 hover:text-yellow-500 transition-colors"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-sm px-3 py-1.5 rounded-md bg-gray-800 text-gray-300 hover:bg-gray-700 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
