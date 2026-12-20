import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from 'framer-motion';
import { CONFIG } from '../data/birthday';
import {
  BlueDaisySticker,
  CloudSticker,
  LoveLetterSticker,
  SparkleSticker,
  WashiTape,
} from './ScrapbookTrinkets';

type LetterPhase = 'closed' | 'opening' | 'opened';

interface TypewriterBeatProps {
  paragraphs: string[];
  showSignature: boolean;
  fromName: string;
  isActiveInView: boolean;
  reducedMotion: boolean;
}

const CHAR_INTERVAL_MS = 22;

const SEAL_BURST_BITS = [
  { x: -38, y: -44, rot: -25, color: '#F4BAA3', delay: 0 },
  { x: -16, y: -62, rot: 18, color: '#F9E8A2', delay: 0.04 },
  { x: 14, y: -66, rot: -14, color: '#CFEBFF', delay: 0.06 },
  { x: 40, y: -42, rot: 28, color: '#E8A0BF', delay: 0.02 },
  { x: -46, y: -12, rot: -40, color: '#F9E8A2', delay: 0.05 },
  { x: 48, y: -16, rot: 35, color: '#F4BAA3', delay: 0.08 },
];

function buildParagraphMeta(paragraphs: string[]) {
  let offset = 0;
  return paragraphs.map((p) => {
    const chars = Array.from(p);
    const start = offset;
    const end = offset + chars.length;
    offset = end;
    return { chars, start, end };
  });
}

