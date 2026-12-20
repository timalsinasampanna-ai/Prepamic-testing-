import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { AdminStatusText } from './AdminStatusText';
import type { AdminQuestion } from '../../types/admin';

interface QuestionPreviewCardProps {
  question: AdminQuestion;
  categoryName: string;
  subjectName: string;
  chapterName: string;
}

export function QuestionPreviewCard({
  question,
  categoryName,
  subjectName,
  chapterName,
}: QuestionPreviewCardProps) {
  const [imageError, setImageError] = useState(false);

  return (
    <article className="rounded-2xl border border-[#EEE5FB] bg-white p-6 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EEE5FB] pb-4">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-[#6418C8]">
            {categoryName} · {subjectName} · {chapterName}
          </p>
          <p className="mt-0.5 font-mono text-[11px] text-[#625D70] tabular-nums">
            ID: {question.id} · {question.difficulty ?? 'medium'} ·{' '}
            {question.marks ?? 1} mark{(question.marks ?? 1) === 1 ? '' : 's'}
            {(question.negativeMarks ?? 0) > 0
              ? ` · -${question.negativeMarks} neg`
              : ''}{' '}
            · Source: {question.createdSource === 'csv' ? 'CSV' : 'Manual'}
          </p>
        </div>
        <AdminStatusText status={question.status} />
      </div>

      <h2 className="mt-5 font-[var(--font-display)] text-lg font-bold leading-snug text-[#171426] sm:text-xl">
        {question.questionText}
      </h2>

      {question.questionImage && (
        <div className="mt-4 overflow-hidden rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] p-3">
          {imageError ? (
            <p className="py-4 text-center text-xs text-[#625D70]">
              Image could not be loaded from the provided URL.
            </p>
          ) : (
            <img
              src={question.questionImage}
              alt={question.imageCaption || 'Question illustration'}
              referrerPolicy="no-referrer"
              onError={() => setImageError(true)}
              className="mx-auto max-h-64 rounded-lg object-contain"
            />
          )}
          {question.imageCaption && (
            <p className="mt-2 text-center text-xs text-[#625D70]">
              {question.imageCaption}
            </p>
          )}
        </div>
      )}

      <div className="mt-6 space-y-2.5">
        {question.options.map((opt, idx) => {
          const label = String.fromCharCode(65 + idx);
          const isCorrect = opt.id === question.correctAnswer;

          return (
            <div
              key={opt.id}
              className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
                isCorrect
                  ? 'border-[#86EFAC] bg-[#F0FDF4] text-[#14532D]'
                  : 'border-[#EEE5FB] bg-[#FBF9FF] text-[#171426]'
              }`}
            >
              <div className="flex min-w-0 items-start gap-3">
                <span
                  className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                    isCorrect
                      ? 'bg-[#15803D] text-white'
                      : 'border border-[#D4BEF6] bg-white text-[#301064]'
                  }`}
                >
                  {label}
                </span>
                <div className="min-w-0 space-y-2">
                  <p className={isCorrect ? 'font-semibold' : ''}>{opt.text}</p>
                  {opt.image && (
                    <img
                      src={opt.image}
                      alt={`Option ${label}`}
                      referrerPolicy="no-referrer"
                      className="max-h-28 rounded-lg border border-[#EEE5FB] object-contain"
                    />
                  )}
                </div>
              </div>

              {isCorrect && (
                <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#15803D] whitespace-nowrap">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>Correct</span>
                </span>
              )}
            </div>
          );
        })}
      </div>

      {question.explanation ? (
        <div className="mt-6 rounded-xl bg-[#F4EAFF]/55 px-4 py-3.5 text-sm leading-relaxed text-[#301064]">
          <strong className="font-semibold">Explanation:</strong>{' '}
          {question.explanation}
        </div>
      ) : (
        <p className="mt-6 text-xs text-[#625D70]">
          No explanation added for this question yet.
        </p>
      )}
    </article>
  );
}
