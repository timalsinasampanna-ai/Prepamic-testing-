import { useEffect } from 'react';
import { Send, X } from 'lucide-react';

interface SubmitConfirmModalProps {
  open: boolean;
  totalQuestions: number;
  answeredCount: number;
  unansweredCount: number;
  markedCount: number;
  isSubmitting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function SubmitConfirmModal({
  open,
  totalQuestions,
  answeredCount,
  unansweredCount,
  markedCount,
  isSubmitting,
  onCancel,
  onConfirm,
}: SubmitConfirmModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isSubmitting) {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, isSubmitting, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#171426]/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="submit-quiz-title"
      onClick={() => !isSubmitting && onCancel()}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-[#EEE5FB] bg-white p-6 shadow-[0_24px_60px_rgba(23,20,38,0.22)]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="submit-quiz-title"
              className="font-[var(--font-display)] text-xl font-bold text-[#171426]"
            >
              Submit Quiz?
            </h2>
            <p className="mt-1 text-sm text-[#625D70]">
              Review your progress before finishing. Submitted attempts cannot be
              edited.
            </p>
          </div>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onCancel}
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#625D70] hover:bg-[#F4EAFF] hover:text-[#301064]"
            aria-label="Cancel submission"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <dl className="mt-6 grid grid-cols-2 gap-3 text-center">
          <div className="rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] p-3.5">
            <dt className="text-xs text-[#625D70]">Total Questions</dt>
            <dd className="mt-1 font-[var(--font-display)] text-xl font-extrabold text-[#171426] tabular-nums">
              {totalQuestions}
            </dd>
          </div>
          <div className="rounded-xl border border-[#D4BEF6] bg-[#F4EAFF]/60 p-3.5">
            <dt className="text-xs text-[#6418C8]">Answered</dt>
            <dd className="mt-1 font-[var(--font-display)] text-xl font-extrabold text-[#6418C8] tabular-nums">
              {answeredCount}
            </dd>
          </div>
          <div className="rounded-xl border border-[#EEE5FB] bg-white p-3.5">
            <dt className="text-xs text-[#625D70]">Unanswered</dt>
            <dd className="mt-1 font-[var(--font-display)] text-xl font-extrabold text-[#171426] tabular-nums">
              {unansweredCount}
            </dd>
          </div>
          <div className="rounded-xl border border-[#FCD34D] bg-[#FFFBEB] p-3.5">
            <dt className="text-xs text-[#B45309]">Marked for Review</dt>
            <dd className="mt-1 font-[var(--font-display)] text-xl font-extrabold text-[#92400E] tabular-nums">
              {markedCount}
            </dd>
          </div>
        </dl>

        {unansweredCount > 0 && (
          <p className="mt-4 text-xs text-[#625D70]">
            You still have <strong className="text-[#171426]">{unansweredCount}</strong>{' '}
            unanswered question{unansweredCount === 1 ? '' : 's'}. You can cancel
            to go back and finish them.
          </p>
        )}

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onCancel}
            className="min-h-[42px] cursor-pointer rounded-xl border border-[#EEE5FB] px-4 py-2 text-sm font-semibold text-[#625D70] transition-colors hover:bg-[#FBF9FF] hover:text-[#171426]"
          >
            Return to Quiz
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onConfirm}
            className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-xl bg-[#6418C8] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#301064] disabled:opacity-60"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>{isSubmitting ? 'Submitting…' : 'Confirm Submit'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
