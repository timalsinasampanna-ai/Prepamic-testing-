import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpDown, Eye, Search, X } from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { AdminStatusText } from '../../components/admin/AdminStatusText';
import { useAdmin } from '../../context/AdminContext';
import { useStudent } from '../../context/StudentContext';
import { formatShortDate } from '../../services/adminStorageService';
import { formatDuration } from '../../services/timerService';
import type { QuizAttemptRecord } from '../../types/quiz';

export function AdminAttempts() {
  const { categories, subjects } = useAdmin();
  const { attempts, profile } = useStudent();

  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<
    'all' | 'submitted' | 'timed-out'
  >('all');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [selectedAttempt, setSelectedAttempt] =
    useState<QuizAttemptRecord | null>(null);

  const uniqueSubjects = useMemo(
    () => Array.from(new Map(subjects.map((s) => [s.id, s.name])).entries()),
    [subjects]
  );

  const filtered = useMemo(() => {
    const lower = query.trim().toLowerCase();
    const list = attempts.filter((att) => {
      if (categoryFilter !== 'all' && att.categoryId !== categoryFilter) {
        return false;
      }
      if (subjectFilter !== 'all' && att.subjectId !== subjectFilter) {
        return false;
      }
      if (statusFilter !== 'all' && att.status !== statusFilter) {
        return false;
      }
      if (!lower) return true;
      return (
        att.attemptId.toLowerCase().includes(lower) ||
        att.quizName.toLowerCase().includes(lower) ||
        att.subjectName.toLowerCase().includes(lower)
      );
    });

    list.sort((a, b) => {
      const tA = a.submittedAtMs ?? a.startTimeMs;
      const tB = b.submittedAtMs ?? b.startTimeMs;
      return sortOrder === 'newest' ? tB - tA : tA - tB;
    });
    return list;
  }, [attempts, categoryFilter, subjectFilter, statusFilter, query, sortOrder]);

  return (
    <AdminLayout
      breadcrumbs={[
        { label: 'Admin', to: '/admin/dashboard' },
        { label: 'Quiz Attempts' },
      ]}
    >
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-[#171426]">
              Quiz Attempts Management
            </h1>
            <p className="mt-1 text-sm text-[#625D70] tabular-nums">
              Inspecting {filtered.length} locally saved quiz attempt
              {filtered.length === 1 ? '' : 's'}. Submitted scores are read-only
              to preserve historical snapshot integrity.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setSortOrder((prev) => (prev === 'newest' ? 'oldest' : 'newest'))
            }
            className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-2 rounded-xl border border-[#EEE5FB] bg-white px-4 text-xs font-semibold text-[#301064] hover:bg-[#F4EAFF]"
          >
            <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              Sort: {sortOrder === 'newest' ? 'Newest First' : 'Oldest First'}
            </span>
          </button>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#625D70]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search ID, quiz, or subject..."
              className="h-11 w-full rounded-xl border border-[#EEE5FB] bg-white pl-10 pr-4 text-sm text-[#171426] focus:border-[#6418C8] focus:outline-none"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            aria-label="Filter attempts by category"
            className="h-11 rounded-xl border border-[#EEE5FB] bg-white px-3.5 text-sm font-medium text-[#171426] focus:border-[#6418C8] focus:outline-none"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          <select
            value={subjectFilter}
            onChange={(event) => setSubjectFilter(event.target.value)}
            aria-label="Filter attempts by subject"
            className="h-11 rounded-xl border border-[#EEE5FB] bg-white px-3.5 text-sm font-medium text-[#171426] focus:border-[#6418C8] focus:outline-none"
          >
            <option value="all">All Subjects</option>
            {uniqueSubjects.map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(
                event.target.value as 'all' | 'submitted' | 'timed-out'
              )
            }
            aria-label="Filter attempts by status"
            className="h-11 rounded-xl border border-[#EEE5FB] bg-white px-3.5 text-sm font-medium text-[#171426] focus:border-[#6418C8] focus:outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="submitted">Submitted</option>
            <option value="timed-out">Timed Out</option>
          </select>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-[#EEE5FB] bg-white px-6 py-14 text-center">
            <h2 className="font-[var(--font-display)] text-lg font-bold text-[#171426]">
              No Matching Quiz Attempts
            </h2>
            <p className="mt-1.5 text-sm text-[#625D70]">
              {attempts.length === 0
                ? 'Complete a quiz in the Student Panel to populate real local attempt history here.'
                : 'Try clearing or adjusting your active search filters.'}
            </p>
            {attempts.length === 0 && (
              <Link
                to="/student/quiz/setup"
                className="mt-5 inline-flex min-h-[42px] items-center rounded-xl bg-[#6418C8] px-5 py-2 text-sm font-semibold text-white hover:bg-[#301064]"
              >
                Open Student Quiz Setup
              </Link>
            )}
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden lg:block overflow-hidden rounded-2xl border border-[#EEE5FB] bg-white">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#EEE5FB] bg-[#FBF9FF] text-[#625D70]">
                      <th className="py-3 pl-5 pr-2 font-semibold">Attempt ID</th>
                      <th className="py-3 px-2 font-semibold">Student</th>
                      <th className="py-3 px-2 font-semibold">Quiz</th>
                      <th className="py-3 px-2 font-semibold text-right">Qs</th>
                      <th className="py-3 px-2 font-semibold text-right">Score</th>
                      <th className="py-3 px-2 font-semibold">Date</th>
                      <th className="py-3 px-2 font-semibold">Duration</th>
                      <th className="py-3 px-2 font-semibold">Status</th>
                      <th className="py-3 pl-2 pr-5 font-semibold text-right">
                        Details
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EEE5FB]">
                    {filtered.map((att) => (
                      <tr key={att.attemptId} className="hover:bg-[#FBF9FF]">
                        <td className="py-3.5 pl-5 pr-2 font-mono text-[11px] text-[#625D70] whitespace-nowrap">
                          {att.attemptId}
                        </td>
                        <td className="py-3.5 px-2 text-[#171426] font-medium whitespace-nowrap">
                          {profile.fullName} (Local)
                        </td>
                        <td className="py-3.5 px-2">
                          <p className="font-semibold text-[#171426]">
                            {att.quizName}
                          </p>
                          <p className="text-[11px] text-[#625D70]">
                            {att.categoryName} · {att.subjectName}
                          </p>
                        </td>
                        <td className="py-3.5 px-2 text-right text-[#625D70] tabular-nums">
                          {att.questions.length}
                        </td>
                        <td className="py-3.5 px-2 text-right font-semibold text-[#6418C8] tabular-nums whitespace-nowrap">
                          {att.result?.obtainedMarks ?? 0}/
                          {att.result?.maximumMarks ?? att.questions.length} (
                          {att.result?.percentage ?? 0}%)
                        </td>
                        <td className="py-3.5 px-2 text-[#625D70] whitespace-nowrap tabular-nums">
                          {formatShortDate(att.submittedAtMs ?? att.startTimeMs)}
                        </td>
                        <td className="py-3.5 px-2 text-[#625D70] whitespace-nowrap tabular-nums">
                          {formatDuration(att.elapsedSeconds ?? 0)}
                        </td>
                        <td className="py-3.5 px-2">
                          <AdminStatusText
                            status={
                              att.status === 'timed-out'
                                ? 'Timed Out'
                                : 'Submitted'
                            }
                          />
                        </td>
                        <td className="py-3.5 pl-2 pr-5 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedAttempt(att)}
                            className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-lg border border-[#EEE5FB] bg-white px-3 text-xs font-semibold text-[#301064] hover:bg-[#F4EAFF] hover:text-[#6418C8]"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>View</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mobile Cards */}
            <div className="space-y-3 lg:hidden">
              {filtered.map((att) => (
                <article
                  key={att.attemptId}
                  className="rounded-2xl border border-[#EEE5FB] bg-white p-4 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-mono text-[11px] text-[#625D70]">
                        {att.attemptId}
                      </p>
                      <h3 className="font-bold text-[#171426]">
                        {att.quizName}
                      </h3>
                    </div>
                    <AdminStatusText
                      status={
                        att.status === 'timed-out' ? 'Timed Out' : 'Submitted'
                      }
                    />
                  </div>
                  <p className="text-xs text-[#625D70] tabular-nums">
                    {att.categoryName} · {att.subjectName} ·{' '}
                    {att.result?.obtainedMarks ?? 0}/
                    {att.result?.maximumMarks ?? att.questions.length} (
                    {att.result?.percentage ?? 0}%) ·{' '}
                    {formatDuration(att.elapsedSeconds ?? 0)}
                  </p>
                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={() => setSelectedAttempt(att)}
                      className="min-h-[38px] cursor-pointer rounded-xl bg-[#F4EAFF] px-4 text-xs font-semibold text-[#6418C8]"
                    >
                      View Details
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Read-Only Attempt Details Modal */}
      {selectedAttempt && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#171426]/50 p-4 backdrop-blur-xs"
          onClick={() => setSelectedAttempt(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Attempt details"
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#EEE5FB] bg-white p-6 shadow-2xl space-y-5"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#EEE5FB] pb-4">
              <div>
                <p className="font-mono text-xs text-[#6418C8]">
                  {selectedAttempt.attemptId}
                </p>
                <h2 className="mt-1 font-[var(--font-display)] text-lg font-bold text-[#171426]">
                  {selectedAttempt.quizName}
                </h2>
                <p className="text-xs text-[#625D70]">
                  {selectedAttempt.categoryName} · {selectedAttempt.subjectName} ·{' '}
                  {formatShortDate(
                    selectedAttempt.submittedAtMs ?? selectedAttempt.startTimeMs
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAttempt(null)}
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#625D70] hover:bg-[#F4EAFF]"
                aria-label="Close details"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {selectedAttempt.result && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl bg-[#FBF9FF] p-3 text-center">
                  <p className="text-[11px] text-[#625D70]">Score</p>
                  <p className="mt-0.5 font-[var(--font-display)] text-base font-extrabold text-[#6418C8] tabular-nums">
                    {selectedAttempt.result.obtainedMarks}/
                    {selectedAttempt.result.maximumMarks}
                  </p>
                </div>
                <div className="rounded-xl bg-[#FBF9FF] p-3 text-center">
                  <p className="text-[11px] text-[#625D70]">Percentage</p>
                  <p className="mt-0.5 font-[var(--font-display)] text-base font-extrabold text-[#171426] tabular-nums">
                    {selectedAttempt.result.percentage}%
                  </p>
                </div>
                <div className="rounded-xl bg-[#F0FDF4] p-3 text-center">
                  <p className="text-[11px] text-[#15803D]">Correct</p>
                  <p className="mt-0.5 font-[var(--font-display)] text-base font-extrabold text-[#15803D] tabular-nums">
                    {selectedAttempt.result.correctAnswers}
                  </p>
                </div>
                <div className="rounded-xl bg-[#FEF2F2] p-3 text-center">
                  <p className="text-[11px] text-[#B91C1C]">Incorrect</p>
                  <p className="mt-0.5 font-[var(--font-display)] text-base font-extrabold text-[#B91C1C] tabular-nums">
                    {selectedAttempt.result.incorrectAnswers}
                  </p>
                </div>
              </div>
            )}

            <div className="space-y-3">
              <p className="text-xs font-bold text-[#171426]">
                Frozen Question Snapshot ({selectedAttempt.questions.length} Qs)
              </p>
              <ul className="divide-y divide-[#EEE5FB] rounded-xl border border-[#EEE5FB] px-4">
                {selectedAttempt.questions.map((q, idx) => {
                  const chosen = selectedAttempt.answers[q.id];
                  const isCorrect = chosen === q.correctAnswer;
                  return (
                    <li key={q.id} className="py-3 text-xs">
                      <p className="font-semibold text-[#171426]">
                        {idx + 1}. {q.questionText}
                      </p>
                      <p className="mt-1 text-[#625D70]">
                        Result:{' '}
                        <strong
                          className={
                            !chosen
                              ? 'text-[#625D70]'
                              : isCorrect
                                ? 'text-[#15803D]'
                                : 'text-[#B91C1C]'
                          }
                        >
                          {!chosen
                            ? 'Unanswered'
                            : isCorrect
                              ? 'Correct'
                              : 'Incorrect'}
                        </strong>
                        {' · '}Snapshot ID: <span className="font-mono">{q.id}</span>
                      </p>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
