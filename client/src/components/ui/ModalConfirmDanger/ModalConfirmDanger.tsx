type ModalConfirmDangerProps = {
  open: boolean;
  title?: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  isProcessing?: boolean;
  onConfirm: () => void | Promise<void>;
  onCancel: () => void | Promise<void>;
};

const ModalConfirmDanger = ({
  open,
  title = 'Confirm action',
  description,
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  isProcessing = false,
  onConfirm,
  onCancel,
}: ModalConfirmDangerProps) => {
  if (!open) {
    return null;
  }

  const handleCancel = () => {
    if (isProcessing) {
      return;
    }
    void onCancel();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-confirm-danger-title"
    >
      <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl">
        <h2
          id="modal-confirm-danger-title"
          className="mb-2 text-lg font-semibold text-slate-800"
        >
          {title}
        </h2>

        <p className="mb-6 text-sm text-slate-600">{description}</p>

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={handleCancel}
            className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isProcessing}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={() => {
              if (!isProcessing) {
                void onConfirm();
              }
            }}
            className="rounded-md bg-rose-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isProcessing}
          >
            {isProcessing ? 'Deleting...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModalConfirmDanger;
