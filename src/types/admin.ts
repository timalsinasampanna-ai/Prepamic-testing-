import type { MCQQuestion } from './quiz';
import type { CategoryId, CategoryThemeKey, SubjectIconKey } from './student';

export type AdminEntityStatus = 'active' | 'inactive';

export type QuestionStatus = 'active' | 'draft';

export type CategoryIconKey =
  | 'graduation-cap'
  | 'book-open'
  | 'university'
  | 'check-circle';

export interface AdminCategory {
  id: CategoryId;
  name: string;
  shortLabel: string;
  description: string;
  icon: CategoryIconKey;
  theme: CategoryThemeKey;
  highlights: string;
  status: AdminEntityStatus;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface AdminSubject {
  id: string;
  categoryId: CategoryId;
  name: string;
  description: string;
  icon: SubjectIconKey;
  status: AdminEntityStatus;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface AdminChapter {
  id: string;
  categoryId: CategoryId;
  subjectId: string;
  name: string;
  chapterNumber: number;
  description: string;
  difficulty: 'Foundation' | 'Standard' | 'Exam Focus';
  status: AdminEntityStatus;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface AdminQuestion extends MCQQuestion {
  status: QuestionStatus;
  questionType: 'MCQ';
  createdAt: string;
  updatedAt: string;
}

export interface QuizSettings {
  /** Default time per question in seconds (used when auto duration is selected). */
  secondsPerQuestion: number;
  /** Default overall quiz duration in minutes for reference display. */
  defaultDurationMinutes: number;
  /** Marking scheme applied to newly created quiz attempts. */
  correctMarks: number;
  incorrectMarks: number;
  unansweredMarks: number;
  /** Question behavior toggles. */
  shuffleQuestions: boolean;
  shuffleOptions: boolean;
  enableQuestionNavigation: boolean;
  enableMarkForReview: boolean;
  enableAnswerReview: boolean;
  /** Submission behavior. */
  allowManualSubmission: boolean;
  autoSubmitOnExpiry: boolean;
  /** Question count limits. */
  minimumQuestions: number;
  maximumQuestions: number;
  defaultQuestionCount: number;
  /** Global quiz availability switch. */
  quizEnabled: boolean;
  updatedAt: string;
}

export interface AdminProfile {
  fullName: string;
  email: string;
  role: string;
  department: string;
  institution: string;
  avatarInitials: string;
  avatarColor: string;
  avatarImage?: string;
  updatedAt: string;
}

export interface SampleStudentRecord {
  id: string;
  name: string;
  email: string;
  categoryId: CategoryId;
  categoryName: string;
  attemptsCount: number;
  averageScore: number;
  status: 'Active' | 'Inactive';
  joinedDate: string;
  isSample: true;
  recentAttempts: {
    id: string;
    quizName: string;
    subject: string;
    scoreLabel: string;
    percentage: number;
    date: string;
    status: 'Submitted' | 'Timed Out';
  }[];
}

export interface AdminActivityEntry {
  id: string;
  type: 'question' | 'chapter' | 'attempt' | 'category' | 'subject' | 'settings';
  title: string;
  meta: string;
  timestamp: string;
  source: 'local' | 'sample';
}

export interface SubjectKey {
  categoryId: CategoryId;
  subjectId: string;
}

export type QuestionCreatedSource = 'manual' | 'csv';

export type CSVRowStatus = 'valid' | 'invalid' | 'duplicate';

export type DuplicateHandlingMode = 'skip' | 'import_all';

export interface CSVTaxonomyOverrides {
  categories: Record<string, CategoryId>;
  subjects: Record<string, string>; // key: `${categoryId}__${normalizedRawSubject}`
  chapters: Record<string, string>; // key: `${categoryId}__${subjectId}__${normalizedRawChapter}`
}

export interface CSVQuestionRawRow {
  category?: string;
  subject?: string;
  chapter?: string;
  question_text?: string;
  question_image_url?: string;
  option_a?: string;
  option_b?: string;
  option_c?: string;
  option_d?: string;
  correct_answer?: string;
  explanation?: string;
  difficulty?: string;
  marks?: string;
  negative_marks?: string;
  is_active?: string;
}

export interface ParsedCSVQuestionRow {
  rowNumber: number; // 1-indexed spreadsheet row number (header is row 1, first data row is 2)
  raw: CSVQuestionRawRow;
  categoryName: string;
  subjectName: string;
  chapterName: string;
  resolvedCategoryId?: CategoryId;
  resolvedSubjectId?: string;
  resolvedChapterId?: string;
  questionText: string;
  questionImageUrl?: string;
  options: { id: 'A' | 'B' | 'C' | 'D'; text: string }[];
  correctAnswer?: 'A' | 'B' | 'C' | 'D';
  explanation?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
  marks: number;
  negativeMarks: number;
  isActive: boolean;
  fingerprint: string;
  errors: string[];
  duplicateSource?: 'csv' | 'database';
  duplicateDetail?: string;
  isDuplicate: boolean;
  status: CSVRowStatus;
}

export interface CSVMissingTaxonomy {
  categories: string[];
  subjects: { key: string; categoryId: CategoryId; categoryName: string; rawName: string }[];
  chapters: {
    key: string;
    categoryId: CategoryId;
    categoryName: string;
    subjectId: string;
    subjectName: string;
    rawName: string;
  }[];
}

export interface CSVValidationSummary {
  totalRows: number;
  validRows: number;
  invalidRows: number;
  duplicateRows: number;
  emptyRowsSkipped: number;
  importableRows: number;
  missingTaxonomy: CSVMissingTaxonomy;
}

export interface ImportProgressState {
  phase: 'idle' | 'importing' | 'complete';
  total: number;
  processed: number;
  imported: number;
  skippedDuplicates: number;
  invalidSkipped: number;
  failed: number;
  percentage: number;
  currentBatch: number;
  totalBatches: number;
}

export interface ImportFailedRowRecord {
  rowNumber: number;
  questionText: string;
  reason: string;
  raw: CSVQuestionRawRow;
}

export interface ImportBatchResult {
  totalRows: number;
  importedCount: number;
  skippedDuplicatesCount: number;
  invalidSkippedCount: number;
  failedCount: number;
  importedIds: string[];
  failedRows: ImportFailedRowRecord[];
  completedAt: string;
}

