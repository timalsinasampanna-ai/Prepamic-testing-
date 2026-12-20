import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { StudentLayout } from '../../components/student/StudentLayout';
import { CategoryCard } from '../../components/student/CategoryCard';
import { useAdmin } from '../../context/AdminContext';
import type { Category } from '../../types/student';

export function StudentCategories() {
  const navigate = useNavigate();
  const { categories, subjects, chapters, questions } = useAdmin();

  const mappedCategories = useMemo<Category[]>(() => {
    return categories
      .filter((cat) => cat.status === 'active')
      .sort((a, b) => a.displayOrder - b.displayOrder)
      .map((cat) => ({
        id: cat.id,
        name: cat.name,
        shortLabel: cat.shortLabel,
        description: cat.description,
        icon: cat.icon,
        theme: cat.theme,
        highlights: cat.highlights,
        subjectCount: subjects.filter(
          (s) => s.categoryId === cat.id && s.status === 'active'
        ).length,
        chapterCount: chapters.filter(
          (ch) => ch.categoryId === cat.id && ch.status === 'active'
        ).length,
        questionCount: questions.filter(
          (q) => q.categoryId === cat.id && q.status === 'active'
        ).length,
      }));
  }, [categories, subjects, chapters, questions]);

  return (
    <StudentLayout pageTitle="Categories">
      <div className="space-y-8">
        <div>
          <h2 className="font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-[#171426]">
            Choose Your Preparation
          </h2>
          <p className="mt-1.5 text-sm text-[#625D70] sm:text-base">
            Select your academic level or entrance examination.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {mappedCategories.map((category) => (
            <CategoryCard
              key={category.id}
              category={category}
              onPractice={(selected) =>
                navigate(`/student/categories/${selected.id}/subjects`)
              }
            />
          ))}
        </div>

        <section className="rounded-2xl border border-[#EEE5FB] bg-white p-6">
          <h3 className="font-[var(--font-display)] text-base font-bold text-[#171426]">
            Not sure where to start?
          </h3>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#625D70]">
            Select any category above to browse its subject list and chapter
            progress. You can also jump directly into a customizable practice
            session using the quiz setup wizard.
          </p>
          <button
            type="button"
            onClick={() => navigate('/student/quiz/setup')}
            className="mt-4 inline-flex min-h-[42px] cursor-pointer items-center rounded-xl bg-[#6418C8] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#301064]"
          >
            Open Quiz Setup
          </button>
        </section>
      </div>
    </StudentLayout>
  );
}
