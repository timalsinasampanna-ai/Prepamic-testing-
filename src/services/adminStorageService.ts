import { DEFAULT_QUIZ_SETTINGS, STORAGE_KEYS } from '../config/quizConfig';
import { STUDENT_CATEGORIES } from '../data/categories';
import { STUDENT_CHAPTERS } from '../data/chapters';
import { MCQ_QUESTIONS } from '../data/mcqQuestions';
import { STUDENT_SUBJECTS } from '../data/subjects';
import type {
  AdminCategory,
  AdminChapter,
  AdminProfile,
  AdminQuestion,
  AdminSubject,
  QuizSettings,
} from '../types/admin';

const SEED_TIMESTAMP = '2026-12-19T00:00:00.000Z';

function safeGetRaw(key: string): unknown {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return undefined;
    }
    const raw = window.localStorage.getItem(key);
    if (!raw) return undefined;
    return JSON.parse(raw) as unknown;
  } catch {
    return undefined;
  }
}

function safeSetRaw(key: string, value: unknown): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return false;
    }
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function slugifyId(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function formatShortDate(isoOrMs?: string | number): string {
  if (!isoOrMs) return '—';
  const date = typeof isoOrMs === 'number' ? new Date(isoOrMs) : new Date(isoOrMs);
  if (Number.isNaN(date.getTime())) return '—';
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    }).format(date);
  } catch {
    return '—';
  }
}

export function buildSeedCategories(): AdminCategory[] {
  return STUDENT_CATEGORIES.map((cat, index) => ({
    id: cat.id,
    name: cat.name,
    shortLabel: cat.shortLabel,
    description: cat.description,
    icon: cat.icon,
    theme: cat.theme,
    highlights: cat.highlights,
    status: 'active',
    displayOrder: index + 1,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  }));
}

export function buildSeedSubjects(): AdminSubject[] {
  const orderMap = new Map<string, number>();
  return STUDENT_SUBJECTS.map((sub) => {
    const nextOrder = (orderMap.get(sub.categoryId) ?? 0) + 1;
    orderMap.set(sub.categoryId, nextOrder);
    return {
      id: sub.id,
      categoryId: sub.categoryId,
      name: sub.name,
      description: sub.description,
      icon: sub.icon,
      status: 'active',
      displayOrder: nextOrder,
      createdAt: SEED_TIMESTAMP,
      updatedAt: SEED_TIMESTAMP,
    };
  });
}

export function buildSeedChapters(): AdminChapter[] {
  return STUDENT_CHAPTERS.map((ch) => ({
    id: ch.id,
    categoryId: ch.categoryId,
    subjectId: ch.subjectId,
    name: ch.name,
    chapterNumber: ch.number,
    description: `${ch.difficulty} level chapter aligned with PREPAMIC curriculum.`,
    difficulty: ch.difficulty,
    status: 'active',
    displayOrder: ch.number,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  }));
}

export function buildSeedQuestions(): AdminQuestion[] {
  return MCQ_QUESTIONS.map((q) => ({
    ...q,
    options: q.options.map((opt) => ({ ...opt })),
    marks: typeof q.marks === 'number' && q.marks > 0 ? q.marks : 1,
    negativeMarks:
      typeof q.negativeMarks === 'number' && q.negativeMarks >= 0
        ? q.negativeMarks
        : 0,
    difficulty: q.difficulty ?? 'medium',
    status: 'active',
    questionType: 'MCQ',
    createdSource: q.createdSource ?? 'manual',
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  }));
}

export const DEFAULT_ADMIN_PROFILE: AdminProfile = {
  fullName: 'PREPAMIC Administrator',
  email: 'admin@prepamic.com',
  role: 'Platform Administrator (Local Demo)',
  department: 'Content & Curriculum Operations',
  institution: 'PREPAMIC Education Nepal',
  avatarInitials: 'PA',
  avatarColor: '#301064',
  updatedAt: SEED_TIMESTAMP,
};

