import { useCallback, useEffect, useRef, useState } from 'react';
import { hasBgMusic, hasOutroMusic, outroMusicFile } from 'virtual:public-assets';
import { CONFIG } from '../data/birthday';

type AudioMode = 'bg' | 'outro';

const base = import.meta.env.BASE_URL.replace(/\/$/, '');
const BG_TARGET_VOLUME = 0.55;
const OUTRO_TARGET_VOLUME = 0.85;

const BG_SYNTH_NOTES = [261.63, 329.63, 392.0, 493.88, 392.0, 329.63, 293.66, 349.23];
// Softer, warmer chord progression for the "Penjaga Hati" ambient fallback
const OUTRO_SYNTH_NOTES = [174.61, 220.0, 261.63, 329.63, 261.63, 220.0, 196.0, 246.94, 293.66, 246.94];

function clampStartTime(audio: HTMLAudioElement, startTime: number): number {
  if (!Number.isFinite(startTime) || startTime <= 0) return 0;
  if (Number.isFinite(audio.duration) && audio.duration > 0) {
    return Math.min(startTime, Math.max(0, audio.duration - 1));
  }
  return startTime;
}

/**
 * Audio controller hook:
 * - Starts playback directly inside the user's first "Putar" tap (Android Chrome safe).
 * - Checks `hasBgMusic` / `hasOutroMusic` so missing MP3 files cause zero 404 console errors.
 * - Crossfades smoothly between background music and the outro track ("Penjaga Hati")
 *   starting from `CONFIG.outroStartTime`, and restores background music on return.
 */
