import type { CategoryId } from './student';

export type QuizType = 'single-chapter' | 'multiple-chapters' | 'full-syllabus';

export type QuestionDifficulty = 'easy' | 'medium' | 'hard';

export interface MCQOption {
  id: string;
  text: string;
  image?: string;
}

export interface MCQQuestion {
  id: string;
  categoryId: CategoryId;
  subjectId: string;
  chapterId: string;
  questionText: string;
  questionImage?: string;
  imageCaption?: string;
  options: MCQOption[];
  correctAnswer: string;
  explanation?: string;
  difficulty?: QuestionDifficulty;
  marks?: number;
  negativeMarks?: number;
  status?: 'active' | 'draft';
  createdSource?: 'manual' | 'csv';
  createdAt?: string;
  updatedAt?: string;
}

/**
 * Legacy-compatible alias for QuestionOption used in earlier components.
 */
export type QuestionOption = MCQOption;

/**
 * Frozen snapshot of a question inside an active or completed attempt.
 * Preserves stable shuffled ordering across renders and page refreshes.
 */
export interface QuizQuestionSnapshot extends MCQQuestion {
  subjectName: string;
  chapterName: string;
}

export interface MarkingScheme {
  correctMarks: number;
  incorrectMarks: number;
  unansweredMarks: number;
}

export type PerformanceTone = 'excellent' | 'good' | 'practice';

export interface PerformanceTierConfig {
  minPercentage: number;
  label: 'Excellent Performance' | 'Good Performance' | 'Keep Practicing';
  tone: PerformanceTone;
  message: string;
}

export interface QuizSetupState {
  categoryId: CategoryId;
  subjectId: string;
  chapterIds: string[];
  quizType: QuizType;
  questionCount: number;
  timerMode: 'auto' | 'custom';
  customTimerMinutes: number;
  shuffleOptions: boolean;
}

export type AttemptStatus = 'in-progress' | 'submitted' | 'timed-out';

export interface QuizScoreResult {
  totalQuestions: number;
  attemptedQuestions: number;
  correctAnswers: number;
  incorrectAnswers: number;
  unansweredQuestions: number;
  obtainedMarks: number;
  maximumMarks: number;
  percentage: number;
  accuracy: number;
  performanceLabel: PerformanceTierConfig['label'];
  performanceTone: PerformanceTone;
  performanceMessage: string;
  markingScheme: MarkingScheme;
}

export interface QuizAttemptRecord {
  attemptId: string;
  quizName: string;
  categoryId: CategoryId;
  categoryName: string;
  subjectId: string;
  subjectName: string;
  chapterIds: string[];
  chapterNames: string[];
  quizType: QuizType;
  shuffleOptions: boolean;
  timerMode: 'auto' | 'custom';
  customTimerMinutes: number;
  questions: QuizQuestionSnapshot[];
  currentIndex: number;
  answers: Record<string, string>;
  markedIds: string[];
  startTimeMs: number;
  durationSeconds: number;
  remainingSeconds: number;
  status: AttemptStatus;
  submittedAtMs?: number;
  elapsedSeconds?: number;
  result?: QuizScoreResult;
  settingsSnapshot?: {
    correctMarks: number;
    incorrectMarks: number;
    unansweredMarks: number;
    shuffleQuestions: boolean;
    shuffleOptions: boolean;
    enableQuestionNavigation: boolean;
    enableMarkForReview: boolean;
    enableAnswerReview: boolean;
    autoSubmitOnExpiry: boolean;
  };
}

export interface ChapterProgressRecord {
  chapterId: string;
  categoryId: CategoryId;
  subjectId: string;
  practicedQuestions: number;
  correctAnswers: number;
  attemptsCount: number;
  bestPercentage: number;
  lastPracticedMs: number;
}

export interface QuizHistory {
  id: string;
  quizName: string;
  categoryId: CategoryId;
  category: string;
  subjectId: string;
  subject: string;
  chaptersLabel: string;
  questionCount: number;
  correctAnswers: number;
  score: number;
  maximumMarks: number;
  percentage: number;
  accuracy: number;
  date: string;
  status: 'Submitted' | 'Timed Out';
  performanceLabel: PerformanceTierConfig['label'];
  durationLabel: string;
}

export interface SubjectPerformanceItem {
  subject: string;
  accuracy: number;
  attempted: number;
  color: string;
}

export interface ChapterProgressItem {
  id: string;
  chapter: string;
  subject: string;
  progress: number;
  masteryLabel: 'Strong' | 'Steady' | 'Review Next';
}

export interface PerformanceTrendPoint {
  label: string;
  score: number;
  accuracy: number;
}
