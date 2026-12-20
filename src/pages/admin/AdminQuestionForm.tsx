import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, Eye, ImagePlus, Loader2, Save, Trash2 } from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { QuestionBankTabs } from '../../components/admin/QuestionBankTabs';
import { useAdmin } from '../../context/AdminContext';
import { isValidHttpImageUrl } from '../../services/csvImportService';
import type { QuestionStatus } from '../../types/admin';
import type { QuestionDifficulty } from '../../types/quiz';
import type { CategoryId } from '../../types/student';

const MAX_IMAGE_BYTES = 800 * 1024; // 800 KB local preview safety cap for localStorage

function readImageAsDataUrl(
  file: File,
  onSuccess: (dataUrl: string) => void,
  onError: (msg: string) => void
) {
  if (!file.type.startsWith('image/')) {
    onError('Please select a valid image file (PNG, JPG, WebP, or GIF).');
    return;
  }
  if (file.size > MAX_IMAGE_BYTES) {
    onError('Image exceeds 800 KB. Choose a smaller image for local browser storage.');
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    if (typeof reader.result === 'string') {
      onSuccess(reader.result);
    }
  };
  reader.onerror = () => onError('Unable to read image file.');
  reader.readAsDataURL(file);
}

export function AdminQuestionForm() {
  const { questionId } = useParams<{ questionId: string }>();
  const navigate = useNavigate();
  const {
    categories,
    subjects,
    chapters,
    questions,
    addQuestion,
    updateQuestion,
    showToast,
  } = useAdmin();

  const isEdit = Boolean(questionId);
  const existing = isEdit
    ? questions.find((q) => q.id === questionId)
    : undefined;

  const initialCategory =
    existing?.categoryId ?? categories[0]?.id ?? 'class-11';
  const [categoryId, setCategoryId] = useState<CategoryId>(initialCategory);

  const dependentSubjects = useMemo(
    () => subjects.filter((s) => s.categoryId === categoryId),
    [subjects, categoryId]
  );

  const [subjectId, setSubjectId] = useState<string>(
    existing?.subjectId ?? dependentSubjects[0]?.id ?? ''
  );

  const dependentChapters = useMemo(
    () =>
      chapters
        .filter((ch) => ch.categoryId === categoryId && ch.subjectId === subjectId)
        .sort((a, b) => a.displayOrder - b.displayOrder),
    [chapters, categoryId, subjectId]
  );

  const [chapterId, setChapterId] = useState<string>(
    existing?.chapterId ?? dependentChapters[0]?.id ?? ''
  );
  const [customId, setCustomId] = useState(existing?.id ?? '');
  const [questionText, setQuestionText] = useState(existing?.questionText ?? '');
  const [questionImage, setQuestionImage] = useState<string>(
    existing?.questionImage ?? ''
  );
  const [questionImageUrlInput, setQuestionImageUrlInput] = useState<string>(
    existing?.questionImage && /^https?:\/\//i.test(existing.questionImage)
      ? existing.questionImage
      : ''
  );
  const [imagePreviewError, setImagePreviewError] = useState(false);
  const [imageCaption, setImageCaption] = useState(existing?.imageCaption ?? '');

  const [options, setOptions] = useState(() => {
    if (existing && existing.options.length === 4) {
      return existing.options.map((opt) => ({
        id: opt.id,
        text: opt.text,
        image: opt.image ?? '',
      }));
    }
    return [
      { id: 'A', text: '', image: '' },
      { id: 'B', text: '', image: '' },
      { id: 'C', text: '', image: '' },
      { id: 'D', text: '', image: '' },
    ];
  });

  const [correctAnswer, setCorrectAnswer] = useState<string>(
    existing?.correctAnswer ?? 'A'
  );
  const [explanation, setExplanation] = useState(existing?.explanation ?? '');
  const [difficulty, setDifficulty] = useState<QuestionDifficulty>(
    existing?.difficulty ?? 'medium'
  );
  const [marks, setMarks] = useState<number>(existing?.marks ?? 1);
  const [negativeMarks, setNegativeMarks] = useState<number>(
    existing?.negativeMarks ?? 0
  );
  const [status, setStatus] = useState<QuestionStatus>(
    existing?.status ?? 'active'
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (isEdit && !existing) {
    return (
      <AdminLayout
        breadcrumbs={[
          { label: 'Admin', to: '/admin/dashboard' },
          { label: 'Question Bank', to: '/admin/questions' },
          { label: 'Not Found' },
        ]}
      >
        <div className="mx-auto max-w-lg rounded-2xl border border-[#EEE5FB] bg-white p-8 text-center">
          <h1 className="font-[var(--font-display)] text-lg font-bold text-[#171426]">
            Question Not Found
          </h1>
          <p className="mt-2 text-sm text-[#625D70]">
            No question matched ID "{questionId}".
          </p>
          <Link
            to="/admin/questions"
            className="mt-5 inline-flex min-h-[40px] items-center rounded-xl bg-[#6418C8] px-5 py-2 text-sm font-semibold text-white"
          >
            Back to Question Bank
          </Link>
        </div>
      </AdminLayout>
    );
  }

  const handleCategoryChange = (nextCat: CategoryId) => {
    setCategoryId(nextCat);
    const nextSubs = subjects.filter((s) => s.categoryId === nextCat);
    const nextSubId = nextSubs[0]?.id ?? '';
    setSubjectId(nextSubId);
    const nextChs = chapters
      .filter((ch) => ch.categoryId === nextCat && ch.subjectId === nextSubId)
      .sort((a, b) => a.displayOrder - b.displayOrder);
    setChapterId(nextChs[0]?.id ?? '');
  };

  const handleSubjectChange = (nextSub: string) => {
    setSubjectId(nextSub);
    const nextChs = chapters
      .filter((ch) => ch.categoryId === categoryId && ch.subjectId === nextSub)
      .sort((a, b) => a.displayOrder - b.displayOrder);
    setChapterId(nextChs[0]?.id ?? '');
  };

  const handleOptionTextChange = (index: number, value: string) => {
    setOptions((prev) =>
      prev.map((opt, idx) => (idx === index ? { ...opt, text: value } : opt))
    );
  };

  const handleOptionImageUpload = (index: number, file?: File) => {
    if (!file) return;
    setError(null);
    readImageAsDataUrl(
      file,
      (dataUrl) =>
        setOptions((prev) =>
          prev.map((opt, idx) => (idx === index ? { ...opt, image: dataUrl } : opt))
        ),
      (msg) => setError(msg)
    );
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (isSubmitting) return;
    setError(null);

    const trimmedUrl = questionImageUrlInput.trim();
    if (trimmedUrl && !isValidHttpImageUrl(trimmedUrl)) {
      setError(
        'Question image URL must start with http:// or https:// (unsafe protocols are blocked).'
      );
      return;
    }

    if (Number.isNaN(negativeMarks) || negativeMarks < 0) {
      setError('Negative marks must be 0 or a positive number.');
      return;
    }

    const resolvedQuestionImage = trimmedUrl || questionImage || undefined;

    const payloadOptions = options.map((opt) => ({
      id: opt.id,
      text: opt.text,
      image: opt.image || undefined,
    }));

    setIsSubmitting(true);

    if (isEdit && existing) {
      const result = updateQuestion(existing.id, {
        categoryId,
        subjectId,
        chapterId,
        questionText,
        questionImage: resolvedQuestionImage,
        imageCaption: imageCaption.trim() || undefined,
        options: payloadOptions,
        correctAnswer,
        explanation,
        difficulty,
        marks,
        negativeMarks,
        status,
      });
      if (!result.ok) {
        setIsSubmitting(false);
        setError(result.message ?? 'Could not save changes.');
        return;
      }
      showToast(`Question "${existing.id}" updated successfully.`);
    } else {
      const result = addQuestion({
        id: customId.trim() || undefined,
        categoryId,
        subjectId,
        chapterId,
        questionText,
        questionImage: resolvedQuestionImage,
        imageCaption: imageCaption.trim() || undefined,
        options: payloadOptions,
        correctAnswer,
        explanation,
        difficulty,
        marks,
        negativeMarks,
        status,
        createdSource: 'manual',
      });
      if (!result.ok || !result.data) {
        setIsSubmitting(false);
        setError(result.message ?? 'Could not save question.');
        return;
      }
      showToast(`Question "${result.data.id}" added to the question bank.`);
    }

    navigate('/admin/questions');
  };

  return (
    <AdminLayout
      breadcrumbs={[
        { label: 'Admin', to: '/admin/dashboard' },
        { label: 'Question Bank', to: '/admin/questions' },
        { label: isEdit ? `Edit ${existing?.id}` : 'Add Question' },
      ]}
    >
      <div className="mx-auto max-w-4xl space-y-6">
        <QuestionBankTabs />

        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-[#171426]">
              {isEdit ? 'Edit MCQ Question' : 'Add New MCQ Question'}
            </h1>
            <p className="mt-1 text-sm text-[#625D70]">
              {isEdit
                ? `Updates preserve the question ID and never alter snapshots of submitted attempts · Origin: ${
                    existing?.createdSource === 'csv' ? 'CSV Import' : 'Manual Entry'
                  }.`
                : 'Fill in all four options, choose the correct answer, and save directly to the unified question bank.'}
            </p>
          </div>
          {isEdit && existing && (
            <Link
              to={`/admin/questions/${encodeURIComponent(existing.id)}/preview`}
              className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl border border-[#EEE5FB] bg-white px-4 text-xs font-semibold text-[#301064] hover:bg-[#F4EAFF]"
            >
              <Eye className="h-4 w-4" aria-hidden="true" />
              <span>Preview Question</span>
            </Link>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-2xl border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3 text-xs font-medium text-[#991B1B]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {/* Taxonomy */}
          <section className="rounded-2xl border border-[#EEE5FB] bg-white p-6 space-y-4">
            <h2 className="font-[var(--font-display)] text-base font-bold text-[#171426]">
              01. Classification
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#625D70]">
                  Category *
                </span>
                <select
                  required
                  value={categoryId}
                  onChange={(event) =>
                    handleCategoryChange(event.target.value as CategoryId)
                  }
                  className="h-11 w-full rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-3 text-sm font-medium text-[#171426] focus:border-[#6418C8] focus:bg-white focus:outline-none"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#625D70]">
                  Subject *
                </span>
                <select
                  required
                  value={subjectId}
                  onChange={(event) => handleSubjectChange(event.target.value)}
                  className="h-11 w-full rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-3 text-sm font-medium text-[#171426] focus:border-[#6418C8] focus:bg-white focus:outline-none"
                >
                  {dependentSubjects.length === 0 ? (
                    <option value="">No subjects available</option>
                  ) : (
                    dependentSubjects.map((sub) => (
                      <option key={sub.id} value={sub.id}>
                        {sub.name}
                      </option>
                    ))
                  )}
                </select>
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#625D70]">
                  Chapter *
                </span>
                <select
                  required
                  value={chapterId}
                  onChange={(event) => setChapterId(event.target.value)}
                  className="h-11 w-full rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-3 text-sm font-medium text-[#171426] focus:border-[#6418C8] focus:bg-white focus:outline-none"
                >
                  {dependentChapters.length === 0 ? (
                    <option value="">No chapters available</option>
                  ) : (
                    dependentChapters.map((ch) => (
                      <option key={ch.id} value={ch.id}>
                        {ch.chapterNumber}. {ch.name}
                      </option>
                    ))
                  )}
                </select>
              </label>
            </div>
          </section>

          {/* Question Content */}
          <section className="rounded-2xl border border-[#EEE5FB] bg-white p-6 space-y-4">
            <h2 className="font-[var(--font-display)] text-base font-bold text-[#171426]">
              02. Question Prompt &amp; Optional Image
            </h2>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#625D70]">
                Question Text *
              </span>
              <textarea
                rows={4}
                required
                value={questionText}
                onChange={(event) => setQuestionText(event.target.value)}
                placeholder="Write a clear, exam-grade MCQ question..."
                className="w-full rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-4 py-3 text-sm text-[#171426] focus:border-[#6418C8] focus:bg-white focus:outline-none"
              />
            </label>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-3">
                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-[#625D70]">
                    Question Image URL (Optional, http/https)
                  </span>
                  <input
                    type="url"
                    value={questionImageUrlInput}
                    onChange={(event) => {
                      const val = event.target.value;
                      setQuestionImageUrlInput(val);
                      setImagePreviewError(false);
                      if (val.trim()) {
                        setQuestionImage(val.trim());
                      }
                    }}
                    placeholder="https://example.com/diagram.png"
                    className="h-11 w-full rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-3.5 text-sm text-[#171426] focus:border-[#6418C8] focus:bg-white focus:outline-none"
                  />
                </label>

                <div className="flex flex-wrap items-center gap-2.5">
                  <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl border border-[#D4BEF6] bg-[#F4EAFF]/60 px-4 py-2 text-xs font-semibold text-[#6418C8] hover:bg-[#F4EAFF]">
                    <ImagePlus className="h-4 w-4" aria-hidden="true" />
                    <span>{questionImage ? 'Upload Local Image' : 'Or Upload Image (max 800 KB)'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (!file) return;
                        setError(null);
                        setImagePreviewError(false);
                        readImageAsDataUrl(
                          file,
                          (dataUrl) => {
                            setQuestionImageUrlInput('');
                            setQuestionImage(dataUrl);
                          },
                          setError
                        );
                      }}
                    />
                  </label>
                  {(questionImage || questionImageUrlInput) && (
                    <button
                      type="button"
                      onClick={() => {
                        setQuestionImage('');
                        setQuestionImageUrlInput('');
                        setImagePreviewError(false);
                      }}
                      className="inline-flex min-h-[40px] cursor-pointer items-center gap-1 rounded-xl border border-[#EEE5FB] px-3 text-xs font-semibold text-[#B91C1C] hover:bg-[#FEF2F2]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>
                {questionImage && (
                  <div className="mt-2 rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] p-2">
                    {imagePreviewError ? (
                      <p className="py-3 text-center text-xs text-[#625D70]">
                        Unable to preview image from this URL.
                      </p>
                    ) : (
                      <img
                        src={questionImage}
                        alt="Question preview"
                        referrerPolicy="no-referrer"
                        onError={() => setImagePreviewError(true)}
                        className="mx-auto max-h-40 rounded-lg object-contain"
                      />
                    )}
                  </div>
                )}
              </div>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#625D70]">
                  Image Caption (Optional)
                </span>
                <input
                  type="text"
                  value={imageCaption}
                  onChange={(event) => setImageCaption(event.target.value)}
                  placeholder="e.g., Circuit diagram for resistors in parallel"
                  className="h-11 w-full rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-3.5 text-sm text-[#171426] focus:border-[#6418C8] focus:bg-white focus:outline-none"
                />
              </label>
            </div>
          </section>

          {/* Answer Options */}
          <section className="rounded-2xl border border-[#EEE5FB] bg-white p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-[var(--font-display)] text-base font-bold text-[#171426]">
                03. Answer Options &amp; Correct Answer
              </h2>
              <span className="text-xs text-[#625D70]">
                Select the radio button beside the single correct option.
              </span>
            </div>

            <div className="space-y-3">
              {options.map((opt, idx) => {
                const label = String.fromCharCode(65 + idx);
                const isCorrect = correctAnswer === opt.id;

                return (
                  <div
                    key={opt.id}
                    className={`rounded-xl border p-4 transition-colors ${
                      isCorrect
                        ? 'border-[#86EFAC] bg-[#F0FDF4]/60'
                        : 'border-[#EEE5FB] bg-[#FBF9FF]'
                    }`}
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                      <label className="inline-flex shrink-0 cursor-pointer items-center gap-2 text-xs font-bold text-[#171426]">
                        <input
                          type="radio"
                          name="correct-answer"
                          checked={isCorrect}
                          onChange={() => setCorrectAnswer(opt.id)}
                          className="h-4 w-4 accent-[#15803D]"
                        />
                        <span>Option {label}</span>
                      </label>

                      <input
                        type="text"
                        required
                        value={opt.text}
                        onChange={(event) =>
                          handleOptionTextChange(idx, event.target.value)
                        }
                        placeholder={`Enter text for Option ${label}`}
                        className="h-10 flex-1 rounded-xl border border-[#EEE5FB] bg-white px-3.5 text-sm text-[#171426] focus:border-[#6418C8] focus:outline-none"
                      />

                      <label className="inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-[#EEE5FB] bg-white px-3 text-[11px] font-semibold text-[#625D70] hover:text-[#6418C8]">
                        <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{opt.image ? 'Change' : 'Image'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="sr-only"
                          onChange={(event) =>
                            handleOptionImageUpload(idx, event.target.files?.[0])
                          }
                        />
                      </label>
                    </div>

                    {opt.image && (
                      <div className="mt-2 flex items-center gap-3">
                        <img
                          src={opt.image}
                          alt={`Option ${label} preview`}
                          referrerPolicy="no-referrer"
                          className="max-h-20 rounded-lg border border-[#EEE5FB] bg-white p-1 object-contain"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setOptions((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, image: '' } : item
                              )
                            )
                          }
                          className="cursor-pointer text-xs font-semibold text-[#B91C1C] hover:underline"
                        >
                          Remove image
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Explanation & Metadata */}
          <section className="rounded-2xl border border-[#EEE5FB] bg-white p-6 space-y-4">
            <h2 className="font-[var(--font-display)] text-base font-bold text-[#171426]">
              04. Explanation &amp; Settings
            </h2>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#625D70]">
                Explanation (Optional)
              </span>
              <textarea
                rows={3}
                value={explanation}
                onChange={(event) => setExplanation(event.target.value)}
                placeholder="Explain why the selected answer is correct so students learn during review."
                className="w-full rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-4 py-2.5 text-sm text-[#171426] focus:border-[#6418C8] focus:bg-white focus:outline-none"
              />
            </label>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#625D70]">
                  Question ID {isEdit ? '(Preserved)' : '(Optional)'}
                </span>
                <input
                  type="text"
                  disabled={isEdit}
                  value={isEdit ? existing?.id : customId}
                  onChange={(event) => setCustomId(event.target.value)}
                  placeholder="Auto-generated"
                  className="h-11 w-full rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-3 font-mono text-xs text-[#171426] focus:border-[#6418C8] focus:bg-white focus:outline-none disabled:opacity-60"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#625D70]">
                  Difficulty
                </span>
                <select
                  value={difficulty}
                  onChange={(event) =>
                    setDifficulty(event.target.value as QuestionDifficulty)
                  }
                  className="h-11 w-full rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-3 text-sm font-medium text-[#171426] focus:border-[#6418C8] focus:bg-white focus:outline-none"
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#625D70]">
                  Marks *
                </span>
                <input
                  type="number"
                  step="0.25"
                  min={0.25}
                  required
                  value={marks}
                  onChange={(event) =>
                    setMarks(Math.max(0.25, parseFloat(event.target.value) || 1))
                  }
                  className="h-11 w-full rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-3 text-sm text-[#171426] tabular-nums focus:border-[#6418C8] focus:bg-white focus:outline-none"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#625D70]">
                  Negative Marks
                </span>
                <input
                  type="number"
                  step="0.25"
                  min={0}
                  value={negativeMarks}
                  onChange={(event) => {
                    const parsed = parseFloat(event.target.value);
                    setNegativeMarks(Number.isNaN(parsed) ? 0 : Math.max(0, parsed));
                  }}
                  placeholder="0"
                  className="h-11 w-full rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-3 text-sm text-[#171426] tabular-nums focus:border-[#6418C8] focus:bg-white focus:outline-none"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#625D70]">
                  Status
                </span>
                <select
                  value={status}
                  onChange={(event) =>
                    setStatus(event.target.value as QuestionStatus)
                  }
                  className="h-11 w-full rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-3 text-sm font-medium text-[#171426] focus:border-[#6418C8] focus:bg-white focus:outline-none"
                >
                  <option value="active">Active (Live)</option>
                  <option value="draft">Draft (Hidden)</option>
                </select>
              </label>
            </div>
          </section>

          <div className="flex flex-wrap items-center justify-end gap-3">
            <Link
              to="/admin/questions"
              className="inline-flex min-h-[44px] items-center rounded-xl border border-[#EEE5FB] bg-white px-5 py-2 text-sm font-semibold text-[#625D70] hover:bg-[#FBF9FF]"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl bg-[#6418C8] px-6 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#301064] disabled:cursor-not-allowed disabled:opacity-65"
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Save className="h-4 w-4" aria-hidden="true" />
              )}
              <span>
                {isSubmitting
                  ? 'Saving...'
                  : isEdit
                  ? 'Save Changes'
                  : 'Save Question'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}
