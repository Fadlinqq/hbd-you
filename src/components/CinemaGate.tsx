import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CONFIG } from '../data/birthday';
import {
  BlueDaisySticker,
  CloudSticker,
  RibbonBowSticker,
  SparkleSticker,
  WashiTape,
} from './ScrapbookTrinkets';

interface CinemaGateProps {
  onPlay: () => void;
}

const KEYPAD_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'DEL'] as const;

/**
 * Opening gate styled like a handmade sky-blue & cream scrapbook card pinned above
 * the closed curtains. Optionally requires a 4-digit passcode (`CONFIG.passcode`)
 * before revealing the "Putar" button.
 */
export const CinemaGate: React.FC<CinemaGateProps> = ({ onPlay }) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const requiredCode = (CONFIG.passcode ?? '').replace(/\D/g, '');
  const codeLength = requiredCode.length;

  const [digits, setDigits] = useState('');
  const [status, setStatus] = useState<'locked' | 'error' | 'unlocked'>(
    codeLength > 0 ? 'locked' : 'unlocked'
  );
  const [errorMsg, setErrorMsg] = useState('');
  const [shakeCount, setShakeCount] = useState(0);
  const [isReadyToPlay, setIsReadyToPlay] = useState(codeLength === 0);

  const resetTimerRef = useRef<number | null>(null);
  const unlockTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) window.clearTimeout(resetTimerRef.current);
      if (unlockTimerRef.current !== null) window.clearTimeout(unlockTimerRef.current);
    };
  }, []);

  const verifyCode = useCallback(
    (candidate: string) => {
      if (candidate === requiredCode) {
        setStatus('unlocked');
        setErrorMsg('');
        unlockTimerRef.current = window.setTimeout(
          () => setIsReadyToPlay(true),
          prefersReducedMotion ? 100 : 380
        );
      } else {
        setStatus('error');
        setErrorMsg('Ups, sandinya belum tepat.');
        setShakeCount((c) => c + 1);
        resetTimerRef.current = window.setTimeout(() => {
          setDigits('');
          setStatus('locked');
        }, 520);
      }
    },
    [prefersReducedMotion, requiredCode]
  );

  const handleDigit = useCallback(
    (d: string) => {
      if (status === 'unlocked' || isReadyToPlay) return;
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
        resetTimerRef.current = null;
      }
      setErrorMsg('');
      setStatus('locked');
      setDigits((prev) => {
        if (prev.length >= codeLength) return prev;
        const next = prev + d;
        if (next.length === codeLength) {
          window.setTimeout(() => verifyCode(next), 90);
        }
        return next;
      });
    },
    [codeLength, isReadyToPlay, status, verifyCode]
  );

  const handleDelete = useCallback(() => {
    if (status === 'unlocked' || isReadyToPlay) return;
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }
    setErrorMsg('');
    setStatus('locked');
    setDigits((prev) => prev.slice(0, -1));
  }, [isReadyToPlay, status]);

  const handleClear = useCallback(() => {
    if (status === 'unlocked' || isReadyToPlay) return;
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }
    setErrorMsg('');
    setStatus('locked');
    setDigits('');
  }, [isReadyToPlay, status]);

  // Support physical keyboard input on desktop while locked
  useEffect(() => {
    if (isReadyToPlay || codeLength === 0) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleDelete();
      } else if (e.key === 'Escape' || e.key.toLowerCase() === 'c') {
        e.preventDefault();
        handleClear();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [codeLength, handleClear, handleDelete, handleDigit, isReadyToPlay]);

  return (
    <motion.section
      id="gate"
      aria-label={isReadyToPlay ? 'Pembuka' : 'Layar sandi'}
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.42, ease: 'easeOut' }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center px-5 text-center bg-transparent overflow-y-auto"
      style={{
        height: '100dvh',
        paddingTop: 'calc(env(safe-area-inset-top, 0px) + 12px)',
        paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 12px)',
      }}
    >
      <div className="relative z-10 max-w-sm sm:max-w-md w-full my-auto bg-[#F4F0E2] border-2 border-[#1B365D] rounded-2xl px-5 py-6 sm:px-8 sm:py-8 shadow-[6px_6px_0_#1B365D]">
        {/* Washi tape corners */}
        <WashiTape
          color="peach"
          className="absolute -top-3 left-6 -rotate-6"
        />
        <WashiTape
          color="butter"
          className="absolute -bottom-3 right-6 rotate-4"
        />

        {/* Cute printilan around the card */}
        <CloudSticker
          className="absolute -top-8 -right-4 w-16 h-12 sm:w-20 sm:h-14"
          rotate={8}
        />
        <BlueDaisySticker
          className="absolute -bottom-6 -left-4 w-12 h-12 sm:w-14 sm:h-14"
          rotate={-12}
        />
        <SparkleSticker
          className="hidden sm:block absolute top-1/2 -left-7 w-10 h-10"
          rotate={15}
        />

        <AnimatePresence mode="wait">
          {!isReadyToPlay ? (
            <motion.div
              key="passcode-step"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: -6 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            >
              <div className="flex items-center justify-center gap-2 mb-1.5">
                <span
                  aria-hidden="true"
                  className={`inline-flex items-center justify-center w-8 h-8 rounded-full border-2 border-[#1B365D] transition-colors duration-200 ${
                    status === 'unlocked'
                      ? 'bg-[#F9E8A2] text-[#1B365D]'
                      : status === 'error'
                      ? 'bg-[#E8A0BF] text-[#1B365D]'
                      : 'bg-[#CFEBFF] text-[#1B365D]'
                  }`}
                >
                  {status === 'unlocked' ? (
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="4" y="11" width="16" height="10" rx="2" />
                      <path d="M8 11V7a4 4 0 0 1 7.6-1.7" />
                    </svg>
                  ) : (
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="4" y="11" width="16" height="10" rx="2" />
                      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                    </svg>
                  )}
                </span>
                <span className="font-hand text-xl font-bold text-[#619DC6]">
                  Halaman rahasia
                </span>
              </div>

              <h1 className="font-display text-[clamp(1.35rem,4.6vw,1.85rem)] font-medium italic text-[#1B365D] leading-snug">
                Masukkan sandi dulu
              </h1>
              <p className="mt-1 text-base text-[#436288] leading-snug">
                {CONFIG.passcodeHint || 'Tanggal ulang tahunmu (4 angka)'}
              </p>

              {/* 4 PIN digit slots */}
              <motion.div
                key={`slots-${shakeCount}`}
                initial={false}
                animate={
                  status === 'error' && !prefersReducedMotion
                    ? { x: [0, -8, 8, -6, 6, -3, 3, 0] }
                    : { x: 0 }
                }
                transition={{ duration: 0.4 }}
                role="status"
                aria-live="polite"
                aria-label={`${digits.length} dari ${codeLength} angka dimasukkan`}
                className="mt-5 mb-2 flex items-center justify-center gap-3"
              >
                {Array.from({ length: codeLength }, (_, i) => {
                  const filled = i < digits.length;
                  const slotClass =
                    status === 'unlocked'
                      ? 'bg-[#F9E8A2] border-[#1B365D] shadow-[2px_2px_0_#1B365D]'
                      : status === 'error'
                      ? 'bg-[#F4BAA3]/70 border-[#1B365D] shadow-[2px_2px_0_#1B365D]'
                      : filled
                      ? 'bg-[#CFEBFF] border-[#1B365D] shadow-[2px_2px_0_#1B365D]'
                      : 'bg-[#FDFBF6] border-[#1B365D]/45';

                  return (
                    <motion.span
                      key={i}
                      animate={
                        filled && !prefersReducedMotion
                          ? { scale: [1, 1.12, 1] }
                          : { scale: 1 }
                      }
                      transition={{ duration: 0.16 }}
                      className={`w-12 h-12 rounded-xl border-2 flex items-center justify-center transition-colors duration-150 ${slotClass}`}
                    >
                      {filled && (
                        <span
                          aria-hidden="true"
                          className="w-3 h-3 rounded-full bg-[#1B365D]"
                        />
                      )}
                    </motion.span>
                  );
                })}
              </motion.div>

              {/* Inline feedback message */}
              <p
                aria-live="assertive"
                className={`min-h-[22px] text-sm font-medium mb-3 transition-opacity ${
                  status === 'unlocked'
                    ? 'text-[#1B365D] opacity-100'
                    : errorMsg
                    ? 'text-[#9E3A5C] opacity-100'
                    : 'opacity-0'
                }`}
              >
                {status === 'unlocked' ? 'Terbuka! Tunggu sebentar...' : errorMsg || ' '}
              </p>

              {/* Scrapbook numeric keypad (Android Chrome friendly, no system keyboard jump) */}
              <div
                className="grid grid-cols-3 gap-2.5 max-w-[264px] mx-auto"
                role="group"
                aria-label="Keypad sandi"
              >
                {KEYPAD_KEYS.map((key) => {
                  const isClear = key === 'C';
                  const isDel = key === 'DEL';
                  return (
                    <button
                      key={key}
                      type="button"
                      id={`pin-key-${key}`}
                      disabled={status === 'unlocked'}
                      onClick={() => {
                        if (isClear) handleClear();
                        else if (isDel) handleDelete();
                        else handleDigit(key);
                      }}
                      aria-label={
                        isClear
                          ? 'Hapus semua angka'
                          : isDel
                          ? 'Hapus satu angka'
                          : `Angka ${key}`
                      }
                      className={`min-h-[48px] h-12 rounded-xl border-2 border-[#1B365D] font-semibold text-lg shadow-[2px_2px_0_#1B365D] transition-transform duration-100 hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0_#1B365D] disabled:opacity-60 cursor-pointer flex items-center justify-center ${
                        isClear
                          ? 'bg-[#F4BAA3]/80 text-[#1B365D] text-base'
                          : isDel
                          ? 'bg-[#CFEBFF] text-[#1B365D]'
                          : 'bg-[#FDFBF6] hover:bg-[#CFEBFF]/60 text-[#1B365D]'
                      }`}
                    >
                      {isDel ? (
                        <svg
                          width="20"
                          height="20"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M21 6H9l-6 6 6 6h12a1 1 0 0 0 1-1V7a1 1 0 0 0-1-1z" />
                          <path d="m17 9-6 6" />
                          <path d="m11 9 6 6" />
                        </svg>
                      ) : (
                        key
                      )}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="play-step"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              <div className="flex items-center justify-center gap-2 mb-2">
                <RibbonBowSticker className="w-10 h-8" rotate={-8} />
                <span className="font-hand text-xl font-bold text-[#619DC6]">
                  Untuk {CONFIG.name}
                </span>
              </div>

              <h1 className="font-display text-[clamp(1.45rem,5vw,2.2rem)] font-medium italic text-[#1B365D] leading-snug mb-5">
                Sebuah kenangan kecil, sebelum hari ini berakhir.
              </h1>

              <button
                type="button"
                id="btn-putar"
                onClick={onPlay}
                className="inline-flex items-center justify-center gap-3 min-h-[48px] min-w-[152px] px-8 py-3 rounded-full border-2 border-[#1B365D] bg-[#F9E8A2] text-[#1B365D] text-base font-semibold tracking-wide shadow-[3px_3px_0_#1B365D] transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 16 16"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M4 2.5v11l9-5.5-9-5.5z" />
                </svg>
                <span>Putar</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.section>
  );
};
