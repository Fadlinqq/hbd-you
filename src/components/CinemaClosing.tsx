import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CONFIG } from '../data/birthday';
import {
  BlueDaisySticker,
  CloudSticker,
  LoveLetterSticker,
  PostageStampBadge,
  WashiTape,
} from './ScrapbookTrinkets';

interface CinemaClosingProps {
  onReplay: () => void;
  onOpenOutro: () => void;
}

const EMBER_OFFSETS = [
  { x: -24, y: -56, delay: 0, color: '#619DC6' },
  { x: 18, y: -72, delay: 0.06, color: '#F4BAA3' },
  { x: -10, y: -82, delay: 0.12, color: '#F9E8A2' },
  { x: 28, y: -50, delay: 0.15, color: '#619DC6' },
  { x: -32, y: -42, delay: 0.08, color: '#E8A0BF' },
  { x: 6, y: -92, delay: 0.18, color: '#F4BAA3' },
];

/**
 * Maximalist Sky-Blue Birthday Postcard Closing:
 * Interactive candle wish ritual + wishes + signature + replay button.
 */
export const CinemaClosing: React.FC<CinemaClosingProps> = ({
  onReplay,
  onOpenOutro,
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [wishBlown, setWishBlown] = useState(false);

  return (
    <footer
      id="closing"
      aria-label="Penutup"
      className="relative w-full min-h-[100svh] flex flex-col items-center justify-center cinema-safe-section bg-sky-grid text-center border-t-2 border-[#1B365D] overflow-hidden"
    >
      <div className="relative z-10 w-full max-w-xl mx-auto bg-[#F4F0E2] border-2 border-[#1B365D] rounded-2xl px-5 py-7 sm:px-8 sm:py-9 shadow-[6px_6px_0_#1B365D] flex flex-col items-center">
        {/* Washi tape & trinket stickers */}
        <WashiTape color="butter" className="absolute -top-3 left-6 -rotate-4" />
        <WashiTape color="sky" className="absolute -top-3 right-6 rotate-5" />
        <CloudSticker
          className="hidden sm:block absolute -top-8 -left-7 w-20 h-14"
          rotate={-8}
        />
        <BlueDaisySticker
          className="absolute -bottom-5 -right-3 w-14 h-14"
          rotate={10}
        />
        <LoveLetterSticker
          className="hidden sm:block absolute -bottom-5 -left-6 w-16 h-12"
          rotate={-10}
        />

        {/* Minimalist Birthday Candle Ritual */}
        <div className="relative flex flex-col items-center mb-4 sm:mb-5">
          <div className="relative h-16 w-12 flex items-end justify-center">
            <AnimatePresence>
              {wishBlown && !prefersReducedMotion && (
                <div aria-hidden="true" className="absolute bottom-7 left-1/2 pointer-events-none">
                  {EMBER_OFFSETS.map((ember, idx) => (
                    <motion.span
                      key={idx}
                      initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                      animate={{ x: ember.x, y: ember.y, opacity: 0, scale: 0.4 }}
                      transition={{ duration: 1.4, delay: ember.delay, ease: 'easeOut' }}
                      style={{ backgroundColor: ember.color }}
                      className="absolute w-2 h-2 rounded-full border border-[#1B365D]"
                    />
                  ))}
                </div>
              )}
            </AnimatePresence>

            <svg width="40" height="60" viewBox="0 0 36 58" fill="none" aria-hidden="true">
              {/* Striped sky-blue candle */}
              <rect
                x="12"
                y="26"
                width="12"
                height="28"
                rx="3"
                fill="#A6C8E2"
                stroke="#1B365D"
                strokeWidth="2"
              />
              <line x1="13" y1="36" x2="23" y2="33" stroke="#FDFBF6" strokeWidth="2.5" />
              <line x1="13" y1="45" x2="23" y2="42" stroke="#FDFBF6" strokeWidth="2.5" />
              <line x1="18" y1="21" x2="18" y2="26" stroke="#1B365D" strokeWidth="1.6" />

              {!wishBlown ? (
                <motion.g
                  animate={
                    prefersReducedMotion
                      ? undefined
                      : {
                          scaleY: [1, 1.1, 0.94, 1.06, 1],
                          scaleX: [1, 0.95, 1.04, 0.97, 1],
                          rotate: [0, -2, 2, -1, 0],
                        }
                  }
                  transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                  style={{ originX: '18px', originY: '21px' }}
                >
                  <path
                    d="M18 4C18 4 24.5 12 24.5 16.8C24.5 20.3 21.6 23 18 23C14.4 23 11.5 20.3 11.5 16.8C11.5 12 18 4 18 4Z"
                    fill="#F4BAA3"
                    stroke="#1B365D"
                    strokeWidth="1.8"
                  />
                  <path
                    d="M18 10.5C18 10.5 20.5 14.5 20.5 17C20.5 18.6 19.38 19.8 18 19.8C16.62 19.8 15.5 18.6 15.5 17C15.5 14.5 18 10.5 18 10.5Z"
                    fill="#F9E8A2"
                  />
                </motion.g>
              ) : (
                <motion.path
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
                  animate={{ opacity: [0, 0.75, 0], y: -14 }}
                  transition={{ duration: 1.8, ease: 'easeOut' }}
                  d="M18 20 C16 15, 21 11, 17 5"
                  stroke="#619DC6"
                  strokeWidth="2"
                  strokeLinecap="round"
                  fill="none"
                />
              )}
            </svg>
          </div>

          <p className="font-hand text-xl font-bold text-[#1B365D] mt-1 mb-3">
            {wishBlown
              ? 'Harapanmu sudah disimpan di langit biru!'
              : 'Pejamkan mata sebentar, buat satu harapan.'}
          </p>

          <button
            type="button"
            id="btn-tiup-lilin"
            onClick={() => setWishBlown((prev) => !prev)}
            className="inline-flex items-center justify-center min-h-[48px] px-6 py-2 rounded-full border-2 border-[#1B365D] bg-[#F9E8A2] text-[#1B365D] text-base font-semibold shadow-[3px_3px_0_#1B365D] hover:-translate-y-0.5 transition-transform cursor-pointer"
          >
            {wishBlown ? 'Nyalakan lagi' : 'Tiup lilin'}
          </button>
        </div>

        <h2 className="font-display text-[clamp(1.5rem,5vw,2.35rem)] font-semibold text-[#1B365D] mb-3 sm:mb-4">
          Doa untuk tahun barumu
        </h2>

        <ul className="w-full space-y-2 text-base sm:text-lg text-[#1B365D]/90 mb-5 sm:mb-6">
          {CONFIG.wishes.map((wish, idx) => (
            <li
              key={idx}
              className="leading-relaxed bg-[#FDFBF6] border border-[#619DC6]/55 rounded-xl px-4 py-2"
            >
              {wish}
            </li>
          ))}
        </ul>

        <div className="space-y-1 mb-4 sm:mb-5">
          {CONFIG.finalLines.map((line, idx) => (
            <p
              key={idx}
              className="font-display text-lg sm:text-2xl text-[#1B365D] font-semibold leading-snug"
            >
              {line}
            </p>
          ))}
        </div>

        <PostageStampBadge
          topLabel="DARI"
          mainLabel={`— ${CONFIG.fromName}`}
          rotate={-2}
          className="mb-6"
        />

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full">
          <button
            type="button"
            id="btn-open-outro"
            onClick={onOpenOutro}
            className={`w-full sm:w-auto inline-flex items-center justify-center gap-2.5 min-h-[48px] min-w-[168px] px-7 py-3 rounded-full border-2 border-[#1B365D] text-[#1B365D] text-base font-semibold shadow-[3px_3px_0_#1B365D] transition-all hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer ${
              wishBlown
                ? 'bg-[#F4BAA3] hover:bg-[#F9E8A2] ring-2 ring-[#F9E8A2]'
                : 'bg-[#F9E8A2] hover:bg-[#F4BAA3]'
            }`}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M9 18V5l12-2v13" />
              <circle cx="6" cy="18" r="3" />
              <circle cx="18" cy="16" r="3" />
            </svg>
            <span>Ada satu lagi</span>
          </button>

          <button
            type="button"
            id="btn-replay"
            onClick={onReplay}
            className="w-full sm:w-auto inline-flex items-center justify-center min-h-[48px] min-w-[152px] px-7 py-3 rounded-full border-2 border-[#1B365D] bg-[#CFEBFF] text-[#1B365D] text-base font-semibold shadow-[3px_3px_0_#1B365D] hover:bg-[#A6C8E2] transition-colors cursor-pointer"
          >
            Kembali ke awal
          </button>
        </div>
      </div>
    </footer>
  );
};
