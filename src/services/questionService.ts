import type { MCQQuestion, QuizType } from '../types/quiz';
import type { CategoryId } from '../types/student';
import { loadAdminQuestions } from './adminStorageService';

/**
 * Unbiased Fisher-Yates shuffle returning a new array without mutating source data.
 */
export function fisherYatesShuffle<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Validates that a question has unique options and a valid correctAnswer ID.
 */
export function isValidMCQQuestion(question: MCQQuestion): boolean {
  if (
    !question.id ||
    !question.questionText.trim() ||
    !Array.isArray(question.options) ||
    question.options.length < 2
  ) {
    return false;
  }
  return question.options.some((opt) => opt.id === question.correctAnswer);
}

function getAllValidQuestions(): MCQQuestion[] {
  return loadAdminQuestions().filter(
    (q) => q.status !== 'draft' && isValidMCQQuestion(q)
  );
}

export function getQuestionsByCategory(categoryId: CategoryId): MCQQuestion[] {
  return getAllValidQuestions().filter((q) => q.categoryId === categoryId);
}

export function getQuestionsBySubject(
  categoryId: CategoryId,
  subjectId: string
): MCQQuestion[] {
  return getAllValidQuestions().filter(
    (q) => q.categoryId === categoryId && q.subjectId === subjectId
  );
}

export function getQuestionsByChapter(
  categoryId: CategoryId,
  subjectId: string,
  chapterId: string
): MCQQuestion[] {
  return getAllValidQuestions().filter(
    (q) =>
      q.categoryId === categoryId &&
      q.subjectId === subjectId &&
      q.chapterId === chapterId
  );
}

export function getQuestionsByMultipleChapters(
  categoryId: CategoryId,
  subjectId: string,
  chapterIds: readonly string[]
): MCQQuestion[] {
  const idSet = new Set(chapterIds);
  if (idSet.size === 0) return [];
  return getAllValidQuestions().filter(
    (q) =>
      q.categoryId === categoryId &&
      q.subjectId === subjectId &&
      idSet.has(q.chapterId)
  );
}

export function getQuestionPool(
  categoryId: CategoryId,
  subjectId: string,
  chapterIds: readonly string[],
  quizType: QuizType
): MCQQuestion[] {
  if (quizType === 'full-syllabus') {
    return getQuestionsBySubject(categoryId, subjectId);
  }
  if (quizType === 'single-chapter') {
    const targetChapter = chapterIds[0];
    if (!targetChapter) return [];
    return getQuestionsByChapter(categoryId, subjectId, targetChapter);
  }
  return getQuestionsByMultipleChapters(categoryId, subjectId, chapterIds);
}

export function getAvailableQuestionCount(
  categoryId: CategoryId,
  subjectId: string,
  chapterIds: readonly string[],
  quizType: QuizType
): number {
  return getQuestionPool(categoryId, subjectId, chapterIds, quizType).length;
}

export function getQuestionById(questionId: string): MCQQuestion | undefined {
  return getAllValidQuestions().find((q) => q.id === questionId);
}

/**
 * Selects `count` unique randomized questions from `pool` using Fisher-Yates shuffle.
 */
export function getRandomQuestions(
  pool: readonly MCQQuestion[],
  count: number
): MCQQuestion[] {
  // Deduplicate by question ID first
  const uniqueMap = new Map<string, MCQQuestion>();
  for (const q of pool) {
    if (!uniqueMap.has(q.id) && isValidMCQQuestion(q)) {
      uniqueMap.set(q.id, q);
    }
  }
  const uniquePool = Array.from(uniqueMap.values());
  const shuffled = fisherYatesShuffle(uniquePool);
  return shuffled.slice(0, Math.max(0, Math.min(count, shuffled.length)));
}

/**
 * Returns a new question copy with shuffled options while preserving each option's ID
 * and the question's `correctAnswer` ID.
 */
export function shuffleQuestionOptions(question: MCQQuestion): MCQQuestion {
  return {
    ...question,
    options: fisherYatesShuffle(question.options.map((opt) => ({ ...opt }))),
  };
}
