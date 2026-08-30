import { useCallback, useRef, useEffect } from 'react';
import useGameStore from '../store/gameStore';

/**
 * useAudio - Centralized audio management hook
 * Handles all game sounds: alarm, fire, footsteps, heartbeat, ambience.
 */
export default function useAudio() {
  const audioContext = useRef(null);
  const oscillators = useRef({});
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const volume = useGameStore((s) => s.volume);

  // Initialize audio context on first user interaction
  const initAudio = useCallback(() => {
    if (!audioContext.current) {
      audioContext.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    return audioContext.current;
  }, []);

  // Play a tone (for procedural sounds)
  const playTone = useCallback((frequency, duration, type = 'sine', vol = 0.3) => {
    if (!soundEnabled) return;
    const ctx = initAudio();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(frequency, ctx.currentTime);
    gain.gain.setValueAtTime(vol * volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + duration);
  }, [soundEnabled, volume, initAudio]);

  // Alarm sound (repeating beep)
  const playAlarm = useCallback(() => {
    if (!soundEnabled) return;
    const ctx = initAudio();
    if (!ctx) return;

    const playBeep = () => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      gain.gain.setValueAtTime(0.15 * volume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.3);
    };

    // Beep pattern
    playBeep();
    setTimeout(playBeep, 400);
    setTimeout(playBeep, 800);
  }, [soundEnabled, volume, initAudio]);

  // Fire crackling (noise)
  const startFireSound = useCallback(() => {
    if (!soundEnabled) return;
    const ctx = initAudio();
    if (!ctx) return;

    // Create filtered noise for crackling
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.1;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 2000;
    filter.Q.value = 0.5;

    const gain = ctx.createGain();
    gain.gain.value = 0.08 * volume;

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    source.start();
    oscillators.current.fire = { source, gain };
  }, [soundEnabled, volume, initAudio]);

  // Heartbeat sound
  const playHeartbeat = useCallback(() => {
    if (!soundEnabled) return;
    const ctx = initAudio();
    if (!ctx) return;

    const playBeat = () => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(60, ctx.currentTime);
      gain.gain.setValueAtTime(0.2 * volume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.2);

      // Double beat
      setTimeout(() => {
        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(50, ctx.currentTime);
        gain2.gain.setValueAtTime(0.15 * volume, ctx.currentTime);
        gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        osc2.start(ctx.currentTime);
        osc2.stop(ctx.currentTime + 0.15);
      }, 150);
    };

    playBeat();
  }, [soundEnabled, volume, initAudio]);

  // Stop all sounds
  const stopAll = useCallback(() => {
    Object.values(oscillators.current).forEach(({ source, gain }) => {
      try {
        gain.gain.exponentialRampToValueAtTime(0.001, audioContext.current.currentTime + 0.5);
        setTimeout(() => source.stop(), 500);
      } catch (e) {}
    });
    oscillators.current = {};
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopAll();
      if (audioContext.current) {
        audioContext.current.close();
      }
    };
  }, [stopAll]);

  return {
    initAudio,
    playTone,
    playAlarm,
    startFireSound,
    playHeartbeat,
    stopAll,
  };
}
