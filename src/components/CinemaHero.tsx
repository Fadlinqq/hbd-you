import React, { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { CONFIG } from '../data/birthday';
import { SpeedingText } from './SpeedingText';
import {
  BlueDaisySticker,
  CloudSticker,
  LoveLetterSticker,
  PostageStampBadge,
  RibbonBowSticker,
  SparkleSticker,
  WashiTape,
} from './ScrapbookTrinkets';

/**
 * Maximalist Sky-Blue Scrapbook Hero:
 * - Layered notebook card on sky-blue grid paper (#A6C8E2)
 * - Cute die-cut sticker cutouts pinned around the edges
 * - Letter-by-letter surprise name reveal + 2008->2026 SpeedingText inside stamp badge
 */
export const CinemaHero: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());

  const nameChars = Array.from(CONFIG.name);

  useEffect(() => {
    const section = sectionRef.current;
    const video = videoRef.current;
    if (!section || !video) return;

    if (prefersReducedMotion) {
      video.pause();
      return;
    }

    let isVisible = true;

    const syncPlay = () => {
      if (isVisible && !document.hidden) {
        void video.play().catch(() => {});
      } else {
        video.pause();
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        syncPlay();
      },
      { threshold: 0.05 }
    );
    observer.observe(section);
    document.addEventListener('visibilitychange', syncPlay);

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', syncPlay);
    };
  }, [prefersReducedMotion]);

  return (
    <section
      id="hero"
      ref={sectionRef}
      aria-label="Judul"
      className="relative w-full min-h-[100svh] flex flex-col items-center justify-center text-center cinema-safe-section bg-sky-grid overflow-hidden"
    >
      {/* Subtle ambient background video texture */}
      {CONFIG.surpriseVideoBackground && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
          <video
            ref={videoRef}
            src={CONFIG.surpriseVideoBackground}
            poster={CONFIG.surpriseVideoPoster}
            loop
            muted
            playsInline
            preload="metadata"
            className="w-full h-full object-cover opacity-[0.08] scale-105"
          />
        </div>
      )}

      {/* Main layered scrapbook collage poster */}
      <div className="relative z-10 max-w-lg w-full mx-auto">
        {/* Stacked backing paper sheet for maximalist depth */}
        <div
          aria-hidden="true"
          className="absolute inset-0 translate-x-2 translate-y-2.5 rotate-[1.4deg] rounded-2xl bg-[#F4BAA3] border-2 border-[#1B365D]"
        />

        <div className="relative bg-[#F4F0E2] border-2 border-[#1B365D] rounded-2xl px-5 py-8 sm:px-9 sm:py-10 shadow-[4px_4px_0_#1B365D]">
          {/* Washi tape corners */}
          <WashiTape color="sky" className="absolute -top-3 left-5 -rotate-6" />
          <WashiTape color="peach" className="absolute -top-3 right-5 rotate-6" />

          {/* Cute printilan stickers */}
          <CloudSticker
            className="absolute -top-8 left-1/2 -translate-x-1/2 w-20 h-14 sm:w-24 sm:h-16"
            rotate={-3}
          />
          <RibbonBowSticker
            className="absolute -bottom-5 -left-3 w-14 h-12 sm:w-16 sm:h-14"
            rotate={-12}
          />
          <BlueDaisySticker
            className="absolute -bottom-5 -right-3 w-14 h-14"
            rotate={10}
          />
          <SparkleSticker
            className="absolute top-12 -left-5 w-10 h-10 sm:w-12 sm:h-12"
            rotate={-10}
          />
          <LoveLetterSticker
            className="hidden sm:block absolute top-14 -right-6 w-14 h-11"
            rotate={11}
          />

          {/* Handwritten ribbon tag */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.8 }}
            className="inline-block bg-[#CFEBFF] border border-[#1B365D] rounded-full px-4 py-1 mt-2 mb-3"
          >
            <span className="font-hand text-lg sm:text-xl font-bold text-[#1B365D]">
              Selamat Ulang Tahun!
            </span>
          </motion.div>

          {/* Character-by-character surprise reveal for recipient name */}
          <h1
            id="hero-title"
            className="font-display text-[clamp(2.4rem,11vw,4.6rem)] font-semibold leading-[1.06] text-[#1B365D]"
          >
            <span className="italic inline-flex flex-wrap justify-center px-2 bg-[linear-gradient(transparent_58%,#F9E8A2_58%)]">
              {nameChars.map((ch, idx) => (
                <motion.span
                  key={`${ch}-${idx}`}
                  initial={
                    prefersReducedMotion
                      ? false
                      : { opacity: 0, y: 20, scale: 0.85 }
                  }
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{
                    duration: 0.65,
                    delay: 1.05 + idx * 0.065,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="inline-block"
                >
                  {ch === ' ' ? '\u00A0' : ch}
                </motion.span>
              ))}
            </span>
          </h1>

          {/* Birthday date + Speeding Text 2008->2026 inside a postage stamp badge */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 2.3, ease: 'easeOut' }}
            className="mt-5 mb-4 flex flex-col items-center gap-2.5"
          >
            {CONFIG.birthDate && (
              <PostageStampBadge
                topLabel="HARI SPESIAL"
                mainLabel={CONFIG.birthDate}
                rotate={-2}
              />
            )}

            <div className="inline-flex items-center gap-2 bg-[#CFEBFF] border-2 border-[#1B365D] rounded-full px-4 py-0.5 shadow-[3px_3px_0_#1B365D]">
              <span className="font-hand text-base font-bold text-[#436288]">
                edisi tahun
              </span>
              <SpeedingText
                from={CONFIG.startYear}
                to={CONFIG.endYear}
                delayMs={2600}
                durationMs={2400}
                className="font-display text-2xl sm:text-3xl text-[#1B365D] italic font-semibold px-1"
              />
            </div>
          </motion.div>

          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 1.75 }}
            className="text-base sm:text-lg text-[#1B365D]/85 max-w-sm mx-auto leading-relaxed"
          >
            {CONFIG.heroCaption}
          </motion.p>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 2.1 }}
            className="mt-5"
          >
            <a
              href="#letter"
              className="inline-flex items-center justify-center min-h-[48px] px-6 rounded-full border-2 border-[#1B365D] bg-[#F9E8A2] text-[#1B365D] text-base font-semibold shadow-[3px_3px_0_#1B365D] hover:-translate-y-0.5 transition-transform"
            >
              Baca pelan-pelan
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