function isValidCategory(value: unknown): value is AdminCategory {
  if (!value || typeof value !== 'object') return false;
  const c = value as Partial<AdminCategory>;
  return typeof c.id === 'string' && typeof c.name === 'string' && c.name.trim().length > 0;
}

function isValidSubject(value: unknown): value is AdminSubject {
  if (!value || typeof value !== 'object') return false;
  const s = value as Partial<AdminSubject>;
  return (
    typeof s.id === 'string' &&
    typeof s.categoryId === 'string' &&
    typeof s.name === 'string' &&
    s.name.trim().length > 0
  );
}

function isValidChapter(value: unknown): value is AdminChapter {
  if (!value || typeof value !== 'object') return false;
  const ch = value as Partial<AdminChapter>;
  return (
    typeof ch.id === 'string' &&
    typeof ch.categoryId === 'string' &&
    typeof ch.subjectId === 'string' &&
    typeof ch.name === 'string' &&
    ch.name.trim().length > 0
  );
}

function isValidQuestion(value: unknown): value is AdminQuestion {
  if (!value || typeof value !== 'object') return false;
  const q = value as Partial<AdminQuestion>;
  return (
    typeof q.id === 'string' &&
    typeof q.categoryId === 'string' &&
    typeof q.subjectId === 'string' &&
    typeof q.chapterId === 'string' &&
    typeof q.questionText === 'string' &&
    Array.isArray(q.options) &&
    q.options.length >= 2 &&
    typeof q.correctAnswer === 'string'
  );
}

export function loadAdminCategories(): AdminCategory[] {
  const parsed = safeGetRaw(STORAGE_KEYS.adminCategories);
  if (Array.isArray(parsed)) {
    const valid = parsed.filter(isValidCategory);
    if (valid.length > 0 || parsed.length === 0) {
      return valid.map((c, idx) => ({
        ...c,
        status: c.status === 'inactive' ? 'inactive' : 'active',
        displayOrder:
          typeof c.displayOrder === 'number' ? c.displayOrder : idx + 1,
        shortLabel: c.shortLabel ?? c.name,
        theme: c.theme ?? 'purple',
        icon: c.icon ?? 'book-open',
        highlights: c.highlights ?? '',
        createdAt: c.createdAt ?? SEED_TIMESTAMP,
        updatedAt: c.updatedAt ?? SEED_TIMESTAMP,
      }));
    }
  }
  const seeded = buildSeedCategories();
  safeSetRaw(STORAGE_KEYS.adminCategories, seeded);
  return seeded;
}

export function saveAdminCategories(categories: AdminCategory[]): boolean {
  return safeSetRaw(STORAGE_KEYS.adminCategories, categories);
}

export function loadAdminSubjects(): AdminSubject[] {
  const parsed = safeGetRaw(STORAGE_KEYS.adminSubjects);
  if (Array.isArray(parsed)) {
    const valid = parsed.filter(isValidSubject);
    if (valid.length > 0 || parsed.length === 0) {
      return valid.map((s, idx) => ({
        ...s,
        status: s.status === 'inactive' ? 'inactive' : 'active',
        displayOrder:
          typeof s.displayOrder === 'number' ? s.displayOrder : idx + 1,
        description: s.description ?? '',
        icon: s.icon ?? 'atom',
        createdAt: s.createdAt ?? SEED_TIMESTAMP,
        updatedAt: s.updatedAt ?? SEED_TIMESTAMP,
      }));
    }
  }
  const seeded = buildSeedSubjects();
  safeSetRaw(STORAGE_KEYS.adminSubjects, seeded);
  return seeded;
}

export function saveAdminSubjects(subjects: AdminSubject[]): boolean {
  return safeSetRaw(STORAGE_KEYS.adminSubjects, subjects);
}

