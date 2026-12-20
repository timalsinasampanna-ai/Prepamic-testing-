import { CheckCircle2, Clock, FileEdit, MinusCircle } from 'lucide-react';

export function AdminStatusText({
  status,
}: {
  status: 'active' | 'inactive' | 'draft' | 'Active' | 'Inactive' | 'Submitted' | 'Timed Out';
}) {
  const normalized = status.toLowerCase();

  if (normalized === 'active' || normalized === 'submitted') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] whitespace-nowrap">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{status.charAt(0).toUpperCase() + status.slice(1)}</span>
      </span>
    );
  }

  if (normalized === 'draft') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B45309] whitespace-nowrap">
        <FileEdit className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Draft</span>
      </span>
    );
  }

  if (normalized === 'timed out') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B45309] whitespace-nowrap">
        <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Timed Out</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#625D70] whitespace-nowrap">
      <MinusCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>Inactive</span>
    </span>
  );
}
