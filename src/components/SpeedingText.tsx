import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

interface SpeedingTextProps {
  from: number;
  to: number;
  /** Delay before starting the speed-run (ms) */
  delayMs?: number;
  /** Total duration of the speed-run (ms) */
  durationMs?: number;
  className?: string;
}

/**
 * Speeding Text:
 * Rapidly cycles numbers from `from` to `to` with an ease-out deceleration curve
 * and dynamic vertical speed-blur while in motion, settling crisply on the final number.
 */
export const SpeedingText: React.FC<SpeedingTextProps> = ({
  from,
  to,
  delayMs = 1200,
  durationMs = 1800,
  className = '',
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [displayValue, setDisplayValue] = useState(() =>
    prefersReducedMotion ? to : from
  );
  const [speedRatio, setSpeedRatio] = useState(0); // 0 = stationary, 1 = max velocity blur
  const [runKey, setRunKey] = useState(0);
  const hasPlayedRef = useRef(false);
  const containerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (prefersReducedMotion || from === to) return;

    let rafId = 0;
    let startTime: number | null = null;
    const isInitialRun = !hasPlayedRef.current;
    const initialWait = isInitialRun ? delayMs : 80;

    const timeoutId = window.setTimeout(() => {
      hasPlayedRef.current = true;
      const step = (now: number) => {
        if (startTime === null) startTime = now;
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / durationMs);

        // Balanced quadratic ease-out so every year 2008..2026 steps visibly before settling
        const eased = 1 - Math.pow(1 - t, 2.0);
        const current = Math.round(from + (to - from) * eased);
        setDisplayValue(current);

        // Instantaneous velocity curve for speed blur (peaks early, settles to 0 at t=1)
        const velocity = t < 1 ? Math.sin(Math.min(1, t * 1.15) * Math.PI) * (1 - t * 0.65) : 0;
        setSpeedRatio(Math.max(0, velocity));

        if (t < 1) {
          rafId = requestAnimationFrame(step);
        } else {
          setDisplayValue(to);
          setSpeedRatio(0);
        }
      };

      rafId = requestAnimationFrame(step);
    }, initialWait);

    return () => {
      window.clearTimeout(timeoutId);
      cancelAnimationFrame(rafId);
    };
  }, [from, to, delayMs, durationMs, prefersReducedMotion, runKey]);

  const blurPx = speedRatio > 0.04 ? (speedRatio * 2.4).toFixed(2) : '0';
  const scaleY = speedRatio > 0.04 ? (1 + speedRatio * 0.14).toFixed(3) : '1';
  const translateY = speedRatio > 0.04 ? `${(-speedRatio * 3).toFixed(1)}px` : '0px';

  return (
    <button
      ref={containerRef}
      type="button"
      onClick={() => setRunKey((k) => k + 1)}
      aria-label={`Rentang tahun ${from} hingga ${to}, ketuk untuk memutar ulang hitungan`}
      className={`inline-flex items-center justify-center min-h-[48px] px-3 cursor-pointer select-none ${className}`}
    >
      <span
        className="inline-block tabular-nums"
        style={{
          filter: blurPx === '0' ? 'none' : `blur(${blurPx}px)`,
          transform: `translateY(${translateY}) scaleY(${scaleY})`,
          transition: speedRatio === 0 ? 'filter 180ms ease-out, transform 180ms ease-out' : 'none',
        }}
      >
        {displayValue}
      </span>
    </button>
  );
};
