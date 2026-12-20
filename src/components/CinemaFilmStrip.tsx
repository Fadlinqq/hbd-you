import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { availableMemoryFiles, availableMemoryImages } from 'virtual:public-assets';
import { CONFIG, type PhotoItem } from '../data/birthday';

const base = import.meta.env.BASE_URL.replace(/\/$/, '');

/**
 * Checks whether a configured photo path corresponds to a local memory-0X.*
 * that wasn't present at build/dev time, while still allowing external URLs or
 * Playwright preview testing (?strip=1).
 */
function resolveCandidate(photo: PhotoItem): PhotoItem | null {
  if (typeof window !== 'undefined' && window.location.search.includes('strip=1')) {
    return photo;
  }
  const match = photo.src.match(/memory-0?(\d+)\.(jpg|jpeg|jfif|png|webp)$/i);
  if (match) {
    const idx = Number(match[1]);
    if (!availableMemoryImages.includes(idx)) return null;
    const actualFile = availableMemoryFiles[idx];
    return actualFile ? { ...photo, src: `${base}/images/${actualFile}` } : photo;
  }
  return photo.src ? photo : null;
}

/**
 * Horizontal film strip driven by vertical scroll.
 * - Recalculates scroll travel distance on resize, orientation change, and image load.
 * - Hides any individual frame that fails to load (no empty gradient boxes).
 * - Skips the entire section if no photos load at all.
 */
export const CinemaFilmStrip: React.FC = () => {
  const candidates = useMemo(
    () => CONFIG.photos.map(resolveCandidate).filter((p): p is PhotoItem => p !== null),
    []
  );
  const [loadedIds, setLoadedIds] = useState<Record<string, boolean>>({});
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});

  const sectionRef = useRef<HTMLElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [travelPx, setTravelPx] = useState(0);

  const visiblePhotos = useMemo(
    () => candidates.filter((p) => !failedIds[p.id]),
    [candidates, failedIds]
  );

  const hasAnyLoaded = useMemo(
    () => visiblePhotos.some((p) => loadedIds[p.id]),
    [visiblePhotos, loadedIds]
  );

  const recalculateTravel = useCallback(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;
    const distance = Math.max(0, track.scrollWidth - viewport.clientWidth);
    setTravelPx(distance);
  }, []);

  useEffect(() => {
    recalculateTravel();

    const ro = new ResizeObserver(() => {
      recalculateTravel();
    });
    if (viewportRef.current) ro.observe(viewportRef.current);
    if (trackRef.current) ro.observe(trackRef.current);

    window.addEventListener('resize', recalculateTravel);
    window.addEventListener('orientationchange', recalculateTravel);

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', recalculateTravel);
      window.removeEventListener('orientationchange', recalculateTravel);
    };
  }, [recalculateTravel, visiblePhotos.length, hasAnyLoaded]);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });

  const x = useTransform(scrollYProgress, [0, 1], [0, -travelPx]);

  // If no candidate files exist or all failed, skip the entire section
  if (visiblePhotos.length === 0) {
    return null;
  }

  const handleLoad = (id: string) => {
    setLoadedIds((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
    requestAnimationFrame(recalculateTravel);
  };

  const handleError = (id: string) => {
    setFailedIds((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
    requestAnimationFrame(recalculateTravel);
  };

  // While images are still probing and none has loaded yet, keep layout collapsed
  // so no empty placeholder gap appears if all fail.
  const sectionHeight = hasAnyLoaded
    ? `calc(100svh + ${Math.max(420, Math.round(travelPx * 0.9))}px)`
    : '0px';

  return (
    <section
      id="film-strip"
      ref={sectionRef}
      aria-label="Potongan Momen"
      className={hasAnyLoaded ? 'relative w-full bg-[#080c12]' : 'sr-only'}
      style={hasAnyLoaded ? { height: sectionHeight } : undefined}
    >
      <div
        className={
          hasAnyLoaded
            ? 'sticky top-0 h-[100svh] w-full flex flex-col justify-center overflow-hidden cinema-safe-section'
            : ''
        }
      >
        {hasAnyLoaded && (
          <div className="w-full max-w-5xl mx-auto mb-3 sm:mb-5 flex items-baseline justify-between shrink-0">
            <h2 className="font-display text-xl sm:text-2xl text-[#e6b980] font-normal italic">
              Potongan frame
            </h2>
            <span className="text-sm text-[#7d8088]">
              {visiblePhotos.filter((p) => loadedIds[p.id]).length} bingkai
            </span>
          </div>
        )}

        <div ref={viewportRef} className="w-full overflow-hidden">
          <motion.div
            ref={trackRef}
            style={{ x }}
            className="flex items-stretch gap-5 sm:gap-7 w-max pr-10"
          >
            {visiblePhotos.map((photo) => {
              const isLoaded = Boolean(loadedIds[photo.id]);
              return (
                <figure
                  key={photo.id}
                  className={`shrink-0 flex flex-col bg-[#0e141d] border border-[#efe6da]/12 p-3 sm:p-4 transition-opacity duration-300 ${
                    isLoaded ? 'opacity-100' : 'opacity-0 w-0 p-0 border-0 overflow-hidden'
                  }`}
                  style={
                    isLoaded
                      ? { width: 'min(74vw, 310px)' }
                      : undefined
                  }
                >
                  {/* Subtle 35mm film perforation rail */}
                  <div
                    aria-hidden="true"
                    className="h-2 mb-2.5 flex justify-between opacity-30"
                  >
                    {Array.from({ length: 8 }).map((_, sIdx) => (
                      <span
                        key={sIdx}
                        className="w-2.5 h-1.5 rounded-[1px] bg-[#7d8088]"
                      />
                    ))}
                  </div>

                  <div className="w-full aspect-[4/3] sm:aspect-[4/5] max-h-[42svh] overflow-hidden bg-[#080c12]">
                    <img
                      src={photo.src}
                      alt={photo.caption}
                      loading="eager"
                      decoding="async"
                      onLoad={() => handleLoad(photo.id)}
                      onError={() => handleError(photo.id)}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <figcaption className="mt-3 text-base text-[#efe6da]/90 leading-snug">
                    {photo.caption}
                  </figcaption>
                </figure>
              );
            })}
          </motion.div>
        </div>
      </div>
    </section>
  );
};
