import { useEffect, useRef } from 'react';
import useGameStore from '../../store/gameStore';
import audioEngine from '../../utils/audioEngine';

/**
 * AudioManager - Controls all game audio.
 * Rendered OUTSIDE the R3F Canvas, so uses requestAnimationFrame instead of useFrame.
 */
export default function AudioManager() {
  const phase = useGameStore((s) => s.phase);
  const fireStarted = useGameStore((s) => s.fireStarted);
  const alarmActive = useGameStore((s) => s.alarmActive);
  const health = useGameStore((s) => s.health);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const volume = useGameStore((s) => s.volume);
  const scenario = useGameStore((s) => s.scenario);
  const lastStepTime = useRef(0);
  const rafRef = useRef(null);

  // Sync volume and enabled state
  useEffect(() => {
    audioEngine.setVolume(volume);
    audioEngine.setEnabled(soundEnabled);
  }, [volume, soundEnabled]);

  // Start ambient on game start
  useEffect(() => {
    if (phase === 'playing') {
      audioEngine.init();
      audioEngine.resume();
      audioEngine.startAmbient();
    }
    return () => {
      if (phase !== 'playing') audioEngine.stopAll();
    };
  }, [phase]);

  // Fire sounds
  useEffect(() => {
    if (fireStarted) audioEngine.startFire();
  }, [fireStarted]);

  // Alarm sounds
  useEffect(() => {
    if (alarmActive) audioEngine.startAlarm();
  }, [alarmActive]);

  // Heartbeat when health is low
  const lowHealth = health < 40;
  useEffect(() => {
    if (lowHealth && phase === 'playing') {
      audioEngine.startHeartbeat();
    } else {
      audioEngine.stopHeartbeat();
    }
  }, [lowHealth, phase]);

  // Scenario-specific ambient sounds
  useEffect(() => {
    if (phase !== 'playing') return;
    if (scenario === 'flood') audioEngine.startWater();
    if (scenario === 'earthquake') audioEngine.startRumble();
    if (scenario === 'gas-leak') audioEngine.startGasHiss();
    return () => {
      audioEngine.stopWater();
      audioEngine.stopRumble();
      audioEngine.stopGas();
    };
  }, [scenario, phase]);

  // Footstep loop via requestAnimationFrame (outside Canvas)
  useEffect(() => {
    if (phase !== 'playing') return;

    const tick = () => {
      const state = useGameStore.getState();
      if (state.isRunning || state.isCrouching) {
        const now = Date.now();
        const interval = state.isRunning ? 280 : 500;
        if (now - lastStepTime.current > interval) {
          audioEngine.playFootstep();
          lastStepTime.current = now;
        }
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [phase]);

  // Stop everything on game end
  useEffect(() => {
    if (phase === 'ending' || phase === 'landing') {
      setTimeout(() => audioEngine.stopAll(), 500);
    }
  }, [phase]);

  return null;
}
