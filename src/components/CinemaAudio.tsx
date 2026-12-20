import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

interface CinemaWaveformPlayerProps {
  visible: boolean;
  isPlaying: boolean;
  progress: number;
  currentTime: number;
  duration: number;
  hasRealTrack: boolean;
  onTogglePlay: () => void;
  onSeek: (ratio: number) => void;
}

const WAVEFORM_BARS = [
  0.34, 0.56, 0.82, 0.48, 0.94, 0.68, 0.42, 0.76,
  0.96, 0.62, 0.38, 0.84, 0.72, 0.45, 0.9, 0.54,
  0.66, 0.88, 0.4, 0.74, 0.58, 0.8, 0.46, 0.36,
];

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Custom scrubbable Waveform Player:
 * - Appears expanded briefly (~3s) after "Putar" is pressed.
 * - Morphs and shrinks smoothly into just its circular logo button (48x48px).
 * - Tapping the circular logo expands the waveform scrubber again anytime.
 */
export const CinemaWaveformPlayer: React.FC<CinemaWaveformPlayerProps> = ({
  visible,
  isPlaying,
  progress,
  currentTime,
  duration,
  hasRealTrack,
  onTogglePlay,
  onSeek,
}) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const [isScrubbing, setIsScrubbing] = useState(false);
  const collapseTimerRef = useRef<number | null>(null);
  const waveRef = useRef<HTMLDivElement | null>(null);

  const clearCollapseTimer = useCallback(() => {
    if (collapseTimerRef.current !== null) {
      window.clearTimeout(collapseTimerRef.current);
      collapseTimerRef.current = null;
    }
  }, []);

  const scheduleAutoCollapse = useCallback(
    (delayMs = 3000) => {
      clearCollapseTimer();
      collapseTimerRef.current = window.setTimeout(() => {
        setIsExpanded(false);
      }, delayMs);
    },
    [clearCollapseTimer]
  );

  // When player appears after "Putar", stay open ~3s then shrink smoothly into circular logo
  useEffect(() => {
    if (!visible) return;
    scheduleAutoCollapse(3000);
    return () => clearCollapseTimer();
  }, [visible, scheduleAutoCollapse, clearCollapseTimer]);

  const computeRatioFromClientX = (clientX: number): number => {
    const el = waveRef.current;
    if (!el) return progress;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return progress;
    return Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsScrubbing(true);
    clearCollapseTimer();
    onSeek(computeRatioFromClientX(e.clientX));
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isScrubbing) return;
    onSeek(computeRatioFromClientX(e.clientX));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isScrubbing) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsScrubbing(false);
    scheduleAutoCollapse(3000);
  };

  const handleWaveKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      onSeek(Math.min(1, progress + 0.05));
      scheduleAutoCollapse(3000);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      onSeek(Math.max(0, progress - 0.05));
      scheduleAutoCollapse(3000);
    }
  };

  const handleExpand = () => {
    setIsExpanded(true);
    scheduleAutoCollapse(4000);
  };

  const handleCollapse = () => {
    clearCollapseTimer();
    setIsExpanded(false);
  };

  if (!visible) return null;

  return (
    <div
      style={{
        bottom: 'calc(var(--bar-h) + env(safe-area-inset-bottom, 0px) + 12px)',
        right: 'calc(env(safe-area-inset-right, 0px) + 14px)',
      }}
      className="fixed z-35 flex items-center justify-end"
    >
      <motion.div
        id="waveform-player"
        role="region"
        aria-label="Pemutar audio waveform"
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{
          opacity: 1,
          scale: 1,
          width: isExpanded ? 'min(320px, calc(100vw - 28px))' : 48,
          height: 48,
        }}
        transition={{
          width: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
          opacity: { duration: 0.3 },
          scale: { duration: 0.3 },
        }}
        onPointerEnter={() => {
          if (isExpanded) clearCollapseTimer();
        }}
        onPointerLeave={() => {
          if (isExpanded && !isScrubbing) scheduleAutoCollapse(2600);
        }}
        className={`relative overflow-hidden rounded-full border-2 border-[#1B365D] bg-[#FDFBF6] shadow-[3px_3px_0_#1B365D] ${
          isPlaying ? 'ring-2 ring-[#619DC6]/50' : ''
        }`}
      >
        {isExpanded ? (
          <motion.div
            key="expanded-content"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.25, delay: 0.1 }}
            className="flex items-center gap-2 h-full w-full px-1.5"
          >
            {/* Play / Pause circular control */}
            <button
              type="button"
              id="sound-toggle"
              onClick={() => {
                onTogglePlay();
                scheduleAutoCollapse(3000);
              }}
              aria-label={isPlaying ? 'Jeda musik latar' : 'Putar musik latar'}
              aria-pressed={isPlaying}
              className="shrink-0 w-9 h-9 rounded-full border-2 border-[#1B365D] bg-[#CFEBFF] text-[#1B365D] flex items-center justify-center transition-colors hover:bg-[#A6C8E2] cursor-pointer"
            >
              {isPlaying ? (
                <svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                  <rect x="3.5" y="2.5" width="3" height="11" rx="0.8" />
                  <rect x="9.5" y="2.5" width="3" height="11" rx="0.8" />
                </svg>
              ) : (
                <svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                  <path d="M4.2 2.6v10.8l8.6-5.4-8.6-5.4z" />
                </svg>
              )}
            </button>

            {/* Scrubbable Waveform + Meta */}
            <div className="flex-1 min-w-0 flex flex-col justify-center">
              <div className="flex items-center justify-between text-[11px] leading-none mb-1">
                <span className="font-semibold text-[#1B365D] truncate">
                  {hasRealTrack ? 'Penjaga Hati' : 'Nada ambient'}
                </span>
                <span className="text-[#436288] tabular-nums ml-2 shrink-0">
                  {duration > 0 ? `${formatTime(currentTime)} / ${formatTime(duration)}` : isPlaying ? 'Aktif' : 'Jeda'}
                </span>
              </div>

              <div
                ref={waveRef}
                role="slider"
                tabIndex={0}
                aria-label="Geser posisi audio pada waveform"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(progress * 100)}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onKeyDown={handleWaveKeyDown}
                className="relative flex items-center justify-between gap-[2px] h-5 w-full cursor-pointer select-none touch-none"
              >
                {WAVEFORM_BARS.map((amp, idx) => {
                  const barRatio = (idx + 0.5) / WAVEFORM_BARS.length;
                  const isFilled = barRatio <= progress;
                  const isCurrent =
                    Math.abs(barRatio - progress) < 1 / WAVEFORM_BARS.length;
                  const pxHeight = Math.round(4 + amp * 14);

                  return (
                    <span
                      key={idx}
                      className="flex-1 rounded-full transition-colors duration-150"
                      style={{
                        height: `${pxHeight}px`,
                        backgroundColor: isCurrent
                          ? '#1B365D'
                          : isFilled
                          ? '#619DC6'
                          : 'rgba(97, 157, 198, 0.35)',
                      }}
                    />
                  );
                })}
              </div>
            </div>

            {/* Collapse into circular logo */}
            <button
              type="button"
              id="btn-collapse-audio"
              onClick={handleCollapse}
              aria-label="Perkecil pemutar musik"
              className="shrink-0 w-9 h-9 rounded-full text-[#436288] hover:text-[#1B365D] flex items-center justify-center transition-colors cursor-pointer"
            >
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="M4.5 6.5L8 10l3.5-3.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </motion.div>
        ) : (
          <motion.button
            key="collapsed-logo"
            type="button"
            id="sound-toggle"
            onClick={handleExpand}
            aria-label={isPlaying ? 'Buka pemutar musik (sedang diputar)' : 'Buka pemutar musik (jeda)'}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.25, delay: 0.15 }}
            className={`relative w-full h-full flex items-center justify-center cursor-pointer ${
              isPlaying ? 'bg-[#CFEBFF] text-[#1B365D]' : 'bg-[#FDFBF6] text-[#436288] hover:text-[#1B365D]'
            }`}
          >
            {/* Circular waveform logo */}
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <line x1="5" y1="10" x2="5" y2="14" />
              <line x1="9" y1="7" x2="9" y2="17" />
              <line x1="13" y1="5" x2="13" y2="19" />
              <line x1="17" y1="8" x2="17" y2="16" />
              <line x1="21" y1="11" x2="21" y2="13" />
            </svg>

            {isPlaying && (
              <span
                aria-hidden="true"
                className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#F4BAA3] border border-[#1B365D]"
              />
            )}
          </motion.button>
        )}
      </motion.div>
    </div>
  );
};
