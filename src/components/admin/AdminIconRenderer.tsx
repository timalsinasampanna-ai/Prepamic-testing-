import {
  Atom,
  BookOpen,
  BookText,
  Brain,
  CheckCircle2,
  Cpu,
  Dna,
  FlaskConical,
  GraduationCap,
  Landmark,
  Languages,
  Sigma,
} from 'lucide-react';
import type { CategoryIconKey } from '../../types/admin';
import type { SubjectIconKey } from '../../types/student';

export function CategoryIcon({
  icon,
  className = 'h-4 w-4',
}: {
  icon: CategoryIconKey;
  className?: string;
}) {
  switch (icon) {
    case 'graduation-cap':
      return <GraduationCap className={className} aria-hidden="true" />;
    case 'university':
      return <Landmark className={className} aria-hidden="true" />;
    case 'check-circle':
      return <CheckCircle2 className={className} aria-hidden="true" />;
    case 'book-open':
    default:
      return <BookOpen className={className} aria-hidden="true" />;
  }
}

export function SubjectIcon({
  icon,
  className = 'h-4 w-4',
}: {
  icon: SubjectIconKey;
  className?: string;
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
    case 'brain':
      return <Brain className={className} aria-hidden="true" />;
    case 'book-text':
    default:
      return <BookText className={className} aria-hidden="true" />;
  }
}
