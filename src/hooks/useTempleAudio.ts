import { useRef, useState, useCallback, useEffect } from 'react';

// Placeholder URLs — replace with actual audio files
const AUDIO_URLS = {
  aumDrone: '', // Looping AUM + Kuzhal drone
  yazhTyping: '', // Looping Yazh string plucks
  bellTransition: '', // Single temple bell strike
};

const STORAGE_KEY = 'temple-audio-enabled';

function fadeVolume(
  audio: HTMLAudioElement,
  target: number,
  durationMs: number,
  onDone?: () => void
) {
  const start = audio.volume;
  const diff = target - start;
  if (Math.abs(diff) < 0.01) {
    audio.volume = target;
    onDone?.();
    return;
  }
  const stepMs = 16;
  const steps = Math.max(1, Math.round(durationMs / stepMs));
  let current = 0;
  const interval = setInterval(() => {
    current++;
    const progress = Math.min(current / steps, 1);
    // Ease-in-out
    const eased = progress < 0.5
      ? 2 * progress * progress
      : 1 - Math.pow(-2 * progress + 2, 2) / 2;
    audio.volume = Math.max(0, Math.min(1, start + diff * eased));
    if (current >= steps) {
      clearInterval(interval);
      audio.volume = Math.max(0, Math.min(1, target));
      onDone?.();
    }
  }, stepMs);
  return interval;
}

export function useTempleAudio() {
  const [isAudioEnabled, setIsAudioEnabled] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const aumRef = useRef<HTMLAudioElement | null>(null);
  const yazhRef = useRef<HTMLAudioElement | null>(null);
  const bellRef = useRef<HTMLAudioElement | null>(null);
  const fadeRefs = useRef<(ReturnType<typeof setInterval> | undefined)[]>([]);

  // Initialize audio elements once
  useEffect(() => {
    if (AUDIO_URLS.aumDrone) {
      const aum = new Audio(AUDIO_URLS.aumDrone);
      aum.loop = true;
      aum.volume = 0;
      aumRef.current = aum;
    }
    if (AUDIO_URLS.yazhTyping) {
      const yazh = new Audio(AUDIO_URLS.yazhTyping);
      yazh.loop = true;
      yazh.volume = 0;
      yazhRef.current = yazh;
    }
    if (AUDIO_URLS.bellTransition) {
      const bell = new Audio(AUDIO_URLS.bellTransition);
      bell.loop = false;
      bell.volume = 0;
      bellRef.current = bell;
    }
    return () => {
      aumRef.current?.pause();
      yazhRef.current?.pause();
      bellRef.current?.pause();
      fadeRefs.current.forEach(id => id && clearInterval(id));
    };
  }, []);

  // Auto-start drone if enabled on mount
  useEffect(() => {
    if (isAudioEnabled && aumRef.current) {
      aumRef.current.play().catch(() => {});
      fadeVolume(aumRef.current, 0.6, 2000);
    }
  }, []);

  const toggleAudio = useCallback(() => {
    const next = !isAudioEnabled;
    setIsAudioEnabled(next);
    try { localStorage.setItem(STORAGE_KEY, String(next)); } catch {}

    const aum = aumRef.current;
    if (!aum) return;

    if (next) {
      aum.play().catch(() => {});
      fadeVolume(aum, 0.6, 2000);
    } else {
      fadeVolume(aum, 0, 2000, () => aum.pause());
      const yazh = yazhRef.current;
      if (yazh) fadeVolume(yazh, 0, 500, () => yazh.pause());
    }
  }, [isAudioEnabled]);

  const onFocus = useCallback(() => {
    if (!isAudioEnabled) return;
    const aum = aumRef.current;
    if (aum) fadeVolume(aum, 0.12, 800);

    const yazh = yazhRef.current;
    if (yazh) {
      yazh.play().catch(() => {});
      fadeVolume(yazh, 0.25, 800);
    }
  }, [isAudioEnabled]);

  const onBlur = useCallback(() => {
    if (!isAudioEnabled) return;
    const aum = aumRef.current;
    if (aum) fadeVolume(aum, 0.6, 800);

    const yazh = yazhRef.current;
    if (yazh) fadeVolume(yazh, 0, 800, () => yazh.pause());
  }, [isAudioEnabled]);

  const onSubmit = useCallback(() => {
    if (!isAudioEnabled) return;
    const aum = aumRef.current;
    const yazh = yazhRef.current;
    const bell = bellRef.current;

    if (aum) fadeVolume(aum, 0, 1000, () => aum.pause());
    if (yazh) fadeVolume(yazh, 0, 1000, () => yazh.pause());

    if (bell) {
      setTimeout(() => {
        bell.currentTime = 0;
        bell.volume = 0.8;
        bell.play().catch(() => {});
      }, 1000);
    }
  }, [isAudioEnabled]);

  return { isAudioEnabled, toggleAudio, onFocus, onBlur, onSubmit };
}
