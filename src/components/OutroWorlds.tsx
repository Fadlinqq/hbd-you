import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { hasOutroVideo, outroVideoFile } from 'virtual:public-assets';
import type { OutroLocation } from '../data/birthday';

const base = import.meta.env.BASE_URL.replace(/\/$/, '');

interface WorldProps {
  active: boolean;
  location: OutroLocation;
  imageUrl?: string;
}

const STARS_SPARSE = [
  { top: '8%', left: '10%', size: 2, delay: 0.2 },
  { top: '12%', left: '26%', size: 1.6, delay: 1.1 },
  { top: '7%', left: '44%', size: 2.2, delay: 0.6 },
  { top: '15%', left: '62%', size: 1.8, delay: 1.8 },
  { top: '9%', left: '78%', size: 2.1, delay: 0.4 },
  { top: '17%', left: '91%', size: 1.6, delay: 2.0 },
  { top: '24%', left: '18%', size: 1.5, delay: 1.4 },
  { top: '21%', left: '71%', size: 1.4, delay: 0.9 },
];

const STARS_DENSE = [
  ...STARS_SPARSE,
  { top: '5%', left: '18%', size: 1.3, delay: 1.6 },
  { top: '19%', left: '36%', size: 2.3, delay: 0.3 },
  { top: '28%', left: '48%', size: 1.5, delay: 2.2 },
  { top: '13%', left: '53%', size: 1.4, delay: 0.8 },
  { top: '31%', left: '12%', size: 1.9, delay: 1.2 },
  { top: '29%', left: '84%', size: 2.2, delay: 0.5 },
  { top: '37%', left: '28%', size: 1.4, delay: 1.9 },
  { top: '35%', left: '68%', size: 1.6, delay: 0.7 },
  { top: '42%', left: '7%', size: 1.5, delay: 2.5 },
  { top: '44%', left: '93%', size: 1.7, delay: 1.0 },
  { top: '25%', left: '58%', size: 2.0, delay: 1.3 },
  { top: '40%', left: '41%', size: 1.2, delay: 0.4 },
];

const FIREFLIES = [
  { left: '14%', bottom: '18%', size: 3.2, dur: 8.5, delay: 0.2, dx: 22 },
  { left: '28%', bottom: '24%', size: 2.6, dur: 10, delay: 1.5, dx: -18 },
  { left: '44%', bottom: '14%', size: 3.4, dur: 9.2, delay: 0.8, dx: 26 },
  { left: '61%', bottom: '22%', size: 2.5, dur: 11, delay: 2.4, dx: -20 },
  { left: '76%', bottom: '16%', size: 3.0, dur: 8.8, delay: 1.1, dx: 16 },
  { left: '86%', bottom: '26%', size: 2.4, dur: 9.8, delay: 3.0, dx: -24 },
];

const LANTERNS = [
  { left: '16%', bottom: '16%', size: 7, dur: 14, delay: 0, dx: 20 },
  { left: '34%', bottom: '10%', size: 9, dur: 16, delay: 2.2, dx: -18 },
  { left: '52%', bottom: '14%', size: 6, dur: 13, delay: 4.0, dx: 14 },
  { left: '68%', bottom: '12%', size: 8, dur: 15, delay: 1.2, dx: -22 },
  { left: '82%', bottom: '18%', size: 6.5, dur: 14.5, delay: 3.1, dx: -16 },
];

