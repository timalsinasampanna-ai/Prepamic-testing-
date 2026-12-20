import { useMemo, useState } from 'react';
import {
  Calendar,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  Edit3,
  Mail,
  TrendingUp,
} from 'lucide-react';
import { StudentLayout } from '../../components/student/StudentLayout';
import { useStudent } from '../../context/StudentContext';
import { STUDENT_CATEGORIES, getCategoryById } from '../../data/categories';
import { computeDashboardMetrics } from '../../services/scoringService';
import type { CategoryId } from '../../types/student';

const AVATAR_SWATCHES = ['#6418C8', '#301064', '#C22B9D', '#2877DF'];

export function Profile() {
  const { profile, updateProfile, showToast, attempts } = useStudent();
  const [editing, setEditing] = useState(false);

  const metrics = useMemo(() => computeDashboardMetrics(attempts), [attempts]);

  const [fullName, setFullName] = useState(profile.fullName);
  const [email, setEmail] = useState(profile.email);
  const [categoryId, setCategoryId] = useState<CategoryId>(profile.categoryId);
  const [avatarColor, setAvatarColor] = useState(profile.avatarColor);

  const selectedCategory = getCategoryById(profile.categoryId);

  const handleStartEdit = () => {
    setFullName(profile.fullName);
    setEmail(profile.email);
    setCategoryId(profile.categoryId);
    setAvatarColor(profile.avatarColor);
    setEditing(true);
  };

  const handleSave = (event: React.FormEvent) => {
    event.preventDefault();
    const cleanedName = fullName.trim() || 'Sampanna';
    const cleanedEmail = email.trim() || 'sampanna@example.com';

    updateProfile({
      fullName: cleanedName,
      email: cleanedEmail,
      categoryId,
      avatarColor,
    });
    setEditing(false);
    showToast('Profile changes saved locally (no backend connected).');
  };

  return (
    <StudentLayout pageTitle="Student Profile">
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-[#171426]">
              Student Profile
            </h2>
            <p className="mt-1 text-sm text-[#625D70]">
              Sample learner profile managed in local frontend state.
            </p>
          </div>

          {!editing && (
            <button
              type="button"
              onClick={handleStartEdit}
              className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl bg-[#6418C8] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#301064]"
            >
              <Edit3 className="h-4 w-4" aria-hidden="true" />
              <span>Edit Profile</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Profile Summary Card */}
          <section className="rounded-2xl border border-[#EEE5FB] bg-white p-6 lg:col-span-5">
            <div className="flex flex-col items-center text-center sm:flex-row sm:items-start sm:text-left gap-5">
              <div
                className="inline-flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl font-[var(--font-display)] text-2xl font-extrabold text-white shadow-sm"
                style={{ backgroundColor: profile.avatarColor }}
              >
                {profile.avatarInitials}
              </div>

              <div className="min-w-0">
                <h3 className="font-[var(--font-display)] text-xl font-bold text-[#171426]">
                  {profile.fullName}
                </h3>
                <p className="mt-0.5 text-sm font-medium text-[#6418C8]">
                  {selectedCategory?.name}
                </p>

                <ul className="mt-4 space-y-2 text-xs text-[#625D70]">
                  <li className="flex items-center justify-center gap-2 sm:justify-start">
                    <Mail className="h-3.5 w-3.5 text-[#6418C8]" aria-hidden="true" />
                    <span className="truncate">{profile.email}</span>
                  </li>
                  <li className="flex items-center justify-center gap-2 sm:justify-start">
                    <Calendar
                      className="h-3.5 w-3.5 text-[#6418C8]"
                      aria-hidden="true"
                    />
                    <span>Joined {profile.joinedDate} (Placeholder)</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-3 gap-3 border-t border-[#EEE5FB] pt-6 text-center">
              <div>
                <ClipboardCheck
                  className="mx-auto h-4 w-4 text-[#6418C8]"
                  aria-hidden="true"
                />
                <p className="mt-1.5 font-[var(--font-display)] text-lg font-extrabold text-[#171426] tabular-nums">
                  {metrics.totalQuizzes}
                </p>
                <p className="text-[11px] text-[#625D70]">Quizzes</p>
              </div>
              <div>
                <CheckCircle2
                  className="mx-auto h-4 w-4 text-[#2877DF]"
                  aria-hidden="true"
                />
                <p className="mt-1.5 font-[var(--font-display)] text-lg font-extrabold text-[#171426] tabular-nums">
                  {metrics.totalQuestionsPracticed}
                </p>
                <p className="text-[11px] text-[#625D70]">Questions</p>
              </div>
              <div>
                <TrendingUp
                  className="mx-auto h-4 w-4 text-[#C22B9D]"
                  aria-hidden="true"
                />
                <p className="mt-1.5 font-[var(--font-display)] text-lg font-extrabold text-[#171426] tabular-nums">
                  {metrics.averageScore}%
                </p>
                <p className="text-[11px] text-[#625D70]">Avg Score</p>
              </div>
            </div>
          </section>

          {/* Edit Form or Read-only Details */}
          <section className="rounded-2xl border border-[#EEE5FB] bg-white p-6 lg:col-span-7">
            {editing ? (
              <form onSubmit={handleSave} className="space-y-5">
                <h3 className="font-[var(--font-display)] text-base font-bold text-[#171426]">
                  Edit Profile Details
                </h3>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-[#625D70]">
                      Full Name
                    </span>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(event) => setFullName(event.target.value)}
                      className="h-11 w-full rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-3.5 text-sm text-[#171426] focus:border-[#6418C8] focus:bg-white focus:outline-none"
                    />
                  </label>

                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-[#625D70]">
                      Email
                    </span>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      className="h-11 w-full rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-3.5 text-sm text-[#171426] focus:border-[#6418C8] focus:bg-white focus:outline-none"
                    />
                  </label>
                </div>

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-[#625D70]">
                    Academic Category
                  </span>
                  <select
                    value={categoryId}
                    onChange={(event) =>
                      setCategoryId(event.target.value as CategoryId)
                    }
                    className="h-11 w-full rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-3.5 text-sm font-medium text-[#171426] focus:border-[#6418C8] focus:bg-white focus:outline-none"
                  >
                    {STUDENT_CATEGORIES.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="space-y-2">
                  <span className="text-xs font-semibold text-[#625D70]">
                    Profile Image Placeholder
                  </span>
                  <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] p-3.5">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#6418C8] border border-[#EEE5FB]">
                      <Camera className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="flex items-center gap-2">
                      {AVATAR_SWATCHES.map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          onClick={() => setAvatarColor(hex)}
                          className={`h-8 w-8 cursor-pointer rounded-full transition-transform ${
                            avatarColor === hex
                              ? 'scale-110 ring-2 ring-offset-2 ring-[#6418C8]'
                              : ''
                          }`}
                          style={{ backgroundColor: hex }}
                          aria-label={`Select avatar color ${hex}`}
                        />
                      ))}
                    </div>
                    <span className="text-xs text-[#625D70]">
                      Image uploads will be added later
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 border-t border-[#EEE5FB] pt-4">
                  <button
                    type="button"
                    onClick={() => setEditing(false)}
                    className="min-h-[42px] cursor-pointer rounded-xl border border-[#EEE5FB] px-4 py-2 text-sm font-semibold text-[#625D70] hover:bg-[#FBF9FF]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="min-h-[42px] cursor-pointer rounded-xl bg-[#6418C8] px-5 py-2 text-sm font-semibold text-white hover:bg-[#301064]"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-4">
                <h3 className="font-[var(--font-display)] text-base font-bold text-[#171426]">
                  Account Details
                </h3>
                <dl className="divide-y divide-[#EEE5FB] text-sm">
                  <div className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between">
                    <dt className="text-[#625D70]">Full Name</dt>
                    <dd className="font-semibold text-[#171426]">
                      {profile.fullName}
                    </dd>
                  </div>
                  <div className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between">
                    <dt className="text-[#625D70]">Email Address</dt>
                    <dd className="font-semibold text-[#171426]">
                      {profile.email}
                    </dd>
                  </div>
                  <div className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between">
                    <dt className="text-[#625D70]">Academic Track</dt>
                    <dd className="font-semibold text-[#6418C8]">
                      {selectedCategory?.name}
                    </dd>
                  </div>
                  <div className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between">
                    <dt className="text-[#625D70]">Institution</dt>
                    <dd className="font-semibold text-[#171426]">
                      {profile.institution}
                    </dd>
                  </div>
                  <div className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between">
                    <dt className="text-[#625D70]">Joined</dt>
                    <dd className="font-semibold text-[#171426]">
                      {profile.joinedDate}
                    </dd>
                  </div>
                </dl>
              </div>
            )}
          </section>
        </div>
      </div>
    </StudentLayout>
  );
}
