import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, Eye, Plus, Search, Trash2, X } from 'lucide-react';
import { AdminConfirmModal } from '../../components/admin/AdminConfirmModal';
import { CategoryIcon } from '../../components/admin/AdminIconRenderer';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { AdminStatusText } from '../../components/admin/AdminStatusText';
import { useAdmin } from '../../context/AdminContext';
import type { AdminCategory } from '../../types/admin';

export function AdminCategories() {
  const { categories, subjects, chapters, questions, deleteCategory, showToast } =
    useAdmin();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>(
    'all'
  );
  const [selectedDetails, setSelectedDetails] = useState<AdminCategory | null>(
    null
  );
  const [deleteTarget, setDeleteTarget] = useState<AdminCategory | null>(null);

  const enriched = useMemo(() => {
    return [...categories]
      .sort((a, b) => a.displayOrder - b.displayOrder)
      .map((cat) => ({
        ...cat,
        subjectCount: subjects.filter((s) => s.categoryId === cat.id).length,
        chapterCount: chapters.filter((ch) => ch.categoryId === cat.id).length,
        questionCount: questions.filter((q) => q.categoryId === cat.id).length,
      }));
  }, [categories, subjects, chapters, questions]);

  const filtered = useMemo(() => {
    const lower = query.trim().toLowerCase();
    return enriched.filter((cat) => {
      if (statusFilter !== 'all' && cat.status !== statusFilter) return false;
      if (!lower) return true;
      return (
        cat.name.toLowerCase().includes(lower) ||
        cat.id.toLowerCase().includes(lower) ||
        cat.description.toLowerCase().includes(lower)
      );
    });
  }, [enriched, query, statusFilter]);

  const deleteDeps = useMemo(() => {
    if (!deleteTarget) return null;
    const sCount = subjects.filter((s) => s.categoryId === deleteTarget.id).length;
    const chCount = chapters.filter((ch) => ch.categoryId === deleteTarget.id).length;
    const qCount = questions.filter((q) => q.categoryId === deleteTarget.id).length;
    return { sCount, chCount, qCount, hasDeps: sCount > 0 || chCount > 0 || qCount > 0 };
  }, [deleteTarget, subjects, chapters, questions]);

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const result = deleteCategory(deleteTarget.id);
    if (!result.ok) {
      showToast(result.message ?? 'Cannot delete category.');
    } else {
      showToast(`Category "${deleteTarget.name}" deleted.`);
    }
    setDeleteTarget(null);
  };

  return (
    <AdminLayout
      breadcrumbs={[
        { label: 'Admin', to: '/admin/dashboard' },
        { label: 'Categories' },
      ]}
    >
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-[#171426]">
              Category Management
            </h1>
            <p className="mt-1 text-sm text-[#625D70]">
              Organize academic levels and entrance examination tracks.
            </p>
          </div>
          <Link
            to="/admin/categories/new"
            className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[#6418C8] px-5 py-2 text-sm font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#301064]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Category</span>
          </Link>
        </div>

        {/* Search & Status Filter */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#625D70]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search categories by name, ID, or description..."
              className="h-11 w-full rounded-xl border border-[#EEE5FB] bg-white pl-10 pr-4 text-sm text-[#171426] focus:border-[#6418C8] focus:outline-none"
            />
          </div>

          <div
            className="flex items-center gap-1 rounded-xl border border-[#EEE5FB] bg-white p-1"
            role="group"
            aria-label="Filter categories by status"
          >
            {(['all', 'active', 'inactive'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`min-h-[34px] cursor-pointer rounded-lg px-3 py-1 text-xs font-semibold capitalize whitespace-nowrap transition-colors ${
                  statusFilter === status
                    ? 'bg-[#6418C8] text-white'
                    : 'text-[#625D70] hover:bg-[#F4EAFF] hover:text-[#301064]'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-hidden rounded-2xl border border-[#EEE5FB] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#EEE5FB] bg-[#FBF9FF] text-xs text-[#625D70]">
                  <th className="py-3 pl-5 pr-3 font-semibold">Order</th>
                  <th className="py-3 px-3 font-semibold">Category</th>
                  <th className="py-3 px-3 font-semibold">Category ID</th>
                  <th className="py-3 px-3 font-semibold text-right">Subjects</th>
                  <th className="py-3 px-3 font-semibold text-right">Chapters</th>
                  <th className="py-3 px-3 font-semibold text-right">Questions</th>
                  <th className="py-3 px-3 font-semibold">Status</th>
                  <th className="py-3 pl-3 pr-5 font-semibold text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEE5FB]">
                {filtered.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-5 py-10 text-center text-sm text-[#625D70]"
                    >
                      No categories match your search filter.
                    </td>
                  </tr>
                ) : (
                  filtered.map((cat) => (
                    <tr key={cat.id} className="hover:bg-[#FBF9FF]">
                      <td className="py-3.5 pl-5 pr-3 text-xs font-semibold text-[#625D70] tabular-nums">
                        {cat.displayOrder}
                      </td>
                      <td className="py-3.5 px-3">
                        <div className="flex items-center gap-3">
                          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F4EAFF] text-[#6418C8]">
                            <CategoryIcon icon={cat.icon} className="h-4 w-4" />
                          </span>
                          <div className="min-w-0">
                            <p className="font-semibold text-[#171426]">
                              {cat.name}
                            </p>
                            <p className="max-w-xs truncate text-xs text-[#625D70]">
                              {cat.description}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-3 font-mono text-xs text-[#625D70]">
                        {cat.id}
                      </td>
                      <td className="py-3.5 px-3 text-right text-xs font-semibold text-[#171426] tabular-nums">
                        {cat.subjectCount}
                      </td>
                      <td className="py-3.5 px-3 text-right text-xs font-semibold text-[#171426] tabular-nums">
                        {cat.chapterCount}
                      </td>
                      <td className="py-3.5 px-3 text-right text-xs font-semibold text-[#6418C8] tabular-nums">
                        {cat.questionCount}
                      </td>
                      <td className="py-3.5 px-3">
                        <AdminStatusText status={cat.status} />
                      </td>
                      <td className="py-3.5 pl-3 pr-5">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setSelectedDetails(cat)}
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#625D70] hover:bg-[#F4EAFF] hover:text-[#6418C8]"
                            title="View details"
                            aria-label={`View details for ${cat.name}`}
                          >
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <Link
                            to={`/admin/categories/${encodeURIComponent(cat.id)}/edit`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#625D70] hover:bg-[#F4EAFF] hover:text-[#6418C8]"
                            title="Edit category"
                            aria-label={`Edit ${cat.name}`}
                          >
                            <Edit3 className="h-4 w-4" aria-hidden="true" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(cat)}
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#625D70] hover:bg-[#FEF2F2] hover:text-[#B91C1C]"
                            title="Delete category"
                            aria-label={`Delete ${cat.name}`}
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Mobile Responsive Cards */}
        <div className="space-y-3 md:hidden">
          {filtered.map((cat) => (
            <article
              key={cat.id}
              className="rounded-2xl border border-[#EEE5FB] bg-white p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F4EAFF] text-[#6418C8]">
                    <CategoryIcon icon={cat.icon} className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="truncate font-bold text-[#171426]">
                      {cat.name}
                    </h3>
                    <p className="font-mono text-[11px] text-[#625D70]">
                      {cat.id} · Order {cat.displayOrder}
                    </p>
                  </div>
                </div>
                <AdminStatusText status={cat.status} />
              </div>
              <p className="text-xs text-[#625D70]">{cat.description}</p>
              <p className="text-xs font-medium text-[#625D70] tabular-nums">
                {cat.subjectCount} subjects · {cat.chapterCount} chapters ·{' '}
                {cat.questionCount} questions
              </p>
              <div className="flex items-center justify-end gap-2 border-t border-[#EEE5FB] pt-3">
                <button
                  type="button"
                  onClick={() => setSelectedDetails(cat)}
                  className="min-h-[38px] cursor-pointer rounded-xl border border-[#EEE5FB] px-3 text-xs font-semibold text-[#301064]"
                >
                  Details
                </button>
                <Link
                  to={`/admin/categories/${encodeURIComponent(cat.id)}/edit`}
                  className="inline-flex min-h-[38px] items-center rounded-xl bg-[#F4EAFF] px-3 text-xs font-semibold text-[#6418C8]"
                >
                  Edit
                </Link>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(cat)}
                  className="min-h-[38px] cursor-pointer rounded-xl bg-[#FEF2F2] px-3 text-xs font-semibold text-[#B91C1C]"
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Category Details Modal */}
      {selectedDetails && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#171426]/45 p-4 backdrop-blur-xs"
          onClick={() => setSelectedDetails(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Category details"
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[#EEE5FB] bg-white p-6 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#F4EAFF] text-[#6418C8]">
                  <CategoryIcon icon={selectedDetails.icon} className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-[var(--font-display)] text-lg font-bold text-[#171426]">
                    {selectedDetails.name}
                  </h2>
                  <p className="font-mono text-xs text-[#625D70]">
                    {selectedDetails.id}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDetails(null)}
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#625D70] hover:bg-[#F4EAFF]"
                aria-label="Close details"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <dl className="mt-5 divide-y divide-[#EEE5FB] text-sm">
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-[#625D70]">Short Label</dt>
                <dd className="font-semibold text-[#171426]">
                  {selectedDetails.shortLabel}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-[#625D70]">Display Order</dt>
                <dd className="font-semibold text-[#171426] tabular-nums">
                  {selectedDetails.displayOrder}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-[#625D70]">Status</dt>
                <dd>
                  <AdminStatusText status={selectedDetails.status} />
                </dd>
              </div>
              <div className="py-2.5">
                <dt className="text-[#625D70]">Description</dt>
                <dd className="mt-1 text-xs leading-relaxed text-[#171426]">
                  {selectedDetails.description || '—'}
                </dd>
              </div>
              <div className="py-2.5">
                <dt className="text-[#625D70]">Highlights</dt>
                <dd className="mt-1 text-xs text-[#171426]">
                  {selectedDetails.highlights || '—'}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      )}

      {/* Safe Delete Modal */}
      <AdminConfirmModal
        open={Boolean(deleteTarget)}
        title={`Delete "${deleteTarget?.name ?? ''}"?`}
        description="Categories with linked subjects, chapters, or questions cannot be silently deleted."
        warningText={
          deleteDeps?.hasDeps
            ? `This category currently contains ${deleteDeps.sCount} subject(s), ${deleteDeps.chCount} chapter(s), and ${deleteDeps.qCount} question(s). Please remove or reassign those items before deleting.`
            : null
        }
        confirmDisabled={Boolean(deleteDeps?.hasDeps)}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </AdminLayout>
  );
}
