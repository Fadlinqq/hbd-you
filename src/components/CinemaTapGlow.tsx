import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface TapRipple {
  id: number;
  x: number;
  y: number;
}

/**
 * Lightweight, restrained periwinkle-blue tap ripple feedback.
 */
export const CinemaTapGlow: React.FC<{ active: boolean }> = ({ active }) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [ripple, setRipple] = useState<TapRipple | null>(null);

  useEffect(() => {
    if (!active || prefersReducedMotion) return;

    let clearTimer = 0;

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      setRipple({ id: Date.now(), x: e.clientX, y: e.clientY });
      window.clearTimeout(clearTimer);
      clearTimer = window.setTimeout(() => setRipple(null), 550);
    };

    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.clearTimeout(clearTimer);
    };
  }, [active, prefersReducedMotion]);

  if (!ripple || prefersReducedMotion) return null;

  return (
    <motion.span
      key={ripple.id}
      aria-hidden="true"
      initial={{ opacity: 0.55, scale: 0.2 }}
      animate={{ opacity: 0, scale: 1.5 }}
      transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
      style={{
        left: ripple.x - 20,
        top: ripple.y - 20,
        width: 40,
        height: 40,
      }}
      className="fixed z-45 pointer-events-none rounded-full border-2 border-[#619DC6]/70 bg-[#F9E8A2]/15"
    />
  );
};
