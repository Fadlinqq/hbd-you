import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CONFIG } from '../data/birthday';
import {
  BlueDaisySticker,
  CloudSticker,
  RibbonBowSticker,
  WashiTape,
} from './ScrapbookTrinkets';

const REACTION_STORAGE_KEY = 'hbd-outro-reaction-v1';

/**
 * Twilight-blue cinema splash curtain shown when transitioning into/out of the video.
 */
export const SkyTransitionCurtain: React.FC<{ covered: boolean }> = ({ covered }) => {
  const prefersReducedMotion = Boolean(useReducedMotion());

  const transition = prefersReducedMotion
    ? { duration: 0.08 }
    : { duration: 0.72, ease: [0.65, 0, 0.35, 1] as const };

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-50 pointer-events-none overflow-hidden"
    >
      <motion.div
        initial={{ y: '-105%' }}
        animate={{ y: covered ? '0%' : '-105%' }}
        transition={transition}
        className="absolute inset-x-0 top-0 h-[52svh] bg-[#040a14]"
      />
      <motion.div
        initial={{ y: '105%' }}
        animate={{ y: covered ? '0%' : '105%' }}
        transition={transition}
        className="absolute inset-x-0 bottom-0 h-[52svh] bg-[#040a14]"
      />

      <AnimatePresence>
        {covered && (
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.28 }}
            className="absolute inset-0 flex flex-col items-center justify-center text-center px-6"
          >
            <p className="font-editorial italic text-4xl sm:text-5xl text-[#f7f2e8] tracking-[-0.015em]">
              {CONFIG.outroTitle}
            </p>
            <span className="mt-3 h-px w-12 bg-[#f4baa3]/70" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

interface ReactionOption {
  id: string;
  label: string;
  reply: string;
  bg: string;
}

const REACTIONS: ReactionOption[] = [
  {
    id: 'terharu',
    label: 'Terharu',
    reply: 'Terima kasih sudah mau melihatnya sampai selesai.',
    bg: 'bg-[#CFEBFF]',
  },
  {
    id: 'senyum',
    label: 'Senyum sendiri',
    reply: 'Senang kalau ini berhasil bikin kamu tersenyum hari ini.',
    bg: 'bg-[#F9E8A2]',
  },
  {
    id: 'suka',
    label: 'Suka banget',
    reply: 'Setiap detail kecil di sini memang dibuat khusus untuk kamu.',
    bg: 'bg-[#F4BAA3]/80',
  },
  {
    id: 'speechless',
    label: 'Speechless',
    reply: 'Tidak apa-apa, nikmati saja harimu dengan tenang ya.',
    bg: 'bg-[#E8A0BF]/70',
  },
];

const ReactionIcon: React.FC<{ id: string }> = ({ id }) => {
  switch (id) {
    case 'terharu':
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
        </svg>
      );
    case 'senyum':
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <path d="M8 14s1.5 2 4 2 4-2 4-2" />
          <line x1="9" y1="9" x2="9.01" y2="9" />
          <line x1="15" y1="9" x2="15.01" y2="9" />
        </svg>
      );
    case 'suka':
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      );
    default:
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
        </svg>
      );
  }
};

interface CinemaOutroSceneProps {
  onBack: () => void;
}

/**
 * Pure Fullscreen Outro Video Scene ("Ada satu lagi"):
 * - Splash curtain parts directly into `public/images/penjaga-hati.mp4`.
 * - On portrait phones, automatically rotates the video 90deg to fill the screen sideways (landscape).
 * - Zero visible controls/buttons while playing — only the video itself.
 * - When the video finishes, smoothly returns upright and reveals the "Reaksi kamu gimana?" form.
 */
