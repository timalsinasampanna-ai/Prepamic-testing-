import { useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Home,
  MinusCircle,
  RotateCcw,
  ScrollText,
  XCircle,
} from 'lucide-react';
import { StudentLayout } from '../../components/student/StudentLayout';
import { ResultSummary } from '../../components/student/ResultSummary';
import { useStudent } from '../../context/StudentContext';
import { formatAttemptDate } from '../../services/quizHistoryService';
import { formatDuration } from '../../services/timerService';

type ReviewFilter = 'all' | 'correct' | 'incorrect' | 'unanswered';

export function QuizResult() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { attempts, getAttemptById, retakeAttempt, showToast } = useStudent();
  const reviewRef = useRef<HTMLElement | null>(null);
  const [filter, setFilter] = useState<ReviewFilter>('all');

  const requestedId = searchParams.get('attemptId');

  const attempt = useMemo(() => {
    if (requestedId) {
      return getAttemptById(requestedId);
    }
    return attempts[0];
  }, [requestedId, getAttemptById, attempts]);

  const filteredItems = useMemo(() => {
    if (!attempt) return [];
    return attempt.questions
      .map((question, index) => {
        const selectedOptionId = attempt.answers[question.id];
        const status: Exclude<ReviewFilter, 'all'> = !selectedOptionId
          ? 'unanswered'
          : selectedOptionId === question.correctAnswer
            ? 'correct'
            : 'incorrect';
        return { question, index, selectedOptionId, status };
      })
      .filter((entry) => filter === 'all' || entry.status === filter);
  }, [attempt, filter]);

  if (!attempt || !attempt.result) {
    return (
      <StudentLayout pageTitle="Quiz Result">
        <div className="mx-auto max-w-xl rounded-2xl border border-[#EEE5FB] bg-white p-10 text-center">
          <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F4EAFF] text-[#6418C8]">
            <AlertCircle className="h-6 w-6" aria-hidden="true" />
          </span>
          <h2 className="mt-4 font-[var(--font-display)] text-xl font-bold text-[#171426]">
            Result Not Found
          </h2>
          <p className="mt-2 text-sm text-[#625D70]">
            {requestedId
              ? `No saved quiz result matched ID "${requestedId}".`
              : 'You have not completed any quizzes yet. Complete your first attempt to view detailed results here.'}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/student/quiz/setup"
              className="inline-flex min-h-[42px] items-center rounded-xl bg-[#6418C8] px-5 py-2 text-sm font-semibold text-white hover:bg-[#301064]"
            >
              Start a Quiz
            </Link>
            <Link
              to="/student/dashboard"
              className="inline-flex min-h-[42px] items-center rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-5 py-2 text-sm font-semibold text-[#301064] hover:bg-[#F4EAFF]"
            >
              Back to Dashboard
            </Link>
          </div>
        </div>
      </StudentLayout>
    );
  }

  const handleRetake = () => {
    const outcome = retakeAttempt(attempt);
    if (!outcome.ok) {
      showToast(outcome.message);
      return;
    }
    showToast(
      `New retake attempt started (${outcome.attempt.questions.length} shuffled questions).`
    );
    navigate('/student/quiz/attempt');
  };

  const handleScrollToReview = () => {
    reviewRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const counts = {
    all: attempt.questions.length,
    correct: attempt.result.correctAnswers,
    incorrect: attempt.result.incorrectAnswers,
    unanswered: attempt.result.unansweredQuestions,
  };

  const allowAnswerReview = attempt.settingsSnapshot?.enableAnswerReview ?? true;

  return (
    <StudentLayout pageTitle="Quiz Result">
      <div className="space-y-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <p className="text-xs font-semibold text-[#6418C8] tabular-nums">
              {attempt.categoryName} · {attempt.subjectName} · {attempt.attemptId}
            </p>
            <h2 className="mt-1 font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-[#171426]">
              {attempt.quizName}
            </h2>
            <p className="mt-1 text-xs text-[#625D70]">
              Completed {formatAttemptDate(attempt.submittedAtMs)} · Stored
              locally in your browser history.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {allowAnswerReview && (
              <button
                type="button"
                onClick={handleScrollToReview}
                className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#EEE5FB] bg-white px-4 py-2 text-sm font-semibold text-[#301064] transition-colors hover:bg-[#F4EAFF]"
              >
                <ScrollText className="h-4 w-4" aria-hidden="true" />
                <span>Review Answers</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleRetake}
              className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-xl bg-[#6418C8] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#301064]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Retake Quiz</span>
            </button>
            <Link
              to="/student/dashboard"
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-4 py-2 text-sm font-semibold text-[#625D70] transition-colors hover:bg-white hover:text-[#171426]"
            >
              <Home className="h-4 w-4" aria-hidden="true" />
              <span>Back to Dashboard</span>
            </Link>
          </div>
        </div>

        <ResultSummary
          result={attempt.result}
          timeTakenLabel={formatDuration(attempt.elapsedSeconds ?? 0)}
          attemptStatus={
            attempt.status === 'timed-out' ? 'timed-out' : 'submitted'
          }
        />

        {/* Answer Review Section */}
        {allowAnswerReview ? (
        <section ref={reviewRef} className="space-y-4 scroll-mt-24">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h3 className="font-[var(--font-display)] text-lg font-bold text-[#171426]">
                Answer Review
              </h3>
              <p className="text-xs text-[#625D70]">
                Compare your selected options with the correct answers and
                explanations.
              </p>
            </div>

            <div
              className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[#EEE5FB] bg-white p-1"
              role="group"
              aria-label="Filter answer review"
            >
              {(
                [
                  { id: 'all', label: `All (${counts.all})` },
                  { id: 'correct', label: `Correct (${counts.correct})` },
                  { id: 'incorrect', label: `Incorrect (${counts.incorrect})` },
                  {
                    id: 'unanswered',
                    label: `Unanswered (${counts.unanswered})`,
                  },
                ] as { id: ReviewFilter; label: string }[]
              ).map((tab) => {
                const active = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilter(tab.id)}
                    className={`min-h-[34px] cursor-pointer rounded-lg px-3 py-1 text-xs font-semibold tabular-nums whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-[#6418C8] text-white'
                        : 'text-[#625D70] hover:bg-[#F4EAFF] hover:text-[#301064]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {filteredItems.length === 0 ? (
            <div className="rounded-2xl border border-[#EEE5FB] bg-white p-8 text-center">
              <p className="text-sm font-medium text-[#625D70]">
                No questions match the selected review filter.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredItems.map(
                ({ question, index, selectedOptionId, status }) => (
                  <article
                    key={question.id}
                    className="rounded-2xl border border-[#EEE5FB] bg-white p-5 sm:p-6"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#625D70] tabular-nums">
                        Question {index + 1} · {question.chapterName}
                      </span>

                      {status === 'unanswered' ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#625D70]">
                          <MinusCircle className="h-4 w-4" aria-hidden="true" />
                          <span>Unanswered</span>
                        </span>
                      ) : status === 'correct' ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D]">
                          <CheckCircle2
                            className="h-4 w-4"
                            aria-hidden="true"
                          />
                          <span>Correct</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B91C1C]">
                          <XCircle className="h-4 w-4" aria-hidden="true" />
                          <span>Incorrect</span>
                        </span>
                      )}
                    </div>

                    <h4 className="mt-3 font-[var(--font-display)] text-base font-bold text-[#171426]">
                      {question.questionText}
                    </h4>

                    <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {question.options.map((opt, optIdx) => {
                        const displayLabel = String.fromCharCode(65 + optIdx);
                        const isStudentChoice = selectedOptionId === opt.id;
                        const isCorrectAnswer =
                          question.correctAnswer === opt.id;

                        let surface =
                          'border-[#EEE5FB] bg-[#FBF9FF] text-[#625D70]';
                        if (isCorrectAnswer) {
                          surface =
                            'border-[#86EFAC] bg-[#F0FDF4] text-[#14532D] font-semibold';
                        } else if (isStudentChoice && !isCorrectAnswer) {
                          surface =
                            'border-[#FCA5A5] bg-[#FEF2F2] text-[#7F1D1D] font-semibold';
                        }

                        return (
                          <div
                            key={opt.id}
                            className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-sm ${surface}`}
                          >
                            <span>
                              <strong>{displayLabel}.</strong> {opt.text}
                            </span>
                            {isCorrectAnswer && (
                              <span className="text-[11px] font-semibold text-[#15803D] whitespace-nowrap">
                                Correct Answer
                              </span>
                            )}
                            {isStudentChoice && !isCorrectAnswer && (
                              <span className="text-[11px] font-semibold text-[#B91C1C] whitespace-nowrap">
                                Your Answer
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {question.explanation && (
                      <p className="mt-4 rounded-xl bg-[#F4EAFF]/45 px-4 py-3 text-xs leading-relaxed text-[#301064]">
                        <strong>Explanation:</strong> {question.explanation}
                      </p>
                    )}
                  </article>
                )
              )}
            </div>
          )}
        </section>
        ) : (
          <section className="rounded-2xl border border-[#EEE5FB] bg-white p-6 text-center">
            <p className="text-sm font-medium text-[#625D70]">
              Answer review was disabled in Quiz Settings when this attempt was started.
            </p>
          </section>
        )}
      </div>
    </StudentLayout>
  );
}
