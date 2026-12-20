import type { QuizAttemptRecord, QuizHistory } from '../types/quiz';
import { formatDuration } from './timerService';

export function sortAttemptsNewestFirst(
  attempts: readonly QuizAttemptRecord[]
): QuizAttemptRecord[] {
  return [...attempts].sort(
    (a, b) =>
      (b.submittedAtMs ?? b.startTimeMs) - (a.submittedAtMs ?? a.startTimeMs)
  );
}

export function formatAttemptDate(timestampMs?: number): string {
  if (!timestampMs) return '—';
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    }).format(new Date(timestampMs));
  } catch {
    return '—';
  }
}

export function mapAttemptToHistoryRow(attempt: QuizAttemptRecord): QuizHistory {
  const res = attempt.result;
  const chaptersLabel =
    attempt.quizType === 'full-syllabus'
      ? `Full Syllabus (${attempt.chapterNames.length} ch.)`
      : attempt.chapterNames.join(', ');

  return {
    id: attempt.attemptId,
    quizName: attempt.quizName,
    categoryId: attempt.categoryId,
    category: attempt.categoryName,
    subjectId: attempt.subjectId,
    subject: attempt.subjectName,
    chaptersLabel,
    questionCount: attempt.questions.length,
    correctAnswers: res?.correctAnswers ?? 0,
    score: res?.obtainedMarks ?? 0,
    maximumMarks: res?.maximumMarks ?? attempt.questions.length,
    percentage: res?.percentage ?? 0,
    accuracy: res?.accuracy ?? 0,
    date: formatAttemptDate(attempt.submittedAtMs ?? attempt.startTimeMs),
    status: attempt.status === 'timed-out' ? 'Timed Out' : 'Submitted',
    performanceLabel: res?.performanceLabel ?? 'Keep Practicing',
    durationLabel: formatDuration(attempt.elapsedSeconds ?? 0),
  };
}
