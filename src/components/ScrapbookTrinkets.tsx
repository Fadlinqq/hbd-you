import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/**
 * Die-cut tactile SVG sticker wrapper so every trinket pops off the page
 * with a clean vinyl cutout border & subtle interactive spring wiggle on tap.
 */
const StickerWrap: React.FC<{
  children: React.ReactNode;
  className?: string;
  rotate?: number;
  label?: string;
}> = ({ children, className = '', rotate = 0, label }) => {
  const reduced = Boolean(useReducedMotion());
  return (
    <motion.div
      aria-hidden={!label}
      aria-label={label}
      initial={{ rotate }}
      whileHover={reduced ? undefined : { scale: 1.09, rotate: rotate + 5 }}
      whileTap={reduced ? undefined : { scale: 0.92, rotate: rotate - 6 }}
      transition={{ type: 'spring', stiffness: 360, damping: 18 }}
      className={`inline-block select-none drop-shadow-[0_6px_12px_rgba(27,54,93,0.18)] ${className}`}
    >
      {children}
    </motion.div>
  );
};

/** Cute puffy sky-cloud sticker with blush cheeks & smile */
export const CloudSticker: React.FC<{ className?: string; rotate?: number }> = ({
  className = 'w-20 h-14',
  rotate = -6,
}) => (
  <StickerWrap className={className} rotate={rotate}>
    <svg viewBox="0 0 120 84" fill="none" className="w-full h-full">
      <path
        d="M32 68H91C103.15 68 113 58.6 113 47C113 36.2 104.45 27.3 93.4 26.15C89.8 14.5 78.95 6 66 6C52.1 6 40.5 15.85 37.8 28.95C35.85 28.35 33.75 28 31.6 28C19.65 28 10 37.4 10 49C10 59.5 19.85 68 32 68Z"
        fill="#FDFBF6"
        stroke="#FDFBF6"
        strokeWidth="8"
        strokeLinejoin="round"
      />
      <path
        d="M32 66H91C102.05 66 111 57.5 111 47C111 37.1 103.05 28.95 92.85 28.05C89.55 16.5 78.8 8 66 8C52.8 8 41.85 17.55 39.6 30.05C37.2 29.35 34.55 29 31.8 29C20.85 29 12 37.95 12 49C12 58.4 20.95 66 32 66Z"
        fill="#FDFBF6"
        stroke="#619DC6"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      <circle cx="46" cy="44" r="3" fill="#1B365D" />
      <circle cx="76" cy="44" r="3" fill="#1B365D" />
      <ellipse cx="39" cy="50" rx="5" ry="3" fill="#F4BAA3" />
      <ellipse cx="83" cy="50" rx="5" ry="3" fill="#F4BAA3" />
      <path d="M55 49C57.5 53 64.5 53 67 49" stroke="#1B365D" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  </StickerWrap>
);

/** Sky-blue satin ribbon bow sticker */
export const RibbonBowSticker: React.FC<{ className?: string; rotate?: number }> = ({
  className = 'w-16 h-14',
  rotate = 8,
}) => (
  <StickerWrap className={className} rotate={rotate}>
    <svg viewBox="0 0 110 88" fill="none" className="w-full h-full">
      <g stroke="#FDFBF6" strokeWidth="7" strokeLinejoin="round" strokeLinecap="round">
        <path d="M55 42C36 18 14 14 14 34C14 52 38 48 55 42Z" />
        <path d="M55 42C74 18 96 14 96 34C96 52 72 48 55 42Z" />
        <path d="M48 45L32 76L44 68L52 78L55 46" />
        <path d="M62 45L78 76L66 68L58 78L55 46" />
      </g>
      <path d="M48 45L32 76L44 68L52 78L55 46" fill="#619DC6" stroke="#1B365D" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M62 45L78 76L66 68L58 78L55 46" fill="#619DC6" stroke="#1B365D" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M55 42C36 18 14 14 14 34C14 52 38 48 55 42Z" fill="#A6C8E2" stroke="#1B365D" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M55 42C74 18 96 14 96 34C96 52 72 48 55 42Z" fill="#A6C8E2" stroke="#1B365D" strokeWidth="2.4" strokeLinejoin="round" />
      <circle cx="55" cy="42" r="8" fill="#F4BAA3" stroke="#1B365D" strokeWidth="2.4" />
    </svg>
  </StickerWrap>
);

