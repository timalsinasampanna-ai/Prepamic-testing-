import { useNavigate } from 'react-router-dom';
import { Bell, LogOut, Palette, Shield, User } from 'lucide-react';
import { StudentLayout } from '../../components/student/StudentLayout';
import { useStudent } from '../../context/StudentContext';
import { getCategoryById } from '../../data/categories';
import type { StudentPreferences } from '../../types/student';

interface ToggleRowProps {
  title: string;
  description: string;
  checked: boolean;
  onToggle: () => void;
}

function ToggleRow({
  title,
  description,
  checked,
  onToggle,
}: ToggleRowProps) {
  return (
    <div className="flex items-center justify-between gap-4 py-3.5">
      <div>
        <p className="text-sm font-semibold text-[#171426]">{title}</p>
        <p className="text-xs text-[#625D70]">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={onToggle}
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
          checked ? 'bg-[#6418C8]' : 'bg-[#E2D8F2]'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
            checked ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );
}

const APPEARANCE_OPTIONS: {
  id: StudentPreferences['appearance'];
  label: string;
  desc: string;
}[] = [
  { id: 'light', label: 'Light Clean', desc: 'Crisp white & soft tint' },
  { id: 'lavender', label: 'Soft Lavender', desc: 'Subtle purple backdrop' },
  { id: 'system', label: 'System Default', desc: 'Preview placeholder' },
];

export function Settings() {
  const { profile, preferences, updatePreferences, showToast } = useStudent();
  const navigate = useNavigate();
  const category = getCategoryById(profile.categoryId);

  const handleToggle = (key: keyof StudentPreferences, label: string) => {
    const nextValue = !preferences[key];
    updatePreferences({ [key]: nextValue });
    showToast(`${label} ${nextValue ? 'enabled' : 'disabled'} locally.`);
  };

  return (
    <StudentLayout pageTitle="Settings">
      <div className="mx-auto max-w-4xl space-y-6">
        <div>
          <h2 className="font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-[#171426]">
            Settings
          </h2>
          <p className="mt-1.5 text-sm text-[#625D70]">
            Manage local preview preferences for your student panel.
          </p>
        </div>

        {/* Account Information */}
        <section className="rounded-2xl border border-[#EEE5FB] bg-white p-6">
          <div className="flex items-center gap-2.5">
            <User className="h-5 w-5 text-[#6418C8]" aria-hidden="true" />
            <h3 className="font-[var(--font-display)] text-base font-bold text-[#171426]">
              Account Information
            </h3>
          </div>
          <div className="mt-4 flex flex-col justify-between gap-4 border-t border-[#EEE5FB] pt-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-semibold text-[#171426]">
                {profile.fullName}
              </p>
              <p className="text-xs text-[#625D70]">
                {profile.email} · {category?.name}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/student/profile')}
              className="min-h-[38px] cursor-pointer rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-4 py-1.5 text-xs font-semibold text-[#301064] hover:bg-[#F4EAFF]"
            >
              Manage Profile
            </button>
          </div>
        </section>

        {/* Appearance */}
        <section className="rounded-2xl border border-[#EEE5FB] bg-white p-6">
          <div className="flex items-center gap-2.5">
            <Palette className="h-5 w-5 text-[#6418C8]" aria-hidden="true" />
            <h3 className="font-[var(--font-display)] text-base font-bold text-[#171426]">
              Appearance
            </h3>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {APPEARANCE_OPTIONS.map((option) => {
              const active = preferences.appearance === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => {
                    updatePreferences({ appearance: option.id });
                    showToast(`Appearance set to ${option.label}.`);
                  }}
                  className={`cursor-pointer rounded-xl border p-4 text-left transition-colors ${
                    active
                      ? 'border-[#6418C8] bg-[#F4EAFF]/60'
                      : 'border-[#EEE5FB] bg-[#FBF9FF] hover:border-[#D4BEF6] hover:bg-white'
                  }`}
                >
                  <p
                    className={`text-sm font-bold ${
                      active ? 'text-[#6418C8]' : 'text-[#171426]'
                    }`}
                  >
                    {option.label}
                  </p>
                  <p className="mt-1 text-xs text-[#625D70]">{option.desc}</p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Notification Preferences */}
        <section className="rounded-2xl border border-[#EEE5FB] bg-white p-6">
          <div className="flex items-center gap-2.5">
            <Bell className="h-5 w-5 text-[#6418C8]" aria-hidden="true" />
            <h3 className="font-[var(--font-display)] text-base font-bold text-[#171426]">
              Notification Preferences
            </h3>
          </div>
          <div className="mt-2 divide-y divide-[#EEE5FB]">
            <ToggleRow
              title="Study Email Digest"
              description="Receive periodic summary reminders (placeholder toggle)."
              checked={preferences.emailDigest}
              onToggle={() => handleToggle('emailDigest', 'Study email digest')}
            />
            <ToggleRow
              title="Daily Quiz Reminders"
              description="Gentle prompts to keep daily chapter practice steady."
              checked={preferences.quizReminders}
              onToggle={() =>
                handleToggle('quizReminders', 'Daily quiz reminders')
              }
            />
            <ToggleRow
              title="Weekly Progress Report"
              description="Summary of attempted quizzes and focus areas."
              checked={preferences.weeklyReport}
              onToggle={() =>
                handleToggle('weeklyReport', 'Weekly progress report')
              }
            />
          </div>
        </section>

        {/* Privacy */}
        <section className="rounded-2xl border border-[#EEE5FB] bg-white p-6">
          <div className="flex items-center gap-2.5">
            <Shield className="h-5 w-5 text-[#6418C8]" aria-hidden="true" />
            <h3 className="font-[var(--font-display)] text-base font-bold text-[#171426]">
              Privacy
            </h3>
          </div>
          <div className="mt-2 divide-y divide-[#EEE5FB]">
            <ToggleRow
              title="Show Progress Publicly"
              description="Display sample milestones when community features arrive."
              checked={preferences.showProgressPublicly}
              onToggle={() =>
                handleToggle('showProgressPublicly', 'Public progress visibility')
              }
            />
            <ToggleRow
              title="Save Practice History"
              description="Keep local practice session summaries once backend connects."
              checked={preferences.savePracticeHistory}
              onToggle={() =>
                handleToggle('savePracticeHistory', 'Practice history saving')
              }
            />
          </div>
        </section>

        {/* Logout */}
        <section className="flex flex-col justify-between gap-4 rounded-2xl border border-[#EEE5FB] bg-white p-6 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-[var(--font-display)] text-base font-bold text-[#171426]">
              Logout
            </h3>
            <p className="mt-1 text-xs text-[#625D70]">
              Placeholder action in Phase 2 — authentication is not connected
              yet.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              showToast('Placeholder logout — returning to PREPAMIC homepage.');
              navigate('/');
            }}
            className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#F5B9E7] bg-[#FDECF9] px-5 py-2 text-sm font-semibold text-[#B42390] transition-colors hover:bg-[#FBD6F3]"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Logout (Preview)</span>
          </button>
        </section>
      </div>
    </StudentLayout>
  );
}