/** 1. SAMUDRA — Twilight ocean with moonlight shimmer & layered rolling waves */
const SamudraWorld: React.FC<{ active: boolean }> = ({ active }) => (
  <motion.div
    animate={active ? { scale: [1, 1.06, 1.02] } : { scale: 1.02 }}
    transition={{ duration: 24, repeat: Infinity, ease: 'easeInOut' }}
    className="relative w-full h-full will-change-transform"
    style={{
      background:
        'linear-gradient(180deg, #051123 0%, #0d2b4e 32%, #245a8a 52%, #76b1d6 60%, #0c3357 62%, #071e38 82%, #030d1c 100%)',
    }}
  >
    {STARS_SPARSE.map((s, i) => (
      <motion.span
        key={i}
        style={{ top: s.top, left: s.left, width: s.size, height: s.size }}
        animate={active ? { opacity: [0.25, 0.9, 0.25] } : { opacity: 0.5 }}
        transition={{ duration: 3 + (i % 3), delay: s.delay, repeat: Infinity }}
        className="absolute rounded-full bg-[#f4f7ff]"
      />
    ))}

    {/* Glowing moon reflecting onto water */}
    <div className="absolute left-1/2 top-[24%] -translate-x-1/2">
      <div
        className="absolute -inset-12 rounded-full pointer-events-none"
        style={{
          background:
            'radial-gradient(circle, rgba(207,235,255,0.34) 0%, rgba(166,204,255,0.08) 52%, transparent 72%)',
        }}
      />
      <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#f5f3e9] shadow-[0_0_32px_rgba(207,235,255,0.65)]" />
    </div>

    {/* Shimmering moonpath across ocean surface */}
    <div
      className="absolute left-1/2 top-[60%] -translate-x-1/2 w-[38vw] max-w-[320px] h-[34svh] flex flex-col items-center gap-2 pt-3"
    >
      {[28, 42, 34, 54, 46, 68, 52, 78, 64].map((w, idx) => (
        <motion.span
          key={idx}
          style={{ width: `${w}%` }}
          animate={
            active
              ? { opacity: [0.2, 0.72, 0.25], x: [idx % 2 === 0 ? -4 : 4, idx % 2 === 0 ? 5 : -5, 0] }
              : { opacity: 0.35 }
          }
          transition={{ duration: 2.6 + idx * 0.25, repeat: Infinity, ease: 'easeInOut' }}
          className="h-[2.5px] rounded-full bg-[#e8f4ff]"
        />
      ))}
    </div>

    {/* Horizon mist */}
    <motion.div
      animate={active ? { x: ['-4%', '4%', '-4%'] } : undefined}
      transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
      className="absolute inset-x-[-8%] top-[53%] h-[13svh] pointer-events-none"
      style={{
        background:
          'linear-gradient(180deg, transparent 0%, rgba(207,235,255,0.28) 50%, transparent 100%)',
      }}
    />

    {/* Layered animated ocean waves */}
    <motion.svg
      viewBox="0 0 1600 180"
      preserveAspectRatio="none"
      animate={active ? { x: ['0%', '-6%', '0%'] } : undefined}
      transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
      className="absolute bottom-[10%] -left-[8%] w-[116%] h-[18svh]"
    >
      <path
        d="M0 70 Q200 35 400 70 T800 70 T1200 70 T1600 70 L1600 180 L0 180 Z"
        fill="#133d66"
        fillOpacity="0.82"
      />
    </motion.svg>

    <motion.svg
      viewBox="0 0 1600 180"
      preserveAspectRatio="none"
      animate={active ? { x: ['-5%', '3%', '-5%'] } : undefined}
      transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
      className="absolute bottom-[3%] -left-[8%] w-[116%] h-[16svh]"
    >
      <path
        d="M0 80 Q180 115 360 76 T740 82 T1160 74 T1600 80 L1600 180 L0 180 Z"
        fill="#0b2847"
        fillOpacity="0.9"
      />
    </motion.svg>

    <motion.svg
      viewBox="0 0 1600 140"
      preserveAspectRatio="none"
      animate={active ? { x: ['2%', '-5%', '2%'] } : undefined}
      transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
      className="absolute bottom-0 -left-[8%] w-[116%] h-[12svh]"
    >
      <path
        d="M0 54 Q220 26 440 58 T880 50 T1320 60 T1600 54 L1600 140 L0 140 Z"
        fill="#041224"
      />
    </motion.svg>
  </motion.div>
);

