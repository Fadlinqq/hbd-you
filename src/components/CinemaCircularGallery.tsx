import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { availableMemoryFiles } from 'virtual:public-assets';
import { CONFIG } from '../data/birthday';
import {
  BlueDaisySticker,
  CloudSticker,
  RibbonBowSticker,
  SparkleSticker,
  WashiTape,
} from './ScrapbookTrinkets';

const base = import.meta.env.BASE_URL.replace(/\/$/, '');

export interface CircularGalleryItem {
  id: string;
  image: string;
  text: string;
  description?: string;
}

interface CinemaCircularGalleryProps {
  /** Kecepatan lengkungan busur (positif = melengkung ke bawah di tepi) */
  bend?: number;
  /** Kecepatan geser otomatis lembut (0 = mati) */
  autoScroll?: number;
}

const TAPE_COLORS = ['peach', 'butter', 'sky'] as const;

const wrapIndex = (value: number, length: number) =>
  length === 0 ? 0 : ((value % length) + length) % length;

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

/**
 * Custom Scrapbook Circular Gallery:
 * - Curved arc carousel built with pure GPU transforms (zero WebGL quirks on Android).
 * - Smooth drag/swipe with inertia, snap-to-card, direction lock (never traps vertical scroll),
 *   gentle tilt ripple on drag velocity, and soft edge fade.
 * - Tapping a side card glides it to center; tapping the center card opens a full polaroid view.
 */
