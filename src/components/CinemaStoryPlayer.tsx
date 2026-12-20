import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { availableMemoryFiles } from 'virtual:public-assets';
import { CONFIG, type StorySlide } from '../data/birthday';
import {
  CloudSticker,
  RibbonBowSticker,
  SparkleSticker,
  WashiTape,
} from './ScrapbookTrinkets';

const base = import.meta.env.BASE_URL.replace(/\/$/, '');
const SLIDE_DURATION_MS = 5500;

interface ResolvedSlide extends StorySlide {
  resolvedSrc: string | null;
}

/**
 * Maximalist Sky-Blue Scrapbook Story Player:
 * - Segmented progress bar, tap-through left/right, hold to pause.
 * - Framed like a pinned polaroid collage with cute die-cut stickers.
 */
export const CinemaStoryPlayer: React.FC = () => {
  const prefersReducedMotion = Boolean(useReducedMotion());

  const slides: ResolvedSlide[] = useMemo(() => {
    const raw = CONFIG.stories ?? [];
    return raw.map((slide) => {
      const file =
        slide.imageIndex !== undefined ? availableMemoryFiles[slide.imageIndex] : undefined;
      return {
        ...slide,
        resolvedSrc: file ? `${base}/images/${file}` : null,
      };
    });
  }, []);

  const [activeIdx, setActiveIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHolding, setIsHolding] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const sectionRef = useRef<HTMLElement | null>(null);
  const elapsedRef = useRef(0);
  const pointerDownTimeRef = useRef(0);
  const pointerDownXRef = useRef(0);

  const count = slides.length;
  const safeIdx = count > 0 ? Math.min(activeIdx, count - 1) : 0;
  const currentSlide = slides[safeIdx];

  const goToSlide = useCallback(
    (nextIndex: number) => {
      if (count === 0) return;
      const wrapped = ((nextIndex % count) + count) % count;
      elapsedRef.current = 0;
      setProgress(0);
      setActiveIdx(wrapped);
    },
    [count]
  );

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.35 }
    );
    observer.observe(el);

    const onVisibilityChange = () => setIsTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  const shouldTick =
    count > 1 &&
    isInView &&
    !isTabHidden &&
    !isPaused &&
    !isHolding &&
    !prefersReducedMotion;

  useEffect(() => {
    if (!shouldTick) return;

    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const delta = now - lastTs;
      lastTs = now;
      elapsedRef.current += delta;

      if (elapsedRef.current >= SLIDE_DURATION_MS) {
        elapsedRef.current = 0;
        setProgress(0);
        setActiveIdx((prev) => (prev + 1) % count);
        return;
      }

      setProgress(elapsedRef.current / SLIDE_DURATION_MS);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [shouldTick, count, safeIdx]);

  if (count === 0) return null;

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    pointerDownTimeRef.current = performance.now();
    pointerDownXRef.current = e.clientX;
    setIsHolding(true);
  };

  const handleStagePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isHolding) return;
    setIsHolding(false);

    const heldMs = performance.now() - pointerDownTimeRef.current;
    const movedPx = Math.abs(e.clientX - pointerDownXRef.current);

    if (heldMs < 240 && movedPx < 18) {
      const rect = e.currentTarget.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / Math.max(1, rect.width);
      if (relX < 0.35) {
        goToSlide(safeIdx - 1);
      } else {
        goToSlide(safeIdx + 1);
      }
    }
  };

  const handleStagePointerCancel = () => {
    setIsHolding(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goToSlide(safeIdx - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goToSlide(safeIdx + 1);
    } else if (e.key === ' ') {
      e.preventDefault();
      setIsPaused((prev) => !prev);
    }
  };

  const showImage =
    Boolean(currentSlide?.resolvedSrc) && !failedImages[currentSlide.id];

  return (
    <section
      id="story-player"
      ref={sectionRef}
      aria-label="Kilas cerita"
      className="relative w-full min-h-[100svh] flex flex-col items-center justify-center cinema-safe-section bg-sky-stripes border-t-2 border-[#1B365D] overflow-hidden"
    >
      <div className="relative w-full max-w-md mx-auto flex flex-col items-center">
        {/* Backing tilted card for layered collage effect */}
        <div
          aria-hidden="true"
          className="absolute inset-x-2 top-3 bottom-14 rotate-[-2deg] rounded-2xl bg-[#F9E8A2] border-2 border-[#1B365D]"
        />

        {/* Cute stickers on the frame edges */}
        <CloudSticker
          className="hidden sm:block absolute -top-6 -left-8 w-20 h-14 z-30"
          rotate={-10}
        />
        <RibbonBowSticker
          className="absolute -top-5 -right-2 sm:-right-6 w-14 h-12 z-30"
          rotate={12}
        />
        <SparkleSticker
          className="hidden sm:block absolute bottom-20 -right-8 w-11 h-11 z-30"
          rotate={-6}
        />
        <WashiTape
          color="peach"
          className="absolute -top-3 left-8 -rotate-6 z-30"
        />

        {/* Interactive Story Frame */}
        <div
          tabIndex={0}
          role="region"
          aria-roledescription="carousel"
          aria-label="Cerita tap-through"
          onKeyDown={handleKeyDown}
          onPointerDown={handleStagePointerDown}
          onPointerUp={handleStagePointerUp}
          onPointerCancel={handleStagePointerCancel}
          className="relative z-10 w-full rounded-2xl overflow-hidden border-2 border-[#1B365D] bg-[#FDFBF6] shadow-[6px_6px_0_#1B365D] select-none cursor-pointer"
          style={{ height: 'var(--story-card-h)' }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSlide.id}
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.985 }}
              transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 flex flex-col justify-end"
            >
              {showImage ? (
                <>
                  <img
                    src={currentSlide.resolvedSrc!}
                    alt={currentSlide.title}
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [currentSlide.id]: true }))
                    }
                    className="absolute inset-0 w-full h-full object-cover"
                    draggable={false}
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(27,54,93,0.45) 0%, rgba(27,54,93,0.05) 36%, rgba(27,54,93,0.86) 100%)',
                    }}
                  />
                </>
              ) : (
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-[#A6C8E2]"
                />
              )}

              {/* Bottom caption block */}
              <div className="relative z-10 p-4 sm:p-5">
                <div className="bg-[#F4F0E2]/95 border-2 border-[#1B365D] rounded-xl px-4 py-3 text-left shadow-[3px_3px_0_#1B365D]">
                  <h3 className="font-display italic text-xl sm:text-2xl text-[#1B365D] font-semibold leading-tight mb-1">
                    {currentSlide.title}
                  </h3>
                  <p className="text-base text-[#1B365D]/90 leading-snug">
                    {currentSlide.caption}
                  </p>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Top Segmented Progress Bar + Pause Control */}
          <div className="relative z-20 p-3.5 sm:p-4 flex flex-col gap-2 bg-gradient-to-b from-[#1B365D]/65 to-transparent">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              {slides.map((slide, idx) => {
                const fillPct =
                  idx < safeIdx ? 100 : idx === safeIdx ? Math.round(progress * 100) : 0;
                return (
                  <div
                    key={slide.id}
                    className="flex-1 h-[4px] rounded-full bg-[#FDFBF6]/45 overflow-hidden"
                  >
                    <div
                      className="h-full bg-[#F9E8A2] transition-none"
                      style={{ width: `${fillPct}%` }}
                    />
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between">
              <span className="font-hand text-base font-bold bg-[#FDFBF6] border border-[#1B365D] rounded-full px-2.5 py-0.5 text-[#1B365D] tabular-nums">
                {safeIdx + 1} / {count}
              </span>

              <button
                type="button"
                id="btn-story-pause"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsPaused((prev) => !prev);
                }}
                aria-label={isPaused ? 'Lanjutkan cerita' : 'Jeda cerita'}
                aria-pressed={isPaused}
                className="inline-flex items-center justify-center min-w-[48px] min-h-[48px] -mr-1 rounded-full bg-[#FDFBF6]/90 border border-[#1B365D] text-[#1B365D] hover:bg-[#F9E8A2] transition-colors cursor-pointer"
              >
                {isPaused || isHolding ? (
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                    <path d="M4.2 2.6v10.8l8.6-5.4-8.6-5.4z" />
                  </svg>
                ) : (
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                    <rect x="3.5" y="2.5" width="3" height="11" rx="0.8" />
                    <rect x="9.5" y="2.5" width="3" height="11" rx="0.8" />
                  </svg>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Accessible prev/next controls */}
        <div className="relative z-10 w-full mt-3 flex items-center justify-between gap-2 text-sm">
          <button
            type="button"
            onClick={() => goToSlide(safeIdx - 1)}
            className="inline-flex items-center justify-center min-h-[48px] px-4 rounded-full border-2 border-[#1B365D] bg-[#FDFBF6] text-[#1B365D] font-semibold shadow-[2px_2px_0_#1B365D] hover:bg-[#F9E8A2] transition-colors cursor-pointer"
          >
            Sebelumnya
          </button>
          <span className="font-hand text-base font-bold text-[#1B365D] text-center">
            ketuk / tahan
          </span>
          <button
            type="button"
            onClick={() => goToSlide(safeIdx + 1)}
            className="inline-flex items-center justify-center min-h-[48px] px-4 rounded-full border-2 border-[#1B365D] bg-[#FDFBF6] text-[#1B365D] font-semibold shadow-[2px_2px_0_#1B365D] hover:bg-[#F9E8A2] transition-colors cursor-pointer"
          >
            Berikutnya
          </button>
        </div>
      </div>
    </section>
  );
};
