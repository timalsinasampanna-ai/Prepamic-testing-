import { ArrowRight } from 'lucide-react';
import type { Chapter } from '../../types/student';

interface ChapterCardProps {
  chapter: Chapter;
  onPractice: (chapter: Chapter) => void;
}

export function ChapterCard({ chapter, onPractice }: ChapterCardProps) {
  return (
    <article className="group flex flex-col justify-between gap-5 rounded-2xl border border-[#EEE5FB] bg-white p-5 transition-all duration-200 hover:border-[#D4BEF6] hover:shadow-[0_10px_28px_rgba(48,16,100,0.05)] sm:flex-row sm:items-center">
      <div className="min-w-0 flex-1 space-y-2.5">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#625D70]">
          <span className="font-[var(--font-display)] font-bold text-[#6418C8] tabular-nums">
            Chapter {String(chapter.number).padStart(2, '0')}
          </span>
          <span aria-hidden="true">·</span>
          <span>{chapter.difficulty}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{chapter.questionCount} MCQs</span>
        </div>

        <h3 className="font-[var(--font-display)] text-base font-bold tracking-tight text-[#171426] sm:text-lg">
          {chapter.name}
        </h3>

        <div className="flex flex-wrap items-center gap-4 pt-1">
          <div className="h-1.5 w-full max-w-[220px] overflow-hidden rounded-full bg-[#F4EAFF]">
            <div
              className="h-full rounded-full prepamic-gradient-bg transition-all duration-300"
              style={{ width: `${Math.min(100, chapter.progress)}%` }}
            />
          </div>
          <span className="text-xs font-medium text-[#625D70] tabular-nums whitespace-nowrap">
            {chapter.practicedCount}/{chapter.questionCount} practiced ·{' '}
            <strong className="font-semibold text-[#301064]">
              {chapter.progress}%
            </strong>
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onPractice(chapter)}
        className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#6418C8] px-5 py-2 text-sm font-semibold text-white whitespace-nowrap transition-all duration-200 hover:bg-[#301064]"
      >
        <span>Practice</span>
        <ArrowRight
          className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      </button>
    </article>
  );
}