/** 2. GUNUNG — Misty alpine ridges breaking into golden-rose dawn (or optional gunung.mp4) */
const GunungWorld: React.FC<{ active: boolean }> = ({ active }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const videoSrc = outroVideoFile ? `${base}/videos/${outroVideoFile}` : '';

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    if (active) {
      void vid.play().catch(() => {});
    } else {
      vid.pause();
    }
  }, [active]);

  if (hasOutroVideo && videoSrc) {
    return (
      <video
        ref={videoRef}
        src={videoSrc}
        autoPlay
        loop
        muted
        playsInline
        preload="metadata"
        className="w-full h-full object-cover scale-105"
      />
    );
  }

  return (
    <motion.div
      animate={active ? { scale: [1, 1.07, 1.02], y: [0, -8, -3] } : { scale: 1.02 }}
      transition={{ duration: 28, repeat: Infinity, ease: 'easeInOut' }}
      className="relative w-full h-full will-change-transform"
      style={{
        background:
          'linear-gradient(180deg, #061224 0%, #102a4e 24%, #2c6094 48%, #77a8cf 67%, #e7c2a3 80%, #142842 92%, #050c18 100%)',
      }}
    >
      {STARS_SPARSE.map((s, i) => (
        <motion.span
          key={i}
          style={{ top: s.top, left: s.left, width: s.size, height: s.size }}
          animate={active ? { opacity: [0.2, 0.9, 0.2] } : { opacity: 0.45 }}
          transition={{ duration: 3.2 + (i % 3), delay: s.delay, repeat: Infinity }}
          className="absolute rounded-full bg-[#f5f7ff]"
        />
      ))}

      {/* Sunrise aura peeking behind peaks */}
      <motion.div
        animate={active ? { opacity: [0.72, 0.96, 0.72], scale: [0.95, 1.06, 0.95] } : { opacity: 0.8 }}
        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute left-1/2 bottom-[25%] -translate-x-1/2 w-[120vw] max-w-[960px] h-[52svh]"
        style={{
          background:
            'radial-gradient(ellipse at 50% 68%, rgba(255,232,194,0.68) 0%, rgba(244,186,163,0.38) 26%, rgba(166,200,226,0.16) 52%, transparent 74%)',
        }}
      />

      {/* Anamorphic lens streak */}
      <div
        className="absolute left-0 right-0 bottom-[38%] h-[2px] opacity-35"
        style={{
          background:
            'linear-gradient(90deg, transparent 5%, rgba(166,204,255,0.5) 35%, rgba(255,244,224,0.9) 50%, rgba(166,204,255,0.5) 65%, transparent 95%)',
        }}
      />

      {/* Gliding bird silhouettes */}
      {active && (
        <motion.svg
          viewBox="0 0 90 36"
          fill="none"
          initial={{ x: '-12vw', opacity: 0 }}
          animate={{ x: '112vw', y: [0, -14, -4, -18, -8], opacity: [0, 0.55, 0.55, 0] }}
          transition={{ duration: 22, repeat: Infinity, ease: 'linear' }}
          className="absolute top-[42%] left-0 w-16 h-auto text-[#153152]"
        >
          <path d="M4 18C9 14 14 14 18 18C22 14 27 14 32 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M36 10C40 7 44 7 47 10C50 7 54 7 58 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M58 24C61 21 65 21 68 24C71 21 75 21 78 24" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
        </motion.svg>
      )}

      {/* 4 alpine ridges + mist ribbons */}
      <svg viewBox="0 0 1440 420" preserveAspectRatio="none" className="absolute bottom-[14%] inset-x-0 w-full h-[38svh]">
        <path
          d="M0 300 L140 215 L260 250 L420 138 L560 218 L700 105 L850 198 L990 128 L1130 195 L1295 142 L1440 230 L1440 420 L0 420 Z"
          fill="url(#mtn-far-w)"
        />
        <defs>
          <linearGradient id="mtn-far-w" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#9ec2de" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#4877a6" stopOpacity="0.95" />
          </linearGradient>
        </defs>
      </svg>

      <motion.div
        animate={active ? { x: ['-6%', '6%', '-6%'] } : undefined}
        transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute bottom-[25%] -inset-x-[10%] h-[16svh]"
        style={{
          background:
            'linear-gradient(180deg, transparent 0%, rgba(235,244,252,0.34) 48%, rgba(244,226,210,0.22) 70%, transparent 100%)',
        }}
      />

      <svg viewBox="0 0 1440 420" preserveAspectRatio="none" className="absolute bottom-[7%] inset-x-0 w-full h-[34svh]">
        <path
          d="M0 245 L180 155 L345 235 L520 165 L695 255 L880 142 L1060 220 L1240 160 L1440 235 L1440 420 L0 420 Z"
          fill="url(#mtn-mid-w)"
        />
        <defs>
          <linearGradient id="mtn-mid-w" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#355f8f" />
            <stop offset="100%" stopColor="#142b4a" />
          </linearGradient>
        </defs>
      </svg>

      <motion.div
        animate={active ? { x: ['7%', '-7%', '7%'] } : undefined}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute bottom-[13%] -inset-x-[12%] h-[14svh]"
        style={{
          background:
            'linear-gradient(180deg, transparent 0%, rgba(190,220,245,0.28) 52%, transparent 100%)',
        }}
      />

      <svg viewBox="0 0 1440 360" preserveAspectRatio="none" className="absolute bottom-0 inset-x-0 w-full h-[27svh]">
        <path
          d="M0 160 L150 112 L310 185 L495 215 L695 245 L910 212 L1095 162 L1275 110 L1440 155 L1440 360 L0 360 Z"
          fill="#0d1e36"
        />
      </svg>

      <svg viewBox="0 0 1440 260" preserveAspectRatio="none" className="absolute bottom-0 inset-x-0 w-full h-[18svh]">
        <path
          d="M0 128 L24 98 L36 122 L58 84 L74 116 L98 92 L118 128 L142 108 L168 138 L245 170 L390 198 L720 214 L1060 192 L1245 152 L1282 118 L1304 134 L1326 92 L1346 122 L1370 86 L1392 118 L1416 96 L1440 128 L1440 260 L0 260 Z"
          fill="#050c17"
        />
      </svg>
    </motion.div>
  );
};