export function loadAdminChapters(): AdminChapter[] {
  const parsed = safeGetRaw(STORAGE_KEYS.adminChapters);
  if (Array.isArray(parsed)) {
    const valid = parsed.filter(isValidChapter);
    if (valid.length > 0 || parsed.length === 0) {
      return valid.map((ch, idx) => ({
        ...ch,
        chapterNumber:
          typeof ch.chapterNumber === 'number' ? ch.chapterNumber : idx + 1,
        displayOrder:
          typeof ch.displayOrder === 'number' ? ch.displayOrder : idx + 1,
        description: ch.description ?? '',
        difficulty: ch.difficulty ?? 'Standard',
        status: ch.status === 'inactive' ? 'inactive' : 'active',
        createdAt: ch.createdAt ?? SEED_TIMESTAMP,
        updatedAt: ch.updatedAt ?? SEED_TIMESTAMP,
      }));
    }
  }
  const seeded = buildSeedChapters();
  safeSetRaw(STORAGE_KEYS.adminChapters, seeded);
  return seeded;
}

export function saveAdminChapters(chapters: AdminChapter[]): boolean {
  return safeSetRaw(STORAGE_KEYS.adminChapters, chapters);
}

export function loadAdminQuestions(): AdminQuestion[] {
  const parsed = safeGetRaw(STORAGE_KEYS.adminQuestions);
  if (Array.isArray(parsed)) {
    const valid = parsed.filter(isValidQuestion);
    if (valid.length > 0 || parsed.length === 0) {
      return valid.map((q) => ({
        ...q,
        status: q.status === 'draft' ? 'draft' : 'active',
        questionType: 'MCQ',
        marks: typeof q.marks === 'number' && q.marks > 0 ? q.marks : 1,
        negativeMarks:
          typeof q.negativeMarks === 'number' && !Number.isNaN(q.negativeMarks) && q.negativeMarks >= 0
            ? q.negativeMarks
            : 0,
        difficulty: q.difficulty ?? 'medium',
        createdSource: q.createdSource === 'csv' ? 'csv' : 'manual',
        createdAt: q.createdAt ?? SEED_TIMESTAMP,
        updatedAt: q.updatedAt ?? SEED_TIMESTAMP,
      }));
    }
  }
  const seeded = buildSeedQuestions();
  safeSetRaw(STORAGE_KEYS.adminQuestions, seeded);
  return seeded;
}

export function saveAdminQuestions(questions: AdminQuestion[]): boolean {
  return safeSetRaw(STORAGE_KEYS.adminQuestions, questions);
}

