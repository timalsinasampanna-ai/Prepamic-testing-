import { useNavigate } from 'react-router-dom';
import { StudentLayout } from '../../components/student/StudentLayout';
import { ProgressCard } from '../../components/student/ProgressCard';
import { CategoryCard } from '../../components/student/CategoryCard';
import { QUIZ_CONFIG } from '../../config/quizConfig';
import { useStudent } from '../../context/StudentContext';
import { STUDENT_CATEGORIES } from '../../data/categories';
import {
  CONTINUE_PRACTICE_ITEMS,
  SAVED_PRACTICE_SETS,
} from '../../data/quizHistory';
import type { PracticeItem } from '../../types/student';

export function MyPractice() {
  const { setQuizSetup } = useStudent();
  const navigate = useNavigate();

  const handleContinue = (item: PracticeItem) => {
    setQuizSetup({
      categoryId: item.categoryId,
      subjectId: item.subjectId,
      chapterIds: [item.chapterId],
      quizType: 'single-chapter',
      questionCount: 3,
      timerMode: 'auto',
      customTimerMinutes: 5,
      shuffleOptions: QUIZ_CONFIG.shuffleOptionsByDefault,
    });
    navigate('/student/quiz/setup');
  };

  return (
    <StudentLayout pageTitle="My Practice">
      <div className="space-y-9">
        <div>
          <h2 className="font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-[#171426]">
            My Practice
          </h2>
          <p className="mt-1.5 text-sm text-[#625D70]">
            Pick up ongoing chapters, revisit saved sets, or explore new tracks.
          </p>
        </div>

        {/* Continue Practice */}
        <section className="space-y-4">
          <h3 className="font-[var(--font-display)] text-lg font-bold text-[#171426]">
            Continue Practice
          </h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {CONTINUE_PRACTICE_ITEMS.map((item) => (
              <ProgressCard
                key={item.id}
                item={item}
                onContinue={handleContinue}
              />
            ))}
          </div>
        </section>

        {/* Recently Practiced */}
        <section className="space-y-4">
          <h3 className="font-[var(--font-display)] text-lg font-bold text-[#171426]">
            Recently Practiced
          </h3>
          <div className="overflow-hidden rounded-2xl border border-[#EEE5FB] bg-white divide-y divide-[#EEE5FB]">
            {[...CONTINUE_PRACTICE_ITEMS, ...SAVED_PRACTICE_SETS.slice(0, 1)].map(
              (item) => (
                <div
                  key={`recent-${item.id}`}
                  className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <p className="text-xs text-[#625D70]">
                      {item.categoryName} · {item.subjectName} ·{' '}
                      {item.practiceType}
                    </p>
                    <p className="mt-0.5 font-[var(--font-display)] text-sm font-bold text-[#171426]">
                      {item.chapterName}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-4">
                    <div className="flex items-center gap-2.5 text-xs text-[#625D70] tabular-nums">
                      <div className="h-1.5 w-24 overflow-hidden rounded-full bg-[#F4EAFF]">
                        <div
                          className="h-full rounded-full prepamic-gradient-bg"
                          style={{ width: `${item.progress}%` }}
                        />
                      </div>
                      <span>{item.progress}%</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleContinue(item)}
                      className="min-h-[38px] cursor-pointer rounded-xl bg-[#F4EAFF] px-4 py-1.5 text-xs font-semibold text-[#6418C8] transition-colors hover:bg-[#6418C8] hover:text-white whitespace-nowrap"
                    >
                      Practice Again
                    </button>
                  </div>
                </div>
              )
            )}
          </div>
        </section>

        {/* Saved Practice Sets */}
        <section className="space-y-4">
          <h3 className="font-[var(--font-display)] text-lg font-bold text-[#171426]">
            Saved Practice Sets
          </h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {SAVED_PRACTICE_SETS.map((item) => (
              <ProgressCard
                key={item.id}
                item={item}
                onContinue={handleContinue}
              />
            ))}
          </div>
        </section>

        {/* Available Categories */}
        <section className="space-y-4">
          <h3 className="font-[var(--font-display)] text-lg font-bold text-[#171426]">
            Available Categories
          </h3>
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
      </div>
    </StudentLayout>
  );
}
