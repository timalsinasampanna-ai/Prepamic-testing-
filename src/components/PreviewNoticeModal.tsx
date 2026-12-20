import { useEffect } from 'react';
import { ArrowRight, Check, Info, X } from 'lucide-react';
import type { PreviewModalContent } from '../data/homepageData';

interface PreviewNoticeModalProps {
  content: PreviewModalContent | null;
  onClose: () => void;
  onNavigate?: (href: string) => void;
}

export function PreviewNoticeModal({
  content,
  onClose,
  onNavigate,
}: PreviewNoticeModalProps) {
  useEffect(() => {
    if (!content) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [content, onClose]);

  if (!content) {
    return null;
  }

  const handlePrimaryAction = () => {
    const target = content.targetSection;
    onClose();
    if (target && onNavigate) {
      onNavigate(target);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#171426]/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="preview-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-[#EEE5FB] bg-white p-6 shadow-[0_24px_60px_rgba(23,20,38,0.22)] sm:p-7"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F4EAFF] text-[#6418C8]">
            <Info className="h-5 w-5" aria-hidden="true" />
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#625D70] transition-colors hover:bg-[#F4EAFF] hover:text-[#301064]"
            aria-label="Close dialog"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-5 text-xs font-semibold tracking-wide text-[#6418C8]">
          {content.eyebrow}
        </p>

        <h3
          id="preview-modal-title"
          className="mt-1.5 font-[var(--font-display)] text-xl font-bold tracking-tight text-[#171426]"
        >
          {content.title}
        </h3>

        <p className="mt-2.5 text-sm leading-relaxed text-[#625D70]">
          {content.description}
        </p>

        {content.details.length > 0 && (
          <ul className="mt-5 space-y-2.5 border-t border-[#EEE5FB] pt-4">
            {content.details.map((detail) => (
              <li
                key={detail}
                className="flex items-start gap-2.5 text-sm text-[#171426]"
              >
                <Check
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#6418C8]"
                  aria-hidden="true"
                />
                <span>{detail}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] cursor-pointer rounded-xl border border-[#EEE5FB] px-4 py-2 text-sm font-semibold text-[#625D70] transition-colors hover:bg-[#FBF9FF] hover:text-[#171426]"
          >
            Close
          </button>
          <button
            type="button"
            onClick={handlePrimaryAction}
            className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-xl bg-[#6418C8] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#301064]"
          >
            <span>{content.actionLabel}</span>
            {content.targetSection && (
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
