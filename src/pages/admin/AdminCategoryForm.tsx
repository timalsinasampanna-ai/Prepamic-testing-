import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, Save } from 'lucide-react';
import { CategoryIcon } from '../../components/admin/AdminIconRenderer';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { useAdmin } from '../../context/AdminContext';
import { slugifyId } from '../../services/adminStorageService';
import type { AdminEntityStatus, CategoryIconKey } from '../../types/admin';
import type { CategoryThemeKey } from '../../types/student';

const ICON_OPTIONS: { value: CategoryIconKey; label: string }[] = [
  { value: 'graduation-cap', label: 'Graduation Cap' },
  { value: 'book-open', label: 'Book Open' },
  { value: 'university', label: 'Institution' },
  { value: 'check-circle', label: 'Entrance Check' },
];

const THEME_OPTIONS: { value: CategoryThemeKey; label: string }[] = [
  { value: 'purple', label: 'Purple' },
  { value: 'pink', label: 'Pink' },
  { value: 'blue', label: 'Blue' },
  { value: 'lavender', label: 'Lavender' },
];

export function AdminCategoryForm() {
  const { categoryId } = useParams<{ categoryId: string }>();
  const navigate = useNavigate();
  const { categories, addCategory, updateCategory, showToast } = useAdmin();

  const isEdit = Boolean(categoryId);
  const existing = isEdit
    ? categories.find((c) => c.id === categoryId)
    : undefined;

  const [name, setName] = useState(existing?.name ?? '');
  const [customId, setCustomId] = useState(existing?.id ?? '');
  const [shortLabel, setShortLabel] = useState(existing?.shortLabel ?? '');
  const [description, setDescription] = useState(existing?.description ?? '');
  const [highlights, setHighlights] = useState(existing?.highlights ?? '');
  const [icon, setIcon] = useState<CategoryIconKey>(
    existing?.icon ?? 'graduation-cap'
  );
  const [theme, setTheme] = useState<CategoryThemeKey>(
    existing?.theme ?? 'purple'
  );
  const [displayOrder, setDisplayOrder] = useState<number>(
    existing?.displayOrder ?? categories.length + 1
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
          { label: 'Categories', to: '/admin/categories' },
          { label: 'Not Found' },
        ]}
      >
        <div className="mx-auto max-w-lg rounded-2xl border border-[#EEE5FB] bg-white p-8 text-center">
          <h1 className="font-[var(--font-display)] text-lg font-bold text-[#171426]">
            Category Not Found
          </h1>
          <p className="mt-2 text-sm text-[#625D70]">
            No category matched ID "{categoryId}".
          </p>
          <Link
            to="/admin/categories"
            className="mt-5 inline-flex min-h-[40px] items-center rounded-xl bg-[#6418C8] px-5 py-2 text-sm font-semibold text-white"
          >
            Back to Categories
          </Link>
        </div>
      </AdminLayout>
    );
  }

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (isEdit && existing) {
      const result = updateCategory(existing.id, {
        name,
        shortLabel: shortLabel.trim() || name.trim(),
        description,
        highlights,
        icon,
        theme,
        displayOrder,
        status,
      });
      if (!result.ok) {
        setError(result.message ?? 'Could not update category.');
        return;
      }
      showToast(`Category "${name.trim()}" updated.`);
    } else {
      const result = addCategory({
        id: customId.trim() || slugifyId(name),
        name,
        shortLabel: shortLabel.trim() || name.trim(),
        description,
        highlights,
        icon,
        theme,
        displayOrder,
        status,
      });
      if (!result.ok) {
        setError(result.message ?? 'Could not add category.');
        return;
      }
      showToast(`Category "${name.trim()}" added.`);
    }

    navigate('/admin/categories');
  };

  return (
    <AdminLayout
      breadcrumbs={[
        { label: 'Admin', to: '/admin/dashboard' },
        { label: 'Categories', to: '/admin/categories' },
        { label: isEdit ? 'Edit Category' : 'Add Category' },
      ]}
    >
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <h1 className="font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-[#171426]">
            {isEdit ? 'Edit Category' : 'Add Category'}
          </h1>
          <p className="mt-1 text-sm text-[#625D70]">
            {isEdit
              ? `Update details for "${existing?.name}". Original ID is preserved.`
              : 'Create a new academic track or entrance examination category.'}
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
                Category Name *
              </span>
              <input
                type="text"
                required
                value={name}
                onChange={(event) => {
                  const val = event.target.value;
                  setName(val);
                  if (!isEdit && !customId) {
                    setCustomId('');
                  }
                }}
                placeholder="e.g., BSc CSIT Entrance"
                className="h-11 w-full rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-3.5 text-sm text-[#171426] focus:border-[#6418C8] focus:bg-white focus:outline-none"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#625D70]">
                Category ID {isEdit ? '(Locked)' : '(Auto or Custom)'}
              </span>
              <input
                type="text"
                disabled={isEdit}
                value={isEdit ? existing?.id : customId}
                onChange={(event) => setCustomId(event.target.value)}
                placeholder={slugifyId(name) || 'bsc-csit-entrance'}
                className="h-11 w-full rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-3.5 font-mono text-xs text-[#171426] focus:border-[#6418C8] focus:bg-white focus:outline-none disabled:opacity-60"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#625D70]">
                Short Label
              </span>
              <input
                type="text"
                value={shortLabel}
                onChange={(event) => setShortLabel(event.target.value)}
                placeholder="e.g., Engineering Track"
                className="h-11 w-full rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-3.5 text-sm text-[#171426] focus:border-[#6418C8] focus:bg-white focus:outline-none"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#625D70]">
                Highlights
              </span>
              <input
                type="text"
                value={highlights}
                onChange={(event) => setHighlights(event.target.value)}
                placeholder="Physics · Chemistry · Maths"
                className="h-11 w-full rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-3.5 text-sm text-[#171426] focus:border-[#6418C8] focus:bg-white focus:outline-none"
              />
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
              placeholder="Brief overview displayed on student category cards."
              className="w-full rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-3.5 py-2.5 text-sm text-[#171426] focus:border-[#6418C8] focus:bg-white focus:outline-none"
            />
          </label>

          {/* Icon selection */}
          <div className="space-y-2">
            <span className="text-xs font-semibold text-[#625D70]">Icon</span>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {ICON_OPTIONS.map((opt) => {
                const selected = icon === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setIcon(opt.value)}
                    className={`flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                      selected
                        ? 'border-[#6418C8] bg-[#F4EAFF] text-[#6418C8]'
                        : 'border-[#EEE5FB] bg-[#FBF9FF] text-[#625D70] hover:border-[#D4BEF6]'
                    }`}
                  >
                    <CategoryIcon icon={opt.value} className="h-4 w-4" />
                    <span className="truncate">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#625D70]">Theme</span>
              <select
                value={theme}
                onChange={(event) =>
                  setTheme(event.target.value as CategoryThemeKey)
                }
                className="h-11 w-full rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-3.5 text-sm font-medium text-[#171426] focus:border-[#6418C8] focus:bg-white focus:outline-none"
              >
                {THEME_OPTIONS.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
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

          <div className="flex items-center justify-end gap-3 border-t border-[#EEE5FB] pt-5">
            <Link
              to="/admin/categories"
              className="inline-flex min-h-[42px] items-center rounded-xl border border-[#EEE5FB] px-4 py-2 text-sm font-semibold text-[#625D70] hover:bg-[#FBF9FF]"
            >
              Cancel
            </Link>
            <button
              type="submit"
              className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl bg-[#6418C8] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#301064]"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>Save Category</span>
            </button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}