/** Forget-me-not blue daisy flower sticker */
export const BlueDaisySticker: React.FC<{ className?: string; rotate?: number }> = ({
  className = 'w-14 h-14',
  rotate = -10,
}) => (
  <StickerWrap className={className} rotate={rotate}>
    <svg viewBox="0 0 96 96" fill="none" className="w-full h-full">
      {[0, 60, 120, 180, 240, 300].map((deg) => (
        <ellipse
          key={`outer-${deg}`}
          cx="48"
          cy="22"
          rx="13"
          ry="19"
          fill="#FDFBF6"
          transform={`rotate(${deg} 48 48)`}
        />
      ))}
      {[0, 60, 120, 180, 240, 300].map((deg) => (
        <ellipse
          key={`petal-${deg}`}
          cx="48"
          cy="24"
          rx="10"
          ry="16"
          fill={deg % 120 === 0 ? '#A6C8E2' : '#CFEBFF'}
          stroke="#1B365D"
          strokeWidth="2.2"
          transform={`rotate(${deg} 48 48)`}
        />
      ))}
      <circle cx="48" cy="48" r="11" fill="#F9E8A2" stroke="#1B365D" strokeWidth="2.4" />
      <circle cx="44" cy="46" r="1.5" fill="#1B365D" />
      <circle cx="52" cy="46" r="1.5" fill="#1B365D" />
      <path d="M45 51C46.8 53 49.2 53 51 51" stroke="#1B365D" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  </StickerWrap>
);

/** Scalloped postage stamp badge */
export const PostageStampBadge: React.FC<{
  topLabel: string;
  mainLabel: string;
  className?: string;
  rotate?: number;
}> = ({ topLabel, mainLabel, className = '', rotate = 4 }) => (
  <StickerWrap className={className} rotate={rotate}>
    <div className="relative bg-[#FDFBF6] border-2 border-dashed border-[#619DC6] px-4 py-2.5 shadow-[4px_4px_0_#1B365D]">
      <div className="flex items-center justify-between gap-4 border-b border-[#619DC6]/40 pb-1 mb-1">
        <span className="font-hand text-sm font-bold text-[#619DC6] tracking-wide">
          {topLabel}
        </span>
        <span className="w-2.5 h-2.5 rounded-full bg-[#F4BAA3] border border-[#1B365D]" />
      </div>
      <div className="font-display italic text-lg sm:text-xl font-semibold text-[#1B365D] leading-tight">
        {mainLabel}
      </div>
    </div>
  </StickerWrap>
);

/** Little butter-cream sparkle star cluster */
export const SparkleSticker: React.FC<{ className?: string; rotate?: number }> = ({
  className = 'w-12 h-12',
  rotate = 12,
}) => (
  <StickerWrap className={className} rotate={rotate}>
    <svg viewBox="0 0 80 80" fill="none" className="w-full h-full">
      <path
        d="M38 10L44.5 29.5L64 36L44.5 42.5L38 62L31.5 42.5L12 36L31.5 29.5L38 10Z"
        fill="#F9E8A2"
        stroke="#FDFBF6"
        strokeWidth="6"
        strokeLinejoin="round"
      />
      <path
        d="M38 10L44.5 29.5L64 36L44.5 42.5L38 62L31.5 42.5L12 36L31.5 29.5L38 10Z"
        fill="#F9E8A2"
        stroke="#1B365D"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <circle cx="62" cy="18" r="5" fill="#F4BAA3" stroke="#1B365D" strokeWidth="2" />
      <circle cx="20" cy="60" r="4" fill="#A6C8E2" stroke="#1B365D" strokeWidth="2" />
    </svg>
  </StickerWrap>
);

/** Cute sky-blue & cream envelope / heart seal sticker */
export const LoveLetterSticker: React.FC<{ className?: string; rotate?: number }> = ({
  className = 'w-16 h-12',
  rotate = -7,
}) => (
  <StickerWrap className={className} rotate={rotate}>
    <svg viewBox="0 0 110 80" fill="none" className="w-full h-full">
      <rect x="8" y="12" width="94" height="58" rx="8" fill="#FDFBF6" stroke="#FDFBF6" strokeWidth="6" />
      <rect x="10" y="14" width="90" height="54" rx="7" fill="#FDFBF6" stroke="#1B365D" strokeWidth="2.4" />
      <path d="M12 18L55 46L98 18" stroke="#619DC6" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M55 51C55 51 44 43.5 44 37C44 33.8 46.5 31.5 49.5 31.5C51.8 31.5 53.8 32.8 55 34.6C56.2 32.8 58.2 31.5 60.5 31.5C63.5 31.5 66 33.8 66 37C66 43.5 55 51 55 51Z"
        fill="#F4BAA3"
        stroke="#1B365D"
        strokeWidth="2"
      />
    </svg>
  </StickerWrap>
);

/** Diagonal semi-transparent washi tape strip for pinning scrapbook cards */
export const WashiTape: React.FC<{
  color?: 'sky' | 'peach' | 'butter';
  className?: string;
}> = ({ color = 'sky', className = '' }) => {
  const palette = {
    sky: 'bg-[#619DC6]/75 border-[#FDFBF6]/60',
    peach: 'bg-[#F4BAA3]/80 border-[#FDFBF6]/60',
    butter: 'bg-[#F9E8A2]/85 border-[#1B365D]/15',
  }[color];

  return (
    <div
      aria-hidden="true"
      className={`h-6 w-20 border-y border-dashed backdrop-blur-[1px] shadow-xs pointer-events-none ${palette} ${className}`}
    />
  );
};
