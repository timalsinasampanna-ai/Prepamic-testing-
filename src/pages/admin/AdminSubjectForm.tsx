import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AlertCircle, Save } from 'lucide-react';
import { SubjectIcon } from '../../components/admin/AdminIconRenderer';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { useAdmin } from '../../context/AdminContext';
import { slugifyId } from '../../services/adminStorageService';
import type { AdminEntityStatus } from '../../types/admin';
import type { CategoryId, SubjectIconKey } from '../../types/student';

const SUBJECT_ICONS: { value: SubjectIconKey; label: string }[] = [
  { value: 'atom', label: 'Physics' },
  { value: 'flask', label: 'Chemistry' },
  { value: 'sigma', label: 'Maths' },
  { value: 'dna', label: 'Biology' },
  { value: 'cpu', label: 'Computer' },
  { value: 'languages', label: 'English' },
  { value: 'book-text', label: 'Literature' },
  { value: 'brain', label: 'MAT' },
];

export function AdminSubjectForm() {
  const { subjectId } = useParams<{ subjectId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { categories, subjects, addSubject, updateSubject, showToast } =
    useAdmin();

  const isEdit = Boolean(subjectId);
  const queryCategoryId = searchParams.get('categoryId');

  const existing = isEdit
    ? subjects.find(
        (s) =>
          s.id === subjectId &&
          (!queryCategoryId || s.categoryId === queryCategoryId)
      )
    : undefined;

  const [categoryId, setCategoryId] = useState<CategoryId>(
    existing?.categoryId ?? categories[0]?.id ?? 'class-11'
  );
  const [name, setName] = useState(existing?.name ?? '');
  const [customId, setCustomId] = useState(existing?.id ?? '');
  const [description, setDescription] = useState(existing?.description ?? '');
  const [icon, setIcon] = useState<SubjectIconKey>(existing?.icon ?? 'atom');
  const [displayOrder, setDisplayOrder] = useState<number>(
    existing?.displayOrder ?? 1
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
          { label: 'Subjects', to: '/admin/subjects' },
          { label: 'Not Found' },
        ]}
      >
        <div className="mx-auto max-w-lg rounded-2xl border border-[#EEE5FB] bg-white p-8 text-center">
          <h1 className="font-[var(--font-display)] text-lg font-bold text-[#171426]">
            Subject Not Found
          </h1>
          <Link
            to="/admin/subjects"
            className="mt-5 inline-flex min-h-[40px] items-center rounded-xl bg-[#6418C8] px-5 py-2 text-sm font-semibold text-white"
          >
            Back to Subjects
          </Link>
        </div>
      </AdminLayout>
    );
  }

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (isEdit && existing) {
      const result = updateSubject(existing.categoryId, existing.id, {
        categoryId,
        name,
        description,
        icon,
        displayOrder,
        status,
      });
      if (!result.ok) {
        setError(result.message ?? 'Could not update subject.');
        return;
      }
      showToast(`Subject "${name.trim()}" updated.`);
    } else {
      const result = addSubject({
        id: customId.trim() || slugifyId(name),
        categoryId,
        name,
        description,
        icon,
        displayOrder,
        status,
      });
      if (!result.ok) {
        setError(result.message ?? 'Could not create subject.');
        return;
      }
      showToast(`Subject "${name.trim()}" added.`);
    }

    navigate('/admin/subjects');
  };

  return (
    <AdminLayout
      breadcrumbs={[
        { label: 'Admin', to: '/admin/dashboard' },
        { label: 'Subjects', to: '/admin/subjects' },
        { label: isEdit ? 'Edit Subject' : 'Add Subject' },
      ]}
    >
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <h1 className="font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-[#171426]">
            {isEdit ? 'Edit Subject' : 'Add Subject'}
          </h1>
          <p className="mt-1 text-sm text-[#625D70]">
            Assign the subject to a category and customize display details.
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
                  setCategoryId(event.target.value as CategoryId)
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
                Subject Name *
              </span>
              <input
                type="text"
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="e.g., Applied Physics"
                className="h-11 w-full rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-3.5 text-sm text-[#171426] focus:border-[#6418C8] focus:bg-white focus:outline-none"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#625D70]">
                Subject ID {isEdit ? '(Locked)' : '(Auto/Custom)'}
              </span>
              <input
                type="text"
                disabled={isEdit}
                value={isEdit ? existing?.id : customId}
                onChange={(event) => setCustomId(event.target.value)}
                placeholder={slugifyId(name) || 'applied-physics'}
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
                  setDisplayOrder(Math.max(1, parseInt(event.target.value, 10) || 1))
                }
                className="h-11 w-full rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-3.5 text-sm text-[#171426] tabular-nums focus:border-[#6418C8] focus:bg-white focus:outline-none"
              />
            </label>

            <label className="block space-y-1.5">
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
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-[#625D70]">
              Description
            </span>
            <textarea
              rows={3}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Summarize core topics covered under this subject."
              className="w-full rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-3.5 py-2.5 text-sm text-[#171426] focus:border-[#6418C8] focus:bg-white focus:outline-none"
            />
          </label>

          <div className="space-y-2">
            <span className="text-xs font-semibold text-[#625D70]">Icon</span>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {SUBJECT_ICONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setIcon(opt.value)}
                  className={`flex min-h-[42px] cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 text-xs font-semibold transition-colors ${
                    icon === opt.value
                      ? 'border-[#6418C8] bg-[#F4EAFF] text-[#6418C8]'
                      : 'border-[#EEE5FB] bg-[#FBF9FF] text-[#625D70] hover:border-[#D4BEF6]'
                  }`}
                >
                  <SubjectIcon icon={opt.value} className="h-4 w-4" />
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-[#EEE5FB] pt-5">
            <Link
              to="/admin/subjects"
              className="inline-flex min-h-[42px] items-center rounded-xl border border-[#EEE5FB] px-4 py-2 text-sm font-semibold text-[#625D70] hover:bg-[#FBF9FF]"
            >
              Cancel
            </Link>
            <button
              type="submit"
              className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl bg-[#6418C8] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#301064]"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>Save Subject</span>
            </button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}
