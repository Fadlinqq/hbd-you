import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface CinemaLetterboxProps {
  isOpen: boolean;
  variant?: 'scrapbook' | 'cinema';
}

/**
 * Top & bottom letterbox curtains:
 * - 'scrapbook': Sky-blue & navy trimmed opening curtains (#619DC6 / #1B365D)
 * - 'cinema': Deep midnight-sapphire widescreen film bars (#030811) for the mountain outro
 */
export const CinemaLetterbox: React.FC<CinemaLetterboxProps> = ({
  isOpen,
  variant = 'scrapbook',
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const isCinema = variant === 'cinema';

  const openTransition = prefersReducedMotion
    ? { duration: 0.05 }
    : {
        duration: isOpen ? 2.1 : 0.4,
        delay: isOpen && !isCinema ? 0.25 : 0,
        ease: [0.22, 1, 0.36, 1] as const,
      };

  const restingHeight = isCinema
    ? 'calc(var(--bar-h) + env(safe-area-inset-top, 0px) + 12px)'
    : 'calc(var(--bar-h) + env(safe-area-inset-top, 0px))';

  const restingBottomHeight = isCinema
    ? 'calc(var(--bar-h) + env(safe-area-inset-bottom, 0px) + 12px)'
    : 'calc(var(--bar-h) + env(safe-area-inset-bottom, 0px))';

  return (
    <>
      {!isCinema && <div className="cinema-atmosphere" aria-hidden="true" />}

      {/* Top Curtain / Letterbox Bar */}
      <motion.div
        aria-hidden="true"
        initial={false}
        animate={{
          height: isOpen ? restingHeight : 'calc(50svh + 2px)',
        }}
        transition={openTransition}
        className={`fixed top-0 left-0 right-0 z-40 pointer-events-none transition-colors duration-700 ${
          isCinema
            ? 'bg-[#030811] border-b border-white/8'
            : 'bg-[#619DC6] border-b-2 border-[#1B365D]'
        }`}
      />

      {/* Bottom Curtain / Letterbox Bar */}
      <motion.div
        aria-hidden="true"
        initial={false}
        animate={{
          height: isOpen ? restingBottomHeight : 'calc(50svh + 2px)',
        }}
        transition={openTransition}
        className={`fixed bottom-0 left-0 right-0 z-40 pointer-events-none transition-colors duration-700 ${
          isCinema
            ? 'bg-[#030811] border-t border-white/8'
            : 'bg-[#619DC6] border-t-2 border-[#1B365D]'
        }`}
      />
    </>
  );
};
