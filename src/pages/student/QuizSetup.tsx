import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ChevronLeft, PlayCircle, Trash2 } from 'lucide-react';
import { StudentLayout } from '../../components/student/StudentLayout';
import { QuizSetupForm } from '../../components/student/QuizSetupForm';
import { useStudent } from '../../context/StudentContext';

export function QuizSetup() {
  const {
    quizSetup,
    setQuizSetup,
    activeAttempt,
    startNewQuiz,
    discardActiveAttempt,
    showToast,
  } = useStudent();
  const navigate = useNavigate();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleStart = () => {
    setErrorMessage(null);
    const outcome = startNewQuiz(quizSetup);
    if (!outcome.ok) {
      setErrorMessage(outcome.message);
      return;
    }
    showToast(
      `Quiz started (${outcome.attempt.questions.length} randomized questions).`
    );
    navigate('/student/quiz/attempt');
  };

  return (
    <StudentLayout pageTitle="Quiz Setup">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#625D70]">
          <Link
            to="/student/categories"
            className="inline-flex items-center gap-1 text-[#6418C8] hover:underline"
          >
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Categories</span>
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-[#171426]">Quiz Setup</span>
        </div>

        {/* Resume Unfinished Attempt Banner */}
        {activeAttempt && activeAttempt.status === 'in-progress' && (
          <section className="flex flex-col justify-between gap-4 rounded-2xl border border-[#D4BEF6] bg-[#F4EAFF]/65 p-5 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <PlayCircle
                className="mt-0.5 h-5 w-5 shrink-0 text-[#6418C8]"
                aria-hidden="true"
              />
              <div>
                <p className="font-[var(--font-display)] text-sm font-bold text-[#171426]">
                  You have an unfinished quiz: {activeAttempt.quizName}
                </p>
                <p className="mt-0.5 text-xs text-[#625D70] tabular-nums">
                  {Object.keys(activeAttempt.answers).length} of{' '}
                  {activeAttempt.questions.length} answered · Timer continues
                  from where you paused.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => navigate('/student/quiz/attempt')}
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl bg-[#6418C8] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#301064]"
              >
                <span>Resume Quiz</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => {
                  discardActiveAttempt();
                  showToast('Unfinished attempt discarded.');
                }}
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#EEE5FB] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#625D70] hover:text-[#B91C1C]"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Discard</span>
              </button>
            </div>
          </section>
        )}

        <div>
          <h2 className="font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-[#171426]">
            Configure Your Quiz
          </h2>
          <p className="mt-1.5 text-sm text-[#625D70]">
            Select your course, chapters, question count, and timer to start a
            real randomized MCQ attempt.
          </p>
        </div>

        <QuizSetupForm
          value={quizSetup}
          onChange={(next) => {
            setErrorMessage(null);
            setQuizSetup(next);
          }}
          onStartQuiz={handleStart}
          errorMessage={errorMessage}
        />
      </div>
    </StudentLayout>
  );
}
