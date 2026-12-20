import { useMemo } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { StudentLayout } from '../../components/student/StudentLayout';
import { SubjectCard } from '../../components/student/SubjectCard';
import { useAdmin } from '../../context/AdminContext';
import { useStudent } from '../../context/StudentContext';
import type { Subject } from '../../types/student';

export function Subjects() {
  const { categoryId } = useParams<{ categoryId: string }>();
  const navigate = useNavigate();
  const { categories, subjects, chapters, questions } = useAdmin();
  const { chapterProgress } = useStudent();

  const category = useMemo(
    () => categories.find((item) => item.id === categoryId && item.status === 'active'),
    [categories, categoryId]
  );

  const mappedSubjects = useMemo<Subject[]>(() => {
    if (!category) return [];
    return subjects
      .filter((s) => s.categoryId === category.id && s.status === 'active')
      .sort((a, b) => a.displayOrder - b.displayOrder)
      .map((s) => {
        const activeChapters = chapters.filter(
          (ch) =>
            ch.categoryId === category.id &&
            ch.subjectId === s.id &&
            ch.status === 'active'
        );
        const activeQs = questions.filter(
          (q) =>
            q.categoryId === category.id &&
            q.subjectId === s.id &&
            q.status === 'active'
        );
        const practicedCount = activeChapters.reduce(
          (sum, ch) => sum + (chapterProgress[ch.id]?.practicedQuestions ?? 0),
          0
        );
        return {
          id: s.id,
          categoryId: s.categoryId,
          name: s.name,
          description: s.description,
          icon: s.icon,
          chapterCount: activeChapters.length,
          questionCount: activeQs.length,
          practicedCount,
        };
      });
  }, [category, subjects, chapters, questions, chapterProgress]);

  const totalCategoryQuestions = mappedSubjects.reduce(
    (sum, s) => sum + s.questionCount,
    0
  );

  return (
    <StudentLayout pageTitle={category ? `${category.name} Subjects` : 'Subjects'}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#625D70]">
          <Link
            to="/student/categories"
            className="inline-flex items-center gap-1 text-[#6418C8] hover:underline"
          >
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>All Categories</span>
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-[#171426]">{category?.name ?? 'Unknown'}</span>
        </div>

        {!category ? (
          <div className="rounded-2xl border border-[#EEE5FB] bg-white p-10 text-center">
            <h2 className="font-[var(--font-display)] text-lg font-bold text-[#171426]">
              Category not found
            </h2>
            <p className="mt-1.5 text-sm text-[#625D70]">
              Please pick a valid academic level or entrance track.
            </p>
            <button
              type="button"
              onClick={() => navigate('/student/categories')}
              className="mt-5 min-h-[42px] cursor-pointer rounded-xl bg-[#6418C8] px-5 py-2 text-sm font-semibold text-white hover:bg-[#301064]"
            >
              Back to Categories
            </button>
          </div>
        ) : (
          <>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <h2 className="font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-[#171426]">
                  {category.name} Subjects
                </h2>
                <p className="mt-1.5 text-sm text-[#625D70]">
                  {category.description} Choose a subject to explore chapters.
                </p>
              </div>
              <p className="text-xs font-medium text-[#625D70] tabular-nums whitespace-nowrap">
                {mappedSubjects.length} subjects · {totalCategoryQuestions} active MCQs
              </p>
            </div>

            {mappedSubjects.length === 0 ? (
              <div className="rounded-2xl border border-[#EEE5FB] bg-white p-10 text-center text-sm text-[#625D70]">
                No active subjects are available in this category yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {mappedSubjects.map((subject) => (
                  <SubjectCard
                    key={`${subject.categoryId}-${subject.id}`}
                    subject={subject}
                    onExplore={(selected) =>
                      navigate(
                        `/student/categories/${category.id}/subjects/${selected.id}/chapters`
                      )
                    }
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </StudentLayout>
  );
}
