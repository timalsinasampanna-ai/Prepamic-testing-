import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, Save } from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { useAdmin } from '../../context/AdminContext';
import { slugifyId } from '../../services/adminStorageService';
import type { AdminChapter, AdminEntityStatus } from '../../types/admin';
import type { CategoryId } from '../../types/student';

export function AdminChapterForm() {
  const { chapterId } = useParams<{ chapterId: string }>();
  const navigate = useNavigate();
  const { categories, subjects, chapters, addChapter, updateChapter, showToast } =
    useAdmin();

  const isEdit = Boolean(chapterId);
  const existing = isEdit
    ? chapters.find((ch) => ch.id === chapterId)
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
  const [name, setName] = useState(existing?.name ?? '');
  const [customId, setCustomId] = useState(existing?.id ?? '');
  const [chapterNumber, setChapterNumber] = useState<number>(
    existing?.chapterNumber ?? 1
  );
  const [displayOrder, setDisplayOrder] = useState<number>(
    existing?.displayOrder ?? 1
  );
  const [description, setDescription] = useState(existing?.description ?? '');
  const [difficulty, setDifficulty] = useState<AdminChapter['difficulty']>(
    existing?.difficulty ?? 'Standard'
  );
  const [status, setStatus] = useState<AdminEntityStatus>(
    existing?.status ?? 'active'
  );
  const [error, setError] = useState<string | null>(null);

  if (isEdit && !existing) {
    return (
      <AdminLayout
        breadcrumbs={[
          { label: 'Admin', to: '/admin/dashboard' },
          { label: 'Chapters', to: '/admin/chapters' },
          { label: 'Not Found' },
        ]}
      >
        <div className="mx-auto max-w-lg rounded-2xl border border-[#EEE5FB] bg-white p-8 text-center">
          <h1 className="font-[var(--font-display)] text-lg font-bold text-[#171426]">
            Chapter Not Found
          </h1>
          <Link
            to="/admin/chapters"
            className="mt-5 inline-flex min-h-[40px] items-center rounded-xl bg-[#6418C8] px-5 py-2 text-sm font-semibold text-white"
          >
            Back to Chapters
          </Link>
        </div>
      </AdminLayout>
    );
  }

  const handleCategoryChange = (nextCat: CategoryId) => {
    setCategoryId(nextCat);
    const nextSubs = subjects.filter((s) => s.categoryId === nextCat);
    setSubjectId(nextSubs[0]?.id ?? '');
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (isEdit && existing) {
      const result = updateChapter(existing.id, {
        categoryId,
        subjectId,
        name,
        chapterNumber,
        displayOrder,
        description,
        difficulty,
        status,
      });
      if (!result.ok) {
        setError(result.message ?? 'Could not update chapter.');
        return;
      }
      showToast(`Chapter "${name.trim()}" updated.`);
    } else {
      const result = addChapter({
        id:
          customId.trim() ||
          slugifyId(`${categoryId}-${subjectId}-ch${chapterNumber}-${name.slice(0, 14)}`),
        categoryId,
        subjectId,
        name,
        chapterNumber,
        displayOrder,
        description,
        difficulty,
        status,
      });
      if (!result.ok) {
        setError(result.message ?? 'Could not add chapter.');
        return;
      }
      showToast(`Chapter "${name.trim()}" added.`);
    }

    navigate('/admin/chapters');
  };

  return (
    <AdminLayout
      breadcrumbs={[
        { label: 'Admin', to: '/admin/dashboard' },
        { label: 'Chapters', to: '/admin/chapters' },
        { label: isEdit ? 'Edit Chapter' : 'Add Chapter' },
      ]}
    >
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <h1 className="font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-[#171426]">
            {isEdit ? 'Edit Chapter' : 'Add Chapter'}
          </h1>
          <p className="mt-1 text-sm text-[#625D70]">
            Subjects automatically update based on the chosen category.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl border border-[#EEE5FB] bg-white p-6"
        >
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3 text-xs font-medium text-[#991B1B]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#625D70]">
                Category *
              </span>
              <select
                value={categoryId}
                onChange={(event) =>
                  handleCategoryChange(event.target.value as CategoryId)
                }
                className="h-11 w-full rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-3.5 text-sm font-medium text-[#171426] focus:border-[#6418C8] focus:bg-white focus:outline-none"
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
                onChange={(event) => setSubjectId(event.target.value)}
                className="h-11 w-full rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-3.5 text-sm font-medium text-[#171426] focus:border-[#6418C8] focus:bg-white focus:outline-none"
              >
                {dependentSubjects.length === 0 ? (
                  <option value="">No subjects in this category</option>
                ) : (
                  dependentSubjects.map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      {sub.name}
                    </option>
                  ))
                )}
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <label className="block space-y-1.5 sm:col-span-2">
              <span className="text-xs font-semibold text-[#625D70]">
                Chapter Name *
              </span>
              <input
                type="text"
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="e.g., Electrostatics & Capacitance"
                className="h-11 w-full rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-3.5 text-sm text-[#171426] focus:border-[#6418C8] focus:bg-white focus:outline-none"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#625D70]">
                Chapter Number *
              </span>
              <input
                type="number"
                min={1}
                required
                value={chapterNumber}
                onChange={(event) =>
                  setChapterNumber(
                    Math.max(1, parseInt(event.target.value, 10) || 1)
                  )
                }
                className="h-11 w-full rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-3.5 text-sm text-[#171426] tabular-nums focus:border-[#6418C8] focus:bg-white focus:outline-none"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#625D70]">
                Chapter ID {isEdit ? '(Locked)' : '(Auto/Custom)'}
              </span>
              <input
                type="text"
                disabled={isEdit}
                value={isEdit ? existing?.id : customId}
                onChange={(event) => setCustomId(event.target.value)}
                placeholder="Auto-generated unique ID"
                className="h-11 w-full rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-3.5 font-mono text-xs text-[#171426] focus:border-[#6418C8] focus:bg-white focus:outline-none disabled:opacity-60"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#625D70]">
                Display Order
              </span>
              <input
                type="number"
                min={1}
                value={displayOrder}
                onChange={(event) =>
                  setDisplayOrder(
                    Math.max(1, parseInt(event.target.value, 10) || 1)
                  )
                }
                className="h-11 w-full rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-3.5 text-sm text-[#171426] tabular-nums focus:border-[#6418C8] focus:bg-white focus:outline-none"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#625D70]">
                Difficulty Focus
              </span>
              <select
                value={difficulty}
                onChange={(event) =>
                  setDifficulty(
                    event.target.value as AdminChapter['difficulty']
                  )
                }
                className="h-11 w-full rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-3.5 text-sm font-medium text-[#171426] focus:border-[#6418C8] focus:bg-white focus:outline-none"
              >
                <option value="Foundation">Foundation</option>
                <option value="Standard">Standard</option>
                <option value="Exam Focus">Exam Focus</option>
              </select>
            </label>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-[#625D70]">
              Description
            </span>
            <textarea
              rows={3}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Optional summary or key concepts in this chapter."
              className="w-full rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-3.5 py-2.5 text-sm text-[#171426] focus:border-[#6418C8] focus:bg-white focus:outline-none"
            />
          </label>

          <label className="block max-w-xs space-y-1.5">
            <span className="text-xs font-semibold text-[#625D70]">Status</span>
            <select
              value={status}
              onChange={(event) =>
                setStatus(event.target.value as AdminEntityStatus)
              }
              className="h-11 w-full rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-3.5 text-sm font-medium text-[#171426] focus:border-[#6418C8] focus:bg-white focus:outline-none"
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </label>

          <div className="flex items-center justify-end gap-3 border-t border-[#EEE5FB] pt-5">
            <Link
              to="/admin/chapters"
              className="inline-flex min-h-[42px] items-center rounded-xl border border-[#EEE5FB] px-4 py-2 text-sm font-semibold text-[#625D70] hover:bg-[#FBF9FF]"
            >
              Cancel
            </Link>
            <button
              type="submit"
              className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl bg-[#6418C8] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#301064]"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>Save Chapter</span>
            </button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}
