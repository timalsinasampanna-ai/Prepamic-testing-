import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardCheck,
  Target,
} from 'lucide-react';
import { StudentLayout } from '../../components/student/StudentLayout';
import { StatCard } from '../../components/student/StatCard';
import { useStudent } from '../../context/StudentContext';
import { STUDENT_CHAPTERS } from '../../data/chapters';
import { computeDashboardMetrics } from '../../services/scoringService';

export function Performance() {
  const { attempts, chapterProgress } = useStudent();
  const metrics = useMemo(() => computeDashboardMetrics(attempts), [attempts]);

  const chapterNameLookup = useMemo(
    () => new Map(STUDENT_CHAPTERS.map((ch) => [ch.id, `${ch.name} · ${ch.subjectId}`])),
    []
  );

  const chapterRows = useMemo(
    () =>
      Object.values(chapterProgress)
        .sort((a, b) => b.lastPracticedMs - a.lastPracticedMs)
        .map((entry) => ({
          id: entry.chapterId,
          chapter: chapterNameLookup.get(entry.chapterId) ?? entry.chapterId,
          practiced: entry.practicedQuestions,
          progress: entry.bestPercentage,
          masteryLabel:
            entry.bestPercentage >= 80
              ? ('Strong' as const)
              : entry.bestPercentage >= 55
                ? ('Steady' as const)
                : ('Review Next' as const),
        })),
    [chapterProgress, chapterNameLookup]
  );

  const chartW = 560;
  const chartH = 200;
  const padX = 36;
  const padY = 26;
  const usableW = chartW - padX * 2;
  const usableH = chartH - padY * 2;

  const points = metrics.recentTrend.map((item, idx) => {
    const ratio =
      metrics.recentTrend.length > 1
        ? idx / (metrics.recentTrend.length - 1)
        : 0.5;
    const x = padX + ratio * usableW;
    const y = padY + (1 - item.score / 100) * usableH;
    return { ...item, x, y };
  });

  const linePath = points
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`)
    .join(' ');
  const areaPath =
    points.length > 1
      ? `${linePath} L ${points[points.length - 1].x} ${chartH - padY} L ${points[0].x} ${chartH - padY} Z`
      : '';

  return (
    <StudentLayout pageTitle="Performance">
      <div className="space-y-8">
        <div>
          <h2 className="font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-[#171426]">
            Performance Analytics
          </h2>
          <p className="mt-1.5 text-sm text-[#625D70]">
            Real-time metrics computed directly from your locally saved quiz
            attempts.
          </p>
        </div>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Total Quizzes"
            value={metrics.totalQuizzes}
            helperText="Completed attempts"
            icon={ClipboardCheck}
            tone="purple"
          />
          <StatCard
            label="Average Score"
            value={`${metrics.averageScore}%`}
            helperText="Mean percentage"
            icon={Award}
            tone="pink"
            progress={metrics.averageScore}
          />
          <StatCard
            label="Overall Accuracy"
            value={`${metrics.overallAccuracy}%`}
            helperText="Correct / attempted"
            icon={Target}
            tone="blue"
            progress={metrics.overallAccuracy}
          />
          <StatCard
            label="Questions Practiced"
            value={metrics.totalQuestionsPracticed}
            helperText="Answered MCQs"
            icon={CheckCircle2}
            tone="dark"
          />
        </section>

        {metrics.totalQuizzes === 0 ? (
          <div className="rounded-2xl border border-[#EEE5FB] bg-white p-12 text-center">
            <h3 className="font-[var(--font-display)] text-lg font-bold text-[#171426]">
              Complete your first quiz to unlock analytics
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#625D70]">
              Once you submit a quiz, your score trend chart, subject-wise
              accuracy, and chapter mastery indicators will update
              automatically.
            </p>
            <Link
              to="/student/quiz/setup"
              className="mt-6 inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#6418C8] px-5 py-2 text-sm font-semibold text-white hover:bg-[#301064]"
            >
              <span>Start a Quiz</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <>
            <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="rounded-2xl border border-[#EEE5FB] bg-white p-6 lg:col-span-7">
                <div>
                  <h3 className="font-[var(--font-display)] text-base font-bold text-[#171426]">
                    Recent Performance Trend
                  </h3>
                  <p className="text-xs text-[#625D70]">
                    Percentage score across your most recent attempts
                  </p>
                </div>

                <div className="mt-5 w-full overflow-x-auto">
                  <svg
                    viewBox={`0 0 ${chartW} ${chartH}`}
                    className="h-52 w-full min-w-[360px]"
                    role="img"
                    aria-label="Score percentage trend chart across completed quizzes"
                  >
                    <defs>
                      <linearGradient
                        id="perfAreaGrad"
                        x1="0%"
                        y1="0%"
                        x2="0%"
                        y2="100%"
                      >
                        <stop
                          offset="0%"
                          stopColor="#6418C8"
                          stopOpacity="0.22"
                        />
                        <stop
                          offset="100%"
                          stopColor="#6418C8"
                          stopOpacity="0.01"
                        />
                      </linearGradient>
                    </defs>

                    {[0, 25, 50, 75, 100].map((tick) => {
                      const y = padY + (1 - tick / 100) * usableH;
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
                            x={6}
                            y={y + 4}
                            fill="#625D70"
                            fontSize="10"
                            fontFamily="DM Sans, sans-serif"
                          >
                            {tick}%
                          </text>
                        </g>
                      );
                    })}

                    {areaPath && <path d={areaPath} fill="url(#perfAreaGrad)" />}
                    {points.length > 1 && (
                      <path
                        d={linePath}
                        fill="none"
                        stroke="#6418C8"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    )}

                    {points.map((point) => (
                      <g key={point.label}>
                        <circle
                          cx={point.x}
                          cy={point.y}
                          r="5"
                          fill="#FFFFFF"
                          stroke="#6418C8"
                          strokeWidth="2.5"
                        />
                        <text
                          x={point.x}
                          y={point.y - 11}
                          textAnchor="middle"
                          fill="#301064"
                          fontSize="10"
                          fontWeight="600"
                        >
                          {point.score}%
                        </text>
                        <text
                          x={point.x}
                          y={chartH - 6}
                          textAnchor="middle"
                          fill="#625D70"
                          fontSize="11"
                        >
                          {point.label}
                        </text>
                      </g>
                    ))}
                  </svg>
                </div>
              </div>

              <div className="rounded-2xl border border-[#EEE5FB] bg-white p-6 lg:col-span-5">
                <h3 className="font-[var(--font-display)] text-base font-bold text-[#171426]">
                  Subject-wise Performance
                </h3>
                <p className="mt-0.5 text-xs text-[#625D70]">
                  Accuracy derived from answered questions
                </p>

                <div className="mt-6 space-y-5">
                  {metrics.subjectPerformance.map((item) => (
                    <div key={item.subject} className="space-y-1.5">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-semibold text-[#171426]">
                          {item.subject}
                        </span>
                        <span className="text-xs text-[#625D70] tabular-nums">
                          {item.attempted} Qs ·{' '}
                          <strong className="font-semibold text-[#301064]">
                            {item.accuracy}%
                          </strong>
                        </span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F4EAFF]">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${item.accuracy}%`,
                            backgroundColor: item.color,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-[#EEE5FB] bg-white p-6">
              <h3 className="font-[var(--font-display)] text-base font-bold text-[#171426]">
                Chapter-wise Practice Progress
              </h3>
              <p className="text-xs text-[#625D70]">
                Best accuracy recorded per chapter from your completed quizzes.
              </p>

              <div className="mt-5 divide-y divide-[#EEE5FB]">
                {chapterRows.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-[#171426] capitalize">
                        {item.chapter}
                      </p>
                      <p className="text-xs text-[#625D70] tabular-nums">
                        {item.practiced} questions answered
                      </p>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="h-2 w-36 overflow-hidden rounded-full bg-[#F4EAFF]">
                        <div
                          className="h-full rounded-full prepamic-gradient-bg"
                          style={{ width: `${item.progress}%` }}
                        />
                      </div>
                      <span className="w-10 text-right text-xs font-bold text-[#301064] tabular-nums">
                        {item.progress}%
                      </span>
                      <span
                        className={`w-24 text-right text-xs font-semibold ${
                          item.masteryLabel === 'Strong'
                            ? 'text-[#15803D]'
                            : item.masteryLabel === 'Steady'
                              ? 'text-[#2877DF]'
                              : 'text-[#B45309]'
                        }`}
                      >
                        {item.masteryLabel}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </StudentLayout>
  );
}