export function useCinemaAudio() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [mode, setMode] = useState<AudioMode>('bg');
  const [isUsingRealBg, setIsUsingRealBg] = useState(hasBgMusic);
  const [isUsingRealOutro, setIsUsingRealOutro] = useState(false);
  const [progress, setProgress] = useState(0); // 0..1
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const bgAudioRef = useRef<HTMLAudioElement | null>(null);
  const outroAudioRef = useRef<HTMLAudioElement | null>(null);
  const outroStartAppliedRef = useRef(false);

  const ctxRef = useRef<AudioContext | null>(null);
  const synthTimerRef = useRef<number | null>(null);
  const synthStepRef = useRef(0);

  const bgFadeTimerRef = useRef<number | null>(null);
  const outroFadeTimerRef = useRef<number | null>(null);

  const modeRef = useRef<AudioMode>('bg');
  const isPlayingRef = useRef(false);
  const wasBgPlayingBeforeOutroRef = useRef(false);

  const clearFade = (timerRef: React.MutableRefObject<number | null>) => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const fadeAudioVolume = useCallback(
    (
      audio: HTMLAudioElement,
      targetVolume: number,
      durationMs: number,
      timerRef: React.MutableRefObject<number | null>,
      onComplete?: () => void
    ) => {
      clearFade(timerRef);
      const steps = Math.max(1, Math.round(durationMs / 40));
      const startVol = audio.volume;
      const delta = targetVolume - startVol;
      let step = 0;

      timerRef.current = window.setInterval(() => {
        step += 1;
        const t = Math.min(1, step / steps);
        audio.volume = Math.max(0, Math.min(1, startVol + delta * t));
        if (t >= 1) {
          clearFade(timerRef);
          onComplete?.();
        }
      }, 40);
    },
    []
  );

  const stopAmbientSynth = useCallback(() => {
    if (synthTimerRef.current !== null) {
      window.clearInterval(synthTimerRef.current);
      synthTimerRef.current = null;
    }
  }, []);

  const startAmbientSynth = useCallback(
    (variant: AudioMode) => {
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;

        if (!ctxRef.current) {
          ctxRef.current = new AudioCtx();
        }
        const ctx = ctxRef.current;
        if (ctx.state === 'suspended') {
          void ctx.resume();
        }

        const notes = variant === 'outro' ? OUTRO_SYNTH_NOTES : BG_SYNTH_NOTES;
        const intervalMs = variant === 'outro' ? 1300 : 1050;
        const noteLen = variant === 'outro' ? 1.85 : 1.35;
        const peakGain = variant === 'outro' ? 0.028 : 0.024;
        const loopLength = variant === 'outro' ? 30 : 24;

        const triggerNote = () => {
          if (!ctx || ctx.state !== 'running') return;
          const now = ctx.currentTime;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();

          const stepIdx = synthStepRef.current;
          osc.type = 'sine';
          osc.frequency.setValueAtTime(notes[stepIdx % notes.length], now);

          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.12);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + noteLen);

          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + noteLen + 0.05);

          const nextStep = (stepIdx + 1) % loopLength;
          synthStepRef.current = nextStep;
          if (modeRef.current === variant) {
            setProgress(nextStep / loopLength);
            setCurrentTime(nextStep);
            setDuration(loopLength);
          }
        };

        stopAmbientSynth();
        triggerNote();
        synthTimerRef.current = window.setInterval(triggerNote, intervalMs);
      } catch {
        // Ignore Web Audio blocks cleanly
      }
    },
    [stopAmbientSynth]
  );

  const ensureBgAudio = useCallback(() => {
    if (!bgAudioRef.current) {
      const audio = new Audio(CONFIG.music);
      audio.loop = true;
      audio.preload = 'none';
      audio.volume = BG_TARGET_VOLUME;
      audio.ontimeupdate = () => {
        if (modeRef.current !== 'bg') return;
        const dur = audio.duration || 0;
        setCurrentTime(audio.currentTime || 0);
        setDuration(dur);
        setProgress(dur > 0 ? Math.min(1, audio.currentTime / dur) : 0);
      };
      audio.onloadedmetadata = () => {
        if (modeRef.current !== 'bg') return;
        setDuration(audio.duration || 0);
      };
      audio.onerror = () => {
        if (modeRef.current === 'bg' && isPlayingRef.current) {
          startAmbientSynth('bg');
        }
      };
      bgAudioRef.current = audio;
    }
    return bgAudioRef.current;
  }, [startAmbientSynth]);

  const ensureOutroAudio = useCallback(() => {
    if (!outroAudioRef.current) {
      const src = outroMusicFile ? `${base}/music/${outroMusicFile}` : CONFIG.outroMusic;
      const audio = new Audio(src);
      audio.loop = true;
      audio.preload = 'none';
      audio.volume = 0.02;

      const applyStartTime = () => {
        if (outroStartAppliedRef.current) return;
        if (CONFIG.outroStartTime > 0) {
          try {
            audio.currentTime = clampStartTime(audio, CONFIG.outroStartTime);
          } catch {
            // Browser will allow seeking once metadata finishes loading
          }
        }
        outroStartAppliedRef.current = true;
      };

      audio.onloadedmetadata = () => {
        applyStartTime();
        if (modeRef.current === 'outro') {
          const dur = audio.duration || 0;
          setDuration(dur);
          setCurrentTime(audio.currentTime || 0);
          setProgress(dur > 0 ? Math.min(1, audio.currentTime / dur) : 0);
        }
      };
      audio.ontimeupdate = () => {
        if (modeRef.current !== 'outro') return;
        const dur = audio.duration || 0;
        setCurrentTime(audio.currentTime || 0);
        setDuration(dur);
        setProgress(dur > 0 ? Math.min(1, audio.currentTime / dur) : 0);
      };
      audio.onerror = () => {
        if (modeRef.current === 'outro' && isPlayingRef.current) {
          setIsUsingRealOutro(false);
          startAmbientSynth('outro');
        }
      };

      outroAudioRef.current = audio;
    }
    return outroAudioRef.current;
  }, [startAmbientSynth]);

  const playBg = useCallback(
    (withFadeIn = false) => {
      stopAmbientSynth();
      clearFade(bgFadeTimerRef);

      const audio = ensureBgAudio();
      if (audio.error) {
        audio.load();
      }
      audio.muted = false;
      audio.volume = withFadeIn ? 0.08 : BG_TARGET_VOLUME;
      audio
        .play()
        .then(() => {
          isPlayingRef.current = true;
          setIsPlaying(true);
          setIsUsingRealBg(true);
          if (withFadeIn) {
            fadeAudioVolume(audio, BG_TARGET_VOLUME, 900, bgFadeTimerRef);
          }
        })
        .catch(() => {
          setIsUsingRealBg(false);
          startAmbientSynth('bg');
          isPlayingRef.current = true;
          setIsPlaying(true);
        });
    },
    [ensureBgAudio, fadeAudioVolume, startAmbientSynth, stopAmbientSynth]
  );

  const playOutro = useCallback(
    (withFadeIn = true, resetToStart = false) => {
      stopAmbientSynth();
      clearFade(outroFadeTimerRef);

      // Always attempt to play the configured real MP3 file (even if dev server cache was stale)
      const audio = ensureOutroAudio();
      if (audio.error) {
        audio.load();
      }
      if (resetToStart) {
        outroStartAppliedRef.current = false;
        if (audio.readyState >= 1) {
          try {
            audio.currentTime = clampStartTime(audio, CONFIG.outroStartTime);
            outroStartAppliedRef.current = true;
          } catch {
            // handled on loadedmetadata
          }
        }
      }

      audio.muted = false;
      audio.volume = withFadeIn ? 0.2 : OUTRO_TARGET_VOLUME;
      audio
        .play()
        .then(() => {
          isPlayingRef.current = true;
          setIsPlaying(true);
          setIsUsingRealOutro(true);
          if (withFadeIn) {
            fadeAudioVolume(audio, OUTRO_TARGET_VOLUME, 750, outroFadeTimerRef);
          }
        })
        .catch(() => {
          setIsUsingRealOutro(false);
          if (resetToStart) synthStepRef.current = 0;
          startAmbientSynth('outro');
          isPlayingRef.current = true;
          setIsPlaying(true);
        });
    },
    [ensureOutroAudio, fadeAudioVolume, startAmbientSynth, stopAmbientSynth]
  );

  const start = useCallback(() => {
    if (modeRef.current === 'outro') {
      playOutro(true, false);
    } else {
      playBg(false);
    }
  }, [playBg, playOutro]);

  const pause = useCallback(() => {
    clearFade(bgFadeTimerRef);
    clearFade(outroFadeTimerRef);
    if (bgAudioRef.current) bgAudioRef.current.pause();
    if (outroAudioRef.current) outroAudioRef.current.pause();
    stopAmbientSynth();
    isPlayingRef.current = false;
    setIsPlaying(false);
  }, [stopAmbientSynth]);

  const toggle = useCallback(() => {
    if (isPlayingRef.current) {
      pause();
    } else {
      start();
    }
  }, [pause, start]);

  /**
   * Pauses main background music cleanly when entering the outro video scene
   * so `penjaga-hati.mp4` plays with its own audio track without overlap.
   */
  const switchToOutro = useCallback(() => {
    wasBgPlayingBeforeOutroRef.current = isPlayingRef.current;
    modeRef.current = 'outro';
    setMode('outro');
    isPlayingRef.current = false;
    setIsPlaying(false);

    if (bgAudioRef.current && !bgAudioRef.current.paused) {
      const bg = bgAudioRef.current;
      fadeAudioVolume(bg, 0, 500, bgFadeTimerRef, () => {
        bg.pause();
        bg.volume = BG_TARGET_VOLUME;
      });
    } else {
      clearFade(bgFadeTimerRef);
    }

    stopAmbientSynth();
  }, [fadeAudioVolume, stopAmbientSynth]);

  /**
   * Crossfades back from "Penjaga Hati" to the main background music.
   */
  const returnFromOutro = useCallback(() => {
    modeRef.current = 'bg';
    setMode('bg');

    if (outroAudioRef.current && !outroAudioRef.current.paused) {
      const outro = outroAudioRef.current;
      fadeAudioVolume(outro, 0, 550, outroFadeTimerRef, () => {
        outro.pause();
        outroStartAppliedRef.current = false;
      });
    } else {
      clearFade(outroFadeTimerRef);
      outroStartAppliedRef.current = false;
    }

    stopAmbientSynth();

    if (wasBgPlayingBeforeOutroRef.current) {
      setProgress(0);
      playBg(true);
    } else {
      isPlayingRef.current = false;
      setIsPlaying(false);
    }
  }, [fadeAudioVolume, playBg, stopAmbientSynth]);

  const seekToProgress = useCallback((ratio: number) => {
    const clamped = Math.max(0, Math.min(1, ratio));
    setProgress(clamped);

    const activeAudio =
      modeRef.current === 'outro' ? outroAudioRef.current : bgAudioRef.current;

    if (activeAudio && activeAudio.duration > 0) {
      const targetTime = clamped * activeAudio.duration;
      activeAudio.currentTime = targetTime;
      setCurrentTime(targetTime);
    } else {
      const loopLength = modeRef.current === 'outro' ? 30 : 24;
      const targetStep = Math.round(clamped * loopLength) % loopLength;
      synthStepRef.current = targetStep;
      setCurrentTime(targetStep);
      setDuration(loopLength);
    }
  }, []);

  useEffect(() => {
    let wasPlayingBeforeVideo = false;

    const onPauseBg = () => {
      wasPlayingBeforeVideo = isPlayingRef.current;
      clearFade(bgFadeTimerRef);
      clearFade(outroFadeTimerRef);
      if (bgAudioRef.current) bgAudioRef.current.pause();
      if (outroAudioRef.current) outroAudioRef.current.pause();
      stopAmbientSynth();
      isPlayingRef.current = false;
      setIsPlaying(false);
    };

    const onResumeBg = () => {
      if (wasPlayingBeforeVideo) {
        start();
      }
    };

    window.addEventListener('pause-bg-music', onPauseBg);
    window.addEventListener('resume-bg-music', onResumeBg);
    return () => {
      window.removeEventListener('pause-bg-music', onPauseBg);
      window.removeEventListener('resume-bg-music', onResumeBg);
    };
  }, [start, stopAmbientSynth]);

  useEffect(() => {
    return () => {
      clearFade(bgFadeTimerRef);
      clearFade(outroFadeTimerRef);
      stopAmbientSynth();
      if (bgAudioRef.current) {
        bgAudioRef.current.pause();
        bgAudioRef.current.src = '';
        bgAudioRef.current = null;
      }
      if (outroAudioRef.current) {
        outroAudioRef.current.pause();
        outroAudioRef.current.src = '';
        outroAudioRef.current = null;
      }
      if (ctxRef.current) {
        void ctxRef.current.close().catch(() => {});
        ctxRef.current = null;
      }
    };
  }, [stopAmbientSynth]);

  return {
    isPlaying,
    mode,
    isUsingRealOutro,
    progress,
    currentTime,
    duration,
    hasRealTrack: hasBgMusic || isUsingRealBg,
    hasOutroTrack: hasOutroMusic || isUsingRealOutro,
    start,
    pause,
    toggle,
    switchToOutro,
    returnFromOutro,
    seekToProgress,
  };
}
