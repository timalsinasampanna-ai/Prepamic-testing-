import { QUIZ_CONFIG } from '../config/quizConfig';

/**
 * Calculates default quiz timer duration in seconds based on question count.
 */
export function getDefaultTimerSeconds(
  questionCount: number,
  secondsPerQuestion: number = QUIZ_CONFIG.defaultSecondsPerQuestion
): number {
  const safeCount = Math.max(1, Math.floor(questionCount));
  const safePerQ = Math.max(10, Math.floor(secondsPerQuestion));
  return Math.max(QUIZ_CONFIG.minDurationSeconds, safeCount * safePerQ);
}

/**
 * Computes exact remaining seconds anchored to the attempt start timestamp
 * so refreshing the page restores accurate remaining time without resetting.
 */
export function computeRemainingSeconds(
  startTimeMs: number,
  durationSeconds: number,
  nowMs: number = Date.now()
): number {
  const elapsedSeconds = Math.max(0, Math.floor((nowMs - startTimeMs) / 1000));
  return Math.max(0, Math.floor(durationSeconds - elapsedSeconds));
}

/**
 * Formats seconds as MM:SS (or HH:MM:SS when >= 1 hour). Never displays negative numbers.
 */
export function formatTime(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;

  if (hours > 0) {
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(
      2,
      '0'
    )}:${String(seconds).padStart(2, '0')}`;
  }

  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(
    2,
    '0'
  )}`;
}

/**
 * Formats elapsed duration cleanly for result summary & history tables.
 */
export function formatDuration(elapsedSeconds: number): string {
  const safe = Math.max(0, Math.floor(elapsedSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  if (minutes === 0) {
    return `${seconds}s`;
  }
  return `${String(minutes).padStart(2, '0')}m ${String(seconds).padStart(
    2,
    '0'
  )}s`;
}