export function loadAdminQuizSettings(): QuizSettings {
  const parsed = safeGetRaw(STORAGE_KEYS.adminQuizSettings);
  if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
    const candidate = parsed as Partial<QuizSettings>;
    return {
      secondsPerQuestion:
        typeof candidate.secondsPerQuestion === 'number' &&
        candidate.secondsPerQuestion >= 10
          ? Math.floor(candidate.secondsPerQuestion)
          : DEFAULT_QUIZ_SETTINGS.secondsPerQuestion,
      defaultDurationMinutes:
        typeof candidate.defaultDurationMinutes === 'number' &&
        candidate.defaultDurationMinutes >= 1
          ? Math.floor(candidate.defaultDurationMinutes)
          : DEFAULT_QUIZ_SETTINGS.defaultDurationMinutes,
      correctMarks:
        typeof candidate.correctMarks === 'number' && candidate.correctMarks > 0
          ? candidate.correctMarks
          : DEFAULT_QUIZ_SETTINGS.correctMarks,
      incorrectMarks:
        typeof candidate.incorrectMarks === 'number' &&
        !Number.isNaN(candidate.incorrectMarks)
          ? candidate.incorrectMarks
          : DEFAULT_QUIZ_SETTINGS.incorrectMarks,
      unansweredMarks:
        typeof candidate.unansweredMarks === 'number' &&
        !Number.isNaN(candidate.unansweredMarks)
          ? candidate.unansweredMarks
          : DEFAULT_QUIZ_SETTINGS.unansweredMarks,
      shuffleQuestions:
        typeof candidate.shuffleQuestions === 'boolean'
          ? candidate.shuffleQuestions
          : DEFAULT_QUIZ_SETTINGS.shuffleQuestions,
      shuffleOptions:
        typeof candidate.shuffleOptions === 'boolean'
          ? candidate.shuffleOptions
          : DEFAULT_QUIZ_SETTINGS.shuffleOptions,
      enableQuestionNavigation:
        typeof candidate.enableQuestionNavigation === 'boolean'
          ? candidate.enableQuestionNavigation
          : DEFAULT_QUIZ_SETTINGS.enableQuestionNavigation,
      enableMarkForReview:
        typeof candidate.enableMarkForReview === 'boolean'
          ? candidate.enableMarkForReview
          : DEFAULT_QUIZ_SETTINGS.enableMarkForReview,
      enableAnswerReview:
        typeof candidate.enableAnswerReview === 'boolean'
          ? candidate.enableAnswerReview
          : DEFAULT_QUIZ_SETTINGS.enableAnswerReview,
      allowManualSubmission:
        typeof candidate.allowManualSubmission === 'boolean'
          ? candidate.allowManualSubmission
          : DEFAULT_QUIZ_SETTINGS.allowManualSubmission,
      autoSubmitOnExpiry:
        typeof candidate.autoSubmitOnExpiry === 'boolean'
          ? candidate.autoSubmitOnExpiry
          : DEFAULT_QUIZ_SETTINGS.autoSubmitOnExpiry,
      minimumQuestions:
        typeof candidate.minimumQuestions === 'number' &&
        candidate.minimumQuestions >= 1
          ? Math.floor(candidate.minimumQuestions)
          : DEFAULT_QUIZ_SETTINGS.minimumQuestions,
      maximumQuestions:
        typeof candidate.maximumQuestions === 'number' &&
        candidate.maximumQuestions >= 1
          ? Math.floor(candidate.maximumQuestions)
          : DEFAULT_QUIZ_SETTINGS.maximumQuestions,
      defaultQuestionCount:
        typeof candidate.defaultQuestionCount === 'number' &&
        candidate.defaultQuestionCount >= 1
          ? Math.floor(candidate.defaultQuestionCount)
          : DEFAULT_QUIZ_SETTINGS.defaultQuestionCount,
      quizEnabled:
        typeof candidate.quizEnabled === 'boolean'
          ? candidate.quizEnabled
          : DEFAULT_QUIZ_SETTINGS.quizEnabled,
      updatedAt:
        typeof candidate.updatedAt === 'string'
          ? candidate.updatedAt
          : DEFAULT_QUIZ_SETTINGS.updatedAt,
    };
  }
  const defaults: QuizSettings = { ...DEFAULT_QUIZ_SETTINGS };
  safeSetRaw(STORAGE_KEYS.adminQuizSettings, defaults);
  return defaults;
}

export function saveAdminQuizSettings(settings: QuizSettings): boolean {
  return safeSetRaw(STORAGE_KEYS.adminQuizSettings, settings);
}

export function loadAdminProfile(): AdminProfile {
  const parsed = safeGetRaw(STORAGE_KEYS.adminProfile);
  if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
    const candidate = parsed as Partial<AdminProfile>;
    if (typeof candidate.fullName === 'string' && candidate.fullName.trim()) {
      return {
        ...DEFAULT_ADMIN_PROFILE,
        ...candidate,
      };
    }
  }
  safeSetRaw(STORAGE_KEYS.adminProfile, DEFAULT_ADMIN_PROFILE);
  return DEFAULT_ADMIN_PROFILE;
}

export function saveAdminProfile(profile: AdminProfile): boolean {
  return safeSetRaw(STORAGE_KEYS.adminProfile, profile);
}

export function generateUniqueQuestionId(
  chapterId: string,
  existingIds: Set<string>
): string {
  const cleanPrefix = slugifyId(chapterId).replace(/-/g, '_') || 'q';
  let seq = 1;
  while (seq < 10000) {
    const candidate = `${cleanPrefix}_${String(seq).padStart(3, '0')}`;
    if (!existingIds.has(candidate)) {
      return candidate;
    }
    seq += 1;
  }
  return `${cleanPrefix}_${Date.now().toString(36)}`;
}
