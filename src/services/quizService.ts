import type {
  AttemptStatus,
  ChapterProgressRecord,
  MarkingScheme,
  QuizAttemptRecord,
  QuizQuestionSnapshot,
  QuizSetupState,
} from '../types/quiz';
import {
  loadAdminCategories,
  loadAdminChapters,
  loadAdminSubjects,
} from './adminStorageService';
import {
  getQuestionPool,
  getRandomQuestions,
  shuffleQuestionOptions,
} from './questionService';
import { getActiveMarkingScheme, getQuizSettings } from './quizSettingsService';
import { calculateQuizResult } from './scoringService';
import { getDefaultTimerSeconds } from './timerService';

export interface CreateAttemptResult {
  ok: true;
  attempt: QuizAttemptRecord;
}

export interface CreateAttemptError {
  ok: false;
  message: string;
}

function generateAttemptId(): string {
  const stamp = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `ATT-${stamp}-${rand}`;
}

export function createQuizAttempt(
  setup: QuizSetupState
): CreateAttemptResult | CreateAttemptError {
  const settings = getQuizSettings();

  if (!settings.quizEnabled) {
    return {
      ok: false,
      message:
        'Quizzes are currently paused by the administrator. Please check back later or enable quizzes in Admin → Quiz Settings.',
    };
  }

  const categories = loadAdminCategories();
  const subjects = loadAdminSubjects();
  const chapters = loadAdminChapters();

  const category = categories.find(
    (c) => c.id === setup.categoryId && c.status === 'active'
  );
  if (!category) {
    return { ok: false, message: 'Selected category is invalid or inactive.' };
  }

  const subject = subjects.find(
    (s) =>
      s.categoryId === setup.categoryId &&
      s.id === setup.subjectId &&
      s.status === 'active'
  );
  if (!subject) {
    return {
      ok: false,
      message: 'Selected subject does not belong to this category or is inactive.',
    };
  }

  if (
    setup.quizType !== 'full-syllabus' &&
    (!setup.chapterIds || setup.chapterIds.length === 0)
  ) {
    return {
      ok: false,
      message: 'Please select at least one chapter before starting the quiz.',
    };
  }

  const allChapters = chapters
    .filter(
      (ch) =>
        ch.categoryId === setup.categoryId &&
        ch.subjectId === setup.subjectId &&
        ch.status === 'active'
    )
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const effectiveChapterIds =
    setup.quizType === 'full-syllabus'
      ? allChapters.map((ch) => ch.id)
      : setup.chapterIds;

  const pool = getQuestionPool(
    setup.categoryId,
    setup.subjectId,
    effectiveChapterIds,
    setup.quizType
  );

  if (pool.length === 0) {
    return {
      ok: false,
      message:
        'No active MCQ questions are available in the selected pool yet. Choose another chapter or add active questions in the Admin Question Bank.',
    };
  }

  if (setup.questionCount < settings.minimumQuestions) {
    return {
      ok: false,
      message: `Please request at least ${settings.minimumQuestions} question${
        settings.minimumQuestions === 1 ? '' : 's'
      } (configured minimum).`,
    };
  }

  if (setup.questionCount > settings.maximumQuestions) {
    return {
      ok: false,
      message: `Maximum allowed per quiz is ${settings.maximumQuestions} questions (configured limit).`,
    };
  }

  if (setup.questionCount > pool.length) {
    return {
      ok: false,
      message: `Only ${pool.length} active question${pool.length === 1 ? '' : 's'} available for your selection. Please lower your question count to ${pool.length} or fewer.`,
    };
  }

  const chapterNameMap = new Map(allChapters.map((ch) => [ch.id, ch.name]));
  const selectedQuestions = settings.shuffleQuestions
    ? getRandomQuestions(pool, setup.questionCount)
    : pool.slice(0, setup.questionCount);

  const effectiveShuffleOptions = settings.shuffleOptions && setup.shuffleOptions;

  const snapshots: QuizQuestionSnapshot[] = selectedQuestions.map((q) => {
    const processed = effectiveShuffleOptions ? shuffleQuestionOptions(q) : q;
    return {
      ...processed,
      subjectName: subject.name,
      chapterName: chapterNameMap.get(q.chapterId) ?? 'General Chapter',
    };
  });

  const usedChapterIds = Array.from(new Set(snapshots.map((q) => q.chapterId)));
  const chapterNames = usedChapterIds.map(
    (id) => chapterNameMap.get(id) ?? 'Chapter'
  );

  const quizName =
    setup.quizType === 'full-syllabus'
      ? `${subject.name} — Full Syllabus`
      : setup.quizType === 'single-chapter'
        ? chapterNames[0] ?? `${subject.name} Practice`
        : `${subject.name} (${usedChapterIds.length} Chapters)`;

  const durationSeconds =
    setup.timerMode === 'custom' && setup.customTimerMinutes >= 1
      ? Math.floor(setup.customTimerMinutes * 60)
      : getDefaultTimerSeconds(snapshots.length, settings.secondsPerQuestion);

  const markingScheme = getActiveMarkingScheme(settings);

  const attempt: QuizAttemptRecord = {
    attemptId: generateAttemptId(),
    quizName,
    categoryId: setup.categoryId,
    categoryName: category.name,
    subjectId: setup.subjectId,
    subjectName: subject.name,
    chapterIds: effectiveChapterIds,
    chapterNames,
    quizType: setup.quizType,
    shuffleOptions: effectiveShuffleOptions,
    timerMode: setup.timerMode,
    customTimerMinutes: setup.customTimerMinutes,
    questions: snapshots,
    currentIndex: 0,
    answers: {},
    markedIds: [],
    startTimeMs: Date.now(),
    durationSeconds,
    remainingSeconds: durationSeconds,
    status: 'in-progress',
    settingsSnapshot: {
      correctMarks: markingScheme.correctMarks,
      incorrectMarks: markingScheme.incorrectMarks,
      unansweredMarks: markingScheme.unansweredMarks,
      shuffleQuestions: settings.shuffleQuestions,
      shuffleOptions: effectiveShuffleOptions,
      enableQuestionNavigation: settings.enableQuestionNavigation,
      enableMarkForReview: settings.enableMarkForReview,
      enableAnswerReview: settings.enableAnswerReview,
      autoSubmitOnExpiry: settings.autoSubmitOnExpiry,
    },
  };

  return { ok: true, attempt };
}

