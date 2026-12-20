import { useEffect, useRef, useState } from 'react';
import { computeRemainingSeconds } from '../services/timerService';

interface UseQuizTimerOptions {
  attemptId?: string;
  startTimeMs?: number;
  durationSeconds?: number;
  active: boolean;
  onExpire: () => void;
}

/**
 * Reliable, wall-clock-anchored countdown timer hook.
 * - Uses a single interval per active attempt with strict cleanup.
 * - Restores exact remaining seconds across page refreshes.
 * - Fires `onExpire` at most once when time reaches 0.
 * - Never displays negative time.
 */
export function useQuizTimer({
  attemptId,
  startTimeMs,
  durationSeconds,
  active,
  onExpire,
}: UseQuizTimerOptions): number {
  const onExpireRef = useRef(onExpire);
  const expiredAttemptIdRef = useRef<string | null>(null);

  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  const [remainingSeconds, setRemainingSeconds] = useState<number>(() => {
    if (!startTimeMs || !durationSeconds) return 0;
    return computeRemainingSeconds(startTimeMs, durationSeconds);
  });

  useEffect(() => {
    if (!active || !attemptId || !startTimeMs || !durationSeconds) {
      return;
    }

    const syncTick = () => {
      const next = computeRemainingSeconds(startTimeMs, durationSeconds);
      setRemainingSeconds(next);

      if (next <= 0 && expiredAttemptIdRef.current !== attemptId) {
        expiredAttemptIdRef.current = attemptId;
        onExpireRef.current();
        return true;
      }
      return false;
    };

    // Immediately sync on mount or attempt restore
    const expiredImmediately = syncTick();
    if (expiredImmediately) {
      return;
    }

    const intervalId = window.setInterval(() => {
      const expired = syncTick();
      if (expired) {
        window.clearInterval(intervalId);
      }
    }, 1000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [active, attemptId, startTimeMs, durationSeconds]);

  return Math.max(0, remainingSeconds);
}
