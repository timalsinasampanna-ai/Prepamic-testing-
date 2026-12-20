import type {
  ChapterProgressItem,
  PerformanceTrendPoint,
  SubjectPerformanceItem,
} from '../types/quiz';

export const DASHBOARD_STATS = {
  quizzesAttempted: 24,
  questionsPracticed: 642,
  averageScore: 76,
  learningProgress: 62,
};

export const PERFORMANCE_OVERVIEW = {
  totalQuizzes: 24,
  averageScore: 76,
  accuracy: 79,
  questionsPracticed: 642,
};

export const SUBJECT_PERFORMANCE: SubjectPerformanceItem[] = [
  { subject: 'Physics', accuracy: 78, attempted: 215, color: '#6418C8' },
  { subject: 'Chemistry', accuracy: 74, attempted: 148, color: '#EC54C7' },
  { subject: 'Mathematics', accuracy: 81, attempted: 164, color: '#2877DF' },
  { subject: 'Biology', accuracy: 85, attempted: 115, color: '#301064' },
];

export const CHAPTER_PROGRESS_LIST: ChapterProgressItem[] = [
  {
    id: 'cp-list-1',
    chapter: 'Physical Quantities & Dimensions',
    subject: 'Physics · Class 11',
    progress: 93,
    masteryLabel: 'Strong',
  },
  {
    id: 'cp-list-2',
    chapter: 'Cell Biology & Biomolecules',
    subject: 'Biology · CEE Entrance',
    progress: 85,
    masteryLabel: 'Strong',
  },
  {
    id: 'cp-list-3',
    chapter: 'Foundation & Mole Concept',
    subject: 'Chemistry · Class 11',
    progress: 84,
    masteryLabel: 'Strong',
  },
  {
    id: 'cp-list-4',
    chapter: 'Limits, Continuity & Derivatives',
    subject: 'Mathematics · IOE Entrance',
    progress: 76,
    masteryLabel: 'Steady',
  },
  {
    id: 'cp-list-5',
    chapter: 'Kinematics & Projectile Motion',
    subject: 'Physics · Class 11',
    progress: 60,
    masteryLabel: 'Steady',
  },
  {
    id: 'cp-list-6',
    chapter: 'Rotational Dynamics',
    subject: 'Physics · Class 12',
    progress: 44,
    masteryLabel: 'Review Next',
  },
];

export const RECENT_PERFORMANCE_TREND: PerformanceTrendPoint[] = [
  { label: 'Wk 1', score: 62, accuracy: 65 },
  { label: 'Wk 2', score: 68, accuracy: 71 },
  { label: 'Wk 3', score: 71, accuracy: 74 },
  { label: 'Wk 4', score: 75, accuracy: 77 },
  { label: 'Wk 5', score: 79, accuracy: 81 },
  { label: 'Wk 6', score: 76, accuracy: 79 },
  { label: 'Wk 7', score: 83, accuracy: 85 },
];

export const RECOMMENDED_PRACTICE = [
  {
    id: 'rec-1',
    title: 'Strengthen Rotational Dynamics',
    description: 'Revisit core torque and moment of inertia concepts with 20 focused MCQs.',
    categoryId: 'class-12' as const,
    subjectId: 'physics',
    chapterId: 'c12-phy-1',
    meta: 'Class 12 · Physics · 20 Questions',
  },
  {
    id: 'rec-2',
    title: 'Daily IOE Calculus Warm-up',
    description: 'Keep your derivative and integration speed sharp with a short mixed drill.',
    categoryId: 'ioe-entrance' as const,
    subjectId: 'mathematics',
    chapterId: 'ioe-math-1',
    meta: 'IOE Entrance · Mathematics · 15 Questions',
  },
  {
    id: 'rec-3',
    title: 'High-Yield Biology Checkpoint',
    description: 'Review genetics and molecular inheritance patterns ahead of mock sets.',
    categoryId: 'cee-entrance' as const,
    subjectId: 'biology',
    chapterId: 'cee-bio-2',
    meta: 'CEE Entrance · Biology · 25 Questions',
  },
];
