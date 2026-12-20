import type { MarkingScheme, PerformanceTierConfig } from '../types/quiz';

/**
 * Central Quiz Engine configuration.
 * Separated from UI so future Admin Panel settings can override these defaults.
 */
export const QUIZ_CONFIG = {
  /** Default time allocated per question (seconds). */
  defaultSecondsPerQuestion: 60,
  /** Minimum allowed quiz duration in seconds. */
  minDurationSeconds: 60,
  /** Maximum allowed custom quiz duration in minutes. */
  maxCustomDurationMinutes: 180,
  /** Default option randomization setting. */
  shuffleOptionsByDefault: true,
  /** Warning timer thresholds in seconds. */
  warningThresholdSeconds: 120,
  criticalThresholdSeconds: 30,
  /** Default marking scheme when question-specific marks are omitted. */
  defaultMarkingScheme: {
    correctMarks: 1,
    incorrectMarks: 0,
    unansweredMarks: 0,
  } satisfies MarkingScheme,
  /** Configurable performance tier boundaries (percentage). */
  performanceTiers: [
    {
      minPercentage: 80,
      label: 'Excellent Performance',
      tone: 'excellent',
      message: 'Strong command of the selected topics. Keep building speed and consistency.',
    },
    {
      minPercentage: 55,
      label: 'Good Performance',
      tone: 'good',
      message: 'Solid progress. Review the missed questions to sharpen accuracy further.',
    },
    {
      minPercentage: 0,
      label: 'Keep Practicing',
      tone: 'practice',
      message: 'Use the answer explanations below to revisit core concepts before retrying.',
    },
  ] satisfies PerformanceTierConfig[],
} as const;

/**
 * Versioned localStorage keys for Phase 3 & Phase 4 local persistence.
 * Intended strictly for frontend demonstration (never store sensitive secrets).
 */
export const STORAGE_KEYS = {
  // Phase 3 Student & Quiz History Keys (preserved untouched)
  quizAttempts: 'prepamic_quiz_attempts_v1',
  activeAttempt: 'prepamic_active_attempt_v1',
  studentProgress: 'prepamic_student_progress_v1',
  quizSetup: 'prepamic_quiz_setup_v1',
  // Phase 4 Admin Panel Keys
  adminCategories: 'prepamic_admin_categories_v1',
  adminSubjects: 'prepamic_admin_subjects_v1',
  adminChapters: 'prepamic_admin_chapters_v1',
  adminQuestions: 'prepamic_admin_questions_v1',
  adminQuizSettings: 'prepamic_admin_quiz_settings_v1',
  adminProfile: 'prepamic_admin_profile_v1',
} as const;

export const DEFAULT_QUIZ_SETTINGS = {
  secondsPerQuestion: 60,
  defaultDurationMinutes: 10,
  correctMarks: 1,
  incorrectMarks: 0,
  unansweredMarks: 0,
  shuffleQuestions: true,
  shuffleOptions: true,
  enableQuestionNavigation: true,
  enableMarkForReview: true,
  enableAnswerReview: true,
  allowManualSubmission: true,
  autoSubmitOnExpiry: true,
  minimumQuestions: 1,
  maximumQuestions: 50,
  defaultQuestionCount: 5,
  quizEnabled: true,
  updatedAt: '2026-12-19T00:00:00.000Z',
} as const;

export const CSV_TEMPLATE_COLUMNS = [
  'category',
  'subject',
  'chapter',
  'question_text',
  'question_image_url',
  'option_a',
  'option_b',
  'option_c',
  'option_d',
  'correct_answer',
  'explanation',
  'difficulty',
  'marks',
  'negative_marks',
  'is_active',
] as const;

export const CSV_IMPORT_CONFIG = {
  /** Maximum uploaded CSV file size (5 MB). */
  maxFileSizeBytes: 5 * 1024 * 1024,
  maxFileSizeLabel: '5 MB',
  /** Hard row cap to protect browser memory and localStorage quota. */
  maxRowsPerFile: 2000,
  /** Default batch size for sequential chunked imports. */
  defaultBatchSize: 50,
  /** Supported batch size presets in the Admin Import UI. */
  batchSizeOptions: [25, 50, 100] as const,
  /** Rows displayed per page in preview table. */
  previewPageSize: 20,
  /** Columns required to exist in the CSV header row. */
  requiredColumns: [
    'category',
    'subject',
    'chapter',
    'question_text',
    'option_a',
    'option_b',
    'option_c',
    'option_d',
    'correct_answer',
  ] as const,
  supportedColumns: CSV_TEMPLATE_COLUMNS,
} as const;

