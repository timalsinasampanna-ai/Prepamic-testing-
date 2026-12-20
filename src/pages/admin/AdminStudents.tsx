import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Search } from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { AdminStatusText } from '../../components/admin/AdminStatusText';
import { useAdmin } from '../../context/AdminContext';
import { useStudent } from '../../context/StudentContext';
import { SAMPLE_STUDENTS } from '../../data/adminSampleData';
import { computeDashboardMetrics } from '../../services/scoringService';

interface StudentRow {
  id: string;
  name: string;
  email: string;
  categoryId: string;
  categoryName: string;
  attemptsCount: number;
  averageScore: number;
  status: 'Active' | 'Inactive';
  source: 'local' | 'sample';
}

export function AdminStudents() {
  const { categories } = useAdmin();
  const { profile, attempts } = useStudent();
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sourceFilter, setSourceFilter] = useState<'all' | 'local' | 'sample'>(
    'all'
  );

  const metrics = useMemo(() => computeDashboardMetrics(attempts), [attempts]);

  const combinedRows = useMemo<StudentRow[]>(() => {
    const localCategoryName =
      categories.find((c) => c.id === profile.categoryId)?.name ??
      profile.categoryId;

    const localRow: StudentRow = {
      id: 'STU-LOCAL-001',
      name: `${profile.fullName} (Local Browser)`,
      email: profile.email,
      categoryId: profile.categoryId,
      categoryName: localCategoryName,
      attemptsCount: metrics.totalQuizzes,
      averageScore: metrics.averageScore,
      status: 'Active',
      source: 'local',
    };

    const sampleRows: StudentRow[] = SAMPLE_STUDENTS.map((s) => ({
      id: s.id,
      name: s.name,
      email: s.email,
      categoryId: s.categoryId,
      categoryName: s.categoryName,
      attemptsCount: s.attemptsCount,
      averageScore: s.averageScore,
      status: s.status,
      source: 'sample',
    }));

    return [localRow, ...sampleRows];
  }, [categories, profile, metrics]);

  const filtered = useMemo(() => {
    const lower = query.trim().toLowerCase();
    return combinedRows.filter((row) => {
      if (categoryFilter !== 'all' && row.categoryId !== categoryFilter) {
        return false;
      }
      if (sourceFilter !== 'all' && row.source !== sourceFilter) {
        return false;
      }
      if (!lower) return true;
      return (
        row.name.toLowerCase().includes(lower) ||
        row.id.toLowerCase().includes(lower) ||
        row.email.toLowerCase().includes(lower)
      );
    });
  }, [combinedRows, query, categoryFilter, sourceFilter]);

  return (
    <AdminLayout
      breadcrumbs={[
        { label: 'Admin', to: '/admin/dashboard' },
        { label: 'Students' },
      ]}
    >
      <div className="space-y-6">
        <div>
          <h1 className="font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-[#171426]">
            Student Management
          </h1>
          <p className="mt-1 text-sm text-[#625D70]">
            Preview interface separating real local browser quiz activity from
            sample student records. No online student database is connected yet.
          </p>
        </div>

        {/* Filters */}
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
              placeholder="Search students by name, ID, or email..."
              className="h-11 w-full rounded-xl border border-[#EEE5FB] bg-white pl-10 pr-4 text-sm text-[#171426] focus:border-[#6418C8] focus:outline-none"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            aria-label="Filter students by category"
            className="h-11 rounded-xl border border-[#EEE5FB] bg-white px-3.5 text-sm font-medium text-[#171426] sm:w-48 focus:border-[#6418C8] focus:outline-none"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          <div
            className="flex items-center gap-1 rounded-xl border border-[#EEE5FB] bg-white p-1"
            role="group"
            aria-label="Filter students by source"
          >
            {(['all', 'local', 'sample'] as const).map((src) => (
              <button
                key={src}
                type="button"
                onClick={() => setSourceFilter(src)}
                className={`min-h-[34px] cursor-pointer rounded-lg px-3 py-1 text-xs font-semibold capitalize whitespace-nowrap transition-colors ${
                  sourceFilter === src
                    ? 'bg-[#6418C8] text-white'
                    : 'text-[#625D70] hover:bg-[#F4EAFF] hover:text-[#301064]'
                }`}
              >
                {src}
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
                  <th className="py-3 pl-5 pr-3 font-semibold">Student</th>
                  <th className="py-3 px-3 font-semibold">Student ID</th>
                  <th className="py-3 px-3 font-semibold">Category</th>
                  <th className="py-3 px-3 font-semibold">Source</th>
                  <th className="py-3 px-3 font-semibold text-right">Attempts</th>
                  <th className="py-3 px-3 font-semibold text-right">Avg Score</th>
                  <th className="py-3 px-3 font-semibold">Status</th>
                  <th className="py-3 pl-3 pr-5 font-semibold text-right">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEE5FB]">
                {filtered.map((row) => (
                  <tr key={row.id} className="hover:bg-[#FBF9FF]">
                    <td className="py-3.5 pl-5 pr-3">
                      <p className="font-semibold text-[#171426]">{row.name}</p>
                      <p className="text-xs text-[#625D70]">{row.email}</p>
                    </td>
                    <td className="py-3.5 px-3 font-mono text-xs text-[#625D70]">
                      {row.id}
                    </td>
                    <td className="py-3.5 px-3 text-xs font-medium text-[#301064]">
                      {row.categoryName}
                    </td>
                    <td className="py-3.5 px-3 text-xs font-semibold text-[#625D70]">
                      {row.source === 'local' ? 'Local Activity' : 'Sample Record'}
                    </td>
                    <td className="py-3.5 px-3 text-right text-xs font-semibold text-[#171426] tabular-nums">
                      {row.attemptsCount}
                    </td>
                    <td className="py-3.5 px-3 text-right text-xs font-semibold text-[#6418C8] tabular-nums">
                      {row.averageScore}%
                    </td>
                    <td className="py-3.5 px-3">
                      <AdminStatusText status={row.status} />
                    </td>
                    <td className="py-3.5 pl-3 pr-5 text-right">
                      <Link
                        to={`/admin/students/${encodeURIComponent(row.id)}`}
                        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#EEE5FB] bg-white px-3 text-xs font-semibold text-[#301064] hover:bg-[#F4EAFF] hover:text-[#6418C8]"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>View</span>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Mobile Cards */}
        <div className="space-y-3 md:hidden">
          {filtered.map((row) => (
            <article
              key={row.id}
              className="rounded-2xl border border-[#EEE5FB] bg-white p-4 space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-bold text-[#171426]">{row.name}</h3>
                  <p className="text-xs text-[#625D70]">{row.email}</p>
                </div>
                <AdminStatusText status={row.status} />
              </div>
              <p className="text-xs text-[#625D70] tabular-nums">
                {row.categoryName} ·{' '}
                {row.source === 'local' ? 'Local Activity' : 'Sample Record'} ·{' '}
                {row.attemptsCount} attempts · {row.averageScore}% avg
              </p>
              <div className="flex justify-end pt-1">
                <Link
                  to={`/admin/students/${encodeURIComponent(row.id)}`}
                  className="inline-flex min-h-[38px] items-center rounded-xl bg-[#F4EAFF] px-4 text-xs font-semibold text-[#6418C8]"
                >
                  View Profile
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}
