import { STORAGE_KEYS } from '../config/quizConfig';
import type {
  ChapterProgressRecord,
  QuizAttemptRecord,
  QuizSetupState,
} from '../types/quiz';

function safeGetItem<T>(key: string, fallback: T): T {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return fallback;
    }
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      return fallback;
    }
    const parsed: unknown = JSON.parse(raw);
    return parsed as T;
  } catch {
    // Safely recover from corrupted JSON or restricted storage environments
    return fallback;
  }
}

function safeSetItem(key: string, value: unknown): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return false;
    }
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function safeRemoveItem(key: string): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }
    window.localStorage.removeItem(key);
  } catch {
    // ignore storage errors
  }
}

function isValidAttemptRecord(value: unknown): value is QuizAttemptRecord {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<QuizAttemptRecord>;
  return (
    typeof candidate.attemptId === 'string' &&
    typeof candidate.categoryId === 'string' &&
    typeof candidate.subjectId === 'string' &&
    Array.isArray(candidate.questions) &&
    candidate.questions.length > 0 &&
    typeof candidate.answers === 'object' &&
    candidate.answers !== null &&
    Array.isArray(candidate.markedIds) &&
    typeof candidate.startTimeMs === 'number' &&
    typeof candidate.durationSeconds === 'number' &&
    (candidate.status === 'in-progress' ||
      candidate.status === 'submitted' ||
      candidate.status === 'timed-out')
  );
}

export function loadStoredQuizAttempts(): QuizAttemptRecord[] {
  const parsed = safeGetItem<unknown>(STORAGE_KEYS.quizAttempts, []);
  if (!Array.isArray(parsed)) {
    return [];
  }
  return parsed.filter(isValidAttemptRecord);
}

export function saveStoredQuizAttempts(attempts: QuizAttemptRecord[]): boolean {
  return safeSetItem(STORAGE_KEYS.quizAttempts, attempts);
}

export function loadStoredActiveAttempt(): QuizAttemptRecord | null {
  const parsed = safeGetItem<unknown>(STORAGE_KEYS.activeAttempt, null);
  if (!isValidAttemptRecord(parsed)) {
    return null;
  }
  // Never reopen a submitted or timed-out attempt as active
  if (parsed.status !== 'in-progress') {
    safeRemoveItem(STORAGE_KEYS.activeAttempt);
    return null;
  }
  return parsed;
}

export function saveStoredActiveAttempt(
  attempt: QuizAttemptRecord | null
): boolean {
  if (!attempt || attempt.status !== 'in-progress') {
    safeRemoveItem(STORAGE_KEYS.activeAttempt);
    return true;
  }
  return safeSetItem(STORAGE_KEYS.activeAttempt, attempt);
}

export function clearStoredActiveAttempt(): void {
  safeRemoveItem(STORAGE_KEYS.activeAttempt);
}

export function loadStoredStudentProgress(): Record<
  string,
  ChapterProgressRecord
> {
  const parsed = safeGetItem<unknown>(STORAGE_KEYS.studentProgress, {});
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return {};
  }
  return parsed as Record<string, ChapterProgressRecord>;
}

export function saveStoredStudentProgress(
  progress: Record<string, ChapterProgressRecord>
): boolean {
  return safeSetItem(STORAGE_KEYS.studentProgress, progress);
}

export function loadStoredQuizSetup(fallback: QuizSetupState): QuizSetupState {
  const parsed = safeGetItem<unknown>(STORAGE_KEYS.quizSetup, null);
  if (!parsed || typeof parsed !== 'object') {
    return fallback;
  }
  const candidate = parsed as Partial<QuizSetupState>;
  if (
    typeof candidate.categoryId !== 'string' ||
    typeof candidate.subjectId !== 'string' ||
    !Array.isArray(candidate.chapterIds)
  ) {
    return fallback;
  }
  return {
    ...fallback,
    ...candidate,
    chapterIds: candidate.chapterIds.filter(
      (id): id is string => typeof id === 'string'
    ),
    questionCount:
      typeof candidate.questionCount === 'number' && candidate.questionCount > 0
        ? Math.floor(candidate.questionCount)
        : fallback.questionCount,
    customTimerMinutes:
      typeof candidate.customTimerMinutes === 'number' &&
      candidate.customTimerMinutes >= 1
        ? Math.floor(candidate.customTimerMinutes)
        : fallback.customTimerMinutes,
    timerMode:
      candidate.timerMode === 'custom' || candidate.timerMode === 'auto'
        ? candidate.timerMode
        : fallback.timerMode,
    shuffleOptions:
      typeof candidate.shuffleOptions === 'boolean'
        ? candidate.shuffleOptions
        : fallback.shuffleOptions,
  };
}

export function saveStoredQuizSetup(setup: QuizSetupState): boolean {
  return safeSetItem(STORAGE_KEYS.quizSetup, setup);
}
