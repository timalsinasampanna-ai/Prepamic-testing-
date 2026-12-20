import { useCallback, useRef, useState } from 'react';
import { useStudent } from '../context/StudentContext';
import type { QuizAttemptRecord } from '../types/quiz';

/**
 * Clean state-management hook encapsulating active quiz attempt operations.
 * Guarantees answers are keyed by question ID and submitted attempts cannot be edited.
 */
export function useQuiz() {
  const {
    activeAttempt,
    updateActiveAttempt,
    completeActiveAttempt,
    discardActiveAttempt,
  } = useStudent();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitLockRef = useRef(false);

  const isInProgress = activeAttempt?.status === 'in-progress';
  const totalQuestions = activeAttempt?.questions.length ?? 0;
  const currentIndex = activeAttempt
    ? Math.min(Math.max(0, activeAttempt.currentIndex), Math.max(0, totalQuestions - 1))
    : 0;
  const currentQuestion = activeAttempt?.questions[currentIndex];

  const selectAnswer = useCallback(
    (questionId: string, optionId: string) => {
      if (!activeAttempt || activeAttempt.status !== 'in-progress') return;
      updateActiveAttempt((prev) => {
        if (prev.status !== 'in-progress') return prev;
        return {
          ...prev,
          answers: { ...prev.answers, [questionId]: optionId },
        };
      });
    },
    [activeAttempt, updateActiveAttempt]
  );

  const clearAnswer = useCallback(
    (questionId: string) => {
      if (!activeAttempt || activeAttempt.status !== 'in-progress') return;
      updateActiveAttempt((prev) => {
        if (prev.status !== 'in-progress') return prev;
        if (!(questionId in prev.answers)) return prev;
        const nextAnswers = { ...prev.answers };
        delete nextAnswers[questionId];
        return {
          ...prev,
          answers: nextAnswers,
        };
      });
    },
    [activeAttempt, updateActiveAttempt]
  );

  const toggleMarkForReview = useCallback(
    (questionId: string) => {
      if (!activeAttempt || activeAttempt.status !== 'in-progress') return;
      updateActiveAttempt((prev) => {
        if (prev.status !== 'in-progress') return prev;
        const exists = prev.markedIds.includes(questionId);
        return {
          ...prev,
          markedIds: exists
            ? prev.markedIds.filter((id) => id !== questionId)
            : [...prev.markedIds, questionId],
        };
      });
    },
    [activeAttempt, updateActiveAttempt]
  );

  const goToQuestion = useCallback(
    (index: number) => {
      if (!activeAttempt || activeAttempt.status !== 'in-progress') return;
      updateActiveAttempt((prev) => {
        if (prev.status !== 'in-progress') return prev;
        const clamped = Math.max(
          0,
          Math.min(prev.questions.length - 1, Math.floor(index))
        );
        return { ...prev, currentIndex: clamped };
      });
    },
    [activeAttempt, updateActiveAttempt]
  );

  const nextQuestion = useCallback(() => {
    if (!activeAttempt || currentIndex >= totalQuestions - 1) return;
    goToQuestion(currentIndex + 1);
  }, [activeAttempt, currentIndex, totalQuestions, goToQuestion]);

  const prevQuestion = useCallback(() => {
    if (!activeAttempt || currentIndex <= 0) return;
    goToQuestion(currentIndex - 1);
  }, [activeAttempt, currentIndex, goToQuestion]);

  const submitQuiz = useCallback(
    (reason: 'submitted' | 'timed-out' = 'submitted'): QuizAttemptRecord | null => {
      if (submitLockRef.current) return null;
      if (!activeAttempt || activeAttempt.status !== 'in-progress') return null;

      submitLockRef.current = true;
      setIsSubmitting(true);

      const finalized = completeActiveAttempt(reason);

      // Release lock slightly later in case a new quiz starts immediately after
      window.setTimeout(() => {
        submitLockRef.current = false;
        setIsSubmitting(false);
      }, 250);

      return finalized;
    },
    [activeAttempt, completeActiveAttempt]
  );

  const answeredCount = activeAttempt
    ? activeAttempt.questions.filter((q) => Boolean(activeAttempt.answers[q.id]))
        .length
    : 0;
  const markedCount = activeAttempt ? activeAttempt.markedIds.length : 0;
  const unansweredCount = Math.max(0, totalQuestions - answeredCount);

  return {
    attempt: activeAttempt,
    isInProgress,
    isSubmitting,
    currentQuestion,
    currentIndex,
    totalQuestions,
    answeredCount,
    unansweredCount,
    markedCount,
    selectAnswer,
    clearAnswer,
    toggleMarkForReview,
    goToQuestion,
    nextQuestion,
    prevQuestion,
    submitQuiz,
    discardAttempt: discardActiveAttempt,
  };
}
