import { useCallback, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Eraser,
  Flag,
  Grid2x2,
  Send,
  X,
} from 'lucide-react';
import { BrandLogo } from '../../components/BrandLogo';
import { QuestionCard } from '../../components/student/QuestionCard';
import { QuestionPalette } from '../../components/student/QuestionPalette';
import { QuizTimerPlaceholder } from '../../components/student/QuizTimerPlaceholder';
import { SubmitConfirmModal } from '../../components/student/SubmitConfirmModal';
import { useStudent } from '../../context/StudentContext';
import { useQuiz } from '../../hooks/useQuiz';
import { useQuizTimer } from '../../hooks/useQuizTimer';

export function QuizAttempt() {
  const navigate = useNavigate();
  const { showToast } = useStudent();
  const {
    attempt,
    isInProgress,
    isSubmitting,
    currentQuestion,
    currentIndex,
    totalQuestions,
    answeredCount,
    unansweredCount,
    markedCount,
    selectAnswer,
    clearAnswer,
    toggleMarkForReview,
    goToQuestion,
    nextQuestion,
    prevQuestion,
    submitQuiz,
  } = useQuiz();

  const [paletteOpen, setPaletteOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const canAutoSubmit = attempt?.settingsSnapshot?.autoSubmitOnExpiry ?? true;
  const canNavigatePalette =
    attempt?.settingsSnapshot?.enableQuestionNavigation ?? true;
  const canMarkForReview =
    attempt?.settingsSnapshot?.enableMarkForReview ?? true;

  const handleTimeExpire = useCallback(() => {
    if (!canAutoSubmit) {
      showToast('Timer expired. Please submit your quiz when ready.');
      return;
    }
    const finalized = submitQuiz('timed-out');
    if (finalized) {
      showToast('Time expired! Your quiz was automatically submitted.');
      navigate(`/student/quiz/result?attemptId=${encodeURIComponent(finalized.attemptId)}`, {
        replace: true,
      });
    }
  }, [canAutoSubmit, submitQuiz, showToast, navigate]);

  const remainingSeconds = useQuizTimer({
    attemptId: attempt?.attemptId,
    startTimeMs: attempt?.startTimeMs,
    durationSeconds: attempt?.durationSeconds,
    active: Boolean(isInProgress),
    onExpire: handleTimeExpire,
  });

  const handleConfirmSubmit = () => {
    const finalized = submitQuiz('submitted');
    setConfirmOpen(false);
    if (finalized) {
      showToast('Quiz submitted successfully! Viewing your calculated result.');
      navigate(
        `/student/quiz/result?attemptId=${encodeURIComponent(finalized.attemptId)}`,
        { replace: true }
      );
    }
  };

  // Safe empty / invalid state when navigated directly without an active attempt
  if (!attempt || !isInProgress || !currentQuestion) {
    return (
      <div className="min-h-screen w-full bg-[#FBF9FF] flex flex-col">
        <header className="border-b border-[#EEE5FB] bg-white px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <Link to="/student/dashboard">
              <BrandLogo />
            </Link>
          </div>
        </header>
        <main className="mx-auto flex w-full max-w-xl flex-1 items-center justify-center px-4 py-12">
          <div className="w-full rounded-2xl border border-[#EEE5FB] bg-white p-8 text-center">
            <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F4EAFF] text-[#6418C8]">
              <AlertCircle className="h-6 w-6" aria-hidden="true" />
            </span>
            <h1 className="mt-4 font-[var(--font-display)] text-xl font-bold text-[#171426]">
              No Active Quiz Attempt
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#625D70]">
              Start a new quiz from Quiz Setup to generate your shuffled question
              set and live exam timer. Already submitted quizzes cannot be
              reopened for editing.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                to="/student/quiz/setup"
                className="inline-flex min-h-[42px] items-center rounded-xl bg-[#6418C8] px-5 py-2 text-sm font-semibold text-white hover:bg-[#301064]"
              >
                Go to Quiz Setup
              </Link>
              <Link
                to="/student/history"
                className="inline-flex min-h-[42px] items-center rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-5 py-2 text-sm font-semibold text-[#301064] hover:bg-[#F4EAFF]"
              >
                View Quiz History
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const progressPct = Math.round(((currentIndex + 1) / totalQuestions) * 100);
  const isMarked = attempt.markedIds.includes(currentQuestion.id);
  const selectedOption = attempt.answers[currentQuestion.id];

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#FBF9FF] flex flex-col">
      {/* Clean Distraction-Free Top Exam Header */}
      <header className="sticky top-0 z-30 border-b border-[#EEE5FB] bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-4">
            <Link to="/student/dashboard" className="hidden sm:inline-flex">
              <BrandLogo />
            </Link>
            <div className="min-w-0">
              <h1 className="font-[var(--font-display)] truncate text-sm font-bold text-[#171426] sm:text-base">
                {attempt.quizName}
              </h1>
              <p className="truncate text-xs text-[#625D70] tabular-nums">
                {attempt.categoryName} · {attempt.subjectName} · Attempt{' '}
                {attempt.attemptId}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <QuizTimerPlaceholder remainingSeconds={remainingSeconds} />
            {canNavigatePalette && (
              <button
                type="button"
                onClick={() => setPaletteOpen((prev) => !prev)}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-[#EEE5FB] bg-white px-3 text-xs font-semibold text-[#301064] hover:bg-[#F4EAFF] lg:hidden"
                aria-expanded={paletteOpen}
              >
                <Grid2x2 className="h-4 w-4" aria-hidden="true" />
                <span>Palette</span>
              </button>
            )}
          </div>
        </div>

        {/* Question Progress Line */}
        <div className="h-1 w-full bg-[#F4EAFF]">
          <div
            className="h-full prepamic-gradient-bg transition-all duration-200"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-8">
            <QuestionCard
              question={currentQuestion}
              questionIndex={currentIndex}
              totalQuestions={totalQuestions}
              selectedOption={selectedOption}
              isMarkedForReview={isMarked}
              onSelectOption={(optionId) =>
                selectAnswer(currentQuestion.id, optionId)
              }
            />

            {/* Controls Bar */}
            <div className="flex flex-col gap-3 rounded-2xl border border-[#EEE5FB] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                {canMarkForReview && (
                  <button
                    type="button"
                    onClick={() => toggleMarkForReview(currentQuestion.id)}
                    className={`inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                      isMarked
                        ? 'border-[#F59E0B] bg-[#FEF3C7] text-[#92400E]'
                        : 'border-[#EEE5FB] bg-[#FBF9FF] text-[#625D70] hover:border-[#D4BEF6] hover:text-[#171426]'
                    }`}
                  >
                    <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isMarked ? 'Unmark Review' : 'Mark for Review'}</span>
                  </button>
                )}

                <button
                  type="button"
                  disabled={!selectedOption}
                  onClick={() => clearAnswer(currentQuestion.id)}
                  className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-3.5 py-2 text-xs font-semibold text-[#625D70] transition-colors hover:border-[#D4BEF6] hover:text-[#171426] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Clear Answer</span>
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 sm:justify-end">
                <button
                  type="button"
                  disabled={currentIndex === 0}
                  onClick={prevQuestion}
                  className="inline-flex min-h-[42px] cursor-pointer items-center gap-1 rounded-xl border border-[#EEE5FB] bg-white px-4 py-2 text-sm font-semibold text-[#301064] transition-colors hover:bg-[#F4EAFF] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Previous</span>
                </button>

                {currentIndex < totalQuestions - 1 ? (
                  <button
                    type="button"
                    onClick={nextQuestion}
                    className="inline-flex min-h-[42px] cursor-pointer items-center gap-1 rounded-xl bg-[#6418C8] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#301064]"
                  >
                    <span>Next</span>
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmOpen(true)}
                    className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-xl bg-[#6418C8] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#301064]"
                  >
                    <span>Submit Quiz</span>
                    <Send className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <Link
                to="/student/quiz/setup"
                className="text-xs font-semibold text-[#625D70] hover:text-[#6418C8]"
              >
                ← Back to Quiz Setup (Progress stays saved)
              </Link>
              <button
                type="button"
                onClick={() => setConfirmOpen(true)}
                className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#D4BEF6] bg-white px-5 py-2 text-sm font-semibold text-[#6418C8] transition-colors hover:bg-[#F4EAFF]"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>Submit Quiz</span>
              </button>
            </div>
          </div>

          {/* Desktop Right Palette */}
          {canNavigatePalette && (
            <aside className="hidden lg:block lg:col-span-4 space-y-4">
              <QuestionPalette
                totalQuestions={totalQuestions}
                currentIndex={currentIndex}
                answers={attempt.answers}
                markedIds={attempt.markedIds}
                questionIds={attempt.questions.map((q) => q.id)}
                onJump={goToQuestion}
              />
              <p className="px-2 text-xs leading-relaxed text-[#625D70]">
                Your answers and timer are saved automatically in local storage so
                refreshing the page will not lose your progress.
              </p>
            </aside>
          )}
        </div>
      </main>

      {/* Mobile Collapsible Palette Drawer */}
      {paletteOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end bg-[#171426]/45 backdrop-blur-xs lg:hidden"
          onClick={() => setPaletteOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Question palette"
        >
          <div
            className="w-full rounded-t-3xl bg-white p-5 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <p className="font-[var(--font-display)] text-sm font-bold text-[#171426]">
                Navigate Questions
              </p>
              <button
                type="button"
                onClick={() => setPaletteOpen(false)}
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-[#625D70] hover:bg-[#F4EAFF]"
                aria-label="Close palette"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <QuestionPalette
              totalQuestions={totalQuestions}
              currentIndex={currentIndex}
              answers={attempt.answers}
              markedIds={attempt.markedIds}
              questionIds={attempt.questions.map((q) => q.id)}
              onJump={(index) => {
                goToQuestion(index);
                setPaletteOpen(false);
              }}
            />
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      <SubmitConfirmModal
        open={confirmOpen}
        totalQuestions={totalQuestions}
        answeredCount={answeredCount}
        unansweredCount={unansweredCount}
        markedCount={markedCount}
        isSubmitting={isSubmitting}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={handleConfirmSubmit}
      />
    </div>
  );
}