export const CinemaOutroScene: React.FC<CinemaOutroSceneProps> = ({ onBack }) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const videoSrc = CONFIG.outroVideo ?? `${base}/images/penjaga-hati.mp4`;

  const [isPortraitMobile, setIsPortraitMobile] = useState(false);
  const [needsTapToPlay, setNeedsTapToPlay] = useState(false);
  const [hasEnded, setHasEnded] = useState(false);

  // Interactive reaction state (restored gently from localStorage if previously saved)
  const [selectedReaction, setSelectedReaction] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(REACTION_STORAGE_KEY);
      if (!saved) return '';
      const parsed = JSON.parse(saved) as { reaction?: string };
      return parsed.reaction ?? '';
    } catch {
      return '';
    }
  });
  const [reactionNote, setReactionNote] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(REACTION_STORAGE_KEY);
      if (!saved) return '';
      const parsed = JSON.parse(saved) as { note?: string };
      return parsed.note ?? '';
    } catch {
      return '';
    }
  });
  const [isSaved, setIsSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  // Detect portrait phone viewport so the landscape video auto-rotates sideways
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 900px) and (orientation: portrait)');
    const update = () => setIsPortraitMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // Unlock orientation if the browser allowed locking
  useEffect(() => {
    if (!hasEnded) return;
    try {
      screen.orientation?.unlock?.();
    } catch {
      // Orientation API not supported or not locked
    }
  }, [hasEnded]);

  const tryPlay = useCallback(async (video: HTMLVideoElement) => {
    try {
      video.muted = false;
      await video.play();
      setNeedsTapToPlay(false);
    } catch {
      // Strict autoplay fallback: prompt a single tap only if blocked
      setNeedsTapToPlay(true);
    }
  }, []);

  // Start playing `penjaga-hati.mp4` automatically right after the splash curtain parts
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    void tryPlay(video);

    const onVisibility = () => {
      if (document.hidden && !video.paused) {
        video.pause();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      video.pause();
      try {
        screen.orientation?.unlock?.();
      } catch {
        // ignore
      }
    };
  }, [tryPlay]);

  const handleRestart = () => {
    const video = videoRef.current;
    setHasEnded(false);
    if (!video) return;
    video.currentTime = 0;
    void tryPlay(video);
  };

  const handleTapStart = () => {
    const video = videoRef.current;
    if (!video) return;
    void tryPlay(video);
  };

  const handleSaveReaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReaction && !reactionNote.trim()) return;
    try {
      localStorage.setItem(
        REACTION_STORAGE_KEY,
        JSON.stringify({
          reaction: selectedReaction,
          note: reactionNote.trim(),
          at: new Date().toISOString(),
        })
      );
    } catch {
      // Ignore storage restrictions
    }
    setIsSaved(true);
    setCopied(false);
  };

  const activeReactionObj = REACTIONS.find((r) => r.id === selectedReaction);

  const buildReactionMessage = () => {
    const lines = [`Reaksiku: ${activeReactionObj?.label ?? 'Sudah nonton'}`];
    if (reactionNote.trim()) lines.push(`"${reactionNote.trim()}"`);
    return lines.join('\n');
  };

  const handleSendWhatsApp = () => {
    const rawNumber = (CONFIG.whatsappNumber ?? '').replace(/\D/g, '');
    const text = encodeURIComponent(buildReactionMessage());
    const url = rawNumber
      ? `https://wa.me/${rawNumber}?text=${text}`
      : `https://wa.me/?text=${text}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleCopyReaction = async () => {
    const text = buildReactionMessage();
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      // Silently ignore clipboard denial on older browsers
    }
  };

  // Auto-rotate sideways ONLY while video is actively playing on a portrait phone
  const rotateSideways = !hasEnded && isPortraitMobile;

  return (
    <motion.section
      id="outro-scene"
      aria-label={`Video penutup · ${CONFIG.outroTitle}`}
      initial={prefersReducedMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="fixed inset-0 z-40 w-full h-[100dvh] min-h-[100svh] overflow-hidden bg-[#000000] text-[#f7f3eb] flex flex-col justify-center items-center select-none"
    >
      {/* Pure fullscreen video stage (auto-rotates 90deg on portrait phone, returns upright on end) */}
      <div
        className={
          rotateSideways
            ? 'fixed left-1/2 top-1/2 w-[100dvh] h-[100vw] -translate-x-1/2 -translate-y-1/2 rotate-90 bg-black flex items-center justify-center'
            : 'fixed inset-0 w-full h-full bg-black flex items-center justify-center'
        }
      >
        <video
          ref={videoRef}
          src={videoSrc}
          playsInline
          preload="auto"
          onPlay={() => setNeedsTapToPlay(false)}
          onEnded={() => setHasEnded(true)}
          className={`w-full h-full object-contain transition-opacity duration-500 ${
            hasEnded ? 'opacity-20 blur-[3px]' : 'opacity-100'
          }`}
        />
      </div>

      {/* Minimal tap-to-play trigger shown ONLY if browser strictly blocks autoplay */}
      <AnimatePresence>
        {needsTapToPlay && !hasEnded && (
          <motion.button
            key="tap-to-play"
            type="button"
            id="btn-outro-start-video"
            onClick={handleTapStart}
            aria-label="Putar video"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 cursor-pointer"
          >
            <span
              className={`inline-flex items-center justify-center w-20 h-20 rounded-full bg-[#F9E8A2] border-2 border-[#1B365D] text-[#1B365D] shadow-[4px_4px_0_#1B365D] ${
                rotateSideways ? 'rotate-90' : ''
              }`}
            >
              <svg width="26" height="26" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                <path d="M4.2 2.4v11.2l9-5.6-9-5.6z" />
              </svg>
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* End Reaction Card (always upright portrait-friendly after video finishes) */}
      <AnimatePresence>
        {hasEnded && (
          <motion.div
            key="reaction-card"
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-50 w-full h-full flex items-center justify-center px-4 overflow-y-auto select-text"
            style={{
              paddingTop: 'calc(env(safe-area-inset-top, 0px) + 16px)',
              paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 16px)',
            }}
          >
            <div className="relative w-full max-w-md my-auto bg-[#F4F0E2] text-[#1B365D] border-2 border-[#1B365D] rounded-2xl px-5 py-6 sm:px-7 sm:py-7 shadow-[6px_6px_0_#1B365D]">
              <WashiTape color="peach" className="absolute -top-3 left-6 -rotate-4 pointer-events-none" />
              <WashiTape color="butter" className="absolute -top-3 right-6 rotate-5 pointer-events-none" />
              <CloudSticker className="hidden sm:block absolute -top-8 -right-6 w-16 h-12 pointer-events-none" rotate={8} />
              <BlueDaisySticker className="hidden sm:block absolute -bottom-5 -left-5 w-12 h-12 pointer-events-none" rotate={-10} />

              <div className="flex items-center justify-center gap-2 mb-1">
                <RibbonBowSticker className="w-9 h-7" rotate={-8} />
                <span className="font-hand text-xl font-bold text-[#619DC6]">
                  Setelah menonton
                </span>
              </div>

              <h2 className="font-display italic text-[clamp(1.5rem,5vw,2rem)] font-medium text-[#1B365D] text-center leading-tight">
                Reaksi kamu gimana?
              </h2>
              <p className="mt-1 text-base text-[#436288] text-center leading-snug">
                Pilih satu yang paling pas, atau tulis sedikit pesan di bawah.
              </p>

              <form onSubmit={handleSaveReaction} className="mt-4 space-y-3.5">
                <div className="grid grid-cols-2 gap-2.5">
                  {REACTIONS.map((item) => {
                    const active = selectedReaction === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setSelectedReaction(item.id);
                          setIsSaved(false);
                          setCopied(false);
                        }}
                        aria-pressed={active}
                        className={`min-h-[48px] px-3 py-2 rounded-xl border-2 border-[#1B365D] text-sm sm:text-base font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                          active
                            ? `${item.bg} shadow-[3px_3px_0_#1B365D] -translate-y-0.5`
                            : 'bg-[#FDFBF6] hover:bg-[#CFEBFF]/50'
                        }`}
                      >
                        <ReactionIcon id={item.id} />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div>
                  <label htmlFor="reaction-note" className="sr-only">
                    Catatan reaksi
                  </label>
                  <textarea
                    id="reaction-note"
                    rows={2}
                    maxLength={220}
                    value={reactionNote}
                    onChange={(e) => {
                      setReactionNote(e.target.value);
                      setIsSaved(false);
                      setCopied(false);
                    }}
                    placeholder="Tulis sedikit di sini kalau mau..."
                    className="w-full rounded-xl border-2 border-[#1B365D] bg-[#FDFBF6] px-3.5 py-2.5 text-base text-[#1B365D] placeholder:text-[#436288]/70 resize-none focus:outline-none focus:ring-2 focus:ring-[#619DC6]"
                  />
                </div>

                {isSaved ? (
                  <div className="rounded-xl border-2 border-[#1B365D] bg-[#CFEBFF]/75 px-3.5 py-3 text-center">
                    <p className="text-sm sm:text-base font-medium text-[#1B365D]">
                      {activeReactionObj?.reply ?? 'Reaksimu sudah tersimpan.'}
                    </p>
                    <div className="mt-2.5 flex items-center justify-center gap-2">
                      <button
                        type="button"
                        id="btn-outro-whatsapp"
                        onClick={handleSendWhatsApp}
                        className="min-h-[44px] flex-1 px-4 rounded-full border-2 border-[#1B365D] bg-[#F9E8A2] text-[#1B365D] text-sm font-semibold shadow-[2px_2px_0_#1B365D] cursor-pointer active:translate-y-0.5"
                      >
                        Kirim ke WhatsApp
                      </button>
                      <button
                        type="button"
                        onClick={handleCopyReaction}
                        className="min-h-[44px] px-4 rounded-full border-2 border-[#1B365D] bg-[#FDFBF6] text-[#1B365D] text-sm font-semibold shadow-[2px_2px_0_#1B365D] cursor-pointer active:translate-y-0.5"
                      >
                        {copied ? 'Tersalin!' : 'Salin'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="submit"
                    disabled={!selectedReaction && !reactionNote.trim()}
                    className="w-full min-h-[48px] rounded-full border-2 border-[#1B365D] bg-[#F9E8A2] text-[#1B365D] font-semibold text-base shadow-[3px_3px_0_#1B365D] hover:-translate-y-0.5 active:translate-y-0.5 transition-transform disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
                  >
                    Simpan reaksi
                  </button>
                )}
              </form>

              <div className="mt-4 pt-3 border-t border-[#1B365D]/20 flex items-center justify-center gap-2.5">
                <button
                  type="button"
                  id="btn-outro-replay"
                  onClick={handleRestart}
                  className="min-h-[48px] flex-1 px-4 rounded-full border-2 border-[#1B365D] bg-[#CFEBFF] text-[#1B365D] font-semibold text-sm sm:text-base shadow-[2px_2px_0_#1B365D] active:translate-y-0.5 cursor-pointer"
                >
                  Putar lagi
                </button>
                <button
                  type="button"
                  id="btn-outro-home"
                  onClick={onBack}
                  className="min-h-[48px] flex-1 px-4 rounded-full border-2 border-[#1B365D] bg-[#FDFBF6] text-[#1B365D] font-semibold text-sm sm:text-base shadow-[2px_2px_0_#1B365D] active:translate-y-0.5 cursor-pointer"
                >
                  Kembali
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
};
