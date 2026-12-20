import { AlertTriangle, Clock } from 'lucide-react';
import { QUIZ_CONFIG } from '../../config/quizConfig';
import { formatTime } from '../../services/timerService';

interface QuizTimerPlaceholderProps {
  remainingSeconds?: number;
  label?: string;
}

/**
 * Displays the live countdown timer with accessible warning and critical states.
 * Never shows negative values and uses icon + text labels (never color alone).
 */
export function QuizTimerPlaceholder({
  remainingSeconds,
  label,
}: QuizTimerPlaceholderProps) {
  if (typeof remainingSeconds !== 'number') {
    return (
      <div className="inline-flex items-center gap-2 rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-3.5 py-2 text-xs font-semibold text-[#301064] tabular-nums whitespace-nowrap">
        <Clock className="h-4 w-4 text-[#6418C8]" aria-hidden="true" />
        <span>{label ?? '00:00'}</span>
      </div>
    );
  }

  const safeSeconds = Math.max(0, remainingSeconds);
  const isCritical = safeSeconds <= QUIZ_CONFIG.criticalThresholdSeconds;
  const isWarning =
    !isCritical && safeSeconds <= QUIZ_CONFIG.warningThresholdSeconds;

  const styleClasses = isCritical
    ? 'border-[#FCA5A5] bg-[#FEF2F2] text-[#B91C1C]'
    : isWarning
      ? 'border-[#FCD34D] bg-[#FFFBEB] text-[#B45309]'
      : 'border-[#EEE5FB] bg-[#FBF9FF] text-[#301064]';

  const Icon = isCritical || isWarning ? AlertTriangle : Clock;

  return (
    <div
      className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold tabular-nums whitespace-nowrap transition-colors ${styleClasses}`}
      role="timer"
      aria-live={isCritical ? 'assertive' : 'off'}
      aria-label={`Time remaining ${formatTime(safeSeconds)}`}
    >
      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{formatTime(safeSeconds)}</span>
      {isCritical && <span className="hidden sm:inline font-semibold">· Low Time</span>}
    </div>
  );
}
