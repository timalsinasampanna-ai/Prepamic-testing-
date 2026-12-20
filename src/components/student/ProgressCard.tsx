import { ArrowRight } from 'lucide-react';
import type { PracticeItem } from '../../types/student';

interface ProgressCardProps {
  item: PracticeItem;
  onContinue: (item: PracticeItem) => void;
}

export function ProgressCard({ item, onContinue }: ProgressCardProps) {
  return (
    <article className="flex h-full flex-col rounded-2xl border border-[#EEE5FB] bg-white p-5 transition-all duration-200 hover:border-[#D4BEF6] hover:shadow-[0_12px_28px_rgba(48,16,100,0.06)]">
      <div className="flex items-center justify-between gap-2 text-xs text-[#625D70]">
        <span className="font-semibold text-[#6418C8]">{item.categoryName}</span>
        <span aria-hidden="true">·</span>
        <span className="truncate">{item.subjectName}</span>
        <span className="ml-auto shrink-0">{item.lastPracticed}</span>
      </div>

      <h3 className="mt-3 font-[var(--font-display)] text-base font-bold tracking-tight text-[#171426]">
        {item.chapterName}
      </h3>

      <p className="mt-1 text-xs text-[#625D70]">
        {item.practiceType} ·{' '}
        <span className="tabular-nums">{item.questionCount} questions</span>
      </p>

      <div className="mt-4 space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="text-[#625D70] tabular-nums">
            {item.practicedCount}/{item.questionCount} practiced
          </span>
          <span className="font-semibold text-[#301064] tabular-nums">
            {item.progress}%
          </span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#F4EAFF]">
          <div
            className="h-full rounded-full prepamic-gradient-bg"
            style={{ width: `${Math.min(100, item.progress)}%` }}
          />
        </div>
      </div>

      <div className="mt-auto pt-5">
        <button
          type="button"
          onClick={() => onContinue(item)}
          className="inline-flex min-h-[40px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-4 py-2 text-sm font-semibold text-[#301064] transition-colors hover:border-[#D4BEF6] hover:bg-[#F4EAFF]"
        >
          <span>Continue Practicing</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}
