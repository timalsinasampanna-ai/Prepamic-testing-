import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { QUIZ_CONFIG } from '../config/quizConfig';
import {
  createQuizAttempt,
  createRetakeAttempt,
  finalizeQuizAttempt,
  mergeChapterProgress,
  type CreateAttemptError,
  type CreateAttemptResult,
} from '../services/quizService';
import {
  clearStoredActiveAttempt,
  loadStoredActiveAttempt,
  loadStoredQuizAttempts,
  loadStoredQuizSetup,
  loadStoredStudentProgress,
  saveStoredActiveAttempt,
  saveStoredQuizAttempts,
  saveStoredQuizSetup,
  saveStoredStudentProgress,
} from '../services/storageService';
import type {
  ChapterProgressRecord,
  QuizAttemptRecord,
  QuizSetupState,
} from '../types/quiz';
import type { StudentPreferences, StudentProfile } from '../types/student';

interface StudentContextValue {
  profile: StudentProfile;
  updateProfile: (next: Partial<StudentProfile>) => void;
  preferences: StudentPreferences;
  updatePreferences: (next: Partial<StudentPreferences>) => void;
  quizSetup: QuizSetupState;
  setQuizSetup: (next: QuizSetupState) => void;
  attempts: QuizAttemptRecord[];
  activeAttempt: QuizAttemptRecord | null;
  chapterProgress: Record<string, ChapterProgressRecord>;
  startNewQuiz: (
    setup: QuizSetupState
  ) => CreateAttemptResult | CreateAttemptError;
  updateActiveAttempt: (
    updater: (prev: QuizAttemptRecord) => QuizAttemptRecord
  ) => void;
  completeActiveAttempt: (
    endStatus: 'submitted' | 'timed-out'
  ) => QuizAttemptRecord | null;
  discardActiveAttempt: () => void;
  retakeAttempt: (
    previousAttempt: QuizAttemptRecord
  ) => CreateAttemptResult | CreateAttemptError;
  getAttemptById: (attemptId: string) => QuizAttemptRecord | undefined;
  clearQuizHistory: () => void;
  toastMessage: string | null;
  showToast: (message: string) => void;
  clearToast: () => void;
}

const DEFAULT_PROFILE: StudentProfile = {
  fullName: 'Sampanna',
  email: 'sampanna@example.com',
  categoryId: 'ioe-entrance',
  joinedDate: 'October 2026',
  institution: 'Kathmandu Model College (Sample)',
  avatarInitials: 'SA',
  avatarColor: '#6418C8',
};

const DEFAULT_PREFERENCES: StudentPreferences = {
  appearance: 'light',
  emailDigest: true,
  quizReminders: true,
  weeklyReport: true,
  showProgressPublicly: false,
  savePracticeHistory: true,
};

const DEFAULT_QUIZ_SETUP: QuizSetupState = {
  categoryId: 'class-11',
  subjectId: 'physics',
  chapterIds: ['c11-phy-1'],
  quizType: 'single-chapter',
  questionCount: 5,
  timerMode: 'auto',
  customTimerMinutes: 10,
  shuffleOptions: QUIZ_CONFIG.shuffleOptionsByDefault,
};

const StudentContext = createContext<StudentContextValue | null>(null);

function computeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ST';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function StudentProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<StudentProfile>(DEFAULT_PROFILE);
  const [preferences, setPreferences] =
    useState<StudentPreferences>(DEFAULT_PREFERENCES);

  const [quizSetup, setQuizSetupState] = useState<QuizSetupState>(() =>
    loadStoredQuizSetup(DEFAULT_QUIZ_SETUP)
  );
  const [attempts, setAttempts] = useState<QuizAttemptRecord[]>(() =>
    loadStoredQuizAttempts()
  );
  const [activeAttempt, setActiveAttempt] = useState<QuizAttemptRecord | null>(
    () => loadStoredActiveAttempt()
  );
  const [chapterProgress, setChapterProgress] = useState<
    Record<string, ChapterProgressRecord>
  >(() => loadStoredStudentProgress());

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Persist changes safely to versioned localStorage keys
  useEffect(() => {
    saveStoredQuizSetup(quizSetup);
  }, [quizSetup]);

  useEffect(() => {
    saveStoredQuizAttempts(attempts);
  }, [attempts]);

  useEffect(() => {
    saveStoredActiveAttempt(activeAttempt);
  }, [activeAttempt]);

  useEffect(() => {
    saveStoredStudentProgress(chapterProgress);
  }, [chapterProgress]);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    window.setTimeout(() => {
      setToastMessage((current) => (current === message ? null : current));
    }, 3600);
  }, []);

  const clearToast = useCallback(() => setToastMessage(null), []);

  const setQuizSetup = useCallback((next: QuizSetupState) => {
    setQuizSetupState(next);
  }, []);

  const updateProfile = useCallback((next: Partial<StudentProfile>) => {
    setProfile((prev) => {
      const merged = { ...prev, ...next };
      merged.avatarInitials = computeInitials(merged.fullName);
      return merged;
    });
  }, []);

  const updatePreferences = useCallback((next: Partial<StudentPreferences>) => {
    setPreferences((prev) => ({ ...prev, ...next }));
  }, []);

  const startNewQuiz = useCallback((setup: QuizSetupState) => {
    const result = createQuizAttempt(setup);
    if (result.ok) {
      setQuizSetupState(setup);
      setActiveAttempt(result.attempt);
      saveStoredActiveAttempt(result.attempt);
    }
    return result;
  }, []);

  const updateActiveAttempt = useCallback(
    (updater: (prev: QuizAttemptRecord) => QuizAttemptRecord) => {
      setActiveAttempt((prev) => {
        if (!prev || prev.status !== 'in-progress') return prev;
        return updater(prev);
      });
    },
    []
  );

  const completeActiveAttempt = useCallback(
    (endStatus: 'submitted' | 'timed-out'): QuizAttemptRecord | null => {
      if (!activeAttempt || activeAttempt.status !== 'in-progress') {
        return null;
      }

      const finalized = finalizeQuizAttempt(activeAttempt, endStatus);
      setActiveAttempt(null);
      clearStoredActiveAttempt();

      setAttempts((prev) => {
        if (prev.some((item) => item.attemptId === finalized.attemptId)) {
          return prev;
        }
        return [finalized, ...prev];
      });

      setChapterProgress((prev) => mergeChapterProgress(prev, finalized));
      return finalized;
    },
    [activeAttempt]
  );

  const discardActiveAttempt = useCallback(() => {
    setActiveAttempt(null);
    clearStoredActiveAttempt();
  }, []);

  const retakeAttempt = useCallback((previousAttempt: QuizAttemptRecord) => {
    const result = createRetakeAttempt(previousAttempt);
    if (result.ok) {
      setQuizSetupState({
        categoryId: previousAttempt.categoryId,
        subjectId: previousAttempt.subjectId,
        chapterIds: [...previousAttempt.chapterIds],
        quizType: previousAttempt.quizType,
        questionCount: previousAttempt.questions.length,
        timerMode: previousAttempt.timerMode,
        customTimerMinutes: previousAttempt.customTimerMinutes,
        shuffleOptions: previousAttempt.shuffleOptions,
      });
      setActiveAttempt(result.attempt);
      saveStoredActiveAttempt(result.attempt);
    }
    return result;
  }, []);

  const getAttemptById = useCallback(
    (attemptId: string) => attempts.find((a) => a.attemptId === attemptId),
    [attempts]
  );

  const clearQuizHistory = useCallback(() => {
    setAttempts([]);
    setChapterProgress({});
    saveStoredQuizAttempts([]);
    saveStoredStudentProgress({});
  }, []);

  const value = useMemo<StudentContextValue>(
    () => ({
      profile,
      updateProfile,
      preferences,
      updatePreferences,
      quizSetup,
      setQuizSetup,
      attempts,
      activeAttempt,
      chapterProgress,
      startNewQuiz,
      updateActiveAttempt,
      completeActiveAttempt,
      discardActiveAttempt,
      retakeAttempt,
      getAttemptById,
      clearQuizHistory,
      toastMessage,
      showToast,
      clearToast,
    }),
    [
      profile,
      updateProfile,
      preferences,
      updatePreferences,
      quizSetup,
      setQuizSetup,
      attempts,
      activeAttempt,
      chapterProgress,
      startNewQuiz,
      updateActiveAttempt,
      completeActiveAttempt,
      discardActiveAttempt,
      retakeAttempt,
      getAttemptById,
      clearQuizHistory,
      toastMessage,
      showToast,
      clearToast,
    ]
  );

  return (
    <StudentContext.Provider value={value}>{children}</StudentContext.Provider>
  );
}

export function useStudent(): StudentContextValue {
  const context = useContext(StudentContext);
  if (!context) {
    throw new Error('useStudent must be used inside StudentProvider');
  }
  return context;
}
