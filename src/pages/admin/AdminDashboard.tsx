import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  ClipboardList,
  FileSpreadsheet,
  FolderKanban,
  HelpCircle,
  Layers,
  Plus,
  SlidersHorizontal,
  Users,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { AdminStatCard } from '../../components/admin/AdminStatCard';
import { AdminStatusText } from '../../components/admin/AdminStatusText';
import { useAdmin } from '../../context/AdminContext';
import { useStudent } from '../../context/StudentContext';
import { SAMPLE_ADMIN_ACTIVITY, SAMPLE_STUDENTS } from '../../data/adminSampleData';
import { formatShortDate } from '../../services/adminStorageService';
import { sortAttemptsNewestFirst } from '../../services/quizHistoryService';
import { computeDashboardMetrics } from '../../services/scoringService';
import type { AdminActivityEntry } from '../../types/admin';

export function AdminDashboard() {
  const { categories, subjects, chapters, questions } = useAdmin();
  const { attempts } = useStudent();

  const metrics = useMemo(() => computeDashboardMetrics(attempts), [attempts]);

  const activeQuestionsCount = useMemo(
    () => questions.filter((q) => q.status === 'active').length,
    [questions]
  );

  // Derived breakdown: Questions by Category
  const byCategory = useMemo(() => {
    const total = Math.max(1, questions.length);
    return [...categories]
      .sort((a, b) => a.displayOrder - b.displayOrder)
      .map((cat) => {
        const count = questions.filter((q) => q.categoryId === cat.id).length;
        return {
          id: cat.id,
          name: cat.name,
          count,
          pct: Math.round((count / total) * 100),
        };
      });
  }, [categories, questions]);

  // Derived breakdown: Questions by Subject (top 6)
  const bySubject = useMemo(() => {
    const counts = new Map<string, number>();
    for (const q of questions) {
      const sub = subjects.find(
        (s) => s.categoryId === q.categoryId && s.id === q.subjectId
      );
      const label = sub ? sub.name : q.subjectId;
      counts.set(label, (counts.get(label) ?? 0) + 1);
    }
    const max = Math.max(1, ...Array.from(counts.values()));
    return Array.from(counts.entries())
      .map(([name, count]) => ({
        name,
        count,
        pct: Math.round((count / max) * 100),
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [questions, subjects]);

  // Derived breakdown: Top Chapters by question count
  const byChapter = useMemo(() => {
    const counts = new Map<string, number>();
    for (const q of questions) {
      counts.set(q.chapterId, (counts.get(q.chapterId) ?? 0) + 1);
    }
    return chapters
      .map((ch) => ({
        id: ch.id,
        name: ch.name,
        count: counts.get(ch.id) ?? 0,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [chapters, questions]);

  const recentAttempts = useMemo(
    () => sortAttemptsNewestFirst(attempts).slice(0, 5),
    [attempts]
  );

  // Recent real local activity (separated clearly from sample fallback)
  const localActivity = useMemo<AdminActivityEntry[]>(() => {
    const items: AdminActivityEntry[] = [];
    const sortedQs = [...questions]
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .slice(0, 3);
    for (const q of sortedQs) {
      items.push({
        id: `q-${q.id}`,
        type: 'question',
        title: `Question ${q.id}: ${q.questionText.slice(0, 60)}${
          q.questionText.length > 60 ? '…' : ''
        }`,
        meta: `Local bank · ${q.status === 'active' ? 'Active' : 'Draft'}`,
        timestamp: formatShortDate(q.updatedAt),
        source: 'local',
      });
    }
    for (const att of recentAttempts.slice(0, 2)) {
      items.push({
        id: `att-${att.attemptId}`,
        type: 'attempt',
        title: `${att.quizName} (${att.result?.percentage ?? 0}%)`,
        meta: `Local student attempt · ${att.attemptId}`,
        timestamp: formatShortDate(att.submittedAtMs ?? att.startTimeMs),
        source: 'local',
      });
    }
    return items;
  }, [questions, recentAttempts]);

  const totalStudentsDisplay = SAMPLE_STUDENTS.length + (attempts.length > 0 ? 1 : 0);

  return (
    <AdminLayout breadcrumbs={[{ label: 'Admin' }, { label: 'Dashboard' }]}>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-[#171426] sm:text-3xl">
              Admin Dashboard
            </h1>
            <p className="mt-1 text-sm text-[#625D70]">
              Manage PREPAMIC's learning platform and question bank.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/admin/questions/import"
              className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-xl border border-[#D4BEF6] bg-white px-4 py-2 text-sm font-semibold text-[#6418C8] whitespace-nowrap transition-colors hover:bg-[#F4EAFF]"
            >
              <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
              <span>Import CSV</span>
            </Link>
            <Link
              to="/admin/questions/new"
              className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[#6418C8] px-5 py-2 text-sm font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#301064]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Question</span>
            </Link>
          </div>
        </div>

        {/* Statistics Grid (all derived) */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <AdminStatCard
            label="Total Categories"
            value={categories.length}
            helper={`${categories.filter((c) => c.status === 'active').length} active tracks`}
            icon={FolderKanban}
            accent="purple"
          />
          <AdminStatCard
            label="Total Subjects"
            value={subjects.length}
            helper={`${subjects.filter((s) => s.status === 'active').length} active subjects`}
            icon={BookOpen}
            accent="blue"
          />
          <AdminStatCard
            label="Total Chapters"
            value={chapters.length}
            helper={`${chapters.filter((ch) => ch.status === 'active').length} active chapters`}
            icon={Layers}
            accent="dark"
          />
          <AdminStatCard
            label="Total Questions"
            value={questions.length}
            helper={`${activeQuestionsCount} active · ${questions.length - activeQuestionsCount} draft`}
            icon={HelpCircle}
            accent="purple"
          />
          <AdminStatCard
            label="Students (Sample + Local)"
            value={totalStudentsDisplay}
            helper={`${SAMPLE_STUDENTS.length} sample${attempts.length > 0 ? ' · 1 local' : ''}`}
            icon={Users}
            accent="pink"
          />
          <AdminStatCard
            label="Local Quiz Attempts"
            value={attempts.length}
            helper={
              metrics.totalQuizzes > 0
                ? `Avg score ${metrics.averageScore}%`
                : 'No local attempts yet'
            }
            icon={ClipboardList}
            accent="blue"
          />
        </div>

        {/* Quick Actions */}
        <section className="rounded-2xl border border-[#EEE5FB] bg-white p-6">
          <h2 className="font-[var(--font-display)] text-base font-bold text-[#171426]">
            Quick Actions
          </h2>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <Link
              to="/admin/questions/new"
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[#6418C8] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#301064]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add Question</span>
            </Link>
            <Link
              to="/admin/questions/import"
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#D4BEF6] bg-[#F4EAFF]/60 px-4 py-2 text-xs font-semibold text-[#6418C8] transition-colors hover:bg-[#F4EAFF]"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Import CSV</span>
            </Link>
            <Link
              to="/admin/categories/new"
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-4 py-2 text-xs font-semibold text-[#171426] transition-colors hover:border-[#D4BEF6] hover:bg-[#F4EAFF]"
            >
              <FolderKanban className="h-3.5 w-3.5 text-[#6418C8]" aria-hidden="true" />
              <span>Add Category</span>
            </Link>
            <Link
              to="/admin/subjects/new"
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-4 py-2 text-xs font-semibold text-[#171426] transition-colors hover:border-[#D4BEF6] hover:bg-[#F4EAFF]"
            >
              <BookOpen className="h-3.5 w-3.5 text-[#6418C8]" aria-hidden="true" />
              <span>Add Subject</span>
            </Link>
            <Link
              to="/admin/chapters/new"
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-4 py-2 text-xs font-semibold text-[#171426] transition-colors hover:border-[#D4BEF6] hover:bg-[#F4EAFF]"
            >
              <Layers className="h-3.5 w-3.5 text-[#6418C8]" aria-hidden="true" />
              <span>Add Chapter</span>
            </Link>
            <Link
              to="/admin/quiz-settings"
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-4 py-2 text-xs font-semibold text-[#171426] transition-colors hover:border-[#D4BEF6] hover:bg-[#F4EAFF]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#6418C8]" aria-hidden="true" />
              <span>Manage Quiz Settings</span>
            </Link>
          </div>
        </section>

        {/* Question Bank Overview */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* By Category */}
          <section className="rounded-2xl border border-[#EEE5FB] bg-white p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-[var(--font-display)] text-base font-bold text-[#171426]">
                Questions by Category
              </h2>
              <Link
                to="/admin/categories"
                className="text-xs font-semibold text-[#6418C8] hover:underline"
              >
                Manage
              </Link>
            </div>
            <div className="mt-5 space-y-4">
              {byCategory.map((item) => (
                <div key={item.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#171426]">
                      {item.name}
                    </span>
                    <span className="text-[#625D70] tabular-nums">
                      {item.count} ({item.pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#F4EAFF]">
                    <div
                      className="h-full rounded-full bg-[#6418C8]"
                      style={{ width: `${item.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* By Subject */}
          <section className="rounded-2xl border border-[#EEE5FB] bg-white p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-[var(--font-display)] text-base font-bold text-[#171426]">
                Questions by Subject
              </h2>
              <Link
                to="/admin/subjects"
                className="text-xs font-semibold text-[#6418C8] hover:underline"
              >
                Manage
              </Link>
            </div>
            <div className="mt-5 space-y-4">
              {bySubject.length === 0 ? (
                <p className="text-xs text-[#625D70]">No questions added yet.</p>
              ) : (
                bySubject.map((item) => (
                  <div key={item.name} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#171426]">
                        {item.name}
                      </span>
                      <span className="text-[#625D70] tabular-nums">
                        {item.count} MCQs
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#E8F1FD]">
                      <div
                        className="h-full rounded-full bg-[#2877DF]"
                        style={{ width: `${item.pct}%` }}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* By Chapter */}
          <section className="rounded-2xl border border-[#EEE5FB] bg-white p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-[var(--font-display)] text-base font-bold text-[#171426]">
                Top Chapters
              </h2>
              <Link
                to="/admin/chapters"
                className="text-xs font-semibold text-[#6418C8] hover:underline"
              >
                Manage
              </Link>
            </div>
            <ul className="mt-4 divide-y divide-[#EEE5FB]">
              {byChapter.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-3 py-2.5 text-xs"
                >
                  <span className="truncate font-semibold text-[#171426]">
                    {item.name}
                  </span>
                  <span className="shrink-0 font-semibold text-[#6418C8] tabular-nums">
                    {item.count} Qs
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Student Activity & Recent Activity */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Local Student Activity */}
          <section className="rounded-2xl border border-[#EEE5FB] bg-white p-6 lg:col-span-7">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-[var(--font-display)] text-base font-bold text-[#171426]">
                  Student Activity (Local Records)
                </h2>
                <p className="text-xs text-[#625D70]">
                  Real quiz attempts completed in this browser · Avg Score{' '}
                  <strong className="tabular-nums">{metrics.averageScore}%</strong>
                </p>
              </div>
              <Link
                to="/admin/attempts"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#6418C8] hover:underline"
              >
                <span>View All</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            {recentAttempts.length === 0 ? (
              <div className="mt-5 rounded-xl bg-[#FBF9FF] px-5 py-8 text-center">
                <p className="text-sm font-semibold text-[#171426]">
                  No local student quiz attempts recorded yet
                </p>
                <p className="mt-1 text-xs text-[#625D70]">
                  Complete a quiz inside the Student Panel to see live attempt
                  records here.
                </p>
                <Link
                  to="/student/quiz/setup"
                  className="mt-4 inline-flex min-h-[38px] items-center rounded-xl bg-[#6418C8] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#301064]"
                >
                  Try Student Quiz
                </Link>
              </div>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[520px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#EEE5FB] text-[#625D70]">
                      <th className="py-2.5 pr-3 font-semibold">Quiz</th>
                      <th className="py-2.5 px-3 font-semibold">Subject</th>
                      <th className="py-2.5 px-3 font-semibold text-right">
                        Score
                      </th>
                      <th className="py-2.5 pl-3 font-semibold text-right">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EEE5FB]">
                    {recentAttempts.map((att) => (
                      <tr key={att.attemptId} className="hover:bg-[#FBF9FF]">
                        <td className="py-3 pr-3">
                          <p className="font-semibold text-[#171426]">
                            {att.quizName}
                          </p>
                          <p className="text-[11px] text-[#625D70] tabular-nums">
                            {att.attemptId} ·{' '}
                            {formatShortDate(att.submittedAtMs ?? att.startTimeMs)}
                          </p>
                        </td>
                        <td className="py-3 px-3 text-[#625D70]">
                          {att.subjectName}
                        </td>
                        <td className="py-3 px-3 text-right font-semibold text-[#171426] tabular-nums">
                          {att.result?.obtainedMarks ?? 0}/
                          {att.result?.maximumMarks ?? att.questions.length} (
                          {att.result?.percentage ?? 0}%)
                        </td>
                        <td className="py-3 pl-3 text-right">
                          <span className="inline-flex justify-end">
                            <AdminStatusText
                              status={
                                att.status === 'timed-out'
                                  ? 'Timed Out'
                                  : 'Submitted'
                              }
                            />
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Recent Activity Feed */}
          <section className="rounded-2xl border border-[#EEE5FB] bg-white p-6 lg:col-span-5">
            <h2 className="font-[var(--font-display)] text-base font-bold text-[#171426]">
              Recent Activity
            </h2>
            <p className="mt-0.5 text-xs text-[#625D70]">
              Real local changes separated from sample seed logs.
            </p>

            <div className="mt-4 space-y-5">
              <div>
                <p className="text-[11px] font-semibold text-[#6418C8]">
                  Local Workspace Records
                </p>
                <ul className="mt-2 divide-y divide-[#EEE5FB]">
                  {localActivity.map((item) => (
                    <li key={item.id} className="py-2.5">
                      <p className="text-xs font-semibold text-[#171426]">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#625D70] tabular-nums">
                        {item.meta} · {item.timestamp}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-[#EEE5FB] pt-4">
                <p className="text-[11px] font-semibold text-[#625D70]">
                  Sample Reference Activity
                </p>
                <ul className="mt-2 divide-y divide-[#EEE5FB]">
                  {SAMPLE_ADMIN_ACTIVITY.map((item) => (
                    <li key={item.id} className="py-2">
                      <p className="text-xs font-medium text-[#625D70]">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#625D70]/80 tabular-nums">
                        {item.meta} · {item.timestamp}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        </div>
      </div>
    </AdminLayout>
  );
}
