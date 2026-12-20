export type CategoryId =
  | 'class-11'
  | 'class-12'
  | 'ioe-entrance'
  | 'cee-entrance'
  | (string & {});

export type CategoryThemeKey = 'purple' | 'pink' | 'blue' | 'lavender';

export interface Category {
  id: CategoryId;
  name: string;
  shortLabel: string;
  description: string;
  icon: 'graduation-cap' | 'book-open' | 'university' | 'check-circle';
  theme: CategoryThemeKey;
  subjectCount: number;
  chapterCount: number;
  questionCount: number;
  highlights: string;
}

export type SubjectIconKey =
  | 'atom'
  | 'flask'
  | 'sigma'
  | 'dna'
  | 'cpu'
  | 'languages'
  | 'book-text'
  | 'brain';

export interface Subject {
  id: string;
  categoryId: CategoryId;
  name: string;
  description: string;
  icon: SubjectIconKey;
  chapterCount: number;
  questionCount: number;
  practicedCount: number;
}

export interface Chapter {
  id: string;
  categoryId: CategoryId;
  subjectId: string;
  number: number;
  name: string;
  questionCount: number;
  practicedCount: number;
  progress: number;
  difficulty: 'Foundation' | 'Standard' | 'Exam Focus';
}

export interface StudentProfile {
  fullName: string;
  email: string;
  categoryId: CategoryId;
  joinedDate: string;
  institution: string;
  avatarInitials: string;
  avatarColor: string;
}

export interface StudentPreferences {
  appearance: 'light' | 'lavender' | 'system';
  emailDigest: boolean;
  quizReminders: boolean;
  weeklyReport: boolean;
  showProgressPublicly: boolean;
  savePracticeHistory: boolean;
}

export interface PracticeItem {
  id: string;
  categoryId: CategoryId;
  categoryName: string;
  subjectId: string;
  subjectName: string;
  chapterId: string;
  chapterName: string;
  practiceType: 'Chapter Practice' | 'Quick Drill' | 'Revision Set';
  questionCount: number;
  practicedCount: number;
  progress: number;
  lastPracticed: string;
}
