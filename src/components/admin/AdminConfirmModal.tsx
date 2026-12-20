import { AlertTriangle, X } from 'lucide-react';

interface AdminConfirmModalProps {
  open: boolean;
  title: string;
  description: string;
  warningText?: string | null;
  confirmLabel?: string;
  confirmDisabled?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function AdminConfirmModal({
  open,
  title,
  description,
  warningText,
  confirmLabel = 'Confirm Delete',
  confirmDisabled = false,
  onCancel,
  onConfirm,
}: AdminConfirmModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#171426]/45 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-confirm-title"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-[#EEE5FB] bg-white p-6 shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FEF2F2] text-[#B91C1C]">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h3
                id="admin-confirm-title"
                className="font-[var(--font-display)] text-base font-bold text-[#171426]"
              >
                {title}
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-[#625D70]">
                {description}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#625D70] hover:bg-[#F4EAFF]"
            aria-label="Close dialog"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {warningText && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-[#FCD34D] bg-[#FFFBEB] px-3.5 py-2.5 text-xs font-medium leading-relaxed text-[#92400E]"
          >
            {warningText}
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[40px] cursor-pointer rounded-xl border border-[#EEE5FB] bg-white px-4 py-2 text-sm font-semibold text-[#625D70] transition-colors hover:bg-[#FBF9FF] hover:text-[#171426]"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={confirmDisabled}
            onClick={onConfirm}
            className="min-h-[40px] cursor-pointer rounded-xl bg-[#B91C1C] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#991B1B] disabled:cursor-not-allowed disabled:opacity-45"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
