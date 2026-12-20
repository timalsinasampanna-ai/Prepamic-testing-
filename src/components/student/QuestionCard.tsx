import { Flag, ImageIcon } from 'lucide-react';
import type { QuizQuestionSnapshot } from '../../types/quiz';

interface QuestionCardProps {
  question: QuizQuestionSnapshot;
  questionIndex: number;
  totalQuestions: number;
  selectedOption?: string;
  isMarkedForReview: boolean;
  onSelectOption: (optionId: string) => void;
}

export function QuestionCard({
  question,
  questionIndex,
  totalQuestions,
  selectedOption,
  isMarkedForReview,
  onSelectOption,
}: QuestionCardProps) {
  const marks = question.marks ?? 1;

  return (
    <article className="rounded-2xl border border-[#EEE5FB] bg-white p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EEE5FB] pb-4">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#625D70]">
          <span className="font-[var(--font-display)] font-bold text-[#6418C8] tabular-nums">
            Question {questionIndex + 1} of {totalQuestions}
          </span>
          <span aria-hidden="true">·</span>
          <span>{question.chapterName}</span>
          {question.difficulty && (
            <>
              <span aria-hidden="true">·</span>
              <span className="capitalize">{question.difficulty}</span>
            </>
          )}
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            {marks} {marks === 1 ? 'mark' : 'marks'}
          </span>
        </div>

        {isMarkedForReview && (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B45309]">
            <Flag className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Marked for Review</span>
          </span>
        )}
      </div>

      <h2 className="mt-5 font-[var(--font-display)] text-lg font-bold leading-snug text-[#171426] sm:text-xl">
        {question.questionText}
      </h2>

      {question.questionImage && (
        <figure className="mt-5 overflow-hidden rounded-xl border border-[#EEE5FB] bg-[#FBF9FF]">
          <img
            src={question.questionImage}
            alt={question.imageCaption ?? 'Question reference figure'}
            referrerPolicy="no-referrer"
            className="max-h-72 w-full object-contain"
          />
          {question.imageCaption && (
            <figcaption className="border-t border-[#EEE5FB] px-4 py-2 text-xs text-[#625D70]">
              {question.imageCaption}
            </figcaption>
          )}
        </figure>
      )}

      {!question.questionImage && question.imageCaption && (
        <div className="mt-5 flex flex-col items-center justify-center rounded-xl border border-dashed border-[#D4BEF6] bg-[#FBF9FF] px-6 py-6 text-center">
          <ImageIcon
            className="h-6 w-6 text-[#6418C8]/70"
            aria-hidden="true"
          />
          <p className="mt-2 text-xs font-medium text-[#625D70]">
            {question.imageCaption}
          </p>
        </div>
      )}

      <div
        className="mt-6 space-y-3"
        role="radiogroup"
        aria-label="Answer options"
      >
        {question.options.map((option, displayIndex) => {
          const isSelected = selectedOption === option.id;
          const displayLabel = String.fromCharCode(65 + displayIndex);

          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onSelectOption(option.id)}
              className={`flex min-h-[54px] w-full cursor-pointer items-center gap-4 rounded-xl border px-4 py-3 text-left transition-colors duration-150 ${
                isSelected
                  ? 'border-[#6418C8] bg-[#F4EAFF]/65 text-[#171426]'
                  : 'border-[#EEE5FB] bg-white text-[#171426] hover:border-[#D4BEF6] hover:bg-[#FBF9FF]'
              }`}
            >
              <span
                className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold transition-colors ${
                  isSelected
                    ? 'bg-[#6418C8] text-white'
                    : 'bg-[#FBF9FF] text-[#301064] border border-[#EEE5FB]'
                }`}
              >
                {displayLabel}
              </span>
              <span className="text-sm font-medium leading-relaxed sm:text-[0.95rem]">
                {option.text}
              </span>
            </button>
          );
        })}
      </div>
    </article>
  );
}
