import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardCheck,
  PlayCircle,
  Target,
  TrendingUp,
} from 'lucide-react';
import { StudentLayout } from '../../components/student/StudentLayout';
import { StatCard } from '../../components/student/StatCard';
import { CategoryCard } from '../../components/student/CategoryCard';
import { HistoryTable } from '../../components/student/HistoryTable';
import { QUIZ_CONFIG } from '../../config/quizConfig';
import { useStudent } from '../../context/StudentContext';
import { STUDENT_CATEGORIES, getCategoryById } from '../../data/categories';
import { RECOMMENDED_PRACTICE } from '../../data/performance';
import {
  mapAttemptToHistoryRow,
  sortAttemptsNewestFirst,
} from '../../services/quizHistoryService';
import { computeDashboardMetrics } from '../../services/scoringService';

export function Dashboard() {
  const {
    profile,
    attempts,
    activeAttempt,
    chapterProgress,
    setQuizSetup,
    getAttemptById,
    retakeAttempt,
    showToast,
  } = useStudent();
  const navigate = useNavigate();
  const selectedCategory = getCategoryById(profile.categoryId);

  const metrics = useMemo(() => computeDashboardMetrics(attempts), [attempts]);

  const recentHistoryRows = useMemo(
    () =>
      sortAttemptsNewestFirst(attempts)
        .slice(0, 4)
        .map(mapAttemptToHistoryRow),
    [attempts]
  );

  const chapterProgressSummary = useMemo(() => {
    return Object.values(chapterProgress)
      .sort((a, b) => b.lastPracticedMs - a.lastPracticedMs)
      .slice(0, 3);
  }, [chapterProgress]);

  const maxTrendScore =
    metrics.recentTrend.length > 0
      ? Math.max(100, ...metrics.recentTrend.map((p) => p.score))
      : 100;

  return (
    <StudentLayout pageTitle="Student Dashboard">
      <div className="space-y-8">
        {/* Welcome Banner */}
        <section className="flex flex-col justify-between gap-6 rounded-2xl border border-[#EEE5FB] bg-white p-6 sm:flex-row sm:items-center sm:p-7">
          <div className="flex items-start gap-4">
            <span
              className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-sm font-extrabold text-white"
              style={{ backgroundColor: profile.avatarColor }}
            >
              {profile.avatarInitials}
            </span>
            <div>
              <p className="text-xs font-semibold text-[#6418C8]">
                {selectedCategory?.name ?? 'Entrance Preparation'} ·{' '}
                {profile.fullName}
              </p>
              <h2 className="mt-0.5 font-[var(--font-display)] text-xl font-extrabold tracking-tight text-[#171426] sm:text-2xl">
                Welcome back, Student!
              </h2>
              <p className="mt-1 text-sm text-[#625D70]">
                {metrics.totalQuizzes > 0
                  ? 'Your latest quiz attempts and scores are synced locally.'
                  : 'Start your first quiz to begin tracking scores and accuracy.'}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-3">
            {activeAttempt && activeAttempt.status === 'in-progress' ? (
              <Link
                to="/student/quiz/attempt"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#6418C8] px-5 py-2 text-sm font-semibold text-white whitespace-nowrap transition-all hover:bg-[#301064]"
              >
                <PlayCircle className="h-4 w-4" aria-hidden="true" />
                <span>Resume Active Quiz</span>
              </Link>
            ) : (
              <Link
                to="/student/quiz/setup"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#6418C8] px-5 py-2 text-sm font-semibold text-white whitespace-nowrap transition-all hover:bg-[#301064]"
              >
                <span>Start Quick Quiz</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            )}
            <Link
              to="/student/categories"
              className="inline-flex min-h-[42px] items-center rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-4 py-2 text-sm font-semibold text-[#301064] whitespace-nowrap transition-colors hover:bg-[#F4EAFF]"
            >
              Browse Courses
            </Link>
          </div>
        </section>

        {/* Live Stats Cards derived from stored attempts */}
        <section
          aria-label="Dashboard statistics"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          <StatCard
            label="Quizzes Attempted"
            value={metrics.totalQuizzes}
            helperText={
              metrics.totalQuizzes === 0
                ? 'Complete a quiz to begin'
                : 'Stored locally in browser'
            }
            icon={ClipboardCheck}
            tone="purple"
          />
          <StatCard
            label="Questions Practiced"
            value={metrics.totalQuestionsPracticed}
            helperText="Total answered MCQs"
            icon={CheckCircle2}
            tone="blue"
          />
          <StatCard
            label="Average Score"
            value={`${metrics.averageScore}%`}
            helperText="Across completed quizzes"
            icon={Award}
            tone="pink"
            progress={metrics.averageScore}
          />
          <StatCard
            label="Overall Accuracy"
            value={`${metrics.overallAccuracy}%`}
            helperText="Correct / attempted ratio"
            icon={TrendingUp}
            tone="dark"
            progress={metrics.overallAccuracy}
          />
        </section>

        {/* Subject Performance & Trend Visualization */}
        <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="rounded-2xl border border-[#EEE5FB] bg-white p-6 xl:col-span-7">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-[var(--font-display)] text-base font-bold text-[#171426]">
                  Subject-wise Performance
                </h2>
                <p className="text-xs text-[#625D70]">
                  Calculated from your completed quiz attempts.
                </p>
              </div>
              <Link
                to="/student/performance"
                className="text-xs font-semibold text-[#6418C8] hover:underline whitespace-nowrap"
              >
                Full Analytics
              </Link>
            </div>

            {metrics.subjectPerformance.length === 0 ? (
              <div className="mt-6 rounded-xl bg-[#FBF9FF] px-5 py-8 text-center">
                <p className="text-sm font-semibold text-[#171426]">
                  No subject data yet
                </p>
                <p className="mt-1 text-xs text-[#625D70]">
                  Attempt a quiz in Physics, Chemistry, Mathematics, or Biology
                  to see live accuracy bars here.
                </p>
              </div>
            ) : (
              <div className="mt-6 space-y-4">
                {metrics.subjectPerformance.map((item) => (
                  <div key={item.subject} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-semibold text-[#171426]">
                        {item.subject}
                      </span>
                      <span className="text-xs text-[#625D70] tabular-nums">
                        {item.attempted} Qs ·{' '}
                        <strong className="font-semibold text-[#301064]">
                          {item.accuracy}% accuracy
                        </strong>
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#F4EAFF]">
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
            )}
          </div>

          <aside className="flex flex-col rounded-2xl border border-[#EEE5FB] bg-white p-6 xl:col-span-5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-[var(--font-display)] text-base font-bold text-[#171426]">
                  Recent Score Trend
                </h2>
                <p className="text-xs text-[#625D70]">
                  Last {Math.min(7, metrics.recentTrend.length)} completed
                  attempts
                </p>
              </div>
              <Link
                to="/student/history"
                className="text-xs font-semibold text-[#6418C8] hover:underline whitespace-nowrap"
              >
                History
              </Link>
            </div>

            {metrics.recentTrend.length === 0 ? (
              <div className="mt-6 flex flex-1 items-center justify-center rounded-xl bg-[#FBF9FF] px-4 py-8 text-center">
                <p className="text-xs text-[#625D70]">
                  Score trend bars appear automatically once you submit quizzes.
                </p>
              </div>
            ) : (
              <div className="mt-6 flex flex-1 items-end justify-between gap-2 min-h-[140px]">
                {metrics.recentTrend.map((point) => {
                  const heightPct = Math.round(
                    (point.score / maxTrendScore) * 100
                  );
                  return (
                    <div
                      key={point.label}
                      className="flex flex-1 flex-col items-center gap-2"
                    >
                      <span className="text-[11px] font-semibold text-[#301064] tabular-nums">
                        {point.score}%
                      </span>
                      <div className="flex h-24 w-full items-end rounded-lg bg-[#F4EAFF]/60 p-0.5">
                        <div
                          className="w-full rounded-md prepamic-gradient-bg transition-all duration-300"
                          style={{ height: `${Math.max(6, heightPct)}%` }}
                          title={`Attempt ${point.label}: ${point.score}%`}
                        />
                      </div>
                      <span className="text-[11px] text-[#625D70] whitespace-nowrap">
                        {point.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </aside>
        </section>

        {/* Chapter Practice Progress */}
        {chapterProgressSummary.length > 0 && (
          <section className="rounded-2xl border border-[#EEE5FB] bg-white p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-[var(--font-display)] text-base font-bold text-[#171426]">
                Recent Chapter Progress
              </h2>
              <span className="text-xs text-[#625D70] tabular-nums">
                {Object.keys(chapterProgress).length} chapter
                {Object.keys(chapterProgress).length === 1 ? '' : 's'} practiced
              </span>
            </div>
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
              {chapterProgressSummary.map((cp) => (
                <div
                  key={cp.chapterId}
                  className="rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] p-4"
                >
                  <p className="text-xs font-semibold text-[#6418C8] capitalize">
                    {cp.subjectId.replace('-', ' ')} · {cp.chapterId}
                  </p>
                  <p className="mt-2 font-[var(--font-display)] text-lg font-extrabold text-[#171426] tabular-nums">
                    Best: {cp.bestPercentage}%
                  </p>
                  <p className="mt-0.5 text-xs text-[#625D70] tabular-nums">
                    {cp.practicedQuestions} answered · {cp.attemptsCount}{' '}
                    attempt{cp.attemptsCount === 1 ? '' : 's'}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Explore Categories */}
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-[var(--font-display)] text-lg font-bold text-[#171426]">
                Explore Categories
              </h2>
              <p className="text-xs text-[#625D70]">
                Switch between Class 11, Class 12, IOE, and CEE preparation.
              </p>
            </div>
            <Link
              to="/student/categories"
              className="text-xs font-semibold text-[#6418C8] hover:underline whitespace-nowrap"
            >
              All Categories
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {STUDENT_CATEGORIES.map((category) => (
              <CategoryCard
                key={category.id}
                category={category}
                compact
                onPractice={(selected) =>
                  navigate(`/student/categories/${selected.id}/subjects`)
                }
              />
            ))}
          </div>
        </section>

        {/* Recent Quiz Activity */}
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-[var(--font-display)] text-lg font-bold text-[#171426]">
                Recent Quiz Activity
              </h2>
              <p className="text-xs text-[#625D70]">
                Your most recent locally submitted attempts.
              </p>
            </div>
            <Link
              to="/student/history"
              className="text-xs font-semibold text-[#6418C8] hover:underline whitespace-nowrap"
            >
              Full History
            </Link>
          </div>

          <HistoryTable
            items={recentHistoryRows}
            compact
            onViewResult={(item) =>
              navigate(
                `/student/quiz/result?attemptId=${encodeURIComponent(item.id)}`
              )
            }
            onRetakeQuiz={(item) => {
              const previous = getAttemptById(item.id);
              if (!previous) return;
              const outcome = retakeAttempt(previous);
              if (outcome.ok) {
                showToast('Retake attempt started with fresh shuffling.');
                navigate('/student/quiz/attempt');
              }
            }}
            emptyAction={
              <Link
                to="/student/quiz/setup"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#6418C8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#301064]"
              >
                <span>Take Your First Quiz</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            }
          />
        </section>

        {/* Recommended Practice */}
        <section className="space-y-4">
          <div>
            <h2 className="font-[var(--font-display)] text-lg font-bold text-[#171426]">
              Quick Start Practice
            </h2>
            <p className="text-xs text-[#625D70]">
              Jump directly into populated MCQ tracks ready for instant scoring.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {RECOMMENDED_PRACTICE.map((rec) => (
              <article
                key={rec.id}
                className="flex flex-col rounded-2xl border border-[#EEE5FB] bg-white p-6 transition-all hover:border-[#D4BEF6] hover:shadow-[0_12px_28px_rgba(48,16,100,0.05)]"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#F4EAFF] text-[#6418C8]">
                  <Target className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-[var(--font-display)] text-base font-bold text-[#171426]">
                  {rec.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#625D70]">
                  {rec.description}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setQuizSetup({
                      categoryId: rec.categoryId,
                      subjectId: rec.subjectId,
                      chapterIds: [rec.chapterId],
                      quizType: 'single-chapter',
                      questionCount: 3,
                      timerMode: 'auto',
                      customTimerMinutes: 5,
                      shuffleOptions: QUIZ_CONFIG.shuffleOptionsByDefault,
                    });
                    navigate('/student/quiz/setup');
                  }}
                  className="mt-auto inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 pt-5 text-sm font-semibold text-[#6418C8] hover:text-[#301064]"
                >
                  <span>Configure Session</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </article>
            ))}
          </div>
        </section>
      </div>
    </StudentLayout>
  );
}
