import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  generateUniqueQuestionId,
  loadAdminCategories,
  loadAdminChapters,
  loadAdminProfile,
  loadAdminQuestions,
  loadAdminQuizSettings,
  loadAdminSubjects,
  saveAdminCategories,
  saveAdminChapters,
  saveAdminProfile,
  saveAdminQuestions,
  saveAdminQuizSettings,
  saveAdminSubjects,
  slugifyId,
} from '../services/adminStorageService';
import { resetQuizSettings } from '../services/quizSettingsService';
import type {
  AdminCategory,
  AdminChapter,
  AdminProfile,
  AdminQuestion,
  AdminSubject,
  QuizSettings,
} from '../types/admin';
import type { CategoryId } from '../types/student';

export interface ActionResult<T = undefined> {
  ok: boolean;
  message?: string;
  data?: T;
}

interface AdminContextValue {
  categories: AdminCategory[];
  subjects: AdminSubject[];
  chapters: AdminChapter[];
  questions: AdminQuestion[];
  quizSettings: QuizSettings;
  adminProfile: AdminProfile;
  toastMessage: string | null;
  showToast: (message: string) => void;
  clearToast: () => void;

  // Categories CRUD
  addCategory: (
    payload: Omit<AdminCategory, 'createdAt' | 'updatedAt'> & { id?: string }
  ) => ActionResult<AdminCategory>;
  updateCategory: (
    id: string,
    payload: Partial<Omit<AdminCategory, 'id' | 'createdAt' | 'updatedAt'>>
  ) => ActionResult<AdminCategory>;
  deleteCategory: (id: string) => ActionResult;

  // Subjects CRUD
  addSubject: (
    payload: Omit<AdminSubject, 'createdAt' | 'updatedAt'> & { id?: string }
  ) => ActionResult<AdminSubject>;
  updateSubject: (
    categoryId: CategoryId,
    subjectId: string,
    payload: Partial<Omit<AdminSubject, 'id' | 'createdAt' | 'updatedAt'>>
  ) => ActionResult<AdminSubject>;
  deleteSubject: (categoryId: CategoryId, subjectId: string) => ActionResult;

  // Chapters CRUD
  addChapter: (
    payload: Omit<AdminChapter, 'createdAt' | 'updatedAt'> & { id?: string }
  ) => ActionResult<AdminChapter>;
  updateChapter: (
    id: string,
    payload: Partial<Omit<AdminChapter, 'id' | 'createdAt' | 'updatedAt'>>
  ) => ActionResult<AdminChapter>;
  deleteChapter: (id: string) => ActionResult;
  moveChapterOrder: (id: string, direction: 'up' | 'down') => void;

  // Questions CRUD
  addQuestion: (
    payload: Omit<AdminQuestion, 'id' | 'questionType' | 'createdAt' | 'updatedAt'> & {
      id?: string;
    }
  ) => ActionResult<AdminQuestion>;
  updateQuestion: (
    id: string,
    payload: Partial<Omit<AdminQuestion, 'id' | 'questionType' | 'createdAt' | 'updatedAt'>>
  ) => ActionResult<AdminQuestion>;
  deleteQuestion: (id: string) => ActionResult;
  duplicateQuestion: (id: string) => ActionResult<AdminQuestion>;
  importQuestionsBatch: (
    records: AdminQuestion[]
  ) => { insertedIds: string[]; failed: { id: string; reason: string }[] };

  // Quiz Settings
  saveQuizSettings: (next: QuizSettings) => ActionResult<QuizSettings>;
  resetDefaultQuizSettings: () => QuizSettings;

  // Admin Profile
  updateAdminProfile: (next: Partial<AdminProfile>) => void;
}

const AdminContext = createContext<AdminContextValue | null>(null);

function computeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'AD';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function AdminProvider({ children }: { children: ReactNode }) {
  const [categories, setCategories] = useState<AdminCategory[]>(() =>
    loadAdminCategories()
  );
  const [subjects, setSubjects] = useState<AdminSubject[]>(() =>
    loadAdminSubjects()
  );
  const [chapters, setChapters] = useState<AdminChapter[]>(() =>
    loadAdminChapters()
  );
  const [questions, setQuestions] = useState<AdminQuestion[]>(() =>
    loadAdminQuestions()
  );
  const questionsRef = useRef<AdminQuestion[]>(questions);
  useEffect(() => {
    questionsRef.current = questions;
  }, [questions]);
  const [quizSettings, setQuizSettings] = useState<QuizSettings>(() =>
    loadAdminQuizSettings()
  );
  const [adminProfile, setAdminProfile] = useState<AdminProfile>(() =>
    loadAdminProfile()
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    saveAdminCategories(categories);
  }, [categories]);

  useEffect(() => {
    saveAdminSubjects(subjects);
  }, [subjects]);

  useEffect(() => {
    saveAdminChapters(chapters);
  }, [chapters]);

  useEffect(() => {
    saveAdminQuestions(questions);
  }, [questions]);

  useEffect(() => {
    saveAdminQuizSettings(quizSettings);
  }, [quizSettings]);

  useEffect(() => {
    saveAdminProfile(adminProfile);
  }, [adminProfile]);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    window.setTimeout(() => {
      setToastMessage((current) => (current === message ? null : current));
    }, 3600);
  }, []);

  const clearToast = useCallback(() => setToastMessage(null), []);

  // --- Categories CRUD ---
  const addCategory = useCallback(
    (
      payload: Omit<AdminCategory, 'createdAt' | 'updatedAt'> & { id?: string }
    ): ActionResult<AdminCategory> => {
      const name = payload.name.trim();
      if (!name) {
        return { ok: false, message: 'Category name is required.' };
      }
      const generatedId = slugifyId(payload.id?.trim() || name);
      if (!generatedId) {
        return { ok: false, message: 'Please provide a valid Category ID.' };
      }
      if (categories.some((c) => c.id === generatedId)) {
        return {
          ok: false,
          message: `Category ID "${generatedId}" already exists. Choose a unique ID or name.`,
        };
      }
      const now = new Date().toISOString();
      const record: AdminCategory = {
        ...payload,
        id: generatedId,
        name,
        shortLabel: payload.shortLabel.trim() || name,
        description: payload.description.trim(),
        highlights: payload.highlights.trim(),
        createdAt: now,
        updatedAt: now,
      };
      setCategories((prev) => [...prev, record]);
      return { ok: true, data: record };
    },
    [categories]
  );

  const updateCategory = useCallback(
    (
      id: string,
      payload: Partial<Omit<AdminCategory, 'id' | 'createdAt' | 'updatedAt'>>
    ): ActionResult<AdminCategory> => {
      const existing = categories.find((c) => c.id === id);
      if (!existing) {
        return { ok: false, message: 'Category not found.' };
      }
      const nextName =
        payload.name !== undefined ? payload.name.trim() : existing.name;
      if (!nextName) {
        return { ok: false, message: 'Category name cannot be empty.' };
      }
      const updated: AdminCategory = {
        ...existing,
        ...payload,
        id: existing.id,
        name: nextName,
        updatedAt: new Date().toISOString(),
      };
      setCategories((prev) => prev.map((c) => (c.id === id ? updated : c)));
      return { ok: true, data: updated };
    },
    [categories]
  );

  const deleteCategory = useCallback(
    (id: string): ActionResult => {
      const exists = categories.some((c) => c.id === id);
      if (!exists) {
        return { ok: false, message: 'Category not found.' };
      }
      const linkedSubjects = subjects.filter((s) => s.categoryId === id);
      const linkedChapters = chapters.filter((ch) => ch.categoryId === id);
      const linkedQuestions = questions.filter((q) => q.categoryId === id);

      if (
        linkedSubjects.length > 0 ||
        linkedChapters.length > 0 ||
        linkedQuestions.length > 0
      ) {
        return {
          ok: false,
          message: `Cannot delete this category because it contains ${linkedSubjects.length} subject(s), ${linkedChapters.length} chapter(s), and ${linkedQuestions.length} question(s). Remove or reassign related items first.`,
        };
      }
      setCategories((prev) => prev.filter((c) => c.id !== id));
      return { ok: true };
    },
    [categories, subjects, chapters, questions]
  );

  // --- Subjects CRUD ---
  const addSubject = useCallback(
    (
      payload: Omit<AdminSubject, 'createdAt' | 'updatedAt'> & { id?: string }
    ): ActionResult<AdminSubject> => {
      const name = payload.name.trim();
      if (!name) {
        return { ok: false, message: 'Subject name is required.' };
      }
      if (!categories.some((c) => c.id === payload.categoryId)) {
        return { ok: false, message: 'Please select a valid category.' };
      }
      const generatedId = slugifyId(payload.id?.trim() || name);
      if (!generatedId) {
        return { ok: false, message: 'Please enter a valid subject ID.' };
      }
      const duplicate = subjects.some(
        (s) => s.categoryId === payload.categoryId && s.id === generatedId
      );
      if (duplicate) {
        return {
          ok: false,
          message: `Subject "${generatedId}" already exists inside this category.`,
        };
      }
      const now = new Date().toISOString();
      const record: AdminSubject = {
        ...payload,
        id: generatedId,
        name,
        description: payload.description.trim(),
        createdAt: now,
        updatedAt: now,
      };
      setSubjects((prev) => [...prev, record]);
      return { ok: true, data: record };
    },
    [categories, subjects]
  );

  const updateSubject = useCallback(
    (
      categoryId: CategoryId,
      subjectId: string,
      payload: Partial<Omit<AdminSubject, 'id' | 'createdAt' | 'updatedAt'>>
    ): ActionResult<AdminSubject> => {
      const existing = subjects.find(
        (s) => s.categoryId === categoryId && s.id === subjectId
      );
      if (!existing) {
        return { ok: false, message: 'Subject not found.' };
      }
      const nextName =
        payload.name !== undefined ? payload.name.trim() : existing.name;
      if (!nextName) {
        return { ok: false, message: 'Subject name cannot be empty.' };
      }
      const targetCategoryId = payload.categoryId ?? existing.categoryId;
      if (
        targetCategoryId !== existing.categoryId &&
        subjects.some(
          (s) => s.categoryId === targetCategoryId && s.id === existing.id
        )
      ) {
        return {
          ok: false,
          message: `Subject ID "${existing.id}" already exists in the selected category.`,
        };
      }
      const updated: AdminSubject = {
        ...existing,
        ...payload,
        id: existing.id,
        categoryId: targetCategoryId,
        name: nextName,
        updatedAt: new Date().toISOString(),
      };
      setSubjects((prev) =>
        prev.map((s) =>
          s.categoryId === categoryId && s.id === subjectId ? updated : s
        )
      );
      return { ok: true, data: updated };
    },
    [subjects]
  );

  const deleteSubject = useCallback(
    (categoryId: CategoryId, subjectId: string): ActionResult => {
      const exists = subjects.some(
        (s) => s.categoryId === categoryId && s.id === subjectId
      );
      if (!exists) {
        return { ok: false, message: 'Subject not found.' };
      }
      const linkedChapters = chapters.filter(
        (ch) => ch.categoryId === categoryId && ch.subjectId === subjectId
      );
      const linkedQuestions = questions.filter(
        (q) => q.categoryId === categoryId && q.subjectId === subjectId
      );
      if (linkedChapters.length > 0 || linkedQuestions.length > 0) {
        return {
          ok: false,
          message: `Cannot delete this subject because it contains ${linkedChapters.length} chapter(s) and ${linkedQuestions.length} question(s). Remove or reassign related items first.`,
        };
      }
      setSubjects((prev) =>
        prev.filter(
          (s) => !(s.categoryId === categoryId && s.id === subjectId)
        )
      );
      return { ok: true };
    },
    [subjects, chapters, questions]
  );

  // --- Chapters CRUD ---
  const addChapter = useCallback(
    (
      payload: Omit<AdminChapter, 'createdAt' | 'updatedAt'> & { id?: string }
    ): ActionResult<AdminChapter> => {
      const name = payload.name.trim();
      if (!name) {
        return { ok: false, message: 'Chapter name is required.' };
      }
      if (!categories.some((c) => c.id === payload.categoryId)) {
        return { ok: false, message: 'Please select a valid category.' };
      }
      if (
        !subjects.some(
          (s) =>
            s.categoryId === payload.categoryId && s.id === payload.subjectId
        )
      ) {
        return {
          ok: false,
          message: 'Please select a valid subject for the chosen category.',
        };
      }
      const generatedId =
        slugifyId(payload.id?.trim() || `${payload.categoryId}-${payload.subjectId}-${payload.chapterNumber}-${name.slice(0, 18)}`);
      if (!generatedId) {
        return { ok: false, message: 'Please enter a valid chapter ID.' };
      }
      if (chapters.some((ch) => ch.id === generatedId)) {
        return {
          ok: false,
          message: `Chapter ID "${generatedId}" already exists. Use a unique ID.`,
        };
      }
      const now = new Date().toISOString();
      const record: AdminChapter = {
        ...payload,
        id: generatedId,
        name,
        description: payload.description.trim(),
        createdAt: now,
        updatedAt: now,
      };
      setChapters((prev) => [...prev, record]);
      return { ok: true, data: record };
    },
    [categories, subjects, chapters]
  );

  const updateChapter = useCallback(
    (
      id: string,
      payload: Partial<Omit<AdminChapter, 'id' | 'createdAt' | 'updatedAt'>>
    ): ActionResult<AdminChapter> => {
      const existing = chapters.find((ch) => ch.id === id);
      if (!existing) {
        return { ok: false, message: 'Chapter not found.' };
      }
      const nextName =
        payload.name !== undefined ? payload.name.trim() : existing.name;
      if (!nextName) {
        return { ok: false, message: 'Chapter name cannot be empty.' };
      }
      const updated: AdminChapter = {
        ...existing,
        ...payload,
        id: existing.id,
        name: nextName,
        updatedAt: new Date().toISOString(),
      };
      setChapters((prev) => prev.map((ch) => (ch.id === id ? updated : ch)));
      return { ok: true, data: updated };
    },
    [chapters]
  );

  const deleteChapter = useCallback(
    (id: string): ActionResult => {
      const exists = chapters.some((ch) => ch.id === id);
      if (!exists) {
        return { ok: false, message: 'Chapter not found.' };
      }
      const linkedQuestions = questions.filter((q) => q.chapterId === id);
      if (linkedQuestions.length > 0) {
        return {
          ok: false,
          message: `Cannot delete this chapter because it contains ${linkedQuestions.length} question(s). Move or delete those questions first.`,
        };
      }
      setChapters((prev) => prev.filter((ch) => ch.id !== id));
      return { ok: true };
    },
    [chapters, questions]
  );

  const moveChapterOrder = useCallback(
    (id: string, direction: 'up' | 'down') => {
      setChapters((prev) => {
        const target = prev.find((ch) => ch.id === id);
        if (!target) return prev;
        const siblings = prev
          .filter(
            (ch) =>
              ch.categoryId === target.categoryId &&
              ch.subjectId === target.subjectId
          )
          .sort(
            (a, b) =>
              a.displayOrder - b.displayOrder ||
              a.chapterNumber - b.chapterNumber
          );
        const index = siblings.findIndex((ch) => ch.id === id);
        const swapIndex = direction === 'up' ? index - 1 : index + 1;
        if (index < 0 || swapIndex < 0 || swapIndex >= siblings.length) {
          return prev;
        }
        const reordered = [...siblings];
        [reordered[index], reordered[swapIndex]] = [
          reordered[swapIndex],
          reordered[index],
        ];
        const orderMap = new Map<string, number>();
        reordered.forEach((ch, idx) => orderMap.set(ch.id, idx + 1));
        const now = new Date().toISOString();
        return prev.map((ch) =>
          orderMap.has(ch.id)
            ? { ...ch, displayOrder: orderMap.get(ch.id)!, updatedAt: now }
            : ch
        );
      });
    },
    []
  );

  // --- Questions CRUD ---
  const addQuestion = useCallback(
    (
      payload: Omit<
        AdminQuestion,
        'id' | 'questionType' | 'createdAt' | 'updatedAt'
      > & { id?: string }
    ): ActionResult<AdminQuestion> => {
      if (!payload.categoryId) {
        return { ok: false, message: 'Category is required.' };
      }
      if (!payload.subjectId) {
        return { ok: false, message: 'Subject is required.' };
      }
      if (!payload.chapterId) {
        return { ok: false, message: 'Chapter is required.' };
      }
      if (!payload.questionText.trim()) {
        return { ok: false, message: 'Question text is required.' };
      }
      if (payload.options.length !== 4 || payload.options.some((o) => !o.text.trim())) {
        return { ok: false, message: 'All four options (A, B, C, D) must have text.' };
      }
      if (!payload.options.some((o) => o.id === payload.correctAnswer)) {
        return { ok: false, message: 'Please select exactly one correct answer.' };
      }
      if (typeof payload.marks !== 'number' || payload.marks <= 0) {
        return { ok: false, message: 'Marks must be a positive number.' };
      }
      if (
        payload.negativeMarks !== undefined &&
        (typeof payload.negativeMarks !== 'number' ||
          Number.isNaN(payload.negativeMarks) ||
          payload.negativeMarks < 0)
      ) {
        return {
          ok: false,
          message: 'Negative marks must be 0 or a positive number.',
        };
      }

      const existingIds = new Set(questions.map((q) => q.id));
      const requestedId = payload.id?.trim();
      if (requestedId && existingIds.has(requestedId)) {
        return {
          ok: false,
          message: `Question ID "${requestedId}" already exists. Use a unique ID.`,
        };
      }
      const id = requestedId || generateUniqueQuestionId(payload.chapterId, existingIds);
      const now = new Date().toISOString();
      const record: AdminQuestion = {
        ...payload,
        id,
        questionText: payload.questionText.trim(),
        explanation: payload.explanation?.trim() || undefined,
        options: payload.options.map((opt) => ({
          ...opt,
          text: opt.text.trim(),
        })),
        questionType: 'MCQ',
        marks: payload.marks,
        negativeMarks: payload.negativeMarks ?? 0,
        difficulty: payload.difficulty ?? 'medium',
        status: payload.status ?? 'active',
        createdSource: payload.createdSource ?? 'manual',
        createdAt: now,
        updatedAt: now,
      };
      setQuestions((prev) => [record, ...prev]);
      return { ok: true, data: record };
    },
    [questions]
  );

  const updateQuestion = useCallback(
    (
      id: string,
      payload: Partial<
        Omit<AdminQuestion, 'id' | 'questionType' | 'createdAt' | 'updatedAt'>
      >
    ): ActionResult<AdminQuestion> => {
      const existing = questions.find((q) => q.id === id);
      if (!existing) {
        return { ok: false, message: 'Question not found.' };
      }
      const nextText =
        payload.questionText !== undefined
          ? payload.questionText.trim()
          : existing.questionText;
      if (!nextText) {
        return { ok: false, message: 'Question text is required.' };
      }
      const nextOptions = payload.options ?? existing.options;
      if (
        nextOptions.length !== 4 ||
        nextOptions.some((o) => !o.text.trim())
      ) {
        return { ok: false, message: 'All four options must contain text.' };
      }
      const nextCorrect = payload.correctAnswer ?? existing.correctAnswer;
      if (!nextOptions.some((o) => o.id === nextCorrect)) {
        return { ok: false, message: 'Selected correct answer is invalid.' };
      }
      const nextMarks = payload.marks ?? existing.marks ?? 1;
      if (nextMarks <= 0) {
        return { ok: false, message: 'Marks must be greater than 0.' };
      }
      const nextNegativeMarks =
        payload.negativeMarks !== undefined
          ? payload.negativeMarks
          : existing.negativeMarks ?? 0;
      if (Number.isNaN(nextNegativeMarks) || nextNegativeMarks < 0) {
        return {
          ok: false,
          message: 'Negative marks must be 0 or greater.',
        };
      }

      const updated: AdminQuestion = {
        ...existing,
        ...payload,
        id: existing.id, // Preserve original ID
        questionText: nextText,
        options: nextOptions.map((opt) => ({ ...opt, text: opt.text.trim() })),
        correctAnswer: nextCorrect,
        explanation:
          payload.explanation !== undefined
            ? payload.explanation.trim() || undefined
            : existing.explanation,
        marks: nextMarks,
        negativeMarks: nextNegativeMarks,
        createdSource: existing.createdSource ?? 'manual',
        questionType: 'MCQ',
        updatedAt: new Date().toISOString(),
      };
      setQuestions((prev) => prev.map((q) => (q.id === id ? updated : q)));
      return { ok: true, data: updated };
    },
    [questions]
  );

  const deleteQuestion = useCallback(
    (id: string): ActionResult => {
      if (!questions.some((q) => q.id === id)) {
        return { ok: false, message: 'Question not found.' };
      }
      setQuestions((prev) => prev.filter((q) => q.id !== id));
      return { ok: true };
    },
    [questions]
  );

  const duplicateQuestion = useCallback(
    (id: string): ActionResult<AdminQuestion> => {
      const source = questions.find((q) => q.id === id);
      if (!source) {
        return { ok: false, message: 'Question to duplicate was not found.' };
      }
      const existingIds = new Set(questions.map((q) => q.id));
      const newId = generateUniqueQuestionId(source.chapterId, existingIds);
      const now = new Date().toISOString();
      const copy: AdminQuestion = {
        ...source,
        id: newId,
        questionText: `${source.questionText} (Copy)`,
        options: source.options.map((opt) => ({ ...opt })),
        status: 'draft', // Safe initial status before review/publishing
        createdSource: 'manual',
        questionType: 'MCQ',
        createdAt: now,
        updatedAt: now,
      };
      setQuestions((prev) => [copy, ...prev]);
      return { ok: true, data: copy };
    },
    [questions]
  );

  const importQuestionsBatch = useCallback(
    (
      records: AdminQuestion[]
    ): { insertedIds: string[]; failed: { id: string; reason: string }[] } => {
      const insertedIds: string[] = [];
      const failed: { id: string; reason: string }[] = [];
      const current = questionsRef.current;
      const existingIds = new Set(current.map((q) => q.id));
      const accepted: AdminQuestion[] = [];

      for (const record of records) {
        if (existingIds.has(record.id)) {
          failed.push({
            id: record.id,
            reason: `Question ID "${record.id}" already exists (skipped to prevent duplicate insert).`,
          });
          continue;
        }
        if (!record.questionText.trim() || record.options.length !== 4) {
          failed.push({
            id: record.id,
            reason: 'Invalid question payload.',
          });
          continue;
        }
        existingIds.add(record.id);
        accepted.push(record);
        insertedIds.push(record.id);
      }

      if (accepted.length > 0) {
        const nextList = [...accepted, ...current];
        questionsRef.current = nextList;
        saveAdminQuestions(nextList);
        setQuestions(nextList);
      }

      return { insertedIds, failed };
    },
    []
  );

  // --- Quiz Settings ---
  const handleSaveQuizSettings = useCallback(
    (next: QuizSettings): ActionResult<QuizSettings> => {
      if (next.secondsPerQuestion < 10) {
        return {
          ok: false,
          message: 'Seconds per question must be at least 10.',
        };
      }
      if (next.correctMarks <= 0) {
        return {
          ok: false,
          message: 'Correct answer marks must be greater than 0.',
        };
      }
      if (next.minimumQuestions < 1) {
        return {
          ok: false,
          message: 'Minimum questions must be at least 1.',
        };
      }
      if (next.maximumQuestions < next.minimumQuestions) {
        return {
          ok: false,
          message: 'Maximum questions cannot be less than minimum questions.',
        };
      }
      if (
        next.defaultQuestionCount < next.minimumQuestions ||
        next.defaultQuestionCount > next.maximumQuestions
      ) {
        return {
          ok: false,
          message:
            'Default question count must be between minimum and maximum limits.',
        };
      }
      const saved: QuizSettings = {
        ...next,
        updatedAt: new Date().toISOString(),
      };
      setQuizSettings(saved);
      return { ok: true, data: saved };
    },
    []
  );

  const resetDefaultQuizSettings = useCallback(() => {
    const defaults = resetQuizSettings();
    setQuizSettings(defaults);
    return defaults;
  }, []);

  // --- Admin Profile ---
  const updateAdminProfile = useCallback((next: Partial<AdminProfile>) => {
    setAdminProfile((prev) => {
      const merged = {
        ...prev,
        ...next,
        updatedAt: new Date().toISOString(),
      };
      merged.avatarInitials = computeInitials(merged.fullName);
      return merged;
    });
  }, []);

  const value = useMemo<AdminContextValue>(
    () => ({
      categories,
      subjects,
      chapters,
      questions,
      quizSettings,
      adminProfile,
      toastMessage,
      showToast,
      clearToast,
      addCategory,
      updateCategory,
      deleteCategory,
      addSubject,
      updateSubject,
      deleteSubject,
      addChapter,
      updateChapter,
      deleteChapter,
      moveChapterOrder,
      addQuestion,
      updateQuestion,
      deleteQuestion,
      duplicateQuestion,
      importQuestionsBatch,
      saveQuizSettings: handleSaveQuizSettings,
      resetDefaultQuizSettings,
      updateAdminProfile,
    }),
    [
      categories,
      subjects,
      chapters,
      questions,
      quizSettings,
      adminProfile,
      toastMessage,
      showToast,
      clearToast,
      addCategory,
      updateCategory,
      deleteCategory,
      addSubject,
      updateSubject,
      deleteSubject,
      addChapter,
      updateChapter,
      deleteChapter,
      moveChapterOrder,
      addQuestion,
      updateQuestion,
      deleteQuestion,
      duplicateQuestion,
      importQuestionsBatch,
      handleSaveQuizSettings,
      resetDefaultQuizSettings,
      updateAdminProfile,
    ]
  );

  return (
    <AdminContext.Provider value={value}>{children}</AdminContext.Provider>
  );
}

export function useAdmin(): AdminContextValue {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdmin must be used inside AdminProvider');
  }
  return context;
}
