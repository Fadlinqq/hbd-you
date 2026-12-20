import React, { Suspense, lazy, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CONFIG } from '../data/birthday';
import {
  BlueDaisySticker,
  RibbonBowSticker,
  SparkleSticker,
  WashiTape,
} from './ScrapbookTrinkets';

const LazyRoseBouquet3D = lazy(() =>
  import('./RoseBouquet3D').then((m) => ({ default: m.RoseBouquet3D }))
);

/**
 * Sky-Blue Flower Shop 3D Rose section:
 * Model & Three.js bundle are NOT loaded until the user presses "Buka".
 * Includes hidden ribbon note card & cute floral trinkets.
 */
export const CinemaRoses: React.FC = () => {
  const [isOpened, setIsOpened] = useState(false);
  const [showRibbonNote, setShowRibbonNote] = useState(false);
  const prefersReducedMotion = Boolean(useReducedMotion());

  const handleClose = () => {
    setShowRibbonNote(false);
    setIsOpened(false);
  };

  return (
    <section
      id="roses"
      aria-label="Buket mawar"
      className="relative w-full min-h-[100svh] flex flex-col items-center justify-center cinema-safe-section bg-sky-stripes border-t-2 border-[#1B365D] overflow-hidden"
    >
      <div className="relative z-10 w-full max-w-xl mx-auto flex flex-col items-center text-center">
        {!isOpened ? (
          <div className="relative w-full max-w-md bg-[#F4F0E2] border-2 border-[#1B365D] rounded-2xl px-6 py-8 sm:px-8 sm:py-10 shadow-[6px_6px_0_#1B365D] flex flex-col items-center">
            <WashiTape color="peach" className="absolute -top-3 left-6 -rotate-4" />
            <RibbonBowSticker
              className="absolute -top-6 -right-3 w-16 h-14"
              rotate={12}
            />
            <BlueDaisySticker
              className="absolute -bottom-5 -left-4 w-12 h-12"
              rotate={-10}
            />

            <span className="font-hand text-xl font-bold bg-[#F4BAA3] border border-[#1B365D] rounded-full px-4 py-0.5 text-[#1B365D] mb-3">
              hadiah spesial
            </span>
            <h2 className="font-display text-[clamp(1.65rem,6vw,2.5rem)] font-semibold text-[#1B365D] leading-tight mb-3">
              Satu hal terakhir untuk {CONFIG.name}
            </h2>
            <p className="text-base text-[#1B365D]/80 leading-relaxed mb-7">
              Sebuah buket mawar merah 3D yang tidak akan layu, baru akan dimuat saat kamu membukanya.
            </p>
            <button
              type="button"
              id="btn-buka-mawar"
              onClick={() => setIsOpened(true)}
              className="inline-flex items-center justify-center min-h-[48px] min-w-[152px] px-9 py-3 rounded-full border-2 border-[#1B365D] bg-[#F4BAA3] text-[#1B365D] text-base font-semibold shadow-[3px_3px_0_#1B365D] hover:-translate-y-0.5 transition-transform cursor-pointer"
            >
              Buka
            </button>
          </div>
        ) : (
          <div className="relative w-full bg-[#FDFBF6] border-2 border-[#1B365D] rounded-2xl p-4 sm:p-6 shadow-[6px_6px_0_#1B365D] flex flex-col items-center">
            <WashiTape color="sky" className="absolute -top-3 left-6 -rotate-4" />
            <SparkleSticker
              className="hidden sm:block absolute -top-6 -right-5 w-12 h-12"
              rotate={10}
            />

            <h2 className="font-display italic text-[clamp(1.4rem,4.8vw,2.2rem)] font-semibold text-[#1B365D] mb-0.5">
              Mawar untuk {CONFIG.name}
            </h2>
            <p className="text-base text-[#436288] mb-3">
              Geser untuk memutar sudut pandang
            </p>

            <div
              className="w-full rounded-xl overflow-hidden border-2 border-[#1B365D] bg-[radial-gradient(circle_at_50%_40%,#FDFBF6_0%,#CFEBFF_65%,#A6C8E2_100%)]"
              style={{ height: 'var(--rose-canvas-h)' }}
            >
              <Suspense
                fallback={
                  <div className="w-full h-full flex items-center justify-center">
                    <p className="font-display italic text-lg text-[#1B365D]">
                      Memuat tampilan 3D...
                    </p>
                  </div>
                }
              >
                <LazyRoseBouquet3D className="w-full h-full" />
              </Suspense>
            </div>

            <AnimatePresence initial={false}>
              {showRibbonNote && CONFIG.roseNote && (
                <motion.div
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ duration: 0.35, ease: 'easeOut' }}
                  className="mt-3 w-full max-w-md rounded-xl border-2 border-dashed border-[#619DC6] bg-[#F4F0E2] px-4 py-3 text-center"
                >
                  <p className="font-hand text-xl sm:text-2xl font-bold text-[#1B365D] leading-snug">
                    “{CONFIG.roseNote}”
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="mt-3 sm:mt-5 flex flex-wrap items-center justify-center gap-3">
              {CONFIG.roseNote && (
                <button
                  type="button"
                  id="btn-ribbon-note"
                  onClick={() => setShowRibbonNote((prev) => !prev)}
                  aria-expanded={showRibbonNote}
                  className="inline-flex items-center justify-center min-h-[48px] px-6 py-2.5 rounded-full border-2 border-[#1B365D] bg-[#F4BAA3] text-[#1B365D] text-base font-semibold shadow-[2px_2px_0_#1B365D] hover:bg-[#F9E8A2] transition-colors cursor-pointer"
                >
                  {showRibbonNote ? 'Sembunyikan catatan' : 'Baca catatan di pita'}
                </button>
              )}

              <button
                type="button"
                id="btn-tutup-mawar"
                onClick={handleClose}
                className="inline-flex items-center justify-center min-h-[48px] min-w-[112px] px-6 py-2.5 rounded-full border-2 border-[#1B365D] bg-[#CFEBFF] text-[#1B365D] text-base font-semibold shadow-[2px_2px_0_#1B365D] hover:bg-[#A6C8E2] transition-colors cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