export const CinemaCircularGallery: React.FC<CinemaCircularGalleryProps> = ({
  bend = 1,
  autoScroll = 0.22,
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});
  const [activeIndex, setActiveIndex] = useState(0);
  const [centerSlotState, setCenterSlotState] = useState(0);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [stageWidth, setStageWidth] = useState(390);
  const [stageHeight, setStageHeight] = useState(410);

  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const rafRef = useRef(0);
  const lastTsRef = useRef(0);
  const visibleRef = useRef(false);
  const tabHiddenRef = useRef(false);
  const isHoveredRef = useRef(false);
  const openIndexRef = useRef<number | null>(null);

  const scrollPosRef = useRef(0); // continuous card index units
  const targetPosRef = useRef(0);
  const velocityRef = useRef(0);
  const lastInputTsRef = useRef(0);
  const activeSlotRef = useRef(0);

  const dragRef = useRef<{
    id: number;
    startX: number;
    startY: number;
    startTarget: number;
    locked: 'none' | 'x' | 'y';
    moved: boolean;
    samples: { x: number; t: number }[];
    tappedSlot: number | null;
  } | null>(null);

  const items: CircularGalleryItem[] = useMemo(() => {
    const photos = CONFIG.photos ?? [];
    if (photos.length > 0) {
      return photos
        .map((photo, idx) => ({
          id: photo.id,
          image: photo.src,
          text: `Momen ${idx + 1}`,
          description: photo.caption,
        }))
        .filter((item) => !failedIds[item.id]);
    }

    const stories = CONFIG.stories ?? [];
    const list: CircularGalleryItem[] = [];
    stories.forEach((story, idx) => {
      const memIdx = story.imageIndex ?? idx + 1;
      const file = availableMemoryFiles[memIdx];
      if (!file) return;
      list.push({
        id: story.id,
        image: `${base}/images/${file}`,
        text: story.title,
        description: story.caption,
      });
    });

    return list.filter((item) => !failedIds[item.id]);
  }, [failedIds]);

  const count = items.length;

  useEffect(() => {
    openIndexRef.current = openIndex;
  }, [openIndex]);

  // Responsive card dimensions optimized for 360–412px Android phones and desktop
  const layout = useMemo(() => {
    const isCompact = stageWidth < 460;
    const isShortLandscape = stageHeight < 300;
    const maxCardH = isShortLandscape
      ? Math.max(170, stageHeight - 62)
      : Math.min(stageHeight - 86, isCompact ? 305 : 345);
    const cardW = clamp(
      Math.round(Math.min(maxCardH * 0.78, stageWidth * (isCompact ? 0.58 : 0.34))),
      150,
      275
    );
    const cardH = Math.round(cardW / 0.78);
    const spacing = Math.round(cardW * (isCompact ? 1.09 : 1.16));
    const arcDrop = isShortLandscape ? 14 : isCompact ? 34 : 46;
    return { cardW, cardH, spacing, arcDrop };
  }, [stageWidth, stageHeight]);

  // Render a fixed pool of 7 cards (or `count` when <= 2) so visible DOM nodes never swap img.src mid-glide
  const poolSlots = useMemo(() => {
    if (count === 0) return [];
    if (count <= 2) {
      return Array.from({ length: count }, (_, i) => i);
    }
    const poolSize = 7;
    const slots = new Array<number>(poolSize);
    for (let offset = -3; offset <= 3; offset += 1) {
      const slot = centerSlotState + offset;
      slots[wrapIndex(slot, poolSize)] = slot;
    }
    return slots;
  }, [centerSlotState, count]);

  const layoutRef = useRef(layout);
  const countRef = useRef(count);

  useEffect(() => {
    layoutRef.current = layout;
    countRef.current = count;
  }, [layout, count]);

  const applyCardTransforms = useCallback(() => {
    const n = countRef.current;
    if (n === 0) return;

    const { spacing, arcDrop } = layoutRef.current;
    const pos = scrollPosRef.current;
    const vel = velocityRef.current;
    const centerSlot = Math.round(pos);
    const waveAmt = prefersReducedMotion ? 0 : clamp(vel * 0.65, -7, 7);
    const poolSize = n <= 2 ? n : 7;

    for (let i = 0; i < poolSize; i += 1) {
      const el = cardRefs.current[i];
      if (!el) continue;

      let slot: number;
      if (n <= 2) {
        slot = i;
      } else {
        // Find the unique slot in [centerSlot - 3, centerSlot + 3] that maps to pool index i
        const offset = wrapIndex(i - (centerSlot - 3), poolSize) - 3;
        slot = centerSlot + offset;
      }

      const dist = slot - pos; // distance in card units
      const absDist = Math.abs(dist);
      const x = dist * spacing;

      // Circular arc curve + tangent rotation
      const normDist = dist / 2.2;
      const y = normDist * normDist * arcDrop * bend;
      const baseAngle = dist * 7.5 * bend;
      const ripple = waveAmt * Math.sin(dist * 1.4);
      const angle = clamp(baseAngle + ripple, -28, 28);

      // Gentle depth scale and opacity toward edges
      const scale = clamp(1 - absDist * 0.085, 0.72, 1.02);
      const opacity = n <= 2 ? 1 : clamp(1.18 - absDist * 0.34, 0, 1);
      const zIndex = Math.round(50 - absDist * 10);

      el.style.transform = `translate3d(calc(-50% + ${x.toFixed(2)}px), calc(-50% + ${y.toFixed(2)}px), 0) rotate(${angle.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      el.style.opacity = opacity.toFixed(3);
      el.style.zIndex = String(zIndex);
      el.style.pointerEvents = opacity > 0.12 ? 'auto' : 'none';
      el.dataset.slot = String(slot);
      el.dataset.itemIndex = String(wrapIndex(slot, n));
    }
  }, [bend, prefersReducedMotion]);

  const startLoop = useCallback(() => {
    if (rafRef.current) return;

    const tick = (now: number) => {
      if (!visibleRef.current || tabHiddenRef.current || countRef.current === 0) {
        rafRef.current = 0;
        lastTsRef.current = 0;
        return;
      }

      const dt = lastTsRef.current
        ? clamp((now - lastTsRef.current) / 1000, 0.001, 0.05)
        : 1 / 60;
      lastTsRef.current = now;

      const isDragging = dragRef.current?.locked === 'x';
      const isIdle = now - lastInputTsRef.current > 2400;
      const canAutoScroll =
        !prefersReducedMotion &&
        autoScroll !== 0 &&
        countRef.current > 1 &&
        !isDragging &&
        !isHoveredRef.current &&
        openIndexRef.current === null &&
        isIdle;

      if (canAutoScroll) {
        targetPosRef.current += autoScroll * dt;
      }

      const prevPos = scrollPosRef.current;
      const follow = prefersReducedMotion ? 1 : 1 - Math.exp(-dt * (isDragging ? 20 : 8.5));
      const diff = targetPosRef.current - prevPos;

      if (Math.abs(diff) < 0.0008 && !canAutoScroll) {
        scrollPosRef.current = targetPosRef.current;
      } else {
        scrollPosRef.current = prevPos + diff * follow;
      }

      const instVel = (scrollPosRef.current - prevPos) / dt;
      velocityRef.current += (instVel - velocityRef.current) * (1 - Math.exp(-dt * 12));
      if (Math.abs(velocityRef.current) < 0.01) velocityRef.current = 0;

      const nextSlot = Math.round(scrollPosRef.current);
      if (nextSlot !== activeSlotRef.current) {
        activeSlotRef.current = nextSlot;
        setCenterSlotState(nextSlot);
        setActiveIndex(wrapIndex(nextSlot, countRef.current));
      }

      applyCardTransforms();

      const stillMoving =
        canAutoScroll ||
        isDragging ||
        Math.abs(targetPosRef.current - scrollPosRef.current) >= 0.0008 ||
        Math.abs(velocityRef.current) >= 0.01;

      if (stillMoving) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = 0;
        lastTsRef.current = 0;
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [applyCardTransforms, autoScroll, prefersReducedMotion]);

  // Measure container size on resize / orientation change
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      setStageWidth(Math.max(280, Math.round(rect.width)));
      setStageHeight(Math.max(220, Math.round(rect.height)));
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Re-apply transforms whenever layout, item count, or recycled slot changes
  useEffect(() => {
    applyCardTransforms();
  }, [applyCardTransforms, layout, count, activeIndex, centerSlotState]);

  // Pause animation loop off-screen or when tab is hidden
  useEffect(() => {
    const sec = sectionRef.current;
    if (!sec) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.isIntersecting;
        if (entry.isIntersecting) {
          lastTsRef.current = 0;
          startLoop();
        }
      },
      { threshold: 0.1 }
    );
    io.observe(sec);

    const onVisibility = () => {
      tabHiddenRef.current = document.hidden;
      if (!document.hidden && visibleRef.current) {
        lastTsRef.current = 0;
        startLoop();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    };
  }, [startLoop]);

  const stepBy = useCallback(
    (delta: number) => {
      if (count === 0) return;
      lastInputTsRef.current = performance.now();
      targetPosRef.current = Math.round(targetPosRef.current) + delta;
      startLoop();
    },
    [count, startLoop]
  );

  const jumpToSlot = useCallback(
    (slot: number) => {
      lastInputTsRef.current = performance.now();
      targetPosRef.current = slot;
      startLoop();
    },
    [startLoop]
  );

  const jumpToItemIndex = useCallback(
    (idx: number) => {
      if (count === 0) return;
      const cur = Math.round(targetPosRef.current);
      const curWrapped = wrapIndex(cur, count);
      let delta = idx - curWrapped;
      if (delta > count / 2) delta -= count;
      if (delta < -count / 2) delta += count;
      stepBy(delta);
    },
    [count, stepBy]
  );

  // Close lightbox on Escape & navigate with arrows while open
  useEffect(() => {
    if (openIndex === null) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenIndex(null);
      } else if (e.key === 'ArrowRight') {
        setOpenIndex((prev) => (prev === null ? null : wrapIndex(prev + 1, count)));
      } else if (e.key === 'ArrowLeft') {
        setOpenIndex((prev) => (prev === null ? null : wrapIndex(prev - 1, count)));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [openIndex, count]);

  if (count === 0) return null;

  const safeActive = wrapIndex(activeIndex, count);
  const openedItem = openIndex !== null ? items[wrapIndex(openIndex, count)] : null;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || (e.target as HTMLElement).closest('button[data-nav]')) return;
    const cardEl = (e.target as HTMLElement).closest('[data-slot]') as HTMLElement | null;
    const tappedSlot = cardEl?.dataset.slot ? Number(cardEl.dataset.slot) : null;

    dragRef.current = {
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startTarget: targetPosRef.current,
      locked: 'none',
      moved: false,
      samples: [{ x: e.clientX, t: performance.now() }],
      tappedSlot,
    };
    lastInputTsRef.current = performance.now();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.id !== e.pointerId) return;

    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;

    if (drag.locked === 'none') {
      if (Math.hypot(dx, dy) < 7) return;
      if (Math.abs(dy) > Math.abs(dx) * 1.1 && e.pointerType !== 'mouse') {
        drag.locked = 'y';
        dragRef.current = null;
        return;
      }
      drag.locked = 'x';
      drag.moved = true;
      e.currentTarget.setPointerCapture?.(e.pointerId);
    }

    if (drag.locked === 'x') {
      const deltaCards = -dx / Math.max(120, layout.spacing * 0.92);
      targetPosRef.current = drag.startTarget + deltaCards;
      drag.samples.push({ x: e.clientX, t: performance.now() });
      if (drag.samples.length > 6) drag.samples.shift();
      lastInputTsRef.current = performance.now();
      startLoop();
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.id !== e.pointerId) return;
    dragRef.current = null;

    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    if (drag.moved && drag.locked === 'x') {
      // Gentle fling momentum then snap to nearest card
      const first = drag.samples[0];
      const last = drag.samples[drag.samples.length - 1];
      const dtMs = Math.max(16, last.t - first.t);
      const pxPerSec = ((last.x - first.x) / dtMs) * 1000;
      const momentumCards = (-pxPerSec / Math.max(140, layout.spacing)) * 0.16;
      targetPosRef.current = Math.round(targetPosRef.current + clamp(momentumCards, -1.6, 1.6));
      lastInputTsRef.current = performance.now();
      startLoop();
      return;
    }

    // Tap behavior: side card glides to center; center card opens full polaroid lightbox
    if (drag.tappedSlot !== null) {
      const currentSlot = Math.round(targetPosRef.current);
      if (drag.tappedSlot === currentSlot) {
        setOpenIndex(wrapIndex(drag.tappedSlot, count));
      } else {
        jumpToSlot(drag.tappedSlot);
      }
    }
  };

  const handlePointerCancel = () => {
    if (dragRef.current?.moved) {
      targetPosRef.current = Math.round(targetPosRef.current);
      startLoop();
    }
    dragRef.current = null;
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    // Only respond to horizontal trackpad/wheel swipes so vertical page scroll stays native
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 4) return;
    lastInputTsRef.current = performance.now();
    targetPosRef.current += e.deltaX / Math.max(180, layout.spacing * 1.1);
    startLoop();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stepBy(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      stepBy(1);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setOpenIndex(safeActive);
    }
  };

  return (
    <section
      id="story-player"
      ref={sectionRef}
      aria-label="Galeri kenangan"
      className="relative w-full min-h-[100svh] flex flex-col items-center justify-center cinema-safe-section bg-sky-stripes border-t-2 border-[#1B365D] overflow-hidden px-0"
    >
      {/* Cute scrapbook header */}
      <div className="relative z-20 text-center px-5 mb-2 sm:mb-4">
        <div className="inline-flex items-center justify-center gap-2 mb-1">
          <RibbonBowSticker className="w-9 h-7" rotate={-8} />
          <span className="font-hand text-2xl font-bold text-[#1B365D]">
            Galeri kenangan
          </span>
        </div>
        <h2 className="font-display text-[clamp(1.65rem,5.2vw,2.4rem)] italic font-medium text-[#1B365D] leading-tight">
          Potret yang tersimpan
        </h2>
        <p className="mt-1 text-base text-[#436288]">
          Geser melengkung · ketuk foto tengah untuk membuka
        </p>
      </div>

      {/* Decorative stickers floating behind the arc */}
      <div className="relative w-full max-w-5xl mx-auto">
        <CloudSticker
          className="hidden sm:block absolute -top-6 left-6 w-20 h-14 z-10 pointer-events-none"
          rotate={-6}
        />
        <BlueDaisySticker
          className="hidden sm:block absolute bottom-8 left-10 w-14 h-14 z-10 pointer-events-none"
          rotate={-12}
        />
        <SparkleSticker
          className="hidden sm:block absolute -top-4 right-10 w-11 h-11 z-10 pointer-events-none"
          rotate={12}
        />

        {/* Circular Arc Stage */}
        <div
          ref={stageRef}
          tabIndex={0}
          role="region"
          aria-roledescription="carousel"
          aria-label="Galeri foto melengkung"
          onKeyDown={handleKeyDown}
          onWheel={handleWheel}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          onPointerEnter={() => {
            isHoveredRef.current = true;
          }}
          onPointerLeave={() => {
            isHoveredRef.current = false;
            startLoop();
          }}
          className="relative w-full touch-pan-y overscroll-x-contain select-none cursor-grab active:cursor-grabbing overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-[#1B365D] focus-visible:ring-offset-4 focus-visible:ring-offset-[#CFEBFF]"
          style={{
            height: 'clamp(340px, 52svh, 450px)',
            maskImage:
              'linear-gradient(to right, transparent 0%, black 9%, black 91%, transparent 100%)',
            WebkitMaskImage:
              'linear-gradient(to right, transparent 0%, black 9%, black 91%, transparent 100%)',
          }}
        >
          {poolSlots.map((slot, poolIdx) => {
            const itemIdx = wrapIndex(slot, count);
            const item = items[itemIdx];
            const tapeColor = TAPE_COLORS[itemIdx % TAPE_COLORS.length];

            return (
              <div
                key={`slot-pool-${poolIdx}`}
                ref={(el) => {
                  cardRefs.current[poolIdx] = el;
                }}
                data-slot={slot}
                data-item-index={itemIdx}
                className="absolute left-1/2 top-[47%] will-change-transform cursor-pointer"
                style={{
                  width: `${layout.cardW}px`,
                }}
              >
                {/* Clean photo-only scrapbook frame */}
                <div className="relative bg-[#FDFBF6] border-2 border-[#1B365D] rounded-xl p-2 shadow-[5px_5px_0_#1B365D]">
                  <WashiTape
                    color={tapeColor}
                    className="absolute -top-2.5 left-1/2 -translate-x-1/2 scale-75 -rotate-2 z-10 pointer-events-none"
                  />

                  <div
                    className="relative w-full overflow-hidden rounded-lg border border-[#1B365D]/30 bg-[#CFEBFF]"
                    style={{ height: `${Math.round(layout.cardH * 0.88)}px` }}
                  >
                    <img
                      src={item.image}
                      alt={item.text}
                      draggable={false}
                      loading="eager"
                      decoding="async"
                      onError={() =>
                        setFailedIds((prev) =>
                          prev[item.id] ? prev : { ...prev, [item.id]: true }
                        )
                      }
                      className="w-full h-full object-cover pointer-events-none"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom controls (photo-only, min 48px touch targets for Android) */}
      <div className="relative z-20 w-full max-w-md mx-auto px-5 mt-1 flex flex-col items-center gap-3">
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            id="btn-gallery-prev"
            onClick={() => stepBy(-1)}
            aria-label="Foto sebelumnya"
            className="w-12 h-12 min-w-[48px] min-h-[48px] rounded-full border-2 border-[#1B365D] bg-[#FDFBF6] text-[#1B365D] shadow-[3px_3px_0_#1B365D] hover:bg-[#CFEBFF] active:translate-y-0.5 transition-transform flex items-center justify-center cursor-pointer"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>

          <button
            type="button"
            id="btn-gallery-open"
            onClick={() => setOpenIndex(safeActive)}
            className="min-h-[48px] px-5 rounded-full border-2 border-[#1B365D] bg-[#F9E8A2] text-[#1B365D] font-semibold text-base shadow-[3px_3px_0_#1B365D] hover:-translate-y-0.5 active:translate-y-0.5 transition-transform inline-flex items-center gap-2 cursor-pointer"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M15 3h6v6" />
              <path d="M9 21H3v-6" />
              <path d="m21 3-7 7" />
              <path d="m3 21 7-7" />
            </svg>
            <span>Lihat foto</span>
          </button>

          <button
            type="button"
            id="btn-gallery-next"
            onClick={() => stepBy(1)}
            aria-label="Foto berikutnya"
            className="w-12 h-12 min-w-[48px] min-h-[48px] rounded-full border-2 border-[#1B365D] bg-[#FDFBF6] text-[#1B365D] shadow-[3px_3px_0_#1B365D] hover:bg-[#CFEBFF] active:translate-y-0.5 transition-transform flex items-center justify-center cursor-pointer"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        </div>

        {/* Dot indicators */}
        <div className="flex items-center justify-center gap-2 pt-0.5" role="tablist" aria-label="Pilih foto">
          {items.map((item, idx) => {
            const isActive = idx === safeActive;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Pilih foto ${idx + 1}: ${item.text}`}
                onClick={() => jumpToItemIndex(idx)}
                className={`h-2.5 rounded-full border border-[#1B365D] transition-all duration-200 cursor-pointer ${
                  isActive ? 'w-7 bg-[#619DC6]' : 'w-2.5 bg-[#FDFBF6] hover:bg-[#CFEBFF]'
                }`}
              />
            );
          })}
        </div>
      </div>

      {/* Full Polaroid Lightbox Modal */}
      <AnimatePresence>
        {openedItem && (
          <motion.div
            key="gallery-lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={() => setOpenIndex(null)}
            role="dialog"
            aria-modal="true"
            aria-label={openedItem.text}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1B365D]/70 backdrop-blur-sm"
            style={{
              paddingTop: 'calc(env(safe-area-inset-top, 0px) + 16px)',
              paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 16px)',
            }}
          >
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.92, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 8 }}
              transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md bg-[#FDFBF6] border-2 border-[#1B365D] rounded-2xl p-3 pb-4 shadow-[8px_8px_0_#1B365D]"
            >
              <WashiTape
                color="peach"
                className="absolute -top-3 left-6 -rotate-3 pointer-events-none"
              />

              <button
                type="button"
                id="btn-gallery-close"
                onClick={() => setOpenIndex(null)}
                aria-label="Tutup foto"
                className="absolute -top-4 -right-3 w-12 h-12 min-w-[48px] min-h-[48px] rounded-full border-2 border-[#1B365D] bg-[#F4BAA3] text-[#1B365D] shadow-[3px_3px_0_#1B365D] flex items-center justify-center cursor-pointer hover:-translate-y-0.5 transition-transform z-20"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </svg>
              </button>

              <div className="relative w-full max-h-[66svh] overflow-hidden rounded-xl border-2 border-[#1B365D]/20 bg-[#CFEBFF] flex items-center justify-center">
                <img
                  src={openedItem.image}
                  alt={openedItem.text}
                  className="w-full h-full max-h-[66svh] object-contain"
                />
              </div>

              <div className="mt-3 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setOpenIndex((prev) =>
                      prev === null ? null : wrapIndex(prev - 1, count)
                    )
                  }
                  aria-label="Foto sebelumnya"
                  className="min-h-[48px] px-4 rounded-full border-2 border-[#1B365D] bg-[#CFEBFF] text-[#1B365D] font-semibold text-base shadow-[2px_2px_0_#1B365D] active:translate-y-0.5 cursor-pointer"
                >
                  Sebelumnya
                </button>
                <span className="text-sm font-semibold text-[#436288] tabular-nums">
                  {wrapIndex(openIndex ?? 0, count) + 1} / {count}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setOpenIndex((prev) =>
                      prev === null ? null : wrapIndex(prev + 1, count)
                    )
                  }
                  aria-label="Foto berikutnya"
                  className="min-h-[48px] px-4 rounded-full border-2 border-[#1B365D] bg-[#F9E8A2] text-[#1B365D] font-semibold text-base shadow-[2px_2px_0_#1B365D] active:translate-y-0.5 cursor-pointer"
                >
                  Berikutnya
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
