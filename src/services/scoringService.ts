import { QUIZ_CONFIG } from '../config/quizConfig';
import type {
  MarkingScheme,
  PerformanceTierConfig,
  PerformanceTrendPoint,
  QuizAttemptRecord,
  QuizQuestionSnapshot,
  QuizScoreResult,
  SubjectPerformanceItem,
} from '../types/quiz';

const SUBJECT_COLORS: Record<string, string> = {
  Physics: '#6418C8',
  Chemistry: '#EC54C7',
  Mathematics: '#2877DF',
  Biology: '#301064',
  'Computer Science': '#2877DF',
  English: '#C22B9D',
  Nepali: '#6418C8',
  'MAT (Mental Agility)': '#301064',
};

export function resolvePerformanceTier(
  percentage: number
): PerformanceTierConfig {
  for (const tier of QUIZ_CONFIG.performanceTiers) {
    if (percentage >= tier.minPercentage) {
      return tier;
    }
  }
  return QUIZ_CONFIG.performanceTiers[QUIZ_CONFIG.performanceTiers.length - 1];
}

function roundToTwo(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * Automatically calculates quiz score strictly by comparing option IDs and question IDs.
 * Safe against zero-division and respects question-specific marks when present.
 */
export function calculateQuizResult(
  questions: readonly QuizQuestionSnapshot[],
  answers: Record<string, string>,
  markingScheme: MarkingScheme = QUIZ_CONFIG.defaultMarkingScheme
): QuizScoreResult {
  const totalQuestions = questions.length;
  let correctAnswers = 0;
  let incorrectAnswers = 0;
  let unansweredQuestions = 0;
  let obtainedMarks = 0;
  let maximumMarks = 0;

  for (const question of questions) {
    const qMarks =
      typeof question.marks === 'number' && question.marks > 0
        ? question.marks
        : markingScheme.correctMarks;

    maximumMarks += qMarks;

    const selectedOptionId = answers[question.id];
    if (!selectedOptionId) {
      unansweredQuestions += 1;
      obtainedMarks += markingScheme.unansweredMarks;
    } else if (selectedOptionId === question.correctAnswer) {
      correctAnswers += 1;
      obtainedMarks += qMarks;
    } else {
      incorrectAnswers += 1;
      const qNegative =
        typeof question.negativeMarks === 'number' && !Number.isNaN(question.negativeMarks)
          ? -Math.abs(question.negativeMarks)
          : markingScheme.incorrectMarks;
      obtainedMarks += qNegative;
    }
  }

  const attemptedQuestions = correctAnswers + incorrectAnswers;
  const percentage =
    maximumMarks > 0 ? roundToTwo((obtainedMarks / maximumMarks) * 100) : 0;
  const accuracy =
    attemptedQuestions > 0
      ? roundToTwo((correctAnswers / attemptedQuestions) * 100)
      : 0;

  const clampedPercentage = Math.max(0, Math.min(100, Math.round(percentage)));
  const tier = resolvePerformanceTier(clampedPercentage);

  return {
    totalQuestions,
    attemptedQuestions,
    correctAnswers,
    incorrectAnswers,
    unansweredQuestions,
    obtainedMarks: roundToTwo(obtainedMarks),
    maximumMarks: roundToTwo(maximumMarks),
    percentage: clampedPercentage,
    accuracy: Math.max(0, Math.min(100, Math.round(accuracy))),
    performanceLabel: tier.label,
    performanceTone: tier.tone,
    performanceMessage: tier.message,
    markingScheme: { ...markingScheme },
  };
}

export interface ComputedDashboardMetrics {
  totalQuizzes: number;
  totalQuestionsPracticed: number;
  averageScore: number;
  overallAccuracy: number;
  subjectPerformance: SubjectPerformanceItem[];
  recentTrend: PerformanceTrendPoint[];
}

/**
 * Derives live dashboard & analytics metrics from completed quiz attempts.
 */
export function computeDashboardMetrics(
  attempts: readonly QuizAttemptRecord[]
): ComputedDashboardMetrics {
  const completed = attempts.filter(
    (a) => (a.status === 'submitted' || a.status === 'timed-out') && a.result
  );

  if (completed.length === 0) {
    return {
      totalQuizzes: 0,
      totalQuestionsPracticed: 0,
      averageScore: 0,
      overallAccuracy: 0,
      subjectPerformance: [],
      recentTrend: [],
    };
  }

  let totalQuestionsPracticed = 0;
  let totalAttempted = 0;
  let totalCorrect = 0;
  let sumPercentages = 0;

  const subjectMap = new Map<
    string,
    { attempted: number; correct: number }
  >();

  for (const attempt of completed) {
    const res = attempt.result!;
    totalQuestionsPracticed += res.attemptedQuestions;
    totalAttempted += res.attemptedQuestions;
    totalCorrect += res.correctAnswers;
    sumPercentages += res.percentage;

    const existing = subjectMap.get(attempt.subjectName) ?? {
      attempted: 0,
      correct: 0,
    };
    existing.attempted += res.attemptedQuestions;
    existing.correct += res.correctAnswers;
    subjectMap.set(attempt.subjectName, existing);
  }

  const averageScore = Math.round(sumPercentages / completed.length);
  const overallAccuracy =
    totalAttempted > 0 ? Math.round((totalCorrect / totalAttempted) * 100) : 0;

  const subjectPerformance: SubjectPerformanceItem[] = Array.from(
    subjectMap.entries()
  )
    .map(([subject, stats]) => ({
      subject,
      attempted: stats.attempted,
      accuracy:
        stats.attempted > 0
          ? Math.round((stats.correct / stats.attempted) * 100)
          : 0,
      color: SUBJECT_COLORS[subject] ?? '#6418C8',
    }))
    .sort((a, b) => b.attempted - a.attempted);

  // Build trend from oldest to newest (last 7 attempts)
  const chronological = [...completed]
    .sort((a, b) => (a.submittedAtMs ?? a.startTimeMs) - (b.submittedAtMs ?? b.startTimeMs))
    .slice(-7);

  const recentTrend: PerformanceTrendPoint[] = chronological.map(
    (attempt, index) => ({
      label: `#${index + 1}`,
      score: attempt.result?.percentage ?? 0,
      accuracy: attempt.result?.accuracy ?? 0,
    })
  );

  return {
    totalQuizzes: completed.length,
    totalQuestionsPracticed,
    averageScore,
    overallAccuracy,
    subjectPerformance,
    recentTrend,
  };
}
