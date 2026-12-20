import type { LucideIcon } from 'lucide-react';

interface AdminStatCardProps {
  label: string;
  value: string | number;
  helper?: string;
  icon: LucideIcon;
  accent?: 'purple' | 'dark' | 'blue' | 'pink';
}

const ACCENT_MAP: Record<
  NonNullable<AdminStatCardProps['accent']>,
  { bg: string; fg: string }
> = {
  purple: { bg: 'bg-[#F4EAFF]', fg: 'text-[#6418C8]' },
  dark: { bg: 'bg-[#EDE9F6]', fg: 'text-[#301064]' },
  blue: { bg: 'bg-[#E8F1FD]', fg: 'text-[#2877DF]' },
  pink: { bg: 'bg-[#FCEBF7]', fg: 'text-[#C22B9D]' },
};

export function AdminStatCard({
  label,
  value,
  helper,
  icon: Icon,
  accent = 'purple',
}: AdminStatCardProps) {
  const tone = ACCENT_MAP[accent];

  return (
    <div className="flex items-start justify-between gap-4 rounded-2xl border border-[#EEE5FB] bg-white p-5">
      <div className="min-w-0">
        <p className="text-xs font-semibold text-[#625D70]">{label}</p>
        <p className="mt-2 font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-[#171426] tabular-nums">
          {value}
        </p>
        {helper && (
          <p className="mt-1 text-xs text-[#625D70] tabular-nums">{helper}</p>
        )}
      </div>
      <span
        className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tone.bg} ${tone.fg}`}
      >
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
    </div>
  );
}
