import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  Landmark,
} from 'lucide-react';
import type { Category, CategoryThemeKey } from '../../types/student';

interface CategoryCardProps {
  category: Category;
  onPractice: (category: Category) => void;
  compact?: boolean;
}

const themeMap: Record<
  CategoryThemeKey,
  { iconBg: string; iconText: string; hoverBorder: string; action: string }
> = {
  purple: {
    iconBg: 'bg-[#F4EAFF]',
    iconText: 'text-[#6418C8]',
    hoverBorder: 'hover:border-[#D3B7F6]',
    action: 'text-[#6418C8]',
  },
  pink: {
    iconBg: 'bg-[#FDECF9]',
    iconText: 'text-[#C22B9D]',
    hoverBorder: 'hover:border-[#F5B9E7]',
    action: 'text-[#B42390]',
  },
  blue: {
    iconBg: 'bg-[#EAF3FE]',
    iconText: 'text-[#2877DF]',
    hoverBorder: 'hover:border-[#B9D6FA]',
    action: 'text-[#1F64BE]',
  },
  lavender: {
    iconBg: 'bg-[#F4EAFF]',
    iconText: 'text-[#301064]',
    hoverBorder: 'hover:border-[#CBB0F2]',
    action: 'text-[#301064]',
  },
};

function CategoryGlyph({
  icon,
  className,
}: {
  icon: Category['icon'];
  className: string;
}) {
  switch (icon) {
    case 'graduation-cap':
      return <GraduationCap className={className} aria-hidden="true" />;
    case 'book-open':
      return <BookOpen className={className} aria-hidden="true" />;
    case 'university':
      return <Landmark className={className} aria-hidden="true" />;
    case 'check-circle':
      return <CheckCircle2 className={className} aria-hidden="true" />;
  }
}

export function CategoryCard({
  category,
  onPractice,
  compact = false,
}: CategoryCardProps) {
  const style = themeMap[category.theme];

  return (
    <article
      className={`group flex h-full flex-col rounded-2xl border border-[#EEE5FB] bg-white ${
        compact ? 'p-5' : 'p-6'
      } transition-all duration-200 ${style.hoverBorder} hover:-translate-y-0.5 hover:shadow-[0_14px_32px_rgba(48,16,100,0.06)]`}
    >
      <div className="flex items-start justify-between gap-3">
        <span
          className={`inline-flex h-11 w-11 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${style.iconBg} ${style.iconText}`}
        >
          <CategoryGlyph icon={category.icon} className="h-5 w-5" />
        </span>
        <span className="text-xs font-medium text-[#625D70] whitespace-nowrap">
          {category.shortLabel}
        </span>
      </div>

      <h3 className="mt-4 font-[var(--font-display)] text-lg font-bold tracking-tight text-[#171426]">
        {category.name}
      </h3>

      <p className="mt-1.5 text-sm leading-relaxed text-[#625D70]">
        {category.description}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#625D70] tabular-nums">
        <span>{category.subjectCount} subjects</span>
        <span aria-hidden="true">·</span>
        <span>{category.chapterCount} chapters</span>
        {!compact && (
          <>
            <span aria-hidden="true">·</span>
            <span>{category.questionCount.toLocaleString()} MCQs</span>
          </>
        )}
      </div>

      <div className="mt-auto pt-5">
        <button
          type="button"
          onClick={() => onPractice(category)}
          className={`inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 text-sm font-semibold whitespace-nowrap transition-opacity hover:opacity-80 ${style.action}`}
        >
          <span>{compact ? 'Explore' : `Practice ${category.name}`}</span>
          <ArrowRight
            className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
            aria-hidden="true"
          />
        </button>
      </div>
    </article>
  );
}
