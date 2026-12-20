import { GraduationCap } from 'lucide-react';

interface BrandLogoProps {
  inverted?: boolean;
}

export function BrandLogo({ inverted = false }: BrandLogoProps) {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <span
        className={`inline-flex h-9 w-9 items-center justify-center rounded-xl transition-transform duration-200 ${
          inverted
            ? 'bg-white/15 text-white ring-1 ring-white/25'
            : 'prepamic-gradient-bg text-white shadow-[0_6px_16px_rgba(100,24,200,0.24)]'
        }`}
      >
        <GraduationCap className="h-5 w-5" aria-hidden="true" />
      </span>
      <span
        className={`font-[var(--font-display)] text-[1.15rem] font-extrabold tracking-tight ${
          inverted ? 'text-white' : 'text-[#171426]'
        }`}
      >
        PREPAMIC
      </span>
    </span>
  );
}