const TypewriterBeat: React.FC<TypewriterBeatProps> = ({
  paragraphs,
  showSignature,
  fromName,
  isActiveInView,
  reducedMotion,
}) => {
  const paragraphMeta = useMemo(() => buildParagraphMeta(paragraphs), [paragraphs]);

  const totalChars =
    paragraphMeta.length > 0 ? paragraphMeta[paragraphMeta.length - 1].end : 0;

  const [typedChars, setTypedChars] = useState(() => (reducedMotion ? totalChars : 0));

  useEffect(() => {
    if (reducedMotion || !isActiveInView || typedChars >= totalChars) return;

    const timer = window.setInterval(() => {
      setTypedChars((prev) => {
        if (prev + 1 >= totalChars) {
          window.clearInterval(timer);
          return totalChars;
        }
        return prev + 1;
      });
    }, CHAR_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [reducedMotion, isActiveInView, typedChars, totalChars]);

  const isFinished = typedChars >= totalChars;

  const slicedParagraphs = useMemo(() => {
    return paragraphMeta.map(({ chars, start, end }) => {
      if (typedChars <= start) return '';
      if (typedChars >= end) return chars.join('');
      return chars.slice(0, typedChars - start).join('');
    });
  }, [paragraphMeta, typedChars]);

  const activeCursorPara = useMemo(() => {
    if (isFinished) return -1;
    const idx = paragraphMeta.findIndex(({ end }) => typedChars < end);
    return idx === -1 ? 0 : idx;
  }, [isFinished, paragraphMeta, typedChars]);

  return (
    <div
      onClick={() => {
        if (!isFinished) setTypedChars(totalChars);
      }}
      className="space-y-4 sm:space-y-5 cursor-pointer"
      title={isFinished ? undefined : 'Ketuk untuk tampilkan langsung'}
    >
      {slicedParagraphs.map((text, pIdx) => {
        const hasStarted = text.length > 0 || pIdx === activeCursorPara;
        if (!hasStarted) return null;

        return (
          <p
            key={pIdx}
            className="text-base sm:text-lg text-[#1B365D] leading-[1.8] font-medium"
          >
            <span>{text}</span>
            {pIdx === activeCursorPara && !isFinished && (
              <span
                aria-hidden="true"
                className="inline-block w-[2.5px] h-[1.05em] bg-[#619DC6] ml-1 align-middle animate-pulse"
              />
            )}
          </p>
        );
      })}

      {showSignature && (
        <motion.p
          initial={reducedMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: isFinished ? 1 : 0, y: isFinished ? 0 : 6 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="pt-2 font-hand text-2xl sm:text-3xl font-bold text-[#619DC6]"
        >
          — {fromName}
        </motion.p>
      )}
    </div>
  );
};

interface LetterReaderProps {
  onFold: () => void;
  reducedMotion: boolean;
}

/**
 * Full open lined-notebook letter reader with 3 scroll/tap-driven typewriter beats.
 * Mounted fresh once the envelope finishes opening so scrollYProgress starts clean at beat 1.
 */
const LetterReader: React.FC<LetterReaderProps> = ({ onFold, reducedMotion }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [activeBeat, setActiveBeat] = useState(0);
  const [isInView, setIsInView] = useState(true);

  const beats = useMemo(() => {
    const paragraphs = CONFIG.letter;
    if (paragraphs.length <= 3) {
      return [
        paragraphs.slice(0, 1),
        paragraphs.slice(1, 2),
        paragraphs.slice(2),
      ].filter((group) => group.length > 0);
    }
    const perBeat = Math.ceil(paragraphs.length / 3);
    return [
      paragraphs.slice(0, perBeat),
      paragraphs.slice(perBeat, perBeat * 2),
      paragraphs.slice(perBeat * 2),
    ].filter((group) => group.length > 0);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.08 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const count = beats.length;
    if (count <= 1) return;
    const nextIdx = Math.min(count - 1, Math.floor(latest * count * 0.999));
    if (nextIdx !== activeBeat) {
      setActiveBeat(nextIdx);
    }
  });

  const scrollToBeat = (index: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const top = window.scrollY + rect.top;
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    const targetRatio = beats.length <= 1 ? 0 : (index + 0.15) / beats.length;
    window.scrollTo({
      top: top + scrollable * Math.min(0.95, targetRatio),
      behavior: 'smooth',
    });
  };

  const isLastBeat = activeBeat === beats.length - 1;

  const handleGuideClick = () => {
    if (!isLastBeat) {
      scrollToBeat(activeBeat + 1);
      return;
    }
    const nextSection = document.getElementById('story-player');
    if (nextSection) {
      nextSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div ref={containerRef} className="relative w-full" style={{ height: '270svh' }}>
      <div className="sticky top-0 h-[100svh] w-full flex flex-col items-center justify-center gap-3 sm:gap-4 cinema-safe-section overflow-hidden">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 28, scale: 0.92, rotate: -1 }}
          animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="relative w-full max-w-xl mx-auto flex flex-col flex-1 min-h-0 max-h-[66svh] sm:max-h-[64svh] bg-lined-note border-2 border-[#1B365D] rounded-2xl p-5 sm:p-8 shadow-[6px_6px_0_#619DC6]"
        >
          {/* Washi tape & cute trinket stickers */}
          <WashiTape color="sky" className="absolute -top-3 left-6 -rotate-4" />
          <WashiTape color="butter" className="absolute -top-3 right-6 rotate-5" />
          <LoveLetterSticker
            className="hidden sm:block absolute -top-6 -right-5 w-16 h-12"
            rotate={10}
          />
          <BlueDaisySticker
            className="hidden sm:block absolute -bottom-5 -left-5 w-12 h-12"
            rotate={-12}
          />

          {/* Header */}
          <div className="w-full flex items-center justify-between gap-2 border-b-2 border-dashed border-[#619DC6]/50 pb-2.5 shrink-0">
            <h2 className="font-display text-lg sm:text-2xl text-[#1B365D] font-semibold italic truncate">
              Catatan untukmu
            </h2>

            <div className="flex items-center gap-2 shrink-0">
              <span
                className="font-hand text-base font-bold bg-[#CFEBFF] border border-[#1B365D] rounded-full px-3 py-0.5 text-[#1B365D] tabular-nums"
                aria-live="polite"
              >
                {activeBeat + 1} / {beats.length}
              </span>

              <button
                type="button"
                id="btn-lipat-surat"
                onClick={onFold}
                aria-label="Lipat kembali surat ke dalam amplop"
                className="inline-flex items-center justify-center min-h-[48px] px-3.5 rounded-full border border-[#1B365D] bg-[#F4F0E2] text-[#1B365D] text-sm font-semibold hover:bg-[#F9E8A2] transition-colors cursor-pointer"
              >
                Lipat
              </button>
            </div>
          </div>

          {/* Center typewriter letter beat content */}
          <div className="w-full flex-1 min-h-0 flex items-center py-4 sm:py-5 overflow-y-auto pr-1">
            <TypewriterBeat
              key={activeBeat}
              paragraphs={beats[activeBeat] ?? []}
              showSignature={isLastBeat}
              fromName={CONFIG.fromName}
              isActiveInView={isInView}
              reducedMotion={reducedMotion}
            />
          </div>

          {/* Three-dot progress & tap controls (>=48px touch target) */}
          <nav
            aria-label="Navigasi bagian surat"
            className="w-full flex items-center justify-center gap-1.5 shrink-0 pt-1"
          >
            {beats.map((_, idx) => {
              const active = idx === activeBeat;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => scrollToBeat(idx)}
                  aria-label={`Bagian surat ${idx + 1} dari ${beats.length}`}
                  aria-current={active ? 'step' : undefined}
                  className="min-w-[48px] min-h-[48px] flex items-center justify-center cursor-pointer"
                >
                  <span
                    className={`block rounded-full border border-[#1B365D] transition-all duration-300 ${
                      active
                        ? 'w-8 h-2.5 bg-[#619DC6]'
                        : 'w-2.5 h-2.5 bg-[#F4F0E2] hover:bg-[#F9E8A2]'
                    }`}
                  />
                </button>
              );
            })}
          </nav>
        </motion.div>

        {/* Scroll guide pill + progress rail below the note so users don't overscroll */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.2 }}
          className="w-full max-w-[300px] sm:max-w-xs shrink-0 flex flex-col items-center gap-1.5"
        >
          <button
            type="button"
            id="btn-letter-scroll-guide"
            onClick={handleGuideClick}
            className={`w-full min-h-[48px] px-4 py-2 rounded-full border-2 border-[#1B365D] shadow-[3px_3px_0_#1B365D] flex items-center justify-center gap-2 text-sm sm:text-base font-semibold text-[#1B365D] transition-colors cursor-pointer ${
              isLastBeat
                ? 'bg-[#F9E8A2] hover:bg-[#F4BAA3]'
                : 'bg-[#FDFBF6] hover:bg-[#CFEBFF]'
            }`}
          >
            <span className="truncate">
              {isLastBeat
                ? 'Surat selesai · ke cerita'
                : `Scroll pelan · ${activeBeat + 1}/${beats.length}`}
            </span>
            <motion.svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="shrink-0"
              animate={reducedMotion ? undefined : { y: [0, 3.5, 0] }}
              transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
            >
              <path d="M12 5v14" />
              <path d="m6 13 6 6 6-6" />
            </motion.svg>
          </button>

          {/* Thin live scroll progress rail synced with letter height */}
          <div
            aria-hidden="true"
            className="w-40 h-2 rounded-full border border-[#1B365D] bg-[#F4F0E2] overflow-hidden"
          >
            <motion.div
              style={{ scaleX: scrollYProgress, transformOrigin: '0% 50%' }}
              className={`h-full w-full ${isLastBeat ? 'bg-[#F4BAA3]' : 'bg-[#619DC6]'}`}
            />
          </div>
        </motion.div>
      </div>
    </div>
  );
};

