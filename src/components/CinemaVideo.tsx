import React, { useEffect, useRef, useState } from 'react';
import { CONFIG } from '../data/birthday';
import { CloudSticker, SparkleSticker, WashiTape } from './ScrapbookTrinkets';

/**
 * Maximalist Sky-Blue Video Frame:
 * - Framed like a cute cream & sky-blue pocket television / camcorder card
 * - Uses 720p H.264 for muted background loop, full-quality original for modal controls.
 */
export const CinemaVideo: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);
  const previewVideoRef = useRef<HTMLVideoElement | null>(null);
  const modalVideoRef = useRef<HTMLVideoElement | null>(null);
  const bgSrc = CONFIG.surpriseVideoBackground || CONFIG.surpriseVideo;

  const openVideo = () => {
    window.dispatchEvent(new CustomEvent('pause-bg-music'));
    previewVideoRef.current?.pause();
    setIsModalOpen(true);
  };

  const closeVideo = () => {
    if (modalVideoRef.current) {
      modalVideoRef.current.pause();
    }
    setIsModalOpen(false);
    window.dispatchEvent(new CustomEvent('resume-bg-music'));
  };

  useEffect(() => {
    const section = sectionRef.current;
    const video = previewVideoRef.current;
    if (!section || !video) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion) {
      video.pause();
      return;
    }

    let isVisible = false;

    const syncPlay = () => {
      if (isVisible && !document.hidden && !isModalOpen) {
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
      { threshold: 0.1 }
    );
    observer.observe(section);
    document.addEventListener('visibilitychange', syncPlay);

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', syncPlay);
    };
  }, [isModalOpen]);

  useEffect(() => {
    if (!isModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeVideo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isModalOpen]);

  return (
    <section
      id="video"
      ref={sectionRef}
      aria-label="Video"
      className="relative w-full min-h-[100svh] flex flex-col items-center justify-center cinema-safe-section bg-cream-dots border-t-2 border-[#1B365D] overflow-hidden"
    >
      <div className="relative w-full max-w-2xl mx-auto flex flex-col items-center text-center">
        <span className="font-hand text-xl font-bold bg-[#CFEBFF] border border-[#1B365D] rounded-full px-4 py-0.5 text-[#1B365D] mb-2">
          klip kecil
        </span>
        <h2 className="font-display text-[clamp(1.6rem,5.5vw,2.6rem)] font-semibold text-[#1B365D] mb-1.5">
          Dalam gerak
        </h2>
        <p className="text-base text-[#1B365D]/80 mb-5 sm:mb-7 max-w-md">
          Rekaman singkat yang paling layak diputar ulang dengan suara penuh.
        </p>

        {/* Pocket camcorder scrapbook card */}
        <div className="relative w-full max-w-xl bg-[#FDFBF6] border-2 border-[#1B365D] rounded-2xl p-3 sm:p-4 shadow-[6px_6px_0_#619DC6]">
          <WashiTape color="butter" className="absolute -top-3 left-6 -rotate-4 z-20" />
          <CloudSticker
            className="hidden sm:block absolute -top-8 -right-6 w-20 h-14 z-20"
            rotate={8}
          />
          <SparkleSticker
            className="hidden sm:block absolute -bottom-5 -left-5 w-11 h-11 z-20"
            rotate={-8}
          />

          <div
            className="relative w-full aspect-video rounded-xl bg-[#1B365D] border-2 border-[#1B365D] overflow-hidden"
            style={{ maxHeight: 'var(--video-max-h)' }}
          >
            <video
              ref={previewVideoRef}
              src={bgSrc}
              poster={CONFIG.surpriseVideoPoster}
              loop
              muted
              playsInline
              preload="metadata"
              className="w-full h-full object-cover opacity-85"
            />

            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#1B365D]/55 via-transparent to-[#1B365D]/20 pointer-events-none"
            />

            <div className="absolute inset-0 flex items-center justify-center">
              <button
                type="button"
                id="btn-play-video"
                onClick={openVideo}
                aria-label="Putar video dengan suara penuh"
                className="inline-flex items-center justify-center gap-3 min-w-[152px] min-h-[48px] px-7 py-3 rounded-full bg-[#F9E8A2] border-2 border-[#1B365D] text-[#1B365D] text-base font-semibold shadow-[3px_3px_0_#1B365D] hover:-translate-y-0.5 transition-transform cursor-pointer"
              >
                <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                  <path d="M4 2.5v11l9-5.5-9-5.5z" />
                </svg>
                <span>Tonton video</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Full-sound video modal */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Pemutar video"
          className="fixed inset-0 z-50 bg-[#1B365D]/92 backdrop-blur-sm flex flex-col items-center justify-center p-4 sm:p-8"
          style={{
            paddingTop: 'calc(env(safe-area-inset-top, 0px) + 16px)',
            paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 16px)',
          }}
        >
          <div className="w-full max-w-3xl flex flex-col items-end gap-3">
            <button
              type="button"
              id="btn-close-video"
              onClick={closeVideo}
              className="inline-flex items-center justify-center min-w-[48px] min-h-[48px] px-5 rounded-full border-2 border-[#1B365D] bg-[#F4F0E2] text-[#1B365D] text-base font-semibold shadow-[3px_3px_0_#619DC6] hover:bg-[#F9E8A2] cursor-pointer"
            >
              Tutup
            </button>

            <video
              ref={modalVideoRef}
              src={CONFIG.surpriseVideo}
              poster={CONFIG.surpriseVideoPoster}
              controls
              autoPlay
              playsInline
              preload="metadata"
              className="w-full max-h-[72svh] rounded-2xl bg-black border-2 border-[#FDFBF6]"
            />
          </div>
        </div>
      )}
    </section>
  );
};
