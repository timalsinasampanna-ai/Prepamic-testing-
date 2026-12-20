import { useMemo } from 'react';
import { AlertCircle, ArrowRight, Check, Clock, Shuffle } from 'lucide-react';
import { QUIZ_CONFIG } from '../../config/quizConfig';
import { useAdmin } from '../../context/AdminContext';
import {
  getAvailableQuestionCount,
  getQuestionsByChapter,
} from '../../services/questionService';
import { formatDuration, getDefaultTimerSeconds } from '../../services/timerService';
import type { QuizSetupState, QuizType } from '../../types/quiz';
import type { CategoryId } from '../../types/student';

interface QuizSetupFormProps {
  value: QuizSetupState;
  onChange: (next: QuizSetupState) => void;
  onStartQuiz: () => void;
  errorMessage?: string | null;
}

const QUIZ_TYPES: { id: QuizType; label: string; desc: string }[] = [
  {
    id: 'single-chapter',
    label: 'Single Chapter',
    desc: 'Focus deeply on one selected chapter.',
  },
  {
    id: 'multiple-chapters',
    label: 'Multiple Chapters',
    desc: 'Combine two or more chapters using checkboxes.',
  },
  {
    id: 'full-syllabus',
    label: 'Full Syllabus',
    desc: 'Include all available chapters of this subject.',
  },
];

const QUESTION_PRESETS = [10, 20, 30, 50];