interface SealedEnvelopeProps {
  isOpening: boolean;
  isFlapBack: boolean;
  isLetterRising: boolean;
  reducedMotion: boolean;
  onOpen: () => void;
}

/**
 * Interactive 3D paper envelope for "Catatan untukmu".
 * Clicking the seal, envelope, or "Buka surat" pops the peach heart seal,
 * flips the sky-blue flap open in 3D, and slides the lined letter sheet upward.
 */
const SealedEnvelope: React.FC<SealedEnvelopeProps> = ({
  isOpening,
  isFlapBack,
  isLetterRising,
  reducedMotion,
  onOpen,
}) => {
  const letterPreview = CONFIG.letter[0] ?? 'Happy birthday...';

  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: -14 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="w-full min-h-[100svh] flex flex-col items-center justify-center cinema-safe-section overflow-hidden"
    >
      <div className="w-full max-w-md mx-auto flex flex-col items-center text-center">
        {/* Heading */}
        <span className="font-hand text-xl font-bold bg-[#CFEBFF] border border-[#1B365D] rounded-full px-4 py-0.5 text-[#1B365D] mb-2">
          ada surat kecil buat kamu
        </span>
        <h2 className="font-display text-[clamp(1.7rem,6vw,2.5rem)] font-semibold italic text-[#1B365D] leading-tight mb-6 sm:mb-9">
          Catatan untukmu
        </h2>

        {/* Interactive 3D Envelope Stage */}
        <div
          className="relative w-full max-w-[360px] h-[clamp(172px,35svh,240px)] select-none"
          style={{ perspective: '1100px' }}
        >
          {/* Decorative scrapbook stickers hugging the envelope */}
          <CloudSticker
            className="hidden sm:block absolute -top-9 -left-9 w-20 h-14 z-0 pointer-events-none"
            rotate={-8}
          />
          <SparkleSticker
            className="absolute -top-6 -right-4 sm:-right-7 w-10 h-10 sm:w-12 sm:h-12 z-0 pointer-events-none"
            rotate={14}
          />
          <BlueDaisySticker
            className="absolute -bottom-5 -left-4 sm:-left-6 w-12 h-12 z-30 pointer-events-none"
            rotate={-12}
          />

          {/* Tiny pastel burst when seal breaks */}
          <AnimatePresence>
            {isOpening && !reducedMotion && (
              <div
                aria-hidden="true"
                className="absolute left-1/2 top-[53%] -translate-x-1/2 -translate-y-1/2 z-50 pointer-events-none"
              >
                {SEAL_BURST_BITS.map((bit, idx) => (
                  <motion.span
                    key={idx}
                    initial={{ x: 0, y: 0, scale: 0.4, opacity: 1, rotate: 0 }}
                    animate={{
                      x: bit.x,
                      y: bit.y,
                      scale: 1,
                      opacity: 0,
                      rotate: bit.rot,
                    }}
                    transition={{ duration: 0.72, delay: bit.delay, ease: 'easeOut' }}
                    style={{ backgroundColor: bit.color }}
                    className="absolute w-3 h-3 rounded-sm border border-[#1B365D]"
                  />
                ))}
              </div>
            )}
          </AnimatePresence>

          {/* Clickable Envelope Body */}
          <motion.div
            role="button"
            tabIndex={0}
            aria-label="Buka amplop surat"
            onClick={onOpen}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onOpen();
              }
            }}
            animate={
              isOpening || reducedMotion
                ? { rotate: 0, y: 0 }
                : { y: [0, -5, 0], rotate: [-0.8, 0.8, -0.8] }
            }
            transition={{
              duration: 3.6,
              repeat: isOpening ? 0 : Infinity,
              ease: 'easeInOut',
            }}
            className="relative w-full h-full cursor-pointer rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B365D]"
          >
            {/* 1. Envelope Inner Back Wall */}
            <div
              aria-hidden="true"
              className="absolute inset-0 rounded-xl bg-[#A6C8E2] border-2 border-[#1B365D] shadow-[6px_7px_0_#1B365D] overflow-hidden"
            >
              <div
                className="w-full h-full opacity-35"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(-40deg, #FDFBF6 0px, #FDFBF6 10px, transparent 10px, transparent 20px)',
                }}
              />
            </div>

            {/* 2. Top Hinged Triangular Flap (3D flip) */}
            <motion.div
              aria-hidden="true"
              initial={false}
              animate={{ rotateX: isOpening ? 180 : 0 }}
              transition={{
                duration: reducedMotion ? 0.01 : 0.62,
                delay: isOpening && !reducedMotion ? 0.14 : 0,
                ease: [0.34, 1.15, 0.64, 1],
              }}
              style={{
                transformOrigin: 'top center',
                transformStyle: 'preserve-3d',
                zIndex: isFlapBack ? 5 : 30,
              }}
              className="absolute inset-x-0 top-0 h-[58%] pointer-events-none"
            >
              {/* Front outer flap face (closed) */}
              <div
                style={{
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                }}
                className="absolute inset-0"
              >
                <svg
                  viewBox="0 0 400 150"
                  preserveAspectRatio="none"
                  className="w-full h-full overflow-visible"
                >
                  <path
                    d="M 2 2 L 398 2 L 214 134 Q 200 144 186 134 Z"
                    fill="#CFEBFF"
                    stroke="#1B365D"
                    strokeWidth="2"
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                  />
                  <path
                    d="M 24 10 L 376 10 L 208 122 Q 200 127 192 122 Z"
                    fill="none"
                    stroke="#619DC6"
                    strokeWidth="1.5"
                    strokeDasharray="6 5"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
              </div>

              {/* Back inner flap liner (revealed when flipped up) */}
              <div
                style={{
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                  transform: 'rotateX(180deg)',
                }}
                className="absolute inset-0"
              >
                <svg
                  viewBox="0 0 400 150"
                  preserveAspectRatio="none"
                  className="w-full h-full overflow-visible"
                >
                  <path
                    d="M 2 2 L 398 2 L 214 134 Q 200 144 186 134 Z"
                    fill="#619DC6"
                    stroke="#1B365D"
                    strokeWidth="2"
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                  />
                  <path
                    d="M 24 10 L 376 10 L 208 122 Q 200 127 192 122 Z"
                    fill="none"
                    stroke="#FDFBF6"
                    strokeOpacity="0.6"
                    strokeWidth="1.5"
                    strokeDasharray="5 5"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
              </div>
            </motion.div>

            {/* 3. Lined Cream Letter Sheet Sliding Out */}
            <motion.div
              aria-hidden="true"
              initial={false}
              animate={
                isLetterRising
                  ? { y: '-48%', rotate: -1.5, scale: 1.03 }
                  : { y: '0%', rotate: 0, scale: 0.96 }
              }
              transition={{
                duration: reducedMotion ? 0.01 : 0.68,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="absolute inset-x-4 top-3 bottom-3 z-10 rounded-lg bg-lined-note border-2 border-[#1B365D] px-4 py-3 text-left shadow-md flex flex-col justify-start"
            >
              <div className="flex items-center justify-between border-b border-dashed border-[#619DC6]/50 pb-1 mb-1.5">
                <span className="font-display italic text-sm font-semibold text-[#1B365D]">
                  Untuk {CONFIG.name},
                </span>
                <span className="w-2 h-2 rounded-full bg-[#F4BAA3] border border-[#1B365D]" />
              </div>
              <p className="text-sm text-[#1B365D]/85 leading-snug line-clamp-2 font-medium">
                {letterPreview}
              </p>
            </motion.div>

            {/* 4. Envelope Front Fold Pocket (Left, Right, Bottom folds) */}
            <div aria-hidden="true" className="absolute inset-0 z-20 pointer-events-none rounded-xl overflow-hidden">
              <svg
                viewBox="0 0 400 260"
                preserveAspectRatio="none"
                className="w-full h-full"
              >
                {/* Left triangle fold */}
                <path
                  d="M 0 0 L 204 148 L 0 260 Z"
                  fill="#F4F0E2"
                  stroke="#1B365D"
                  strokeWidth="2"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />
                {/* Right triangle fold */}
                <path
                  d="M 400 0 L 196 148 L 400 260 Z"
                  fill="#ECE6D2"
                  stroke="#1B365D"
                  strokeWidth="2"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />
                {/* Bottom fold */}
                <path
                  d="M 0 260 L 182 136 Q 200 124 218 136 L 400 260 Z"
                  fill="#FDFBF6"
                  stroke="#1B365D"
                  strokeWidth="2"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>

              {/* Handwritten corner label on the lower envelope pocket */}
              <div className="absolute bottom-2.5 inset-x-4 flex items-end justify-between">
                <div className="text-left leading-tight">
                  <span className="block font-hand text-base sm:text-lg font-bold text-[#1B365D]">
                    Untuk: {CONFIG.name}
                  </span>
                </div>
                <div className="text-right leading-tight">
                  <span className="block font-hand text-sm sm:text-base font-bold text-[#619DC6]">
                    dari {CONFIG.fromName}
                  </span>
                </div>
              </div>
            </div>

            {/* 5. Interactive Peach Heart Wax Seal on Flap Tip */}
            <motion.div
              aria-hidden="true"
              initial={false}
              animate={
                isOpening
                  ? { scale: 1.35, opacity: 0, rotate: -18 }
                  : reducedMotion
                  ? { scale: 1, opacity: 1 }
                  : { scale: [1, 1.08, 1], opacity: 1 }
              }
              transition={
                isOpening
                  ? { duration: 0.25, ease: 'easeOut' }
                  : { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }
              }
              className="absolute left-1/2 top-[53%] -translate-x-1/2 -translate-y-1/2 z-40 pointer-events-none"
            >
              <div className="w-14 h-14 rounded-full bg-[#F4BAA3] border-2 border-[#1B365D] shadow-[0_4px_0_#1B365D] flex items-center justify-center">
                <div className="w-10 h-10 rounded-full border border-dashed border-[#FDFBF6]/90 flex items-center justify-center">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="#FDFBF6"
                    stroke="#1B365D"
                    strokeWidth="1.8"
                    strokeLinejoin="round"
                  >
                    <path d="M12 20.5s-7.5-4.7-7.5-10.2C4.5 7.4 6.7 5.5 9.1 5.5c1.5 0 2.5.8 2.9 1.7.4-.9 1.4-1.7 2.9-1.7 2.4 0 4.6 1.9 4.6 4.8 0 5.5-7.5 10.2-7.5 10.2z" />
                  </svg>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* Clear tactile button to open */}
        <button
          type="button"
          id="btn-buka-surat"
          onClick={onOpen}
          disabled={isOpening}
          className="mt-7 sm:mt-8 inline-flex items-center justify-center gap-2.5 min-h-[48px] min-w-[168px] px-7 py-3 rounded-full border-2 border-[#1B365D] bg-[#F9E8A2] text-[#1B365D] text-base font-semibold shadow-[3px_3px_0_#1B365D] transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0.5 disabled:opacity-60 cursor-pointer"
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
            <rect x="2" y="5" width="20" height="14" rx="2" />
            <path d="m2 7 10 6 10-6" />
          </svg>
          <span>{isOpening ? 'Membuka...' : 'Buka surat'}</span>
        </button>

        <p className="mt-2.5 font-hand text-lg font-bold text-[#436288]">
          ketuk segel hati atau tombol di atas
        </p>
      </div>
    </motion.div>
  );
};

