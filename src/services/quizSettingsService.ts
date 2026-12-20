import { DEFAULT_QUIZ_SETTINGS } from '../config/quizConfig';
import type { QuizSettings } from '../types/admin';
import type { MarkingScheme } from '../types/quiz';
import {
  loadAdminQuizSettings,
  saveAdminQuizSettings,
} from './adminStorageService';

export function getQuizSettings(): QuizSettings {
  return loadAdminQuizSettings();
}

export function updateQuizSettings(next: QuizSettings): boolean {
  return saveAdminQuizSettings({
    ...next,
    updatedAt: new Date().toISOString(),
  });
}

export function resetQuizSettings(): QuizSettings {
  const defaults: QuizSettings = {
    ...DEFAULT_QUIZ_SETTINGS,
    updatedAt: new Date().toISOString(),
  };
  saveAdminQuizSettings(defaults);
  return defaults;
}

export function getActiveMarkingScheme(
  settings: QuizSettings = getQuizSettings()
): MarkingScheme {
  return {
    correctMarks: settings.correctMarks,
    incorrectMarks: settings.incorrectMarks,
    unansweredMarks: settings.unansweredMarks,
  };
}
