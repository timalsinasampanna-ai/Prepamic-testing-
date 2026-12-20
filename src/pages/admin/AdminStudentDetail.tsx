import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ClipboardList, TrendingUp } from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { AdminStatCard } from '../../components/admin/AdminStatCard';
import { AdminStatusText } from '../../components/admin/AdminStatusText';
import { useAdmin } from '../../context/AdminContext';
import { useStudent } from '../../context/StudentContext';
import { SAMPLE_STUDENTS } from '../../data/adminSampleData';
import { formatShortDate } from '../../services/adminStorageService';
import { sortAttemptsNewestFirst } from '../../services/quizHistoryService';
import { computeDashboardMetrics } from '../../services/scoringService';

export function AdminStudentDetail() {
  const { studentId } = useParams<{ studentId: string }>();
  const { categories } = useAdmin();
  const { profile, attempts } = useStudent();

  const isLocal = studentId === 'STU-LOCAL-001';
  const sample = SAMPLE_STUDENTS.find((s) => s.id === studentId);
  const metrics = useMemo(() => computeDashboardMetrics(attempts), [attempts]);
  const sortedLocalAttempts = useMemo(
    () => sortAttemptsNewestFirst(attempts),
    [attempts]
  );

  if (!isLocal && !sample) {
    return (
      <AdminLayout
        breadcrumbs={[
          { label: 'Admin', to: '/admin/dashboard' },
          { label: 'Students', to: '/admin/students' },
          { label: 'Not Found' },
        ]}
      >
        <div className="mx-auto max-w-lg rounded-2xl border border-[#EEE5FB] bg-white p-8 text-center">
          <h1 className="font-[var(--font-display)] text-lg font-bold text-[#171426]">
            Student Not Found
          </h1>
          <Link
            to="/admin/students"
            className="mt-5 inline-flex min-h-[40px] items-center rounded-xl bg-[#6418C8] px-5 py-2 text-sm font-semibold text-white"
          >
            Back to Students
          </Link>
        </div>
      </AdminLayout>
    );
  }

  const displayName = isLocal ? `${profile.fullName} (Local Browser)` : sample!.name;
  const email = isLocal ? profile.email : sample!.email;
  const categoryName = isLocal
    ? categories.find((c) => c.id === profile.categoryId)?.name ??
      profile.categoryId
    : sample!.categoryName;
  const joined = isLocal ? profile.joinedDate : sample!.joinedDate;
  const totalAttempts = isLocal ? metrics.totalQuizzes : sample!.attemptsCount;
  const avgScore = isLocal ? metrics.averageScore : sample!.averageScore;

  return (
    <AdminLayout
      breadcrumbs={[
        { label: 'Admin', to: '/admin/dashboard' },
        { label: 'Students', to: '/admin/students' },
        { label: studentId ?? 'Student' },
      ]}
    >
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold text-[#6418C8]">
              {isLocal ? 'Real Local Browser Activity' : 'Sample Student Record'} ·{' '}
              {studentId}
            </p>
            <h1 className="mt-1 font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-[#171426]">
              {displayName}
            </h1>
            <p className="mt-1 text-sm text-[#625D70]">
              {email} · {categoryName} · Joined {joined}
            </p>
          </div>
          <Link
            to="/admin/students"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#EEE5FB] bg-white px-4 text-xs font-semibold text-[#301064] hover:bg-[#F4EAFF]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Students</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <AdminStatCard
            label="Total Quiz Attempts"
            value={totalAttempts}
            helper={isLocal ? 'Saved in localStorage' : 'Sample count'}
            icon={ClipboardList}
            accent="purple"
          />
          <AdminStatCard
            label="Average Score"
            value={`${avgScore}%`}
            helper={isLocal ? `Overall accuracy ${metrics.overallAccuracy}%` : 'Sample metric'}
            icon={TrendingUp}
            accent="blue"
          />
        </div>

        <section className="rounded-2xl border border-[#EEE5FB] bg-white p-6">
          <h2 className="font-[var(--font-display)] text-base font-bold text-[#171426]">
            Quiz History
          </h2>
          <p className="mt-0.5 text-xs text-[#625D70]">
            {isLocal
              ? 'Actual attempts completed on this device.'
              : 'Illustrative sample history for UI preview.'}
          </p>

          <div className="mt-4 overflow-x-auto">
            {isLocal ? (
              sortedLocalAttempts.length === 0 ? (
                <p className="rounded-xl bg-[#FBF9FF] px-4 py-8 text-center text-sm text-[#625D70]">
                  No local quizzes have been completed yet.
                </p>
              ) : (
                <table className="w-full min-w-[540px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#EEE5FB] text-[#625D70]">
                      <th className="py-2.5 pr-3 font-semibold">Quiz</th>
                      <th className="py-2.5 px-3 font-semibold">Subject</th>
                      <th className="py-2.5 px-3 font-semibold text-right">Score</th>
                      <th className="py-2.5 px-3 font-semibold">Date</th>
                      <th className="py-2.5 pl-3 font-semibold text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EEE5FB]">
                    {sortedLocalAttempts.map((att) => (
                      <tr key={att.attemptId}>
                        <td className="py-3 pr-3 font-semibold text-[#171426]">
                          {att.quizName}
                        </td>
                        <td className="py-3 px-3 text-[#625D70]">
                          {att.subjectName}
                        </td>
                        <td className="py-3 px-3 text-right font-semibold text-[#6418C8] tabular-nums">
                          {att.result?.obtainedMarks ?? 0}/
                          {att.result?.maximumMarks ?? att.questions.length} (
                          {att.result?.percentage ?? 0}%)
                        </td>
                        <td className="py-3 px-3 text-[#625D70] tabular-nums">
                          {formatShortDate(att.submittedAtMs ?? att.startTimeMs)}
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
              )
            ) : (
              <table className="w-full min-w-[540px] text-left text-xs">
                <thead>
                  <tr className="border-b border-[#EEE5FB] text-[#625D70]">
                    <th className="py-2.5 pr-3 font-semibold">Quiz</th>
                    <th className="py-2.5 px-3 font-semibold">Subject</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Score</th>
                    <th className="py-2.5 px-3 font-semibold">Date</th>
                    <th className="py-2.5 pl-3 font-semibold text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEE5FB]">
                  {sample!.recentAttempts.map((att) => (
                    <tr key={att.id}>
                      <td className="py-3 pr-3 font-semibold text-[#171426]">
                        {att.quizName}
                      </td>
                      <td className="py-3 px-3 text-[#625D70]">{att.subject}</td>
                      <td className="py-3 px-3 text-right font-semibold text-[#6418C8] tabular-nums">
                        {att.scoreLabel} ({att.percentage}%)
                      </td>
                      <td className="py-3 px-3 text-[#625D70] tabular-nums">
                        {att.date}
                      </td>
                      <td className="py-3 pl-3 text-right">
                        <span className="inline-flex justify-end">
                          <AdminStatusText status={att.status} />
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>
      </div>
    </AdminLayout>
  );
}
