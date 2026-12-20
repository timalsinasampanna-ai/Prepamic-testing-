import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, Plus, Search, Trash2 } from 'lucide-react';
import { AdminConfirmModal } from '../../components/admin/AdminConfirmModal';
import { SubjectIcon } from '../../components/admin/AdminIconRenderer';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { AdminStatusText } from '../../components/admin/AdminStatusText';
import { useAdmin } from '../../context/AdminContext';
import type { AdminSubject } from '../../types/admin';

export function AdminSubjects() {
  const { categories, subjects, chapters, questions, deleteSubject, showToast } =
    useAdmin();
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [deleteTarget, setDeleteTarget] = useState<AdminSubject | null>(null);

  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c.name])),
    [categories]
  );

  const enriched = useMemo(() => {
    return [...subjects]
      .sort((a, b) => {
        if (a.categoryId !== b.categoryId) {
          return a.categoryId.localeCompare(b.categoryId);
        }
        return a.displayOrder - b.displayOrder;
      })
      .map((sub) => ({
        ...sub,
        categoryName: categoryMap.get(sub.categoryId) ?? sub.categoryId,
        chapterCount: chapters.filter(
          (ch) => ch.categoryId === sub.categoryId && ch.subjectId === sub.id
        ).length,
        questionCount: questions.filter(
          (q) => q.categoryId === sub.categoryId && q.subjectId === sub.id
        ).length,
      }));
  }, [subjects, chapters, questions, categoryMap]);

  const filtered = useMemo(() => {
    const lower = query.trim().toLowerCase();
    return enriched.filter((sub) => {
      if (categoryFilter !== 'all' && sub.categoryId !== categoryFilter) {
        return false;
      }
      if (!lower) return true;
      return (
        sub.name.toLowerCase().includes(lower) ||
        sub.id.toLowerCase().includes(lower) ||
        sub.categoryName.toLowerCase().includes(lower)
      );
    });
  }, [enriched, query, categoryFilter]);

  const deleteDeps = useMemo(() => {
    if (!deleteTarget) return null;
    const chCount = chapters.filter(
      (ch) =>
        ch.categoryId === deleteTarget.categoryId &&
        ch.subjectId === deleteTarget.id
    ).length;
    const qCount = questions.filter(
      (q) =>
        q.categoryId === deleteTarget.categoryId &&
        q.subjectId === deleteTarget.id
    ).length;
    return { chCount, qCount, hasDeps: chCount > 0 || qCount > 0 };
  }, [deleteTarget, chapters, questions]);

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const result = deleteSubject(deleteTarget.categoryId, deleteTarget.id);
    if (!result.ok) {
      showToast(result.message ?? 'Cannot delete subject.');
    } else {
      showToast(`Subject "${deleteTarget.name}" deleted.`);
    }
    setDeleteTarget(null);
  };

  return (
    <AdminLayout
      breadcrumbs={[
        { label: 'Admin', to: '/admin/dashboard' },
        { label: 'Subjects' },
      ]}
    >
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-[#171426]">
              Subject Management
            </h1>
            <p className="mt-1 text-sm text-[#625D70]">
              Manage subjects mapped under each academic category.
            </p>
          </div>
          <Link
            to="/admin/subjects/new"
            className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[#6418C8] px-5 py-2 text-sm font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#301064]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Subject</span>
          </Link>
        </div>

        {/* Search & Filter */}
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
              placeholder="Search subjects by name, ID, or category..."
              className="h-11 w-full rounded-xl border border-[#EEE5FB] bg-white pl-10 pr-4 text-sm text-[#171426] focus:border-[#6418C8] focus:outline-none"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            aria-label="Filter subjects by category"
            className="h-11 w-full rounded-xl border border-[#EEE5FB] bg-white px-3.5 text-sm font-medium text-[#171426] sm:w-56 focus:border-[#6418C8] focus:outline-none"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-hidden rounded-2xl border border-[#EEE5FB] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#EEE5FB] bg-[#FBF9FF] text-xs text-[#625D70]">
                  <th className="py-3 pl-5 pr-3 font-semibold">Subject</th>
                  <th className="py-3 px-3 font-semibold">Category</th>
                  <th className="py-3 px-3 font-semibold">Subject ID</th>
                  <th className="py-3 px-3 font-semibold text-right">Order</th>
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
                      No subjects match your filters.
                    </td>
                  </tr>
                ) : (
                  filtered.map((sub) => (
                    <tr
                      key={`${sub.categoryId}-${sub.id}`}
                      className="hover:bg-[#FBF9FF]"
                    >
                      <td className="py-3.5 pl-5 pr-3">
                        <div className="flex items-center gap-3">
                          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F4EAFF] text-[#6418C8]">
                            <SubjectIcon icon={sub.icon} className="h-4 w-4" />
                          </span>
                          <div className="min-w-0">
                            <p className="font-semibold text-[#171426]">
                              {sub.name}
                            </p>
                            <p className="max-w-xs truncate text-xs text-[#625D70]">
                              {sub.description}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-3 text-xs font-medium text-[#301064]">
                        {sub.categoryName}
                      </td>
                      <td className="py-3.5 px-3 font-mono text-xs text-[#625D70]">
                        {sub.id}
                      </td>
                      <td className="py-3.5 px-3 text-right text-xs text-[#625D70] tabular-nums">
                        {sub.displayOrder}
                      </td>
                      <td className="py-3.5 px-3 text-right text-xs font-semibold text-[#171426] tabular-nums">
                        {sub.chapterCount}
                      </td>
                      <td className="py-3.5 px-3 text-right text-xs font-semibold text-[#6418C8] tabular-nums">
                        {sub.questionCount}
                      </td>
                      <td className="py-3.5 px-3">
                        <AdminStatusText status={sub.status} />
                      </td>
                      <td className="py-3.5 pl-3 pr-5">
                        <div className="flex items-center justify-end gap-1">
                          <Link
                            to={`/admin/subjects/${encodeURIComponent(sub.id)}/edit?categoryId=${encodeURIComponent(sub.categoryId)}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#625D70] hover:bg-[#F4EAFF] hover:text-[#6418C8]"
                            title="Edit subject"
                            aria-label={`Edit ${sub.name} (${sub.categoryName})`}
                          >
                            <Edit3 className="h-4 w-4" aria-hidden="true" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(sub)}
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#625D70] hover:bg-[#FEF2F2] hover:text-[#B91C1C]"
                            title="Delete subject"
                            aria-label={`Delete ${sub.name} (${sub.categoryName})`}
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

        {/* Mobile Cards */}
        <div className="space-y-3 md:hidden">
          {filtered.map((sub) => (
            <article
              key={`${sub.categoryId}-${sub.id}`}
              className="rounded-2xl border border-[#EEE5FB] bg-white p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F4EAFF] text-[#6418C8]">
                    <SubjectIcon icon={sub.icon} className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="truncate font-bold text-[#171426]">
                      {sub.name}
                    </h3>
                    <p className="text-xs text-[#625D70]">
                      {sub.categoryName} · {sub.id}
                    </p>
                  </div>
                </div>
                <AdminStatusText status={sub.status} />
              </div>
              <p className="text-xs text-[#625D70] tabular-nums">
                {sub.chapterCount} chapters · {sub.questionCount} questions
              </p>
              <div className="flex items-center justify-end gap-2 border-t border-[#EEE5FB] pt-3">
                <Link
                  to={`/admin/subjects/${encodeURIComponent(sub.id)}/edit?categoryId=${encodeURIComponent(sub.categoryId)}`}
                  className="inline-flex min-h-[38px] items-center rounded-xl bg-[#F4EAFF] px-3 text-xs font-semibold text-[#6418C8]"
                >
                  Edit
                </Link>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(sub)}
                  className="min-h-[38px] cursor-pointer rounded-xl bg-[#FEF2F2] px-3 text-xs font-semibold text-[#B91C1C]"
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>

      <AdminConfirmModal
        open={Boolean(deleteTarget)}
        title={`Delete "${deleteTarget?.name ?? ''}"?`}
        description="Subjects containing chapters or questions cannot be deleted silently."
        warningText={
          deleteDeps?.hasDeps
            ? `This subject contains ${deleteDeps.chCount} chapter(s) and ${deleteDeps.qCount} question(s). Remove or move related items first.`
            : null
        }
        confirmDisabled={Boolean(deleteDeps?.hasDeps)}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </AdminLayout>
  );
}
