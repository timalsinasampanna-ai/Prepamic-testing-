import type { Category } from '../types/student';

export const STUDENT_CATEGORIES: Category[] = [
  {
    id: 'class-11',
    name: 'Class 11',
    shortLabel: 'NEB Grade 11',
    description: 'Science and foundational learning across core NEB chapters.',
    icon: 'graduation-cap',
    theme: 'purple',
    subjectCount: 7,
    chapterCount: 54,
    questionCount: 2450,
    highlights: 'Physics · Chemistry · Maths · Biology',
  },
  {
    id: 'class-12',
    name: 'Class 12',
    shortLabel: 'NEB Grade 12',
    description: 'Board exam practice, structured revision, and topic MCQs.',
    icon: 'book-open',
    theme: 'pink',
    subjectCount: 7,
    chapterCount: 58,
    questionCount: 2820,
    highlights: 'Board Revision · Topic Sets',
  },
  {
    id: 'ioe-entrance',
    name: 'IOE Entrance',
    shortLabel: 'Engineering Track',
    description: 'Targeted engineering entrance preparation for Pulchowk & IOE.',
    icon: 'university',
    theme: 'blue',
    subjectCount: 4,
    chapterCount: 42,
    questionCount: 3100,
    highlights: 'Mathematics · Physics · Chemistry · English',
  },
  {
    id: 'cee-entrance',
    name: 'CEE Entrance',
    shortLabel: 'Medical Track',
    description: 'Comprehensive medical entrance MCQ practice for Nepal CEE.',
    icon: 'check-circle',
    theme: 'lavender',
    subjectCount: 4,
    chapterCount: 46,
    questionCount: 3450,
    highlights: 'Biology · Physics · Chemistry · MAT',
  },
];

export function getCategoryById(categoryId?: string): Category | undefined {
  return STUDENT_CATEGORIES.find((item) => item.id === categoryId);
}
