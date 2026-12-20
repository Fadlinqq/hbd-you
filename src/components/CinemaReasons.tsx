import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CONFIG } from '../data/birthday';
import {
  BlueDaisySticker,
  RibbonBowSticker,
  SparkleSticker,
  WashiTape,
} from './ScrapbookTrinkets';

const SCRAP_SWATCHES = [
  { bg: 'bg-[#FDFBF6]', tilt: '-rotate-[0.9deg]', pin: 'bg-[#619DC6]' },
  { bg: 'bg-[#CFEBFF]', tilt: 'rotate-[0.8deg]', pin: 'bg-[#F4BAA3]' },
  { bg: 'bg-[#F9E8A2]', tilt: '-rotate-[0.6deg]', pin: 'bg-[#1B365D]' },
  { bg: 'bg-[#F4F0E2]', tilt: 'rotate-[1deg]', pin: 'bg-[#E8A0BF]' },
  { bg: 'bg-[#F4BAA3]/60', tilt: '-rotate-[0.7deg]', pin: 'bg-[#619DC6]' },
];

/**
 * Maximalist Sky-Blue Pinboard Reasons Section:
 * Varied paper scraps pinned with colored pins & washi tape — zero uniform grids.
 */
export const CinemaReasons: React.FC = () => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  const handleToggle = (idx: number) => {
    setSelectedIdx((prev) => (prev === idx ? null : idx));
  };

  return (
    <section
      id="reasons"
      aria-label="Hal yang berkesan"
      className="relative w-full min-h-[100svh] flex flex-col justify-center cinema-safe-section bg-sky-grid border-t-2 border-[#1B365D] overflow-hidden"
    >
      <div className="relative w-full max-w-2xl mx-auto">
        <div className="relative mb-8 sm:mb-10 flex flex-col items-start">
          <div className="flex items-center gap-3 mb-2">
            <BlueDaisySticker className="w-11 h-11" rotate={-8} />
            <span className="font-hand text-xl font-bold bg-[#F9E8A2] border border-[#1B365D] rounded-full px-3.5 py-0.5 text-[#1B365D]">
              catatan kecil
            </span>
          </div>

          <h2 className="font-display text-[clamp(1.75rem,6vw,2.75rem)] font-semibold text-[#1B365D] leading-tight">
            Hal-hal kecil yang selalu tinggal
          </h2>
          <p className="text-base text-[#1B365D]/80 mt-2 max-w-lg">
            Ketuk tiap potongan kertas di bawah untuk melihat pesan tambahannya.
          </p>

          <SparkleSticker
            className="hidden sm:block absolute top-0 right-2 w-12 h-12"
            rotate={12}
          />
        </div>

        <ul className="space-y-4 sm:space-y-5">
          {CONFIG.reasons.map((item, idx) => {
            const isSelected = selectedIdx === idx;
            const swatch = SCRAP_SWATCHES[idx % SCRAP_SWATCHES.length];

            return (
              <motion.li
                key={idx}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.06 }}
              >
                <button
                  type="button"
                  onClick={() => handleToggle(idx)}
                  aria-expanded={isSelected}
                  className={`relative w-full min-h-[48px] text-left rounded-2xl border-2 border-[#1B365D] p-5 sm:p-6 shadow-[4px_4px_0_#1B365D] transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer ${swatch.bg} ${swatch.tilt}`}
                >
                  {/* Pin or washi accent */}
                  {idx % 2 === 0 ? (
                    <span
                      aria-hidden="true"
                      className={`absolute -top-2 left-6 w-4 h-4 rounded-full border-2 border-[#1B365D] ${swatch.pin}`}
                    />
                  ) : (
                    <WashiTape
                      color={idx % 3 === 0 ? 'butter' : 'sky'}
                      className="absolute -top-3 right-6 rotate-3 h-5 w-16"
                    />
                  )}

                  <div className="flex flex-col sm:flex-row sm:items-baseline gap-1.5 sm:gap-6">
                    <h3 className="sm:w-48 shrink-0 font-display text-xl font-semibold italic text-[#1B365D]">
                      {item.title}
                    </h3>

                    <div className="flex-1 min-w-0">
                      <p className="text-base text-[#1B365D]/90 leading-relaxed">
                        {item.text}
                      </p>

                      <AnimatePresence initial={false}>
                        {isSelected && (
                          <motion.p
                            initial={prefersReducedMotion ? false : { opacity: 0, height: 0, marginTop: 0 }}
                            animate={{ opacity: 1, height: 'auto', marginTop: 10 }}
                            exit={{ opacity: 0, height: 0, marginTop: 0 }}
                            transition={{ duration: 0.25, ease: 'easeOut' }}
                            className="overflow-hidden font-hand text-xl font-bold text-[#1B365D] bg-[#FDFBF6]/80 border border-dashed border-[#619DC6] rounded-lg px-3 py-1.5"
                          >
                            {item.note || 'Hal sederhana seperti ini yang selalu diam-diam diingat.'}
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </button>
              </motion.li>
            );
          })}
        </ul>

        <div className="mt-6 flex justify-end">
          <RibbonBowSticker className="w-12 h-10" rotate={14} />
        </div>
      </div>
    </section>
  );
};
