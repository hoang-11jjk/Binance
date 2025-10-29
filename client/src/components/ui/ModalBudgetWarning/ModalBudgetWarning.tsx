import type { FC, ReactNode } from 'react';

type ModalBudgetWarningProps = {
  open: boolean;
  title?: string;
  description: ReactNode;
  onClose: () => void;
};

const ModalBudgetWarning: FC<ModalBudgetWarningProps> = ({
  open,
  title = 'Cảnh báo tài chính',
  description,
  onClose,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
      <div className="w-full max-w-xl rounded-2xl bg-[#243047] text-white shadow-2xl ring-1 ring-black/10">
        <div className="flex items-start gap-4 p-6">
          <div className="mt-1 flex h-10 w-10 items-center justify-center rounded-full bg-amber-500/20 text-amber-300">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6">
              <path fillRule="evenodd" d="M9.401 1.592a2.25 2.25 0 0 1 3.198 0l9.81 10.054c1.34 1.372.386 3.7-1.6 3.7H1.19c-1.986 0-2.94-2.328-1.6-3.7l9.81-10.054ZM12 8.25a.75.75 0 0 0-.75.75v4.5a.75.75 0 0 0 1.5 0V9a.75.75 0 0 0-.75-.75Zm0 8.25a.937.937 0 1 0 0 1.875A.937.937 0 0 0 12 16.5Z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold">{title}</h3>
            <div className="mt-2 text-sm text-slate-200">{description}</div>
          </div>
        </div>
        <div className="flex justify-end gap-3 border-t border-white/10 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-white/10 px-4 py-2 text-sm font-medium text-white backdrop-blur transition hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-white/30"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModalBudgetWarning;