/**
 * Freezes an active attempt, calculates its score using its frozen settings snapshot,
 * and marks it submitted/timed-out. Idempotent to prevent duplicate submission.
 */
export function finalizeQuizAttempt(
  attempt: QuizAttemptRecord,
  endStatus: Extract<AttemptStatus, 'submitted' | 'timed-out'>
): QuizAttemptRecord {
  if (attempt.status !== 'in-progress') {
    return attempt;
  }

  const submittedAtMs = Date.now();
  const rawElapsed = Math.floor((submittedAtMs - attempt.startTimeMs) / 1000);
  const elapsedSeconds = Math.max(
    0,
    Math.min(attempt.durationSeconds, rawElapsed)
  );
  const remainingSeconds =
    endStatus === 'timed-out'
      ? 0
      : Math.max(0, attempt.durationSeconds - elapsedSeconds);

  const markingScheme: MarkingScheme | undefined = attempt.settingsSnapshot
    ? {
        correctMarks: attempt.settingsSnapshot.correctMarks,
        incorrectMarks: attempt.settingsSnapshot.incorrectMarks,
        unansweredMarks: attempt.settingsSnapshot.unansweredMarks,
      }
    : undefined;

  const result = calculateQuizResult(
    attempt.questions,
    attempt.answers,
    markingScheme
  );

  return {
    ...attempt,
    answers: { ...attempt.answers },
    markedIds: [...attempt.markedIds],
    status: endStatus,
    submittedAtMs,
    elapsedSeconds,
    remainingSeconds,
    result,
  };
}

/**
 * Builds a brand-new attempt using the same setup configuration as a previous attempt.
 * Generates a fresh attempt ID and freshly shuffled question sequence without overwriting the original.
 */
export function createRetakeAttempt(
  previous: QuizAttemptRecord
): CreateAttemptResult | CreateAttemptError {
  return createQuizAttempt({
    categoryId: previous.categoryId,
    subjectId: previous.subjectId,
    chapterIds: [...previous.chapterIds],
    quizType: previous.quizType,
    questionCount: previous.questions.length,
    timerMode: previous.timerMode,
    customTimerMinutes: previous.customTimerMinutes,
    shuffleOptions: previous.shuffleOptions,
  });
}

/**
 * Merges a newly completed attempt into per-chapter student progress records.
 */
export function mergeChapterProgress(
  existing: Record<string, ChapterProgressRecord>,
  attempt: QuizAttemptRecord
): Record<string, ChapterProgressRecord> {
  const next = { ...existing };
  const timestamp = attempt.submittedAtMs ?? Date.now();

  const perChapter = new Map<
    string,
    { practiced: number; correct: number }
  >();

  for (const question of attempt.questions) {
    const selected = attempt.answers[question.id];
    const current = perChapter.get(question.chapterId) ?? {
      practiced: 0,
      correct: 0,
    };
    if (selected) {
      current.practiced += 1;
      if (selected === question.correctAnswer) {
        current.correct += 1;
      }
    }
    perChapter.set(question.chapterId, current);
  }

  for (const [chapterId, stats] of perChapter.entries()) {
    const prev = next[chapterId];
    const pct =
      stats.practiced > 0
        ? Math.round((stats.correct / stats.practiced) * 100)
        : 0;

    next[chapterId] = {
      chapterId,
      categoryId: attempt.categoryId,
      subjectId: attempt.subjectId,
      practicedQuestions: (prev?.practicedQuestions ?? 0) + stats.practiced,
      correctAnswers: (prev?.correctAnswers ?? 0) + stats.correct,
      attemptsCount: (prev?.attemptsCount ?? 0) + 1,
      bestPercentage: Math.max(prev?.bestPercentage ?? 0, pct),
      lastPracticedMs: timestamp,
    };
  }

  return next;
}