/** 3. BINTANG — Deep cosmos with soft nebula glow, dense starfield, and shooting stars */
const BintangWorld: React.FC<{ active: boolean }> = ({ active }) => (
  <motion.div
    animate={active ? { scale: [1, 1.05, 1] } : { scale: 1 }}
    transition={{ duration: 26, repeat: Infinity, ease: 'easeInOut' }}
    className="relative w-full h-full will-change-transform"
    style={{
      background:
        'linear-gradient(180deg, #04091a 0%, #0d1a3b 38%, #1d2f5d 68%, #2d4c7c 88%, #071021 100%)',
    }}
  >
    {/* Soft blue & blush cosmic nebula clouds */}
    <div
      className="absolute inset-0 pointer-events-none"
      style={{
        background:
          'radial-gradient(ellipse at 28% 36%, rgba(97,157,198,0.34) 0%, transparent 52%), radial-gradient(ellipse at 72% 48%, rgba(232,160,191,0.22) 0%, transparent 50%), radial-gradient(ellipse at 50% 24%, rgba(207,235,255,0.16) 0%, transparent 45%)',
      }}
    />

    {STARS_DENSE.map((s, i) => (
      <motion.span
        key={i}
        style={{ top: s.top, left: s.left, width: s.size, height: s.size }}
        animate={active ? { opacity: [0.25, 1, 0.25], scale: [0.85, 1.25, 0.85] } : { opacity: 0.65 }}
        transition={{ duration: 2.2 + (i % 4) * 0.7, delay: s.delay, repeat: Infinity }}
        className="absolute rounded-full bg-[#f8faff]"
      />
    ))}

    {/* Shooting stars */}
    {active && (
      <>
        <motion.span
          initial={{ x: '-10vw', y: '8svh', opacity: 0 }}
          animate={{ x: '115vw', y: '44svh', opacity: [0, 1, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, repeatDelay: 3.4, ease: 'easeOut' }}
          className="absolute top-0 left-0 w-24 h-[1.8px] rotate-[20deg] rounded-full"
          style={{ background: 'linear-gradient(90deg, transparent, #cfebff, #ffffff)' }}
        />
        <motion.span
          initial={{ x: '110vw', y: '14svh', opacity: 0 }}
          animate={{ x: '-15vw', y: '52svh', opacity: [0, 0.9, 0] }}
          transition={{ duration: 2.6, delay: 2.2, repeat: Infinity, repeatDelay: 4.6, ease: 'easeOut' }}
          className="absolute top-0 left-0 w-20 h-[1.5px] -rotate-[18deg] rounded-full"
          style={{ background: 'linear-gradient(90deg, #ffffff, #f4baa3, transparent)' }}
        />
      </>
    )}

    {/* Soft distant dark hills at bottom */}
    <svg viewBox="0 0 1440 160" preserveAspectRatio="none" className="absolute bottom-0 inset-x-0 w-full h-[18svh]">
      <path d="M0 95 Q280 40 580 85 T1180 65 Q1340 55 1440 90 L1440 160 L0 160 Z" fill="#071226" />
      <path d="M0 120 Q360 72 720 112 T1440 104 L1440 160 L0 160 Z" fill="#030814" />
    </svg>
  </motion.div>
);

/** 4. HUTAN — Quiet twilight pine clearing with golden light shafts & fireflies */
const HutanWorld: React.FC<{ active: boolean }> = ({ active }) => (
  <motion.div
    animate={active ? { scale: [1, 1.05, 1.01] } : { scale: 1.01 }}
    transition={{ duration: 24, repeat: Infinity, ease: 'easeInOut' }}
    className="relative w-full h-full will-change-transform"
    style={{
      background:
        'linear-gradient(180deg, #0b2434 0%, #1b4b63 32%, #558da8 58%, #bcd8e4 78%, #0f2630 96%, #06131a 100%)',
    }}
  >
    {/* Diagonal golden light shafts filtering through trees */}
    <div
      className="absolute inset-0 pointer-events-none opacity-45"
      style={{
        background:
          'linear-gradient(118deg, transparent 20%, rgba(255,238,196,0.34) 30%, transparent 40%, rgba(207,235,255,0.22) 55%, transparent 66%)',
      }}
    />

    {/* Mid-ground misty pine silhouettes */}
    <svg viewBox="0 0 1440 380" preserveAspectRatio="none" className="absolute bottom-[6%] inset-x-0 w-full h-[52svh] opacity-65">
      <path
        d="M0 380 L0 160 L32 230 L64 115 L96 245 L138 140 L176 260 L215 170 L262 290 L310 215 L360 315 L520 340 L920 340 L1080 300 L1135 210 L1182 285 L1225 145 L1268 265 L1315 110 L1358 245 L1398 155 L1440 230 L1440 380 Z"
        fill="#1a4052"
      />
    </svg>

    {/* Valley ground mist */}
    <motion.div
      animate={active ? { x: ['-5%', '5%', '-5%'] } : undefined}
      transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
      className="absolute bottom-[10%] -inset-x-[10%] h-[24svh]"
      style={{
        background:
          'linear-gradient(180deg, transparent 0%, rgba(226,240,247,0.45) 50%, transparent 100%)',
      }}
    />

    {/* Foreground deep pine silhouettes flanking the clearing */}
    <svg viewBox="0 0 1440 420" preserveAspectRatio="none" className="absolute bottom-0 inset-x-0 w-full h-[62svh]">
      <path
        d="M0 420 L0 40 L38 140 L72 20 L118 190 L165 95 L220 265 L290 355 L480 385 L960 385 L1150 350 L1220 260 L1275 85 L1328 195 L1372 25 L1412 145 L1440 50 L1440 420 Z"
        fill="#071821"
      />
    </svg>

    {/* Ascending warm fireflies */}
    {FIREFLIES.map((fly, idx) => (
      <motion.span
        key={idx}
        style={{
          left: fly.left,
          bottom: fly.bottom,
          width: fly.size + 1,
          height: fly.size + 1,
        }}
        animate={
          active
            ? { y: [0, -70, -130], x: [0, fly.dx, -fly.dx * 0.4], opacity: [0, 0.92, 0] }
            : { opacity: 0.35 }
        }
        transition={{ duration: fly.dur, delay: fly.delay, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute rounded-full bg-[#f9e8a2] shadow-[0_0_10px_rgba(249,232,162,0.9)]"
      />
    ))}
  </motion.div>
);

/** 5. AWAN — Above a glowing sky-blue & cream sea of clouds at morning fajar */
const AwanWorld: React.FC<{ active: boolean }> = ({ active }) => (
  <motion.div
    animate={active ? { scale: [1, 1.05, 1.01] } : { scale: 1.01 }}
    transition={{ duration: 24, repeat: Infinity, ease: 'easeInOut' }}
    className="relative w-full h-full will-change-transform"
    style={{
      background:
        'linear-gradient(180deg, #1d4978 0%, #4d88bc 34%, #9cc8e6 62%, #f4dfd1 84%, #619dc6 100%)',
    }}
  >
    {/* Radiant morning sun behind soft clouds */}
    <motion.div
      animate={active ? { scale: [0.94, 1.06, 0.94], opacity: [0.8, 1, 0.8] } : { opacity: 0.9 }}
      transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
      className="absolute left-1/2 top-[38%] -translate-x-1/2 -translate-y-1/2 w-[90vw] max-w-[680px] h-[52svh]"
      style={{
        background:
          'radial-gradient(circle, rgba(255,248,224,0.85) 0%, rgba(244,186,163,0.4) 30%, rgba(207,235,255,0.12) 56%, transparent 74%)',
      }}
    />

    {/* Back cloud sea bank */}
    <motion.svg
      viewBox="0 0 1600 260"
      preserveAspectRatio="none"
      animate={active ? { x: ['-4%', '4%', '-4%'] } : undefined}
      transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
      className="absolute bottom-[16%] -left-[8%] w-[116%] h-[32svh] opacity-85"
    >
      <path
        d="M0 160 C120 90 220 95 310 140 C400 70 540 65 650 130 C760 55 920 65 1030 135 C1150 75 1290 75 1400 135 C1480 95 1550 105 1600 140 L1600 260 L0 260 Z"
        fill="#f7efe7"
      />
    </motion.svg>

    {/* Mid soft sky-tinted cloud bank */}
    <motion.svg
      viewBox="0 0 1600 260"
      preserveAspectRatio="none"
      animate={active ? { x: ['4%', '-5%', '4%'] } : undefined}
      transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
      className="absolute bottom-[6%] -left-[8%] w-[116%] h-[28svh] opacity-92"
    >
      <path
        d="M0 140 C130 60 280 75 390 130 C510 55 680 60 790 135 C920 65 1090 70 1200 140 C1330 75 1480 80 1600 140 L1600 260 L0 260 Z"
        fill="#dbeaf6"
      />
    </motion.svg>

    {/* Forefront dusk-blue cloud floor */}
    <motion.svg
      viewBox="0 0 1600 200"
      preserveAspectRatio="none"
      animate={active ? { x: ['-3%', '3%', '-3%'] } : undefined}
      transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
      className="absolute bottom-0 -left-[8%] w-[116%] h-[18svh]"
    >
      <path
        d="M0 95 C140 35 280 55 410 100 C540 40 720 45 860 105 C1010 38 1190 48 1340 100 C1450 58 1540 65 1600 95 L1600 200 L0 200 Z"
        fill="#1a3e66"
      />
    </motion.svg>
  </motion.div>
);

/** 6. HORIZON — Final serene dusk sky & mirror ocean with rising warm sky-lantern sparks */
const HorizonWorld: React.FC<{ active: boolean }> = ({ active }) => (
  <motion.div
    animate={active ? { scale: [1, 1.04, 1] } : { scale: 1 }}
    transition={{ duration: 24, repeat: Infinity, ease: 'easeInOut' }}
    className="relative w-full h-full will-change-transform"
    style={{
      background:
        'linear-gradient(180deg, #061428 0%, #173a66 28%, #5b90bd 52%, #e8bfa6 63%, #5b82ab 65%, #163052 82%, #050d1b 100%)',
    }}
  >
    {STARS_SPARSE.map((s, i) => (
      <motion.span
        key={i}
        style={{ top: s.top, left: s.left, width: s.size, height: s.size }}
        animate={active ? { opacity: [0.3, 1, 0.3] } : { opacity: 0.6 }}
        transition={{ duration: 2.8 + (i % 3), delay: s.delay, repeat: Infinity }}
        className="absolute rounded-full bg-[#fffaf0]"
      />
    ))}

    {/* Warm mirror glow along horizon seam */}
    <div
      className="absolute left-1/2 top-[63%] -translate-x-1/2 -translate-y-1/2 w-[100vw] max-w-[780px] h-[26svh]"
      style={{
        background:
          'radial-gradient(ellipse at 50% 50%, rgba(255,228,186,0.65) 0%, rgba(244,186,163,0.3) 34%, transparent 70%)',
      }}
    />

    {/* Floating sky lanterns rising slowly into the twilight */}
    {LANTERNS.map((l, idx) => (
      <motion.span
        key={idx}
        style={{
          left: l.left,
          bottom: l.bottom,
          width: l.size,
          height: Math.round(l.size * 1.25),
        }}
        animate={
          active
            ? {
                y: [0, -180, -340],
                x: [0, l.dx, l.dx * 0.3],
                opacity: [0, 0.9, 0],
              }
            : { opacity: 0.4 }
        }
        transition={{ duration: l.dur, delay: l.delay, repeat: Infinity, ease: 'easeOut' }}
        className="absolute rounded-[3px] bg-[#ffe7b8] shadow-[0_0_16px_rgba(255,220,165,0.85)]"
      />
    ))}

    {/* Thin reflective water sheen lines */}
    <div className="absolute inset-x-0 top-[66%] bottom-[8%] flex flex-col justify-evenly items-center opacity-25 pointer-events-none">
      {[82, 66, 74, 58, 46].map((w, idx) => (
        <motion.span
          key={idx}
          style={{ width: `${w}%` }}
          animate={active ? { x: [idx % 2 === 0 ? -8 : 8, idx % 2 === 0 ? 8 : -8, 0] } : undefined}
          transition={{ duration: 7 + idx, repeat: Infinity, ease: 'easeInOut' }}
          className="h-px bg-[#f4e6d2]"
        />
      ))}
    </div>
  </motion.div>
);

const AnimatedWorld: React.FC<{ active: boolean; location: OutroLocation }> = ({
  active,
  location,
}) => {
  switch (location) {
    case 'samudra':
      return <SamudraWorld active={active} />;
    case 'gunung':
      return <GunungWorld active={active} />;
    case 'bintang':
      return <BintangWorld active={active} />;
    case 'hutan':
      return <HutanWorld active={active} />;
    case 'awan':
      return <AwanWorld active={active} />;
    case 'horizon':
    default:
      return <HorizonWorld active={active} />;
  }
};

export const OutroWorldBackdrop: React.FC<WorldProps> = ({
  active,
  location,
  imageUrl,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);

  const showPhoto = Boolean(imageUrl) && !imgFailed;

  // Alternate gentle Ken Burns camera pan direction per location for a real film edit feel
  const panVariant =
    location === 'samudra' || location === 'hutan'
      ? { scale: [1.04, 1.14], x: ['-1.5%', '1.5%'], y: ['0%', '-1.5%'] }
      : location === 'gunung' || location === 'awan'
      ? { scale: [1.12, 1.04], x: ['1.2%', '-1.2%'], y: ['-1%', '1%'] }
      : { scale: [1.03, 1.12], x: ['0%', '1%'], y: ['1%', '-1%'] };

  return (
    <div className="relative w-full h-full overflow-hidden">
      {/* Always-ready animated SVG parallax world underneath (instant & offline fallback) */}
      <AnimatedWorld active={active} location={location} />

      {/* Optional high-res scenic photograph with silky Ken Burns camera motion */}
      {showPhoto && (
        <motion.img
          key={imageUrl}
          src={imageUrl}
          alt=""
          loading="eager"
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={() => setImgLoaded(true)}
          onError={() => setImgFailed(true)}
          animate={active ? panVariant : { scale: 1.06, x: '0%', y: '0%' }}
          transition={{ duration: 16, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
          style={{ opacity: imgLoaded ? 0.92 : 0 }}
          className="absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 will-change-transform"
        />
      )}

      {/* Subtle cohesive sapphire/dawn film color grade over external photos */}
      {showPhoto && imgLoaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(6,18,38,0.42) 0%, rgba(16,42,78,0.18) 48%, rgba(6,14,28,0.62) 100%)',
          }}
        />
      )}
    </div>
  );
};
