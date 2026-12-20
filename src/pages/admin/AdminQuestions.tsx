import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Copy,
  Edit3,
  Eye,
  FileSpreadsheet,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { AdminConfirmModal } from '../../components/admin/AdminConfirmModal';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { AdminStatusText } from '../../components/admin/AdminStatusText';
import { QuestionBankTabs } from '../../components/admin/QuestionBankTabs';
import { QuestionPreviewCard } from '../../components/admin/QuestionPreviewCard';
import { useAdmin } from '../../context/AdminContext';
import { formatShortDate } from '../../services/adminStorageService';
import type { AdminQuestion } from '../../types/admin';

export function AdminQuestions() {
  const navigate = useNavigate();
  const {
    categories,
    subjects,
    chapters,
    questions,
    deleteQuestion,
    duplicateQuestion,
    showToast,
  } = useAdmin();

  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [chapterFilter, setChapterFilter] = useState('all');
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sourceFilter, setSourceFilter] = useState('all');

  const [previewTarget, setPreviewTarget] = useState<AdminQuestion | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminQuestion | null>(null);

  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c.name])),
    [categories]
  );
  const subjectMap = useMemo(
    () => new Map(subjects.map((s) => [`${s.categoryId}__${s.id}`, s.name])),
    [subjects]
  );
  const chapterMap = useMemo(
    () => new Map(chapters.map((ch) => [ch.id, ch.name])),
    [chapters]
  );

  const availableSubjects = useMemo(() => {
    const pool =
      categoryFilter === 'all'
        ? subjects
        : subjects.filter((s) => s.categoryId === categoryFilter);
    return Array.from(new Map(pool.map((s) => [s.id, s.name])).entries());
  }, [subjects, categoryFilter]);

  const availableChapters = useMemo(() => {
    return chapters.filter((ch) => {
      if (categoryFilter !== 'all' && ch.categoryId !== categoryFilter) {
        return false;
      }
      if (subjectFilter !== 'all' && ch.subjectId !== subjectFilter) {
        return false;
      }
      return true;
    });
  }, [chapters, categoryFilter, subjectFilter]);

  const filtered = useMemo(() => {
    const lower = query.trim().toLowerCase();
    return questions.filter((q) => {
      if (categoryFilter !== 'all' && q.categoryId !== categoryFilter) {
        return false;
      }
      if (subjectFilter !== 'all' && q.subjectId !== subjectFilter) {
        return false;
      }
      if (chapterFilter !== 'all' && q.chapterId !== chapterFilter) {
        return false;
      }
      if (
        difficultyFilter !== 'all' &&
        (q.difficulty ?? 'medium') !== difficultyFilter
      ) {
        return false;
      }
      if (statusFilter !== 'all' && q.status !== statusFilter) {
        return false;
      }
      if (
        sourceFilter !== 'all' &&
        (q.createdSource ?? 'manual') !== sourceFilter
      ) {
        return false;
      }
      if (!lower) return true;
      return (
        q.id.toLowerCase().includes(lower) ||
        q.questionText.toLowerCase().includes(lower) ||
        (chapterMap.get(q.chapterId) ?? '').toLowerCase().includes(lower)
      );
    });
  }, [
    questions,
    categoryFilter,
    subjectFilter,
    chapterFilter,
    difficultyFilter,
    statusFilter,
    sourceFilter,
    query,
    chapterMap,
  ]);

  const handleDuplicate = (question: AdminQuestion) => {
    const result = duplicateQuestion(question.id);
    if (!result.ok || !result.data) {
      showToast(result.message ?? 'Could not duplicate question.');
      return;
    }
    showToast(
      `Duplicated as "${result.data.id}" (Draft). Opening editor so you can customize it.`
    );
    navigate(`/admin/questions/${encodeURIComponent(result.data.id)}/edit`);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const result = deleteQuestion(deleteTarget.id);
    if (!result.ok) {
      showToast(result.message ?? 'Could not delete question.');
    } else {
      showToast(`Question "${deleteTarget.id}" deleted.`);
    }
    setDeleteTarget(null);
  };

  const getNames = (q: AdminQuestion) => ({
    categoryName: categoryMap.get(q.categoryId) ?? q.categoryId,
    subjectName: subjectMap.get(`${q.categoryId}__${q.subjectId}`) ?? q.subjectId,
    chapterName: chapterMap.get(q.chapterId) ?? q.chapterId,
  });

  return (
    <AdminLayout
      breadcrumbs={[
        { label: 'Admin', to: '/admin/dashboard' },
        { label: 'Question Bank' },
      ]}
    >
      <div className="space-y-6">
        <QuestionBankTabs />

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-[#171426]">
              Question Bank
            </h1>
            <p className="mt-1 text-sm text-[#625D70] tabular-nums">
              Showing {filtered.length} of {questions.length} questions · Active
              questions appear immediately in Student Quizzes.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/admin/questions/import"
              className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-xl border border-[#D4BEF6] bg-white px-4 py-2 text-sm font-semibold text-[#6418C8] whitespace-nowrap transition-colors hover:bg-[#F4EAFF]"
            >
              <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
              <span>Import CSV</span>
            </Link>
            <Link
              to="/admin/questions/new"
              className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[#6418C8] px-5 py-2 text-sm font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#301064]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Question</span>
            </Link>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="rounded-2xl border border-[#EEE5FB] bg-white p-4 space-y-3">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#625D70]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by question text, question ID, or chapter..."
              className="h-11 w-full rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] pl-10 pr-4 text-sm text-[#171426] focus:border-[#6418C8] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-6">
            <select
              value={categoryFilter}
              onChange={(event) => {
                setCategoryFilter(event.target.value);
                setSubjectFilter('all');
                setChapterFilter('all');
              }}
              aria-label="Filter by category"
              className="h-10 rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-3 text-xs font-medium text-[#171426] focus:border-[#6418C8] focus:outline-none"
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
              onChange={(event) => {
                setSubjectFilter(event.target.value);
                setChapterFilter('all');
              }}
              aria-label="Filter by subject"
              className="h-10 rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-3 text-xs font-medium text-[#171426] focus:border-[#6418C8] focus:outline-none"
            >
              <option value="all">All Subjects</option>
              {availableSubjects.map(([id, name]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>

            <select
              value={chapterFilter}
              onChange={(event) => setChapterFilter(event.target.value)}
              aria-label="Filter by chapter"
              className="h-10 rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-3 text-xs font-medium text-[#171426] focus:border-[#6418C8] focus:outline-none"
            >
              <option value="all">All Chapters</option>
              {availableChapters.map((ch) => (
                <option key={ch.id} value={ch.id}>
                  {ch.name}
                </option>
              ))}
            </select>

            <select
              value={difficultyFilter}
              onChange={(event) => setDifficultyFilter(event.target.value)}
              aria-label="Filter by difficulty"
              className="h-10 rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-3 text-xs font-medium text-[#171426] focus:border-[#6418C8] focus:outline-none"
            >
              <option value="all">All Difficulties</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              aria-label="Filter by status"
              className="h-10 rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-3 text-xs font-medium text-[#171426] focus:border-[#6418C8] focus:outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="draft">Draft</option>
            </select>

            <select
              value={sourceFilter}
              onChange={(event) => setSourceFilter(event.target.value)}
              aria-label="Filter by source"
              className="h-10 rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-3 text-xs font-medium text-[#171426] focus:border-[#6418C8] focus:outline-none"
            >
              <option value="all">All Sources</option>
              <option value="manual">Manual</option>
              <option value="csv">CSV Import</option>
            </select>
          </div>
        </div>

        {/* Desktop Table */}
        <div className="hidden lg:block overflow-hidden rounded-2xl border border-[#EEE5FB] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#EEE5FB] bg-[#FBF9FF] text-[#625D70]">
                  <th className="py-3 pl-5 pr-2 font-semibold">ID</th>
                  <th className="py-3 px-2 font-semibold">Taxonomy</th>
                  <th className="py-3 px-2 font-semibold">Question Preview</th>
                  <th className="py-3 px-2 font-semibold">Source</th>
                  <th className="py-3 px-2 font-semibold">Difficulty</th>
                  <th className="py-3 px-2 font-semibold">Status</th>
                  <th className="py-3 px-2 font-semibold">Updated</th>
                  <th className="py-3 pl-2 pr-5 font-semibold text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEE5FB]">
                {filtered.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-5 py-12 text-center text-sm text-[#625D70]"
                    >
                      No questions match your current filters.
                    </td>
                  </tr>
                ) : (
                  filtered.map((q) => {
                    const names = getNames(q);
                    return (
                      <tr key={q.id} className="hover:bg-[#FBF9FF]">
                        <td className="py-3.5 pl-5 pr-2 font-mono text-[11px] text-[#625D70] whitespace-nowrap">
                          {q.id}
                        </td>
                        <td className="py-3.5 px-2 max-w-[180px]">
                          <p className="truncate font-semibold text-[#301064]">
                            {names.categoryName} · {names.subjectName}
                          </p>
                          <p className="truncate text-[11px] text-[#625D70]">
                            {names.chapterName}
                          </p>
                        </td>
                        <td className="py-3.5 px-2 max-w-[300px]">
                          <p className="line-clamp-2 text-[#171426] font-medium">
                            {q.questionText}
                          </p>
                          {(q.negativeMarks ?? 0) > 0 && (
                            <p className="mt-0.5 text-[10px] text-[#625D70] tabular-nums">
                              +{q.marks ?? 1} / -{q.negativeMarks} marks
                            </p>
                          )}
                        </td>
                        <td className="py-3.5 px-2 whitespace-nowrap">
                          <span
                            className={`text-[11px] font-semibold ${
                              q.createdSource === 'csv'
                                ? 'text-[#2877DF]'
                                : 'text-[#625D70]'
                            }`}
                          >
                            {q.createdSource === 'csv' ? 'CSV' : 'Manual'}
                          </span>
                        </td>
                        <td className="py-3.5 px-2 capitalize text-[#625D70] whitespace-nowrap">
                          {q.difficulty ?? 'medium'}
                        </td>
                        <td className="py-3.5 px-2">
                          <AdminStatusText status={q.status} />
                        </td>
                        <td className="py-3.5 px-2 text-[#625D70] whitespace-nowrap tabular-nums">
                          {formatShortDate(q.updatedAt)}
                        </td>
                        <td className="py-3.5 pl-2 pr-5">
                          <div className="flex items-center justify-end gap-0.5">
                            <button
                              type="button"
                              onClick={() => setPreviewTarget(q)}
                              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#625D70] hover:bg-[#F4EAFF] hover:text-[#6418C8]"
                              title="Quick preview"
                              aria-label={`Preview question ${q.id}`}
                            >
                              <Eye className="h-4 w-4" aria-hidden="true" />
                            </button>
                            <Link
                              to={`/admin/questions/${encodeURIComponent(q.id)}/edit`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#625D70] hover:bg-[#F4EAFF] hover:text-[#6418C8]"
                              title="Edit question"
                              aria-label={`Edit question ${q.id}`}
                            >
                              <Edit3 className="h-4 w-4" aria-hidden="true" />
                            </Link>
                            <button
                              type="button"
                              onClick={() => handleDuplicate(q)}
                              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#625D70] hover:bg-[#E8F1FD] hover:text-[#2877DF]"
                              title="Duplicate question"
                              aria-label={`Duplicate question ${q.id}`}
                            >
                              <Copy className="h-4 w-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(q)}
                              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#625D70] hover:bg-[#FEF2F2] hover:text-[#B91C1C]"
                              title="Delete question"
                              aria-label={`Delete question ${q.id}`}
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Mobile / Tablet Responsive Cards */}
        <div className="space-y-3 lg:hidden">
          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-[#EEE5FB] bg-white p-8 text-center text-sm text-[#625D70]">
              No questions match your current filters.
            </div>
          ) : (
            filtered.map((q) => {
              const names = getNames(q);
              return (
                <article
                  key={q.id}
                  className="rounded-2xl border border-[#EEE5FB] bg-white p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold text-[#6418C8]">
                        {names.categoryName} · {names.subjectName}
                      </p>
                      <p className="truncate text-[11px] text-[#625D70]">
                        {names.chapterName}
                      </p>
                    </div>
                    <AdminStatusText status={q.status} />
                  </div>
                  <p className="text-sm font-semibold leading-snug text-[#171426]">
                    {q.questionText}
                  </p>
                  <p className="font-mono text-[11px] text-[#625D70] tabular-nums">
                    {q.id} · {q.createdSource === 'csv' ? 'CSV' : 'Manual'} ·{' '}
                    {q.difficulty ?? 'medium'} · {q.marks ?? 1}m
                    {(q.negativeMarks ?? 0) > 0 ? `/-${q.negativeMarks}` : ''} ·{' '}
                    {formatShortDate(q.updatedAt)}
                  </p>
                  <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#EEE5FB] pt-3">
                    <Link
                      to={`/admin/questions/${encodeURIComponent(q.id)}/preview`}
                      className="inline-flex min-h-[38px] items-center rounded-xl border border-[#EEE5FB] px-3 text-xs font-semibold text-[#301064]"
                    >
                      Preview
                    </Link>
                    <Link
                      to={`/admin/questions/${encodeURIComponent(q.id)}/edit`}
                      className="inline-flex min-h-[38px] items-center rounded-xl bg-[#F4EAFF] px-3 text-xs font-semibold text-[#6418C8]"
                    >
                      Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDuplicate(q)}
                      className="min-h-[38px] cursor-pointer rounded-xl bg-[#E8F1FD] px-3 text-xs font-semibold text-[#2877DF]"
                    >
                      Duplicate
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(q)}
                      className="min-h-[38px] cursor-pointer rounded-xl bg-[#FEF2F2] px-3 text-xs font-semibold text-[#B91C1C]"
                    >
                      Delete
                    </button>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </div>

      {/* Quick Preview Modal */}
      {previewTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#171426]/50 p-4 backdrop-blur-xs"
          onClick={() => setPreviewTarget(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Question preview"
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#EEE5FB] bg-[#FBF9FF] p-5 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <p className="font-[var(--font-display)] text-sm font-bold text-[#171426]">
                Admin Question Preview (Read-Only)
              </p>
              <button
                type="button"
                onClick={() => setPreviewTarget(null)}
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#625D70] hover:bg-white"
                aria-label="Close preview"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <QuestionPreviewCard
              question={previewTarget}
              {...getNames(previewTarget)}
            />
            <div className="mt-4 flex flex-wrap justify-end gap-2.5">
              <Link
                to={`/admin/questions/${encodeURIComponent(previewTarget.id)}/preview`}
                className="inline-flex min-h-[40px] items-center rounded-xl border border-[#EEE5FB] bg-white px-4 text-xs font-semibold text-[#301064] hover:bg-[#F4EAFF]"
              >
                Open Full Preview Page
              </Link>
              <Link
                to={`/admin/questions/${encodeURIComponent(previewTarget.id)}/edit`}
                className="inline-flex min-h-[40px] items-center rounded-xl bg-[#6418C8] px-4 text-xs font-semibold text-white hover:bg-[#301064]"
              >
                Edit Question
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <AdminConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Question?"
        description={`This will remove "${deleteTarget?.id ?? ''}" from the question bank. Already submitted student quiz attempts keep their saved snapshots unchanged.`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </AdminLayout>
  );
}
