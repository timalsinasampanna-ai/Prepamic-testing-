import { useState } from 'react';
import { Camera, Save, Trash2 } from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { useAdmin } from '../../context/AdminContext';
import { formatShortDate } from '../../services/adminStorageService';

const AVATAR_SWATCHES = ['#301064', '#6418C8', '#171426', '#2877DF'];
const MAX_AVATAR_BYTES = 500 * 1024;

export function AdminProfile() {
  const { adminProfile, updateAdminProfile, showToast } = useAdmin();

  const [fullName, setFullName] = useState(adminProfile.fullName);
  const [email, setEmail] = useState(adminProfile.email);
  const [role, setRole] = useState(adminProfile.role);
  const [department, setDepartment] = useState(adminProfile.department);
  const [institution, setInstitution] = useState(adminProfile.institution);
  const [avatarColor, setAvatarColor] = useState(adminProfile.avatarColor);
  const [avatarImage, setAvatarImage] = useState(adminProfile.avatarImage ?? '');
  const [error, setError] = useState<string | null>(null);

  const handleImagePick = (file?: File) => {
    if (!file) return;
    setError(null);
    if (!file.type.startsWith('image/')) {
      setError('Please pick a valid image file.');
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      setError('Avatar image must be under 500 KB for local browser storage.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatarImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    updateAdminProfile({
      fullName: fullName.trim() || 'PREPAMIC Administrator',
      email: email.trim() || 'admin@prepamic.com',
      role: role.trim() || 'Platform Administrator',
      department: department.trim(),
      institution: institution.trim(),
      avatarColor,
      avatarImage: avatarImage || undefined,
    });
    showToast('Admin profile updated locally (no backend authentication).');
  };

  return (
    <AdminLayout
      breadcrumbs={[
        { label: 'Admin', to: '/admin/dashboard' },
        { label: 'Admin Profile' },
      ]}
    >
      <div className="mx-auto max-w-4xl space-y-6">
        <div>
          <h1 className="font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-[#171426]">
            Admin Profile
          </h1>
          <p className="mt-1 text-sm text-[#625D70]">
            Local frontend profile settings. Real admin authentication and role
            verification will be added with Supabase in Phase 5.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Summary */}
          <section className="rounded-2xl border border-[#EEE5FB] bg-white p-6 lg:col-span-4 space-y-5">
            <div className="flex flex-col items-center text-center">
              {avatarImage ? (
                <img
                  src={avatarImage}
                  alt={fullName}
                  referrerPolicy="no-referrer"
                  className="h-24 w-24 rounded-2xl border border-[#EEE5FB] object-cover"
                />
              ) : (
                <div
                  className="inline-flex h-24 w-24 items-center justify-center rounded-2xl font-[var(--font-display)] text-2xl font-extrabold text-white"
                  style={{ backgroundColor: avatarColor }}
                >
                  {adminProfile.avatarInitials}
                </div>
              )}

              <h2 className="mt-4 font-[var(--font-display)] text-lg font-bold text-[#171426]">
                {adminProfile.fullName}
              </h2>
              <p className="mt-0.5 text-xs font-semibold text-[#6418C8]">
                {adminProfile.role}
              </p>
              <p className="mt-1 text-xs text-[#625D70]">{adminProfile.email}</p>
            </div>

            <dl className="divide-y divide-[#EEE5FB] border-t border-[#EEE5FB] pt-4 text-xs">
              <div className="flex justify-between py-2.5 gap-2">
                <dt className="text-[#625D70]">Department</dt>
                <dd className="text-right font-semibold text-[#171426]">
                  {adminProfile.department}
                </dd>
              </div>
              <div className="flex justify-between py-2.5 gap-2">
                <dt className="text-[#625D70]">Organization</dt>
                <dd className="text-right font-semibold text-[#171426]">
                  {adminProfile.institution}
                </dd>
              </div>
              <div className="flex justify-between py-2.5 gap-2">
                <dt className="text-[#625D70]">Last Updated</dt>
                <dd className="text-right font-semibold text-[#171426]">
                  {formatShortDate(adminProfile.updatedAt)}
                </dd>
              </div>
            </dl>
          </section>

          {/* Edit Form */}
          <form
            onSubmit={handleSave}
            className="rounded-2xl border border-[#EEE5FB] bg-white p-6 lg:col-span-8 space-y-5"
          >
            <h2 className="font-[var(--font-display)] text-base font-bold text-[#171426]">
              Account Information
            </h2>

            {error && (
              <p
                role="alert"
                className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-medium text-[#991B1B]"
              >
                {error}
              </p>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#625D70]">
                  Admin Name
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
                  Email Placeholder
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

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#625D70]">Role</span>
                <input
                  type="text"
                  value={role}
                  onChange={(event) => setRole(event.target.value)}
                  className="h-11 w-full rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-3.5 text-sm text-[#171426] focus:border-[#6418C8] focus:bg-white focus:outline-none"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#625D70]">
                  Department
                </span>
                <input
                  type="text"
                  value={department}
                  onChange={(event) => setDepartment(event.target.value)}
                  className="h-11 w-full rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-3.5 text-sm text-[#171426] focus:border-[#6418C8] focus:bg-white focus:outline-none"
                />
              </label>
            </div>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#625D70]">
                Organization
              </span>
              <input
                type="text"
                value={institution}
                onChange={(event) => setInstitution(event.target.value)}
                className="h-11 w-full rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-3.5 text-sm text-[#171426] focus:border-[#6418C8] focus:bg-white focus:outline-none"
              />
            </label>

            <div className="space-y-2">
              <span className="text-xs font-semibold text-[#625D70]">
                Profile Image &amp; Avatar Color
              </span>
              <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] p-3.5">
                <label className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#D4BEF6] bg-white px-3 text-xs font-semibold text-[#6418C8] hover:bg-[#F4EAFF]">
                  <Camera className="h-4 w-4" aria-hidden="true" />
                  <span>{avatarImage ? 'Change Photo' : 'Upload Photo'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(event) =>
                      handleImagePick(event.target.files?.[0])
                    }
                  />
                </label>

                {avatarImage && (
                  <button
                    type="button"
                    onClick={() => setAvatarImage('')}
                    className="inline-flex min-h-[38px] cursor-pointer items-center gap-1 rounded-xl border border-[#EEE5FB] bg-white px-3 text-xs font-semibold text-[#B91C1C]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Remove</span>
                  </button>
                )}

                <div className="flex items-center gap-2 ml-auto">
                  {AVATAR_SWATCHES.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setAvatarColor(hex)}
                      aria-label={`Select avatar color ${hex}`}
                      className={`h-7 w-7 cursor-pointer rounded-full transition-transform ${
                        avatarColor === hex
                          ? 'scale-110 ring-2 ring-offset-2 ring-[#6418C8]'
                          : ''
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end border-t border-[#EEE5FB] pt-4">
              <button
                type="submit"
                className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl bg-[#6418C8] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#301064]"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>Save Profile</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </AdminLayout>
  );
}
