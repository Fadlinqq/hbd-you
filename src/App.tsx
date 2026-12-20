import { useEffect, useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import Lenis from 'lenis';
import { CinemaLetterbox } from './components/CinemaLetterbox';
import { CinemaGate } from './components/CinemaGate';
import { CinemaWaveformPlayer } from './components/CinemaAudio';
import { useCinemaAudio } from './hooks/useCinemaAudio';
import { CinemaHero } from './components/CinemaHero';
import { CinemaLetter } from './components/CinemaLetter';
import { CinemaCircularGallery } from './components/CinemaCircularGallery';
import { CinemaReasons } from './components/CinemaReasons';
import { CinemaVideo } from './components/CinemaVideo';
import { CinemaRoses } from './components/CinemaRoses';
import { CinemaClosing } from './components/CinemaClosing';
import { CinemaOutroScene, SkyTransitionCurtain } from './components/CinemaOutroScene';
import { CinemaTapGlow } from './components/CinemaTapGlow';

type SceneView = 'main' | 'outro';

export function App() {
  const [hasOpened, setHasOpened] = useState(false);
  const [scene, setScene] = useState<SceneView>('main');
  const [isTransitionCovered, setIsTransitionCovered] = useState(false);
  const transitionTimersRef = useRef<number[]>([]);
  const isTransitioningRef = useRef(false);
  const audio = useCinemaAudio();

  const clearTransitionTimers = () => {
    transitionTimersRef.current.forEach((id) => window.clearTimeout(id));
    transitionTimersRef.current = [];
  };

  useEffect(() => {
    return () => clearTransitionTimers();
  }, []);

  // Use Lenis smooth scroll ONLY on desktop fine-pointer devices without reduced motion,
  // and only while in the main scrollable story (not inside the full-screen outro scene).
  useEffect(() => {
    if (!hasOpened || scene !== 'main') return;

    const isTouch =
      window.matchMedia('(pointer: coarse)').matches ||
      navigator.maxTouchPoints > 0;
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (isTouch || prefersReducedMotion) {
      return;
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [hasOpened, scene]);

  const handlePlay = () => {
    audio.start();
    setHasOpened(true);
  };

  const handleReplay = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenOutro = () => {
    if (isTransitioningRef.current || scene === 'outro') return;
    isTransitioningRef.current = true;
    clearTransitionTimers();

    // Trigger audio switch synchronously inside user tap gesture for Android Chrome autoplay
    audio.switchToOutro();

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion) {
      setScene('outro');
      window.scrollTo({ top: 0, behavior: 'instant' });
      isTransitioningRef.current = false;
      return;
    }

    setIsTransitionCovered(true);

    // Swap scene once sky-blue cloud curtain meets in the middle
    transitionTimersRef.current.push(
      window.setTimeout(() => {
        setScene('outro');
        window.scrollTo({ top: 0, behavior: 'instant' });
      }, 760)
    );

    // Part the sky curtains smoothly to reveal CinemaOutroScene
    transitionTimersRef.current.push(
      window.setTimeout(() => {
        setIsTransitionCovered(false);
        isTransitioningRef.current = false;
      }, 1020)
    );
  };

  const handleCloseOutro = () => {
    if (isTransitioningRef.current || scene === 'main') return;
    isTransitioningRef.current = true;
    clearTransitionTimers();

    audio.returnFromOutro();

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion) {
      setScene('main');
      requestAnimationFrame(() => {
        document.getElementById('closing')?.scrollIntoView({ behavior: 'instant', block: 'start' });
      });
      isTransitioningRef.current = false;
      return;
    }

    setIsTransitionCovered(true);

    transitionTimersRef.current.push(
      window.setTimeout(() => {
        setScene('main');
        requestAnimationFrame(() => {
          document.getElementById('closing')?.scrollIntoView({ behavior: 'instant', block: 'start' });
        });
      }, 760)
    );

    transitionTimersRef.current.push(
      window.setTimeout(() => {
        setIsTransitionCovered(false);
        isTransitioningRef.current = false;
      }, 1020)
    );
  };

  return (
    <div
      className={`relative w-full min-h-[100svh] overflow-x-clip ${
        scene === 'outro'
          ? 'bg-[#061020] text-[#f2f6fd]'
          : 'bg-[#a6c8e2] text-[#1b365d]'
      }`}
    >
      <CinemaLetterbox
        isOpen={hasOpened}
        variant={scene === 'outro' ? 'cinema' : 'scrapbook'}
      />
      <CinemaTapGlow active={hasOpened && scene === 'main'} />
      <SkyTransitionCurtain covered={isTransitionCovered} />

      <CinemaWaveformPlayer
        visible={hasOpened && scene === 'main'}
        isPlaying={audio.isPlaying}
        progress={audio.progress}
        currentTime={audio.currentTime}
        duration={audio.duration}
        hasRealTrack={audio.hasRealTrack}
        onTogglePlay={audio.toggle}
        onSeek={audio.seekToProgress}
      />

      <AnimatePresence>
        {!hasOpened && <CinemaGate onPlay={handlePlay} />}
      </AnimatePresence>

      {hasOpened && scene === 'main' && (
        <main className="w-full flex flex-col">
          <CinemaHero />
          <CinemaLetter />
          <CinemaCircularGallery />
          <CinemaReasons />
          <CinemaVideo />
          <CinemaRoses />
          <CinemaClosing
            onReplay={handleReplay}
            onOpenOutro={handleOpenOutro}
          />
        </main>
      )}

      {hasOpened && scene === 'outro' && (
        <CinemaOutroScene onBack={handleCloseOutro} />
      )}
    </div>
  );
}

export default App;
