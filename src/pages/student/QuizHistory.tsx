import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { StudentLayout } from '../../components/student/StudentLayout';
import { HistoryTable } from '../../components/student/HistoryTable';
import { useStudent } from '../../context/StudentContext';
import {
  mapAttemptToHistoryRow,
  sortAttemptsNewestFirst,
} from '../../services/quizHistoryService';

const FILTER_OPTIONS = [
  'All',
  'Class 11',
  'Class 12',
  'IOE Entrance',
  'CEE Entrance',
];

export function QuizHistoryPage() {
  const navigate = useNavigate();
  const { attempts, getAttemptById, retakeAttempt, showToast } = useStudent();
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const historyRows = useMemo(
    () => sortAttemptsNewestFirst(attempts).map(mapAttemptToHistoryRow),
    [attempts]
  );

  const filteredHistory = useMemo(() => {
    const lower = query.trim().toLowerCase();
    return historyRows.filter((item) => {
      const matchesCat =
        categoryFilter === 'All' || item.category === categoryFilter;
      const matchesQuery =
        !lower ||
        item.quizName.toLowerCase().includes(lower) ||
        item.subject.toLowerCase().includes(lower) ||
        item.category.toLowerCase().includes(lower) ||
        item.id.toLowerCase().includes(lower);
      return matchesCat && matchesQuery;
    });
  }, [historyRows, query, categoryFilter]);

  const handleRetake = (attemptId: string) => {
    const previous = getAttemptById(attemptId);
    if (!previous) return;
    const outcome = retakeAttempt(previous);
    if (!outcome.ok) {
      showToast(outcome.message);
      return;
    }
    showToast(
      `Started fresh retake (${outcome.attempt.questions.length} randomized questions).`
    );
    navigate('/student/quiz/attempt');
  };

  return (
    <StudentLayout pageTitle="Quiz History">
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-[#171426]">
              Quiz History
            </h2>
            <p className="mt-1.5 text-sm text-[#625D70]">
              Locally saved quiz attempts sorted from newest to oldest.
            </p>
          </div>
          <p className="text-xs font-medium text-[#625D70] tabular-nums">
            Showing {filteredHistory.length} of {historyRows.length} attempts
          </p>
        </div>

        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:max-w-sm">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#625D70]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search quiz, subject, or attempt ID..."
              className="h-10 w-full rounded-xl border border-[#EEE5FB] bg-white pl-10 pr-4 text-sm text-[#171426] placeholder:text-[#625D70]/75 focus:border-[#6418C8] focus:outline-none"
            />
          </div>

          <div
            className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[#EEE5FB] bg-white p-1"
            role="group"
            aria-label="Filter quiz history by category"
          >
            {FILTER_OPTIONS.map((option) => {
              const active = categoryFilter === option;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => setCategoryFilter(option)}
                  className={`min-h-[34px] cursor-pointer rounded-lg px-3 py-1 text-xs font-semibold whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-[#6418C8] text-white'
                      : 'text-[#625D70] hover:bg-[#F4EAFF] hover:text-[#301064]'
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>
        </div>

        <HistoryTable
          items={filteredHistory}
          onViewResult={(item) =>
            navigate(`/student/quiz/result?attemptId=${encodeURIComponent(item.id)}`)
          }
          onReviewQuiz={(item) =>
            navigate(`/student/quiz/result?attemptId=${encodeURIComponent(item.id)}`)
          }
          onRetakeQuiz={(item) => handleRetake(item.id)}
          emptyAction={
            <Link
              to="/student/quiz/setup"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#6418C8] px-5 py-2 text-sm font-semibold text-white hover:bg-[#301064]"
            >
              <span>Start Your First Quiz</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          }
        />
      </div>
    </StudentLayout>
  );
}
