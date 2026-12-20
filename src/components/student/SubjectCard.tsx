import {
  ArrowRight,
  Atom,
  BookText,
  Brain,
  Cpu,
  Dna,
  FlaskConical,
  Languages,
  Sigma,
} from 'lucide-react';
import type { Subject, SubjectIconKey } from '../../types/student';

interface SubjectCardProps {
  subject: Subject;
  onExplore: (subject: Subject) => void;
}

const iconStyles: Record<
  SubjectIconKey,
  { bg: string; text: string }
> = {
  atom: { bg: 'bg-[#F4EAFF]', text: 'text-[#6418C8]' },
  flask: { bg: 'bg-[#FDECF9]', text: 'text-[#C22B9D]' },
  sigma: { bg: 'bg-[#EAF3FE]', text: 'text-[#2877DF]' },
  dna: { bg: 'bg-[#F4EAFF]', text: 'text-[#301064]' },
  cpu: { bg: 'bg-[#EAF3FE]', text: 'text-[#2877DF]' },
  languages: { bg: 'bg-[#FDECF9]', text: 'text-[#C22B9D]' },
  'book-text': { bg: 'bg-[#F4EAFF]', text: 'text-[#6418C8]' },
  brain: { bg: 'bg-[#F4EAFF]', text: 'text-[#301064]' },
};

function SubjectGlyph({
  icon,
  className,
}: {
  icon: SubjectIconKey;
  className: string;
}) {
  switch (icon) {
    case 'atom':
      return <Atom className={className} aria-hidden="true" />;
    case 'flask':
      return <FlaskConical className={className} aria-hidden="true" />;
    case 'sigma':
      return <Sigma className={className} aria-hidden="true" />;
    case 'dna':
      return <Dna className={className} aria-hidden="true" />;
    case 'cpu':
      return <Cpu className={className} aria-hidden="true" />;
    case 'languages':
      return <Languages className={className} aria-hidden="true" />;
    case 'book-text':
      return <BookText className={className} aria-hidden="true" />;
    case 'brain':
      return <Brain className={className} aria-hidden="true" />;
  }
}

export function SubjectCard({ subject, onExplore }: SubjectCardProps) {
  const style = iconStyles[subject.icon];
  const progress = Math.round(
    (subject.practicedCount / Math.max(1, subject.questionCount)) * 100
  );

  return (
    <article className="group flex h-full flex-col rounded-2xl border border-[#EEE5FB] bg-white p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D4BEF6] hover:shadow-[0_14px_32px_rgba(48,16,100,0.06)]">
      <div className="flex items-start justify-between gap-3">
        <span
          className={`inline-flex h-11 w-11 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${style.bg} ${style.text}`}
        >
          <SubjectGlyph icon={subject.icon} className="h-5 w-5" />
        </span>
        <span className="text-xs font-semibold text-[#6418C8] tabular-nums">
          {progress}% practiced
        </span>
      </div>

      <h3 className="mt-4 font-[var(--font-display)] text-lg font-bold tracking-tight text-[#171426]">
        {subject.name}
      </h3>

      <p className="mt-1.5 text-sm leading-relaxed text-[#625D70]">
        {subject.description}
      </p>

      <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[#F4EAFF]">
        <div
          className="h-full rounded-full prepamic-gradient-bg"
          style={{ width: `${Math.min(100, progress)}%` }}
        />
      </div>

      <div className="mt-3 flex items-center gap-2 text-xs font-medium text-[#625D70] tabular-nums">
        <span>{subject.chapterCount} chapters</span>
        <span aria-hidden="true">·</span>
        <span>{subject.questionCount} questions</span>
      </div>

      <div className="mt-auto pt-5">
        <button
          type="button"
          onClick={() => onExplore(subject)}
          className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 text-sm font-semibold text-[#6418C8] whitespace-nowrap transition-colors hover:text-[#301064]"
        >
          <span>Explore Chapters</span>
          <ArrowRight
            className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
            aria-hidden="true"
          />
        </button>
      </div>
    </article>
  );
}
