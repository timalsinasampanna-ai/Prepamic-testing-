import { useState } from 'react';
import { AlertCircle, RotateCcw, Save } from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { useAdmin } from '../../context/AdminContext';
import { formatShortDate } from '../../services/adminStorageService';
import type { QuizSettings } from '../../types/admin';

function SwitchRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3.5">
      <div className="min-w-0">
        <p className="text-sm font-semibold text-[#171426]">{label}</p>
        <p className="mt-0.5 text-xs text-[#625D70]">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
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

export function AdminQuizSettings() {
  const {
    quizSettings,
    saveQuizSettings,
    resetDefaultQuizSettings,
    showToast,
  } = useAdmin();

  const [form, setForm] = useState<QuizSettings>({ ...quizSettings });
  const [error, setError] = useState<string | null>(null);

  const handleSave = (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    const result = saveQuizSettings(form);
    if (!result.ok || !result.data) {
      setError(result.message ?? 'Could not save quiz settings.');
      return;
    }
    setForm(result.data);
    showToast('Quiz settings saved locally. Applies to newly started attempts.');
  };

  const handleReset = () => {
    setError(null);
    const defaults = resetDefaultQuizSettings();
    setForm(defaults);
    showToast('Quiz settings reset to default values.');
  };

  return (
    <AdminLayout
      breadcrumbs={[
        { label: 'Admin', to: '/admin/dashboard' },
        { label: 'Quiz Settings' },
      ]}
    >
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-[#171426]">
              Quiz Settings
            </h1>
            <p className="mt-1 text-sm text-[#625D70]">
              Configure defaults applied to newly created student quiz attempts.
              Already submitted historical records are never retroactively altered.
            </p>
          </div>
          <p className="text-xs text-[#625D70] whitespace-nowrap">
            Last saved: {formatShortDate(quizSettings.updatedAt)}
          </p>
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-2xl border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3 text-xs font-medium text-[#991B1B]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {/* Availability */}
          <section className="rounded-2xl border border-[#EEE5FB] bg-white p-6">
            <h2 className="font-[var(--font-display)] text-base font-bold text-[#171426]">
              01. Quiz Availability
            </h2>
            <div className="mt-2 divide-y divide-[#EEE5FB]">
              <SwitchRow
                label="Enable New Student Quizzes"
                description="When disabled, students cannot start new quiz attempts until re-enabled."
                checked={form.quizEnabled}
                onChange={(val) => setForm((prev) => ({ ...prev, quizEnabled: val }))}
              />
            </div>
          </section>

          {/* Duration & Limits */}
          <section className="rounded-2xl border border-[#EEE5FB] bg-white p-6 space-y-4">
            <h2 className="font-[var(--font-display)] text-base font-bold text-[#171426]">
              02. Default Duration &amp; Question Limits
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#625D70]">
                  Seconds per Question (Auto Timer)
                </span>
                <input
                  type="number"
                  min={10}
                  max={600}
                  value={form.secondsPerQuestion}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      secondsPerQuestion: parseInt(event.target.value, 10) || 60,
                    }))
                  }
                  className="h-11 w-full rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-3.5 text-sm text-[#171426] tabular-nums focus:border-[#6418C8] focus:bg-white focus:outline-none"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#625D70]">
                  Minimum Questions
                </span>
                <input
                  type="number"
                  min={1}
                  value={form.minimumQuestions}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      minimumQuestions: parseInt(event.target.value, 10) || 1,
                    }))
                  }
                  className="h-11 w-full rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-3.5 text-sm text-[#171426] tabular-nums focus:border-[#6418C8] focus:bg-white focus:outline-none"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#625D70]">
                  Maximum Questions
                </span>
                <input
                  type="number"
                  min={1}
                  value={form.maximumQuestions}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      maximumQuestions: parseInt(event.target.value, 10) || 50,
                    }))
                  }
                  className="h-11 w-full rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-3.5 text-sm text-[#171426] tabular-nums focus:border-[#6418C8] focus:bg-white focus:outline-none"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#625D70]">
                  Default Question Count
                </span>
                <input
                  type="number"
                  min={1}
                  value={form.defaultQuestionCount}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      defaultQuestionCount:
                        parseInt(event.target.value, 10) || 5,
                    }))
                  }
                  className="h-11 w-full rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-3.5 text-sm text-[#171426] tabular-nums focus:border-[#6418C8] focus:bg-white focus:outline-none"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#625D70]">
                  Reference Duration (Minutes)
                </span>
                <input
                  type="number"
                  min={1}
                  value={form.defaultDurationMinutes}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      defaultDurationMinutes:
                        parseInt(event.target.value, 10) || 10,
                    }))
                  }
                  className="h-11 w-full rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-3.5 text-sm text-[#171426] tabular-nums focus:border-[#6418C8] focus:bg-white focus:outline-none"
                />
              </label>
            </div>
          </section>

          {/* Marking Scheme */}
          <section className="rounded-2xl border border-[#EEE5FB] bg-white p-6 space-y-4">
            <div>
              <h2 className="font-[var(--font-display)] text-base font-bold text-[#171426]">
                03. Marking Scheme
              </h2>
              <p className="mt-0.5 text-xs text-[#625D70]">
                Applied to newly created attempts. Use negative values (e.g.
                -0.25) for entrance exam negative marking.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#625D70]">
                  Correct Answer Marks
                </span>
                <input
                  type="number"
                  step="0.25"
                  min={0.25}
                  value={form.correctMarks}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      correctMarks: parseFloat(event.target.value) || 1,
                    }))
                  }
                  className="h-11 w-full rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-3.5 text-sm text-[#171426] tabular-nums focus:border-[#6418C8] focus:bg-white focus:outline-none"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#625D70]">
                  Incorrect Answer Marks
                </span>
                <input
                  type="number"
                  step="0.25"
                  value={form.incorrectMarks}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      incorrectMarks: Number.isNaN(parseFloat(event.target.value))
                        ? 0
                        : parseFloat(event.target.value),
                    }))
                  }
                  className="h-11 w-full rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-3.5 text-sm text-[#171426] tabular-nums focus:border-[#6418C8] focus:bg-white focus:outline-none"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#625D70]">
                  Unanswered Marks
                </span>
                <input
                  type="number"
                  step="0.25"
                  value={form.unansweredMarks}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      unansweredMarks: Number.isNaN(parseFloat(event.target.value))
                        ? 0
                        : parseFloat(event.target.value),
                    }))
                  }
                  className="h-11 w-full rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-3.5 text-sm text-[#171426] tabular-nums focus:border-[#6418C8] focus:bg-white focus:outline-none"
                />
              </label>
            </div>
          </section>

          {/* Question & Submission Behavior */}
          <section className="rounded-2xl border border-[#EEE5FB] bg-white p-6">
            <h2 className="font-[var(--font-display)] text-base font-bold text-[#171426]">
              04. Question &amp; Submission Behavior
            </h2>
            <div className="mt-2 divide-y divide-[#EEE5FB]">
              <SwitchRow
                label="Allow Question Randomization"
                description="Randomly shuffles selected questions via Fisher-Yates for each attempt."
                checked={form.shuffleQuestions}
                onChange={(val) =>
                  setForm((prev) => ({ ...prev, shuffleQuestions: val }))
                }
              />
              <SwitchRow
                label="Allow Option Randomization"
                description="Permits shuffling A/B/C/D options while preserving correct answer IDs."
                checked={form.shuffleOptions}
                onChange={(val) =>
                  setForm((prev) => ({ ...prev, shuffleOptions: val }))
                }
              />
              <SwitchRow
                label="Enable Question Navigation Palette"
                description="Shows the numbered palette so students can jump directly to any question."
                checked={form.enableQuestionNavigation}
                onChange={(val) =>
                  setForm((prev) => ({ ...prev, enableQuestionNavigation: val }))
                }
              />
              <SwitchRow
                label="Enable Mark for Review"
                description="Allows students to flag questions for revisiting before submission."
                checked={form.enableMarkForReview}
                onChange={(val) =>
                  setForm((prev) => ({ ...prev, enableMarkForReview: val }))
                }
              />
              <SwitchRow
                label="Enable Answer Review After Submission"
                description="Displays full correct answers and explanations on the Quiz Result page."
                checked={form.enableAnswerReview}
                onChange={(val) =>
                  setForm((prev) => ({ ...prev, enableAnswerReview: val }))
                }
              />
              <SwitchRow
                label="Allow Manual Submission"
                description="Permits students to submit their attempt before the countdown finishes."
                checked={form.allowManualSubmission}
                onChange={(val) =>
                  setForm((prev) => ({ ...prev, allowManualSubmission: val }))
                }
              />
              <SwitchRow
                label="Auto-Submit on Timer Expiry"
                description="Automatically finalizes and scores the attempt when remaining time reaches 00:00."
                checked={form.autoSubmitOnExpiry}
                onChange={(val) =>
                  setForm((prev) => ({ ...prev, autoSubmitOnExpiry: val }))
                }
              />
            </div>
          </section>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl border border-[#EEE5FB] bg-white px-4 py-2 text-sm font-semibold text-[#625D70] hover:bg-[#FBF9FF] hover:text-[#171426]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Reset Defaults</span>
            </button>

            <button
              type="submit"
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl bg-[#6418C8] px-6 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#301064]"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>Save Quiz Settings</span>
            </button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}
