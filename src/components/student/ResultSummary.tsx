import {
  Award,
  CheckCircle2,
  Clock,
  MinusCircle,
  Target,
  XCircle,
} from 'lucide-react';
import type { QuizScoreResult } from '../../types/quiz';

interface ResultSummaryProps {
  result: QuizScoreResult;
  timeTakenLabel: string;
  attemptStatus: 'submitted' | 'timed-out';
}

const TONE_BADGE_MAP = {
  excellent: 'bg-[#F0FDF4] text-[#15803D] border-[#86EFAC]',
  good: 'bg-[#EAF3FE] text-[#1D4ED8] border-[#BFDBFE]',
  practice: 'bg-[#FFFBEB] text-[#B45309] border-[#FCD34D]',
};

export function ResultSummary({
  result,
  timeTakenLabel,
  attemptStatus,
}: ResultSummaryProps) {
  const {
    totalQuestions,
    correctAnswers,
    incorrectAnswers,
    unansweredQuestions,
    obtainedMarks,
    maximumMarks,
    percentage,
    accuracy,
    performanceLabel,
    performanceTone,
    performanceMessage,
  } = result;

  const safeTotal = Math.max(1, totalQuestions);
  const correctPct = Math.round((correctAnswers / safeTotal) * 100);
  const incorrectPct = Math.round((incorrectAnswers / safeTotal) * 100);
  const unansweredPct = Math.max(0, 100 - correctPct - incorrectPct);

  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Score Gauge Card */}
      <div className="flex flex-col items-center justify-center rounded-2xl border border-[#EEE5FB] bg-white p-7 text-center lg:col-span-5">
        <div className="relative h-36 w-36">
          <svg
            viewBox="0 0 120 120"
            className="h-full w-full -rotate-90"
            role="img"
            aria-label={`Quiz score ${percentage} percent`}
          >
            <circle
              cx="60"
              cy="60"
              r={radius}
              fill="none"
              stroke="#F4EAFF"
              strokeWidth="12"
            />
            <circle
              cx="60"
              cy="60"
              r={radius}
              fill="none"
              stroke="url(#prepamicScoreGrad)"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
            />
            <defs>
              <linearGradient
                id="prepamicScoreGrad"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stopColor="#6418C8" />
                <stop offset="100%" stopColor="#EC54C7" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-[var(--font-display)] text-3xl font-extrabold text-[#171426] tabular-nums">
              {percentage}%
            </span>
            <span className="text-xs font-medium text-[#625D70]">Score</span>
          </div>
        </div>

        <p className="mt-4 font-[var(--font-display)] text-xl font-bold text-[#171426] tabular-nums">
          {obtainedMarks} / {maximumMarks} Marks
        </p>

        <span
          className={`mt-3 inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-xs font-bold ${TONE_BADGE_MAP[performanceTone]}`}
        >
          <Award className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{performanceLabel}</span>
        </span>

        <p className="mt-3 max-w-xs text-xs leading-relaxed text-[#625D70]">
          {performanceMessage}
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs font-medium text-[#625D70]">
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <Clock className="h-3.5 w-3.5 text-[#6418C8]" aria-hidden="true" />
            {timeTakenLabel}
          </span>
          <span aria-hidden="true">·</span>
          <span className="capitalize">
            {attemptStatus === 'timed-out' ? 'Auto-submitted (Time Up)' : 'Submitted'}
          </span>
        </div>
      </div>

      {/* Breakdown Card */}
      <div className="flex flex-col justify-between rounded-2xl border border-[#EEE5FB] bg-white p-7 lg:col-span-7">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-[var(--font-display)] text-lg font-bold text-[#171426]">
                Performance Summary
              </h2>
              <p className="mt-0.5 text-sm text-[#625D70]">
                Calculated automatically from your submitted answers.
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-xl bg-[#F4EAFF] px-3 py-1.5 text-xs font-bold text-[#6418C8] tabular-nums">
              <Target className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Accuracy: {accuracy}%</span>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl bg-[#F0FDF4] p-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#15803D]">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>Correct</span>
              </div>
              <p className="mt-2 font-[var(--font-display)] text-2xl font-extrabold text-[#14532D] tabular-nums">
                {correctAnswers}
              </p>
              <p className="text-xs text-[#15803D]/80 tabular-nums">
                {correctPct}% of quiz
              </p>
            </div>

            <div className="rounded-xl bg-[#FEF2F2] p-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#B91C1C]">
                <XCircle className="h-4 w-4" aria-hidden="true" />
                <span>Incorrect</span>
              </div>
              <p className="mt-2 font-[var(--font-display)] text-2xl font-extrabold text-[#7F1D1D] tabular-nums">
                {incorrectAnswers}
              </p>
              <p className="text-xs text-[#B91C1C]/80 tabular-nums">
                {incorrectPct}% of quiz
              </p>
            </div>

            <div className="rounded-xl bg-[#FBF9FF] p-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#625D70]">
                <MinusCircle className="h-4 w-4" aria-hidden="true" />
                <span>Unanswered</span>
              </div>
              <p className="mt-2 font-[var(--font-display)] text-2xl font-extrabold text-[#171426] tabular-nums">
                {unansweredQuestions}
              </p>
              <p className="text-xs text-[#625D70] tabular-nums">
                {unansweredPct}% of quiz
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 space-y-2.5">
          <div className="flex h-3 w-full overflow-hidden rounded-full bg-[#F4EAFF]">
            <div
              className="h-full bg-[#16A34A] transition-all"
              style={{ width: `${correctPct}%` }}
            />
            <div
              className="h-full bg-[#DC2626] transition-all"
              style={{ width: `${incorrectPct}%` }}
            />
            <div
              className="h-full bg-[#CBD5E1] transition-all"
              style={{ width: `${unansweredPct}%` }}
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#625D70] tabular-nums">
            <span>Total Questions: {totalQuestions}</span>
            <span>
              Marking: +{result.markingScheme.correctMarks} correct ·{' '}
              {result.markingScheme.incorrectMarks} incorrect ·{' '}
              {result.markingScheme.unansweredMarks} skipped
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
