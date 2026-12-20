import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string | number;
  helperText?: string;
  icon: LucideIcon;
  tone?: 'purple' | 'pink' | 'blue' | 'dark';
  progress?: number;
}

const toneStyles = {
  purple: {
    bg: 'bg-[#F4EAFF]',
    text: 'text-[#6418C8]',
    bar: 'bg-[#6418C8]',
  },
  pink: {
    bg: 'bg-[#FDECF9]',
    text: 'text-[#C22B9D]',
    bar: 'bg-[#EC54C7]',
  },
  blue: {
    bg: 'bg-[#EAF3FE]',
    text: 'text-[#2877DF]',
    bar: 'bg-[#2877DF]',
  },
  dark: {
    bg: 'bg-[#F4EAFF]',
    text: 'text-[#301064]',
    bar: 'bg-[#301064]',
  },
};

export function StatCard({
  label,
  value,
  helperText,
  icon: Icon,
  tone = 'purple',
  progress,
}: StatCardProps) {
  const style = toneStyles[tone];

  return (
    <div className="flex flex-col rounded-2xl border border-[#EEE5FB] bg-white p-5 transition-all duration-200 hover:border-[#D4BEF6] hover:shadow-[0_10px_28px_rgba(48,16,100,0.05)]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[#625D70]">{label}</p>
          <p className="mt-2 font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-[#171426] tabular-nums sm:text-[1.75rem]">
            {value}
          </p>
        </div>
        <span
          className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${style.bg} ${style.text}`}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
      </div>

      {typeof progress === 'number' && (
        <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[#F4EAFF]">
          <div
            className={`h-full rounded-full ${style.bar}`}
            style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
          />
        </div>
      )}

      {helperText && (
        <p className="mt-2.5 text-xs text-[#625D70]">{helperText}</p>
      )}
    </div>
  );
}
