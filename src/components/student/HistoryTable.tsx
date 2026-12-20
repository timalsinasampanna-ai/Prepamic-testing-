import { CheckCircle2, Clock, Eye, RotateCcw, ScrollText } from 'lucide-react';
import type { QuizHistory } from '../../types/quiz';

interface HistoryTableProps {
  items: QuizHistory[];
  onViewResult: (item: QuizHistory) => void;
  onReviewQuiz?: (item: QuizHistory) => void;
  onRetakeQuiz?: (item: QuizHistory) => void;
  compact?: boolean;
  emptyAction?: React.ReactNode;
}

function StatusLabel({ status }: { status: QuizHistory['status'] }) {
  if (status === 'Timed Out') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B45309] whitespace-nowrap">
        <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Timed Out</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] whitespace-nowrap">
      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>Submitted</span>
    </span>
  );
}

export function HistoryTable({
  items,
  onViewResult,
  onReviewQuiz,
  onRetakeQuiz,
  compact = false,
  emptyAction,
}: HistoryTableProps) {
  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-[#EEE5FB] bg-white p-10 text-center">
        <p className="font-[var(--font-display)] text-base font-bold text-[#171426]">
          No quiz attempts yet
        </p>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-[#625D70]">
          Start a practice quiz to record your scores, accuracy, and detailed
          answer reviews right here.
        </p>
        {emptyAction && <div className="mt-5">{emptyAction}</div>}
      </div>
    );
  }

  return (
    <>
      {/* Desktop Table */}
      <div className="hidden md:block overflow-hidden rounded-2xl border border-[#EEE5FB] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#EEE5FB] bg-[#FBF9FF] text-xs font-semibold text-[#625D70]">
                <th className="px-5 py-3.5">Quiz</th>
                {!compact && <th className="px-4 py-3.5">Category / Subject</th>}
                <th className="px-4 py-3.5 text-right">Questions</th>
                <th className="px-4 py-3.5 text-right">Score</th>
                <th className="px-4 py-3.5 text-right">Percent</th>
                {!compact && <th className="px-4 py-3.5">Duration</th>}
                <th className="px-4 py-3.5">Date</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEE5FB]">
              {items.map((item) => (
                <tr
                  key={item.id}
                  className="transition-colors hover:bg-[#FBF9FF]/70"
                >
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-[#171426]">
                      {item.quizName}
                    </p>
                    {!compact && (
                      <p className="mt-0.5 text-[11px] text-[#625D70] truncate max-w-[240px]">
                        {item.id} · {item.chaptersLabel}
                      </p>
                    )}
                  </td>
                  {!compact && (
                    <td className="px-4 py-3.5 text-[#625D70]">
                      <p className="font-medium text-[#171426]">
                        {item.category}
                      </p>
                      <p className="text-xs">{item.subject}</p>
                    </td>
                  )}
                  <td className="px-4 py-3.5 text-right text-[#625D70] tabular-nums">
                    {item.questionCount}
                  </td>
                  <td className="px-4 py-3.5 text-right font-semibold text-[#171426] tabular-nums">
                    {item.score}/{item.maximumMarks}
                  </td>
                  <td className="px-4 py-3.5 text-right font-semibold text-[#6418C8] tabular-nums">
                    {item.percentage}%
                  </td>
                  {!compact && (
                    <td className="px-4 py-3.5 text-[#625D70] tabular-nums whitespace-nowrap">
                      {item.durationLabel}
                    </td>
                  )}
                  <td className="px-4 py-3.5 text-[#625D70] whitespace-nowrap">
                    {item.date}
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusLabel status={item.status} />
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onViewResult(item)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#6418C8] transition-colors hover:bg-[#F4EAFF] whitespace-nowrap"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Result</span>
                      </button>
                      {onReviewQuiz && (
                        <button
                          type="button"
                          onClick={() => onReviewQuiz(item)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#625D70] transition-colors hover:bg-[#FBF9FF] hover:text-[#171426] whitespace-nowrap"
                        >
                          <ScrollText className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Review</span>
                        </button>
                      )}
                      {onRetakeQuiz && (
                        <button
                          type="button"
                          onClick={() => onRetakeQuiz(item)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#301064] transition-colors hover:bg-[#F4EAFF] whitespace-nowrap"
                        >
                          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Retake</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="space-y-3 md:hidden">
        {items.map((item) => (
          <article
            key={item.id}
            className="rounded-2xl border border-[#EEE5FB] bg-white p-4 space-y-3"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs text-[#625D70]">
                  {item.category} · {item.subject}
                </p>
                <h3 className="mt-0.5 font-[var(--font-display)] text-sm font-bold text-[#171426]">
                  {item.quizName}
                </h3>
                <p className="mt-0.5 text-[11px] text-[#625D70] tabular-nums">
                  {item.id} · {item.durationLabel}
                </p>
              </div>
              <StatusLabel status={item.status} />
            </div>

            <div className="grid grid-cols-3 gap-2 border-t border-[#EEE5FB] pt-3 text-xs">
              <div>
                <p className="text-[#625D70]">Correct</p>
                <p className="mt-0.5 font-semibold text-[#171426] tabular-nums">
                  {item.correctAnswers}/{item.questionCount}
                </p>
              </div>
              <div>
                <p className="text-[#625D70]">Score</p>
                <p className="mt-0.5 font-semibold text-[#171426] tabular-nums">
                  {item.score}/{item.maximumMarks}
                </p>
              </div>
              <div>
                <p className="text-[#625D70]">Percent</p>
                <p className="mt-0.5 font-semibold text-[#6418C8] tabular-nums">
                  {item.percentage}%
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#EEE5FB] pt-3">
              <span className="text-xs text-[#625D70]">{item.date}</span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onViewResult(item)}
                  className="min-h-[36px] cursor-pointer rounded-lg bg-[#F4EAFF] px-3 py-1.5 text-xs font-semibold text-[#6418C8]"
                >
                  Result
                </button>
                {onReviewQuiz && (
                  <button
                    type="button"
                    onClick={() => onReviewQuiz(item)}
                    className="min-h-[36px] cursor-pointer rounded-lg border border-[#EEE5FB] px-3 py-1.5 text-xs font-semibold text-[#625D70]"
                  >
                    Review
                  </button>
                )}
                {onRetakeQuiz && (
                  <button
                    type="button"
                    onClick={() => onRetakeQuiz(item)}
                    className="min-h-[36px] cursor-pointer rounded-lg border border-[#D4BEF6] px-3 py-1.5 text-xs font-semibold text-[#301064]"
                  >
                    Retake
                  </button>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