export function QuizSetupForm({
  value,
  onChange,
  onStartQuiz,
  errorMessage,
}: QuizSetupFormProps) {
  const {
    categories: allCategories,
    subjects: allSubjects,
    chapters: allChapters,
    quizSettings,
  } = useAdmin();

  const activeCategories = useMemo(
    () =>
      allCategories
        .filter((c) => c.status === 'active')
        .sort((a, b) => a.displayOrder - b.displayOrder),
    [allCategories]
  );

  const subjects = useMemo(
    () =>
      allSubjects
        .filter((s) => s.categoryId === value.categoryId && s.status === 'active')
        .sort((a, b) => a.displayOrder - b.displayOrder),
    [allSubjects, value.categoryId]
  );

  const chapters = useMemo(
    () =>
      allChapters
        .filter(
          (ch) =>
            ch.categoryId === value.categoryId &&
            ch.subjectId === value.subjectId &&
            ch.status === 'active'
        )
        .sort((a, b) => a.displayOrder - b.displayOrder),
    [allChapters, value.categoryId, value.subjectId]
  );

  const chapterCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const ch of chapters) {
      map.set(
        ch.id,
        getQuestionsByChapter(value.categoryId, value.subjectId, ch.id).length
      );
    }
    return map;
  }, [chapters, value.categoryId, value.subjectId]);

  const availableCount = useMemo(
    () =>
      getAvailableQuestionCount(
        value.categoryId,
        value.subjectId,
        value.chapterIds,
        value.quizType
      ),
    [value.categoryId, value.subjectId, value.chapterIds, value.quizType]
  );

  const selectedCategory = activeCategories.find(
    (c) => c.id === value.categoryId
  );
  const selectedSubject = subjects.find((s) => s.id === value.subjectId);

  const isQuizDisabled = !quizSettings.quizEnabled;
  const isExceedingPool =
    availableCount > 0 && value.questionCount > availableCount;
  const isPoolEmpty = availableCount === 0;
  const isBelowMin = value.questionCount < quizSettings.minimumQuestions;
  const isAboveMax = value.questionCount > quizSettings.maximumQuestions;
  const isInvalidCount = isBelowMin || isAboveMax;

  const isCustomCount = !QUESTION_PRESETS.includes(value.questionCount);

  const autoDurationSeconds = getDefaultTimerSeconds(
    Math.min(Math.max(1, value.questionCount), Math.max(1, availableCount)),
    quizSettings.secondsPerQuestion
  );
  const effectiveDurationSeconds =
    value.timerMode === 'custom'
      ? Math.max(60, Math.floor(value.customTimerMinutes * 60))
      : autoDurationSeconds;

  const handleCategoryChange = (categoryId: CategoryId) => {
    const nextSubjects = allSubjects
      .filter((s) => s.categoryId === categoryId && s.status === 'active')
      .sort((a, b) => a.displayOrder - b.displayOrder);
    const nextSubjectId = nextSubjects[0]?.id ?? '';
    const nextChapters = allChapters
      .filter(
        (ch) =>
          ch.categoryId === categoryId &&
          ch.subjectId === nextSubjectId &&
          ch.status === 'active'
      )
      .sort((a, b) => a.displayOrder - b.displayOrder);
    const nextChapterIds = nextChapters[0] ? [nextChapters[0].id] : [];
    onChange({
      ...value,
      categoryId,
      subjectId: nextSubjectId,
      chapterIds:
        value.quizType === 'full-syllabus'
          ? nextChapters.map((c) => c.id)
          : nextChapterIds,
    });
  };

  const handleSubjectChange = (subjectId: string) => {
    const nextChapters = allChapters
      .filter(
        (ch) =>
          ch.categoryId === value.categoryId &&
          ch.subjectId === subjectId &&
          ch.status === 'active'
      )
      .sort((a, b) => a.displayOrder - b.displayOrder);
    onChange({
      ...value,
      subjectId,
      chapterIds:
        value.quizType === 'full-syllabus'
          ? nextChapters.map((c) => c.id)
          : nextChapters[0]
            ? [nextChapters[0].id]
            : [],
    });
  };

  const handleQuizTypeChange = (quizType: QuizType) => {
    let nextChapterIds = value.chapterIds;
    if (quizType === 'single-chapter') {
      nextChapterIds =
        value.chapterIds[0] !== undefined
          ? [value.chapterIds[0]]
          : chapters[0]
            ? [chapters[0].id]
            : [];
    } else if (quizType === 'full-syllabus') {
      nextChapterIds = chapters.map((c) => c.id);
    } else if (nextChapterIds.length === 0 && chapters[0]) {
      nextChapterIds = [chapters[0].id];
    }

    onChange({
      ...value,
      quizType,
      chapterIds: nextChapterIds,
    });
  };

  const toggleChapter = (chapterId: string) => {
    if (value.quizType === 'single-chapter') {
      onChange({ ...value, chapterIds: [chapterId] });
      return;
    }

    const exists = value.chapterIds.includes(chapterId);
    const nextIds = exists
      ? value.chapterIds.filter((id) => id !== chapterId)
      : [...value.chapterIds, chapterId];

    onChange({ ...value, chapterIds: nextIds });
  };

  const selectedChapterNames =
    value.quizType === 'full-syllabus'
      ? `All chapters (${chapters.length})`
      : chapters
          .filter((ch) => value.chapterIds.includes(ch.id))
          .map((ch) => ch.name)
          .join(', ') || 'None selected';

  const canStart =
    !isQuizDisabled &&
    Boolean(value.categoryId) &&
    Boolean(value.subjectId) &&
    !isPoolEmpty &&
    !isInvalidCount &&
    !isExceedingPool &&
    (value.quizType === 'full-syllabus' || value.chapterIds.length > 0);

  return (
    <div className="space-y-5">
      {isQuizDisabled && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-[#FCD34D] bg-[#FFFBEB] px-4 py-3 text-sm font-medium text-[#92400E]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            New quiz attempts are currently disabled in Admin Quiz Settings. You
            can re-enable them anytime at /admin/quiz-settings.
          </span>
        </div>
      )}
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-8">
        {/* Step 1: Category & Subject */}
        <section className="rounded-2xl border border-[#EEE5FB] bg-white p-6">
          <h2 className="font-[var(--font-display)] text-base font-bold text-[#171426]">
            01. Course &amp; Subject
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#625D70]">
                Category
              </span>
              <select
                value={value.categoryId}
                onChange={(event) =>
                  handleCategoryChange(event.target.value as CategoryId)
                }
                className="h-11 w-full rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-3.5 text-sm font-medium text-[#171426] focus:border-[#6418C8] focus:bg-white focus:outline-none"
              >
                {activeCategories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#625D70]">
                Subject
              </span>
              <select
                value={value.subjectId}
                onChange={(event) => handleSubjectChange(event.target.value)}
                className="h-11 w-full rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-3.5 text-sm font-medium text-[#171426] focus:border-[#6418C8] focus:bg-white focus:outline-none"
              >
                {subjects.map((subject) => (
                  <option key={subject.id} value={subject.id}>
                    {subject.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </section>

        {/* Step 2: Quiz Type */}
        <section className="rounded-2xl border border-[#EEE5FB] bg-white p-6">
          <h2 className="font-[var(--font-display)] text-base font-bold text-[#171426]">
            02. Quiz Type
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {QUIZ_TYPES.map((type) => {
              const active = value.quizType === type.id;
              return (
                <button
                  key={type.id}
                  type="button"
                  onClick={() => handleQuizTypeChange(type.id)}
                  className={`flex cursor-pointer flex-col items-start rounded-xl border p-4 text-left transition-all duration-150 ${
                    active
                      ? 'border-[#6418C8] bg-[#F4EAFF]/65'
                      : 'border-[#EEE5FB] bg-[#FBF9FF] hover:border-[#D4BEF6] hover:bg-white'
                  }`}
                >
                  <span
                    className={`text-sm font-bold ${
                      active ? 'text-[#6418C8]' : 'text-[#171426]'
                    }`}
                  >
                    {type.label}
                  </span>
                  <span className="mt-1 text-xs leading-relaxed text-[#625D70]">
                    {type.desc}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Step 3: Chapter Selection */}
        <section className="rounded-2xl border border-[#EEE5FB] bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-[var(--font-display)] text-base font-bold text-[#171426]">
              03. Select Chapters
            </h2>
            <span className="text-xs font-semibold text-[#6418C8] tabular-nums">
              {availableCount} verified MCQ{availableCount === 1 ? '' : 's'} in
              pool
            </span>
          </div>

          {value.quizType === 'full-syllabus' ? (
            <p className="mt-3 rounded-xl bg-[#F4EAFF]/55 px-4 py-3 text-sm text-[#301064]">
              Full Syllabus mode combines every available question across{' '}
              <strong>{selectedSubject?.name}</strong> in{' '}
              <strong>{selectedCategory?.name}</strong> ({availableCount} MCQs
              ready).
            </p>
          ) : chapters.length === 0 ? (
            <p className="mt-3 rounded-xl bg-[#FBF9FF] px-4 py-3 text-sm text-[#625D70]">
              No chapters are available for this subject yet. Try Class 11
              Physics, Class 11 Chemistry, Class 12 Physics, IOE Mathematics, or
              CEE Biology.
            </p>
          ) : (
            <div className="mt-4 space-y-2">
              {chapters.map((chapter) => {
                const checked = value.chapterIds.includes(chapter.id);
                const poolCount = chapterCounts.get(chapter.id) ?? 0;

                return (
                  <label
                    key={chapter.id}
                    className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border px-4 py-3 transition-colors ${
                      checked
                        ? 'border-[#6418C8] bg-[#F4EAFF]/45'
                        : 'border-[#EEE5FB] bg-white hover:bg-[#FBF9FF]'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <input
                        type={
                          value.quizType === 'multiple-chapters'
                            ? 'checkbox'
                            : 'radio'
                        }
                        name="quiz-chapter-selection"
                        checked={checked}
                        onChange={() => toggleChapter(chapter.id)}
                        className="sr-only"
                      />
                      <span
                        aria-hidden="true"
                        className={`inline-flex h-5 w-5 shrink-0 items-center justify-center border transition-colors ${
                          value.quizType === 'multiple-chapters'
                            ? 'rounded-md'
                            : 'rounded-full'
                        } ${
                          checked
                            ? 'border-[#6418C8] bg-[#6418C8] text-white'
                            : 'border-[#CFC1EA] bg-white'
                        }`}
                      >
                        {checked && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#171426]">
                          {chapter.chapterNumber}. {chapter.name}
                        </p>
                        <p className="text-xs text-[#625D70] tabular-nums">
                          {poolCount} active MCQ{poolCount === 1 ? '' : 's'}{' '}
                          · {chapter.difficulty}
                        </p>
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>
          )}
        </section>

        {/* Step 4: Number of Questions */}
        <section className="rounded-2xl border border-[#EEE5FB] bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-[var(--font-display)] text-base font-bold text-[#171426]">
              04. Number of Questions
            </h2>
            {availableCount > 0 && (
              <button
                type="button"
                onClick={() =>
                  onChange({ ...value, questionCount: availableCount })
                }
                className="cursor-pointer text-xs font-semibold text-[#6418C8] hover:underline tabular-nums"
              >
                Use max available ({availableCount})
              </button>
            )}
          </div>

          <div className="mt-4 flex flex-wrap gap-2.5">
            {QUESTION_PRESETS.map((count) => {
              const active = value.questionCount === count;
              const disabled = availableCount > 0 && count > availableCount;

              return (
                <button
                  key={count}
                  type="button"
                  disabled={disabled}
                  onClick={() => onChange({ ...value, questionCount: count })}
                  className={`min-h-[42px] cursor-pointer rounded-xl border px-4 py-2 text-sm font-semibold tabular-nums transition-all disabled:cursor-not-allowed disabled:opacity-45 ${
                    active
                      ? 'border-[#6418C8] bg-[#6418C8] text-white'
                      : 'border-[#EEE5FB] bg-[#FBF9FF] text-[#171426] hover:border-[#D4BEF6] hover:bg-white'
                  }`}
                >
                  {count} Questions
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
            <label className="block max-w-xs flex-1 space-y-1.5">
              <span className="text-xs font-semibold text-[#625D70]">
                Custom Number {isCustomCount ? '(Active)' : '(Optional)'}
              </span>
              <input
                type="number"
                min={1}
                max={Math.max(1, availableCount)}
                value={value.questionCount}
                onChange={(event) => {
                  const parsed = parseInt(event.target.value, 10);
                  onChange({
                    ...value,
                    questionCount: Number.isNaN(parsed)
                      ? 0
                      : Math.max(0, parsed),
                  });
                }}
                className="h-11 w-full rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-3.5 text-sm font-medium text-[#171426] tabular-nums focus:border-[#6418C8] focus:bg-white focus:outline-none"
              />
            </label>
            <p className="pb-2 text-xs text-[#625D70] tabular-nums">
              Available pool: <strong>{availableCount}</strong> question
              {availableCount === 1 ? '' : 's'}
            </p>
          </div>

          {(isExceedingPool || isPoolEmpty || isInvalidCount) && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3 text-xs font-medium text-[#991B1B]"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <span>
                {isPoolEmpty
                  ? 'No questions are currently available for this selection. Choose a populated subject or chapter (e.g., Class 11 Physics, Class 11 Chemistry, Class 12 Physics, IOE Mathematics, or CEE Biology).'
                  : isExceedingPool
                    ? `You requested ${value.questionCount} questions, but only ${availableCount} ${
                        availableCount === 1 ? 'is' : 'are'
                      } available in the selected chapters. Lower the count or add more chapters.`
                    : isBelowMin
                      ? `Minimum allowed per quiz is ${quizSettings.minimumQuestions} question${quizSettings.minimumQuestions === 1 ? '' : 's'}.`
                      : `Maximum allowed per quiz is ${quizSettings.maximumQuestions} questions.`}
              </span>
            </div>
          )}
        </section>

        {/* Step 5: Timer & Randomization */}
        <section className="rounded-2xl border border-[#EEE5FB] bg-white p-6">
          <h2 className="font-[var(--font-display)] text-base font-bold text-[#171426]">
            05. Timer &amp; Shuffle Preferences
          </h2>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => onChange({ ...value, timerMode: 'auto' })}
              className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 text-left transition-colors ${
                value.timerMode === 'auto'
                  ? 'border-[#6418C8] bg-[#F4EAFF]/65'
                  : 'border-[#EEE5FB] bg-[#FBF9FF] hover:border-[#D4BEF6] hover:bg-white'
              }`}
            >
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#6418C8]" aria-hidden="true" />
              <div>
                <p className="text-sm font-bold text-[#171426]">
                  Default Timer ({quizSettings.secondsPerQuestion}s / Q)
                </p>
                <p className="mt-0.5 text-xs text-[#625D70] tabular-nums">
                  {formatDuration(autoDurationSeconds)} total for current count
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onChange({ ...value, timerMode: 'custom' })}
              className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 text-left transition-colors ${
                value.timerMode === 'custom'
                  ? 'border-[#6418C8] bg-[#F4EAFF]/65'
                  : 'border-[#EEE5FB] bg-[#FBF9FF] hover:border-[#D4BEF6] hover:bg-white'
              }`}
            >
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#6418C8]" aria-hidden="true" />
              <div>
                <p className="text-sm font-bold text-[#171426]">Custom Timer</p>
                <p className="mt-0.5 text-xs text-[#625D70]">
                  Set your own time limit in minutes
                </p>
              </div>
            </button>
          </div>

          {value.timerMode === 'custom' && (
            <div className="mt-4 max-w-xs">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#625D70]">
                  Duration (Minutes)
                </span>
                <input
                  type="number"
                  min={1}
                  max={QUIZ_CONFIG.maxCustomDurationMinutes}
                  value={value.customTimerMinutes}
                  onChange={(event) => {
                    const parsed = parseInt(event.target.value, 10);
                    onChange({
                      ...value,
                      customTimerMinutes: Number.isNaN(parsed)
                        ? 1
                        : Math.min(
                            QUIZ_CONFIG.maxCustomDurationMinutes,
                            Math.max(1, parsed)
                          ),
                    });
                  }}
                  className="h-11 w-full rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-3.5 text-sm font-medium text-[#171426] tabular-nums focus:border-[#6418C8] focus:bg-white focus:outline-none"
                />
              </label>
            </div>
          )}

          <div className="mt-5 flex items-center justify-between gap-4 border-t border-[#EEE5FB] pt-4">
            <div className="flex items-start gap-2.5">
              <Shuffle className="mt-0.5 h-4 w-4 shrink-0 text-[#6418C8]" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-[#171426]">
                  Shuffle Answer Options
                </p>
                <p className="text-xs text-[#625D70]">
                  Randomizes option order while keeping the correct answer ID
                  accurate.
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={value.shuffleOptions}
              onClick={() =>
                onChange({ ...value, shuffleOptions: !value.shuffleOptions })
              }
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                value.shuffleOptions ? 'bg-[#6418C8]' : 'bg-[#E2D8F2]'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
                  value.shuffleOptions ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </section>
      </div>

      {/* Summary Card */}
      <div className="lg:col-span-4">
        <aside className="sticky top-[94px] rounded-2xl border border-[#EEE5FB] bg-white p-6 shadow-[0_12px_32px_rgba(48,16,100,0.05)]">
          <p className="text-xs font-semibold tracking-wide text-[#6418C8]">
            Quiz Summary
          </p>
          <h3 className="mt-1 font-[var(--font-display)] text-lg font-bold text-[#171426]">
            Ready to Begin?
          </h3>

          <dl className="mt-5 divide-y divide-[#EEE5FB] text-sm">
            <div className="flex items-start justify-between gap-4 py-3">
              <dt className="text-[#625D70]">Category</dt>
              <dd className="text-right font-semibold text-[#171426]">
                {selectedCategory?.name}
              </dd>
            </div>
            <div className="flex items-start justify-between gap-4 py-3">
              <dt className="text-[#625D70]">Subject</dt>
              <dd className="text-right font-semibold text-[#171426]">
                {selectedSubject?.name}
              </dd>
            </div>
            <div className="flex items-start justify-between gap-4 py-3">
              <dt className="text-[#625D70]">Chapters</dt>
              <dd className="max-w-[190px] text-right font-semibold text-[#171426]">
                {selectedChapterNames}
              </dd>
            </div>
            <div className="flex items-start justify-between gap-4 py-3">
              <dt className="text-[#625D70]">Questions</dt>
              <dd className="text-right font-semibold text-[#6418C8] tabular-nums">
                {value.questionCount} / {availableCount} avail.
              </dd>
            </div>
            <div className="flex items-start justify-between gap-4 py-3">
              <dt className="text-[#625D70]">Timer</dt>
              <dd className="text-right font-semibold text-[#171426] tabular-nums">
                {formatDuration(effectiveDurationSeconds)}
              </dd>
            </div>
            <div className="flex items-start justify-between gap-4 py-3">
              <dt className="text-[#625D70]">Marking</dt>
              <dd className="text-right text-xs font-semibold text-[#625D70] tabular-nums">
                +{quizSettings.correctMarks} / {quizSettings.incorrectMarks} /{' '}
                {quizSettings.unansweredMarks}
              </dd>
            </div>
          </dl>

          {errorMessage && (
            <p
              role="alert"
              className="mt-4 rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-medium text-[#991B1B]"
            >
              {errorMessage}
            </p>
          )}

          <button
            type="button"
            disabled={!canStart}
            onClick={onStartQuiz}
            className="mt-5 inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#6418C8] px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-[#301064] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span>Start Quiz</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>

          <p className="mt-3 text-center text-xs leading-relaxed text-[#625D70]">
            Questions are randomly shuffled using Fisher-Yates and saved locally
            for instant review.
          </p>
        </aside>
      </div>
    </div>
    </div>
  );
}
