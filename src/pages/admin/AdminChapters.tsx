import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowUp, Edit3, Plus, Search, Trash2 } from 'lucide-react';
import { AdminConfirmModal } from '../../components/admin/AdminConfirmModal';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { AdminStatusText } from '../../components/admin/AdminStatusText';
import { useAdmin } from '../../context/AdminContext';
import type { AdminChapter } from '../../types/admin';

export function AdminChapters() {
  const {
    categories,
    subjects,
    chapters,
    questions,
    deleteChapter,
    moveChapterOrder,
    showToast,
  } = useAdmin();

  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [deleteTarget, setDeleteTarget] = useState<AdminChapter | null>(null);

  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c.name])),
    [categories]
  );

  const subjectOptions = useMemo(() => {
    if (categoryFilter === 'all') {
      return subjects;
    }
    return subjects.filter((s) => s.categoryId === categoryFilter);
  }, [subjects, categoryFilter]);

  const enriched = useMemo(() => {
    return [...chapters]
      .sort((a, b) => {
        if (a.categoryId !== b.categoryId) {
          return a.categoryId.localeCompare(b.categoryId);
        }
        if (a.subjectId !== b.subjectId) {
          return a.subjectId.localeCompare(b.subjectId);
        }
        return a.displayOrder - b.displayOrder || a.chapterNumber - b.chapterNumber;
      })
      .map((ch) => ({
        ...ch,
        categoryName: categoryMap.get(ch.categoryId) ?? ch.categoryId,
        subjectName:
          subjects.find(
            (s) => s.categoryId === ch.categoryId && s.id === ch.subjectId
          )?.name ?? ch.subjectId,
        questionCount: questions.filter((q) => q.chapterId === ch.id).length,
      }));
  }, [chapters, subjects, questions, categoryMap]);

  const filtered = useMemo(() => {
    const lower = query.trim().toLowerCase();
    return enriched.filter((ch) => {
      if (categoryFilter !== 'all' && ch.categoryId !== categoryFilter) {
        return false;
      }
      if (subjectFilter !== 'all' && ch.subjectId !== subjectFilter) {
        return false;
      }
      if (!lower) return true;
      return (
        ch.name.toLowerCase().includes(lower) ||
        ch.id.toLowerCase().includes(lower) ||
        ch.subjectName.toLowerCase().includes(lower)
      );
    });
  }, [enriched, query, categoryFilter, subjectFilter]);

  const deleteQuestionCount = deleteTarget
    ? questions.filter((q) => q.chapterId === deleteTarget.id).length
    : 0;

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const result = deleteChapter(deleteTarget.id);
    if (!result.ok) {
      showToast(result.message ?? 'Cannot delete chapter.');
    } else {
      showToast(`Chapter "${deleteTarget.name}" deleted.`);
    }
    setDeleteTarget(null);
  };

  return (
    <AdminLayout
      breadcrumbs={[
        { label: 'Admin', to: '/admin/dashboard' },
        { label: 'Chapters' },
      ]}
    >
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-[#171426]">
              Chapter Management
            </h1>
            <p className="mt-1 text-sm text-[#625D70]">
              Manage syllabus chapters, sequence ordering, and publication status.
            </p>
          </div>
          <Link
            to="/admin/chapters/new"
            className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[#6418C8] px-5 py-2 text-sm font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#301064]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Chapter</span>
          </Link>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
          <div className="relative sm:col-span-6">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#625D70]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search chapters by name or ID..."
              className="h-11 w-full rounded-xl border border-[#EEE5FB] bg-white pl-10 pr-4 text-sm text-[#171426] focus:border-[#6418C8] focus:outline-none"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(event) => {
              setCategoryFilter(event.target.value);
              setSubjectFilter('all');
            }}
            aria-label="Filter chapters by category"
            className="h-11 rounded-xl border border-[#EEE5FB] bg-white px-3.5 text-sm font-medium text-[#171426] sm:col-span-3 focus:border-[#6418C8] focus:outline-none"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          <select
            value={subjectFilter}
            onChange={(event) => setSubjectFilter(event.target.value)}
            aria-label="Filter chapters by subject"
            className="h-11 rounded-xl border border-[#EEE5FB] bg-white px-3.5 text-sm font-medium text-[#171426] sm:col-span-3 focus:border-[#6418C8] focus:outline-none"
          >
            <option value="all">All Subjects</option>
            {Array.from(
              new Map(subjectOptions.map((s) => [s.id, s.name])).entries()
            ).map(([id, name]) => (
              <option key={id} value={id}>
                {name}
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
                  <th className="py-3 pl-5 pr-3 font-semibold">Order</th>
                  <th className="py-3 px-3 font-semibold">Chapter</th>
                  <th className="py-3 px-3 font-semibold">Category / Subject</th>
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
                      colSpan={6}
                      className="px-5 py-10 text-center text-sm text-[#625D70]"
                    >
                      No chapters match your filters.
                    </td>
                  </tr>
                ) : (
                  filtered.map((ch) => (
                    <tr key={ch.id} className="hover:bg-[#FBF9FF]">
                      <td className="py-3.5 pl-5 pr-3">
                        <div className="flex items-center gap-1">
                          <span className="w-6 text-xs font-semibold text-[#625D70] tabular-nums">
                            {ch.displayOrder}
                          </span>
                          <button
                            type="button"
                            onClick={() => moveChapterOrder(ch.id, 'up')}
                            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-[#625D70] hover:bg-[#F4EAFF] hover:text-[#6418C8]"
                            title="Move up"
                            aria-label={`Move ${ch.name} up`}
                          >
                            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveChapterOrder(ch.id, 'down')}
                            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-[#625D70] hover:bg-[#F4EAFF] hover:text-[#6418C8]"
                            title="Move down"
                            aria-label={`Move ${ch.name} down`}
                          >
                            <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                      <td className="py-3.5 px-3">
                        <p className="font-semibold text-[#171426]">
                          Ch. {ch.chapterNumber}: {ch.name}
                        </p>
                        <p className="font-mono text-[11px] text-[#625D70]">
                          {ch.id} · {ch.difficulty}
                        </p>
                      </td>
                      <td className="py-3.5 px-3 text-xs text-[#625D70]">
                        <span className="font-medium text-[#301064]">
                          {ch.categoryName}
                        </span>{' '}
                        · {ch.subjectName}
                      </td>
                      <td className="py-3.5 px-3 text-right text-xs font-semibold text-[#6418C8] tabular-nums">
                        {ch.questionCount}
                      </td>
                      <td className="py-3.5 px-3">
                        <AdminStatusText status={ch.status} />
                      </td>
                      <td className="py-3.5 pl-3 pr-5">
                        <div className="flex items-center justify-end gap-1">
                          <Link
                            to={`/admin/chapters/${encodeURIComponent(ch.id)}/edit`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#625D70] hover:bg-[#F4EAFF] hover:text-[#6418C8]"
                            title="Edit chapter"
                            aria-label={`Edit ${ch.name}`}
                          >
                            <Edit3 className="h-4 w-4" aria-hidden="true" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(ch)}
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#625D70] hover:bg-[#FEF2F2] hover:text-[#B91C1C]"
                            title="Delete chapter"
                            aria-label={`Delete ${ch.name}`}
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
          {filtered.map((ch) => (
            <article
              key={ch.id}
              className="rounded-2xl border border-[#EEE5FB] bg-white p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-[#625D70]">
                    {ch.categoryName} · {ch.subjectName}
                  </p>
                  <h3 className="mt-0.5 font-bold text-[#171426]">
                    Ch. {ch.chapterNumber}: {ch.name}
                  </h3>
                </div>
                <AdminStatusText status={ch.status} />
              </div>
              <p className="text-xs text-[#625D70] tabular-nums">
                {ch.questionCount} questions · Order {ch.displayOrder} ·{' '}
                {ch.difficulty}
              </p>
              <div className="flex items-center justify-between gap-2 border-t border-[#EEE5FB] pt-3">
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => moveChapterOrder(ch.id, 'up')}
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[#EEE5FB]"
                    aria-label={`Move ${ch.name} up`}
                  >
                    <ArrowUp className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveChapterOrder(ch.id, 'down')}
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[#EEE5FB]"
                    aria-label={`Move ${ch.name} down`}
                  >
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
                <div className="flex gap-2">
                  <Link
                    to={`/admin/chapters/${encodeURIComponent(ch.id)}/edit`}
                    className="inline-flex min-h-[38px] items-center rounded-xl bg-[#F4EAFF] px-3 text-xs font-semibold text-[#6418C8]"
                  >
                    Edit
                  </Link>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(ch)}
                    className="min-h-[38px] cursor-pointer rounded-xl bg-[#FEF2F2] px-3 text-xs font-semibold text-[#B91C1C]"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      <AdminConfirmModal
        open={Boolean(deleteTarget)}
        title={`Delete "${deleteTarget?.name ?? ''}"?`}
        description="Chapters containing questions cannot be deleted silently."
        warningText={
          deleteQuestionCount > 0
            ? `This chapter currently has ${deleteQuestionCount} question(s). Move or delete those questions before deleting the chapter.`
            : null
        }
        confirmDisabled={deleteQuestionCount > 0}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </AdminLayout>
  );
}