/**
 * Interactive "Catatan untukmu" section:
 * Starts as a sealed sky-blue & cream paper envelope. Tapping opens the flap in 3D,
 * slides out the lined letter sheet, and transitions into the 3-beat typewriter letter.
 */
export const CinemaLetter: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const timersRef = useRef<number[]>([]);
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [phase, setPhase] = useState<LetterPhase>('closed');
  const [isFlapBack, setIsFlapBack] = useState(false);
  const [isLetterRising, setIsLetterRising] = useState(false);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const handleOpen = () => {
    if (phase !== 'closed') return;

    if (prefersReducedMotion) {
      setPhase('opened');
      return;
    }

    clearTimers();
    setPhase('opening');
    setIsFlapBack(false);
    setIsLetterRising(false);

    // Move open flap behind rising letter sheet once it has swung upward
    timersRef.current.push(
      window.setTimeout(() => {
        setIsFlapBack(true);
      }, 420)
    );

    // Slide lined letter sheet out of the envelope pocket
    timersRef.current.push(
      window.setTimeout(() => {
        setIsLetterRising(true);
      }, 480)
    );

    // Unfold smoothly into full interactive lined-notebook letter
    timersRef.current.push(
      window.setTimeout(() => {
        setPhase('opened');
        requestAnimationFrame(() => {
          sectionRef.current?.scrollIntoView({ behavior: 'auto', block: 'start' });
        });
      }, 1220)
    );
  };

  const handleFold = () => {
    clearTimers();
    setIsFlapBack(false);
    setIsLetterRising(false);
    setPhase('closed');

    // Scroll back smoothly to top of #letter so the folded envelope stays centered
    requestAnimationFrame(() => {
      sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  return (
    <section
      id="letter"
      ref={sectionRef}
      aria-label="Surat"
      className="relative w-full bg-cream-dots border-t-2 border-[#1B365D]"
    >
      <AnimatePresence mode="wait">
        {phase !== 'opened' ? (
          <SealedEnvelope
            key="envelope"
            isOpening={phase === 'opening'}
            isFlapBack={isFlapBack}
            isLetterRising={isLetterRising}
            reducedMotion={prefersReducedMotion}
            onOpen={handleOpen}
          />
        ) : (
          <LetterReader
            key="reader"
            onFold={handleFold}
            reducedMotion={prefersReducedMotion}
          />
        )}
      </AnimatePresence>
    </section>
  );
};
