export interface NavLinkItem {
  label: string;
  href: string;
}

export interface HeroStatItem {
  value: string;
  label: string;
  note: string;
}

export type CategoryTheme = 'purple' | 'pink' | 'blue' | 'lavender';

export interface CategoryItem {
  id: string;
  title: string;
  description: string;
  icon: 'graduation-cap' | 'book-open' | 'university' | 'check-circle';
  theme: CategoryTheme;
  meta: string;
  previewSummary: string;
}

export interface BenefitItem {
  id: string;
  number: string;
  title: string;
  description: string;
  icon: 'target' | 'zap' | 'layers';
}

export interface ExperienceCardItem {
  id: string;
  sampleLabel: string;
  title: string;
  description: string;
  track: string;
  icon: 'compass' | 'book-marked' | 'trending-up';
}

export interface PreviewModalContent {
  title: string;
  eyebrow: string;
  description: string;
  details: string[];
  actionLabel: string;
  targetSection?: string;
}

export const SITE_ASSETS = {
  heroIllustration: '/src/assets/images/hero_prepamic_study_1797742113893.jpg',
  whyIllustration: '/src/assets/images/why_prepamic_dashboard_1797742114143.jpg',
} as const;

export const NAV_LINKS: NavLinkItem[] = [
  { label: 'Home', href: '#home' },
  { label: 'Categories', href: '#categories' },
  { label: 'About', href: '#about' },
  { label: 'Features', href: '#features' },
  { label: 'Contact', href: '#contact' },
];

/**
 * Placeholder display statistics for Phase 1 frontend presentation.
 * Easy to swap with live platform metrics in a future backend phase.
 */
export const HERO_STATS: HeroStatItem[] = [
  {
    value: '10K+',
    label: 'Practice Questions',
    note: 'Planned question bank',
  },
  {
    value: '4.9/5',
    label: 'Student Rating',
    note: 'Design target metric',
  },
  {
    value: '24/7',
    label: 'Learn at Your Pace',
    note: 'Self-guided sessions',
  },
];

export const CATEGORIES: CategoryItem[] = [
  {
    id: 'class-11',
    title: 'Class 11',
    description: 'Science and foundational learning',
    icon: 'graduation-cap',
    theme: 'purple',
    meta: 'Physics · Chemistry · Maths · Biology',
    previewSummary:
      'Chapter-wise practice sets designed to strengthen Class 11 NEB science fundamentals and build strong entrance habits early.',
  },
  {
    id: 'class-12',
    title: 'Class 12',
    description: 'Board exam practice and revision',
    icon: 'book-open',
    theme: 'pink',
    meta: 'Board Revision · Topic MCQs',
    previewSummary:
      'Structured Class 12 revision sets built around board examination weightage, key derivations, and concept-check quizzes.',
  },
  {
    id: 'ioe-entrance',
    title: 'IOE Entrance',
    description: 'Engineering entrance preparation',
    icon: 'university',
    theme: 'blue',
    meta: 'Pulchowk & IOE Affiliated Tracks',
    previewSummary:
      'Focused practice covering Mathematics, Physics, Chemistry, and English aligned with IOE engineering entrance preparation.',
  },
  {
    id: 'cee-entrance',
    title: 'CEE Entrance',
    description: 'Medical entrance practice',
    icon: 'check-circle',
    theme: 'lavender',
    meta: 'MBBS · BDS · Allied Health',
    previewSummary:
      'Comprehensive MCQ preparation across Biology, Physics, Chemistry, and MAT to support Nepal CEE medical entrance aspirants.',
  },
];

export const WHY_PREPAMIC_FEATURES: string[] = [
  'Chapter-wise MCQs',
  'Smart Quiz System',
  'Instant Results',
  'Progress Tracking',
  'Answer Review',
  'Mobile Friendly',
];

export const LEARNING_BENEFITS: BenefitItem[] = [
  {
    id: 'focused-practice',
    number: '01',
    title: 'Focused Practice',
    description:
      'Practice questions topic by topic and strengthen your understanding.',
    icon: 'target',
  },
  {
    id: 'instant-feedback',
    number: '02',
    title: 'Instant Feedback',
    description:
      'Review your quiz results and identify topics that need more attention.',
    icon: 'zap',
  },
  {
    id: 'smart-learning',
    number: '03',
    title: 'Smart Learning',
    description:
      'Build confidence with an organized, student-friendly preparation experience.',
    icon: 'layers',
  },
];

/**
 * Sample student experience cards (illustrative benefits only — not verified user reviews).
 */
export const EXPERIENCE_CARDS: ExperienceCardItem[] = [
  {
    id: 'sample-foundations',
    sampleLabel: 'Sample Experience',
    title: 'Clear Chapter Progression',
    description:
      'Move steadily from core textbook fundamentals to timed exam-level questions without feeling overwhelmed by scattered notes.',
    track: 'Class 11 & 12 Track',
    icon: 'book-marked',
  },
  {
    id: 'sample-engineering',
    sampleLabel: 'Sample Experience',
    title: 'Structured Entrance Drills',
    description:
      'Stay consistent with organized subject sets that help engineering aspirants balance speed, accuracy, and daily revision.',
    track: 'IOE Entrance Track',
    icon: 'compass',
  },
  {
    id: 'sample-medical',
    sampleLabel: 'Sample Experience',
    title: 'Confidence Through Review',
    description:
      'Revisit challenging questions calmly after each session so weak concepts turn into dependable exam strengths over time.',
    track: 'CEE Entrance Track',
    icon: 'trending-up',
  },
];

export const FOOTER_QUICK_LINKS: NavLinkItem[] = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Features', href: '#features' },
  { label: 'Contact', href: '#contact' },
];
