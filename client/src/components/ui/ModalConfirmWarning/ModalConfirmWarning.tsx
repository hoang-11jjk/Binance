import type { FC, ReactNode } from 'react';

type ModalConfirmWarningProps = {
  title?: string;
  description: ReactNode;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirmLoading?: boolean;
};

const ModalConfirmWarning: FC<ModalConfirmWarningProps> = ({
  title = 'Confirm action',
  description,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  onConfirm,
  onCancel,
  confirmLoading = false,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
      <div className="relative w-full max-w-3xl rounded-2xl bg-white p-8 shadow-2xl ring-1 ring-slate-900/5">
        <div className="mb-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-50">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-100">
              <span className="text-xl font-semibold text-amber-600">!</span>
            </div>
          </div>
        </div>

        <h2 className="mb-2 text-2xl font-semibold text-slate-900">{title}</h2>
        <div className="mb-8 text-base text-slate-500">{description}</div>

        <div className="mb-6 border-t border-slate-200" />

        <div className="flex justify-end gap-4">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-slate-300 bg-white px-6 py-3 text-base font-semibold text-slate-800 shadow-sm transition-colors hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-200"
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={confirmLoading}
            className={`rounded-xl bg-amber-500 px-6 py-3 text-base font-semibold text-white shadow-md transition-colors focus:outline-none focus:ring-4 focus:ring-amber-200 ${
              confirmLoading ? 'cursor-not-allowed opacity-70' : 'hover:bg-amber-600'
            }`}
          >
            {confirmLoading ? 'Processing...' : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModalConfirmWarning;
