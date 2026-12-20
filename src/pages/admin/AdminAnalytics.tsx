import { useMemo } from 'react';
import { BarChart3, ClipboardList, HelpCircle, TrendingUp } from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { AdminStatCard } from '../../components/admin/AdminStatCard';
import { useAdmin } from '../../context/AdminContext';
import { useStudent } from '../../context/StudentContext';
import { computeDashboardMetrics } from '../../services/scoringService';

export function AdminAnalytics() {
  const { categories, subjects, chapters, questions } = useAdmin();
  const { attempts } = useStudent();

  const metrics = useMemo(() => computeDashboardMetrics(attempts), [attempts]);

  const byCategory = useMemo(() => {
    const total = Math.max(1, questions.length);
    return [...categories]
      .sort((a, b) => a.displayOrder - b.displayOrder)
      .map((cat) => {
        const count = questions.filter((q) => q.categoryId === cat.id).length;
        return { name: cat.name, count, pct: Math.round((count / total) * 100) };
      });
  }, [categories, questions]);

  const bySubject = useMemo(() => {
    const map = new Map<string, number>();
    for (const q of questions) {
      const sub = subjects.find(
        (s) => s.categoryId === q.categoryId && s.id === q.subjectId
      );
      const label = sub ? sub.name : q.subjectId;
      map.set(label, (map.get(label) ?? 0) + 1);
    }
    const max = Math.max(1, ...Array.from(map.values()));
    return Array.from(map.entries())
      .map(([name, count]) => ({
        name,
        count,
        pct: Math.round((count / max) * 100),
      }))
      .sort((a, b) => b.count - a.count);
  }, [questions, subjects]);

  const byChapter = useMemo(() => {
    const map = new Map<string, number>();
    for (const q of questions) {
      map.set(q.chapterId, (map.get(q.chapterId) ?? 0) + 1);
    }
    const max = Math.max(1, ...Array.from(map.values()));
    return chapters
      .map((ch) => ({
        id: ch.id,
        name: ch.name,
        count: map.get(ch.id) ?? 0,
        pct: Math.round(((map.get(ch.id) ?? 0) / max) * 100),
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);
  }, [chapters, questions]);

  const mostPracticedChapters = useMemo(() => {
    const map = new Map<string, number>();
    for (const att of attempts) {
      for (const chName of att.chapterNames) {
        map.set(chName, (map.get(chName) ?? 0) + 1);
      }
    }
    const max = Math.max(1, ...Array.from(map.values()));
    return Array.from(map.entries())
      .map(([name, count]) => ({
        name,
        count,
        pct: Math.round((count / max) * 100),
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [attempts]);

  // SVG line chart coordinates for recent local attempt trend
  const trendPoints = metrics.recentTrend;
  const chartW = 560;
  const chartH = 190;
  const padX = 36;
  const padY = 20;
  const innerW = chartW - padX * 2;
  const innerH = chartH - padY * 2;

  const polyline = trendPoints
    .map((pt, i) => {
      const x =
        trendPoints.length === 1
          ? padX + innerW / 2
          : padX + (i / (trendPoints.length - 1)) * innerW;
      const y = padY + innerH - (pt.score / 100) * innerH;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <AdminLayout
      breadcrumbs={[
        { label: 'Admin', to: '/admin/dashboard' },
        { label: 'Analytics' },
      ]}
    >
      <div className="space-y-8">
        <div>
          <h1 className="font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-[#171426]">
            Admin Analytics
          </h1>
          <p className="mt-1 text-sm text-[#625D70]">
            Calculated strictly from the local question bank and quiz attempts
            saved in this browser.
          </p>
        </div>

        {/* Summary KPIs */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <AdminStatCard
            label="Total Questions"
            value={questions.length}
            helper={`${questions.filter((q) => q.status === 'active').length} active`}
            icon={HelpCircle}
            accent="purple"
          />
          <AdminStatCard
            label="Local Quiz Attempts"
            value={metrics.totalQuizzes}
            helper={`${metrics.totalQuestionsPracticed} questions answered`}
            icon={ClipboardList}
            accent="blue"
          />
          <AdminStatCard
            label="Average Score"
            value={`${metrics.averageScore}%`}
            helper="Across completed local attempts"
            icon={TrendingUp}
            accent="pink"
          />
          <AdminStatCard
            label="Overall Accuracy"
            value={`${metrics.overallAccuracy}%`}
            helper="Correct / attempted ratio"
            icon={BarChart3}
            accent="dark"
          />
        </div>

        {/* Question Bank Distribution */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-[#EEE5FB] bg-white p-6">
            <h2 className="font-[var(--font-display)] text-base font-bold text-[#171426]">
              Questions by Category
            </h2>
            <div className="mt-5 space-y-4">
              {byCategory.map((item) => (
                <div key={item.name} className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-[#171426]">
                      {item.name}
                    </span>
                    <span className="text-[#625D70] tabular-nums">
                      {item.count} ({item.pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-[#F4EAFF]">
                    <div
                      className="h-full rounded-full bg-[#6418C8]"
                      style={{ width: `${item.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-[#EEE5FB] bg-white p-6">
            <h2 className="font-[var(--font-display)] text-base font-bold text-[#171426]">
              Questions by Subject
            </h2>
            <div className="mt-5 space-y-4">
              {bySubject.map((item) => (
                <div key={item.name} className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-[#171426]">
                      {item.name}
                    </span>
                    <span className="text-[#625D70] tabular-nums">
                      {item.count} MCQs
                    </span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-[#E8F1FD]">
                    <div
                      className="h-full rounded-full bg-[#2877DF]"
                      style={{ width: `${item.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Chapters Breakdown & Practice Trends */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section className="rounded-2xl border border-[#EEE5FB] bg-white p-6 lg:col-span-6">
            <h2 className="font-[var(--font-display)] text-base font-bold text-[#171426]">
              Questions by Chapter (Top 8)
            </h2>
            <div className="mt-4 space-y-3">
              {byChapter.map((item) => (
                <div key={item.id} className="space-y-1">
                  <div className="flex justify-between gap-2 text-xs">
                    <span className="truncate font-semibold text-[#171426]">
                      {item.name}
                    </span>
                    <span className="shrink-0 text-[#625D70] tabular-nums">
                      {item.count} Qs
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-[#FCEBF7]">
                    <div
                      className="h-full rounded-full bg-[#EC54C7]"
                      style={{ width: `${item.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-[#EEE5FB] bg-white p-6 lg:col-span-6">
            <h2 className="font-[var(--font-display)] text-base font-bold text-[#171426]">
              Student Practice Trend (Local Attempts)
            </h2>
            {trendPoints.length === 0 ? (
              <div className="mt-6 rounded-xl bg-[#FBF9FF] px-4 py-12 text-center text-xs text-[#625D70]">
                No completed local quiz attempts yet. Complete quizzes in the
                Student Panel to view live score trends here.
              </div>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <svg
                  viewBox={`0 0 ${chartW} ${chartH}`}
                  className="w-full min-w-[340px]"
                  role="img"
                  aria-label="Recent student quiz score trend"
                >
                  {[0, 50, 100].map((tick) => {
                    const y = padY + innerH - (tick / 100) * innerH;
                    return (
                      <g key={tick}>
                        <line
                          x1={padX}
                          y1={y}
                          x2={chartW - padX}
                          y2={y}
                          stroke="#EEE5FB"
                          strokeDasharray="4 4"
                        />
                        <text
                          x={8}
                          y={y + 4}
                          fontSize="11"
                          fill="#625D70"
                        >
                          {tick}%
                        </text>
                      </g>
                    );
                  })}
                  {trendPoints.length > 1 && (
                    <polyline
                      fill="none"
                      stroke="#6418C8"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={polyline}
                    />
                  )}
                  {trendPoints.map((pt, i) => {
                    const x =
                      trendPoints.length === 1
                        ? padX + innerW / 2
                        : padX + (i / (trendPoints.length - 1)) * innerW;
                    const y = padY + innerH - (pt.score / 100) * innerH;
                    return (
                      <g key={`${pt.label}-${i}`}>
                        <circle
                          cx={x}
                          cy={y}
                          r={5}
                          fill="#6418C8"
                          stroke="#FFFFFF"
                          strokeWidth="2"
                        />
                        <text
                          x={x}
                          y={chartH - 4}
                          fontSize="11"
                          textAnchor="middle"
                          fill="#625D70"
                        >
                          {pt.label}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            )}
          </section>
        </div>

        {/* Most Practiced Subjects & Chapters */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-[#EEE5FB] bg-white p-6">
            <h2 className="font-[var(--font-display)] text-base font-bold text-[#171426]">
              Most Practiced Subjects
            </h2>
            {metrics.subjectPerformance.length === 0 ? (
              <p className="mt-4 text-xs text-[#625D70]">
                No local practice activity recorded yet.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-[#EEE5FB]">
                {metrics.subjectPerformance.map((sub) => (
                  <li
                    key={sub.subject}
                    className="flex items-center justify-between py-2.5 text-xs"
                  >
                    <span className="font-semibold text-[#171426]">
                      {sub.subject}
                    </span>
                    <span className="text-[#625D70] tabular-nums">
                      {sub.attempted} attempted · {sub.accuracy}% accuracy
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-2xl border border-[#EEE5FB] bg-white p-6">
            <h2 className="font-[var(--font-display)] text-base font-bold text-[#171426]">
              Most Practiced Chapters
            </h2>
            {mostPracticedChapters.length === 0 ? (
              <p className="mt-4 text-xs text-[#625D70]">
                No local practice activity recorded yet.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {mostPracticedChapters.map((ch) => (
                  <div key={ch.name} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="truncate font-semibold text-[#171426]">
                        {ch.name}
                      </span>
                      <span className="shrink-0 text-[#625D70] tabular-nums">
                        {ch.count} attempt{ch.count === 1 ? '' : 's'}
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-[#F4EAFF]">
                      <div
                        className="h-full rounded-full bg-[#301064]"
                        style={{ width: `${ch.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </AdminLayout>
  );
}
