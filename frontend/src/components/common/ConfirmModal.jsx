import { FiAlertTriangle, FiX } from 'react-icons/fi';

export default function ConfirmModal({
  open,
  title = 'Are you sure?',
  message = 'This action cannot be undone.',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'error',
  loading = false,
  onConfirm,
  onCancel,
}) {
  if (!open) return null;

  const btnClass =
    variant === 'error'
      ? 'btn-error'
      : variant === 'warning'
      ? 'btn-warning'
      : 'btn-primary';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="bg-base-100 rounded-2xl border border-base-300 shadow-2xl w-full max-w-md p-6 relative animate-in fade-in zoom-in-95 duration-150">
        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          className="btn btn-ghost btn-sm btn-circle absolute top-3 right-3"
          aria-label="Close modal"
        >
          <FiX className="w-4 h-4" />
        </button>

        <div className="flex items-start gap-4">
          <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${variant === 'error' ? 'bg-error/15 text-error' : 'bg-warning/15 text-warning'}`}>
            <FiAlertTriangle className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="font-bold text-lg text-base-content">{title}</h3>
            <p className="mt-1.5 text-sm text-base-content/70 leading-relaxed">
              {message}
            </p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            className="btn btn-ghost btn-sm px-4"
            onClick={onCancel}
            disabled={loading}
          >
            {cancelText}
          </button>
          <button
            type="button"
            className={`btn btn-sm px-4 ${btnClass}`}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading && <span className="loading loading-spinner loading-xs" />}
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
