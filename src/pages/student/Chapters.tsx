import { useMemo, useState } from 'react';
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom';
import { ArrowUpDown, BookOpen, ChevronLeft, Search } from 'lucide-react';
import { StudentLayout } from '../../components/student/StudentLayout';
import { ChapterCard } from '../../components/student/ChapterCard';
import { QUIZ_CONFIG } from '../../config/quizConfig';
import { useAdmin } from '../../context/AdminContext';
import { useStudent } from '../../context/StudentContext';

type SortOption = 'number' | 'progress-desc' | 'questions-desc';

export function Chapters() {
  const { categoryId, subjectId } = useParams<{
    categoryId: string;
    subjectId: string;
  }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { setQuizSetup, chapterProgress } = useStudent();
  const { categories, subjects, chapters, questions } = useAdmin();

  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const [sortBy, setSortBy] = useState<SortOption>('number');

  const category = useMemo(
    () => categories.find((c) => c.id === categoryId && c.status === 'active'),
    [categories, categoryId]
  );
  const subject = useMemo(
    () =>
      category && subjectId
        ? subjects.find(
            (s) =>
              s.categoryId === category.id &&
              s.id === subjectId &&
              s.status === 'active'
          )
        : undefined,
    [category, subjectId, subjects]
  );

  const allChapters = useMemo(() => {
    if (!category || !subjectId) return [];
    return chapters
      .filter(
        (ch) =>
          ch.categoryId === category.id &&
          ch.subjectId === subjectId &&
          ch.status === 'active'
      )
      .sort((a, b) => a.displayOrder - b.displayOrder)
      .map((chapter) => {
        const availableCount = questions.filter(
          (q) =>
            q.categoryId === category.id &&
            q.subjectId === subjectId &&
            q.chapterId === chapter.id &&
            q.status === 'active'
        ).length;
        const localStats = chapterProgress[chapter.id];
        return {
          id: chapter.id,
          categoryId: chapter.categoryId,
          subjectId: chapter.subjectId,
          number: chapter.chapterNumber,
          name: chapter.name,
          difficulty: chapter.difficulty,
          questionCount: availableCount,
          practicedCount: localStats?.practicedQuestions ?? 0,
          progress: localStats?.bestPercentage ?? 0,
        };
      });
  }, [category, subjectId, chapters, questions, chapterProgress]);

  const filteredChapters = useMemo(() => {
    const lower = query.trim().toLowerCase();
    const list = lower
      ? allChapters.filter(
          (ch) =>
            ch.name.toLowerCase().includes(lower) ||
            String(ch.number).includes(lower)
        )
      : [...allChapters];

    if (sortBy === 'progress-desc') {
      list.sort((a, b) => b.progress - a.progress);
    } else if (sortBy === 'questions-desc') {
      list.sort((a, b) => b.questionCount - a.questionCount);
    } else {
      list.sort((a, b) => a.number - b.number);
    }
    return list;
  }, [allChapters, query, sortBy]);

  const totalSubjectQuestions = allChapters.reduce(
    (sum, ch) => sum + ch.questionCount,
    0
  );

  return (
    <StudentLayout
      pageTitle={subject ? `${subject.name} Chapters` : 'Chapters'}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#625D70]">
          <Link
            to={
              category
                ? `/student/categories/${category.id}/subjects`
                : '/student/categories'
            }
            className="inline-flex items-center gap-1 text-[#6418C8] hover:underline"
          >
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{category ? `${category.name} Subjects` : 'Categories'}</span>
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-[#171426]">{subject?.name ?? 'Chapters'}</span>
        </div>

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-[#171426]">
              {category?.name} · {subject?.name ?? 'Subject Chapters'}
            </h2>
            <p className="mt-1.5 text-sm text-[#625D70]">
              Showing live available MCQ counts and your best recorded chapter
              scores.
            </p>
          </div>

          {category && subject && totalSubjectQuestions > 0 && (
            <button
              type="button"
              onClick={() => {
                setQuizSetup({
                  categoryId: category.id,
                  subjectId: subject.id,
                  chapterIds: allChapters.map((c) => c.id),
                  quizType: 'full-syllabus',
                  questionCount: Math.min(10, totalSubjectQuestions),
                  timerMode: 'auto',
                  customTimerMinutes: 10,
                  shuffleOptions: QUIZ_CONFIG.shuffleOptionsByDefault,
                });
                navigate('/student/quiz/setup');
              }}
              className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#D4BEF6] bg-[#F4EAFF]/60 px-4 py-2 text-sm font-semibold text-[#6418C8] whitespace-nowrap transition-colors hover:bg-[#F4EAFF]"
            >
              Practice Full Syllabus ({totalSubjectQuestions})
            </button>
          )}
        </div>

        {/* Search & Sort Controls */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#625D70]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search chapters by name or number..."
              className="h-11 w-full rounded-xl border border-[#EEE5FB] bg-white pl-10 pr-4 text-sm text-[#171426] placeholder:text-[#625D70]/75 focus:border-[#6418C8] focus:outline-none"
            />
          </div>

          <div className="relative sm:w-56">
            <ArrowUpDown
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#625D70]"
              aria-hidden="true"
            />
            <select
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value as SortOption)}
              aria-label="Sort chapters"
              className="h-11 w-full rounded-xl border border-[#EEE5FB] bg-white pl-10 pr-4 text-sm font-medium text-[#171426] focus:border-[#6418C8] focus:outline-none"
            >
              <option value="number">Chapter Order</option>
              <option value="progress-desc">Highest Best Score</option>
              <option value="questions-desc">Most MCQs Available</option>
            </select>
          </div>
        </div>

        {filteredChapters.length === 0 ? (
          <div className="flex flex-col items-center rounded-2xl border border-[#EEE5FB] bg-white px-6 py-14 text-center">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F4EAFF] text-[#6418C8]">
              <BookOpen className="h-6 w-6" aria-hidden="true" />
            </span>
            <h3 className="mt-4 font-[var(--font-display)] text-lg font-bold text-[#171426]">
              {allChapters.length === 0
                ? 'Chapters coming soon for this subject'
                : 'No matching chapters found'}
            </h3>
            <p className="mt-1.5 max-w-md text-sm text-[#625D70]">
              {allChapters.length === 0
                ? 'No verified MCQs are added for this subject yet. Explore Class 11 Physics, Class 11 Chemistry, Class 12 Physics, IOE Mathematics, or CEE Biology.'
                : 'Try adjusting your search term to view available chapters.'}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="min-h-[40px] cursor-pointer rounded-xl border border-[#EEE5FB] px-4 py-2 text-sm font-semibold text-[#301064] hover:bg-[#FBF9FF]"
                >
                  Clear Search
                </button>
              )}
              <Link
                to={
                  category
                    ? `/student/categories/${category.id}/subjects`
                    : '/student/categories'
                }
                className="inline-flex min-h-[40px] items-center rounded-xl bg-[#6418C8] px-5 py-2 text-sm font-semibold text-white hover:bg-[#301064]"
              >
                Explore Other Subjects
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredChapters.map((chapter) => (
              <ChapterCard
                key={chapter.id}
                chapter={chapter}
                onPractice={(selected) => {
                  const defaultCount = Math.min(
                    5,
                    Math.max(1, selected.questionCount)
                  );
                  setQuizSetup({
                    categoryId: selected.categoryId,
                    subjectId: selected.subjectId,
                    chapterIds: [selected.id],
                    quizType: 'single-chapter',
                    questionCount: defaultCount,
                    timerMode: 'auto',
                    customTimerMinutes: 5,
                    shuffleOptions: QUIZ_CONFIG.shuffleOptionsByDefault,
                  });
                  navigate('/student/quiz/setup');
                }}
              />
            ))}
          </div>
        )}
      </div>
    </StudentLayout>
  );
}
