import React, { useEffect, useCallback, useState, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import useGameStore from '../store/gameStore';
import ApartmentScene from '../components/scenes/ApartmentScene';
import AudioManager from '../components/scenes/AudioManager';
import HUD from '../components/ui/HUD';
import DecisionModal from '../components/ui/DecisionModal';
import EducationOverlay from '../components/ui/EducationOverlay';
import PauseMenu from '../components/ui/PauseMenu';
import Crosshair from '../components/ui/Crosshair';
import SubtitleBar from '../components/ui/SubtitleBar';
import { ALARM_DELAY, FIRE_START_DELAY, POWER_OUT_DELAY, EARTHQUAKE_DECISIONS, FLOOD_DECISIONS, GAS_LEAK_DECISIONS } from '../utils/constants';

/**
 * Game Page - The core gameplay experience
 */
export default function GamePage() {
  const navigate = useNavigate();
  const phase = useGameStore((s) => s.phase);
  const showEducation = useGameStore((s) => s.showEducation);
  const pendingEducation = useGameStore((s) => s.pendingEducation);
  const showPauseMenu = useGameStore((s) => s.showPauseMenu);
  const gameStartTime = useGameStore((s) => s.gameStartTime);

  const scenario = useGameStore((s) => s.scenario);
  const triggerAlarm = useGameStore((s) => s.triggerAlarm);
  const startFire = useGameStore((s) => s.startFire);
  const startEarthquake = useGameStore((s) => s.startEarthquake);
  const startFlood = useGameStore((s) => s.startFlood);
  const startGasLeak = useGameStore((s) => s.startGasLeak);
  const flickerLights = useGameStore((s) => s.flickerLights);
  const powerOut = useGameStore((s) => s.powerOut);
  const startTimer = useGameStore((s) => s.startTimer);
  const setObjective = useGameStore((s) => s.setObjective);
  const dismissEducation = useGameStore((s) => s.dismissEducation);
  const showDecision = useGameStore((s) => s.showDecision);
  const markDecisionTriggered = useGameStore((s) => s.markDecisionTriggered);

  const [isLocked, setIsLocked] = useState(false);

  // ─── Redirect if wrong phase ──────────────────────────────
  useEffect(() => {
    if (phase === 'landing') navigate('/');
  }, [phase, navigate]);

  // ─── Game event sequence (varies by scenario) ─────────────
  useEffect(() => {
    if (phase !== 'playing' || !gameStartTime) return;
    const timers = [];

    if (scenario === 'fire') {
      timers.push(setTimeout(() => { triggerAlarm(); setObjective('🔔 Smoke alarm! Locate the source of the alarm'); }, ALARM_DELAY));
      timers.push(setTimeout(() => { startFire(); setObjective('🔥 Fire in the kitchen! Assess the situation and find an exit'); }, FIRE_START_DELAY));
      timers.push(setTimeout(() => { flickerLights(); }, POWER_OUT_DELAY - 5000));
      timers.push(setTimeout(() => { powerOut(); setObjective('⚡ Power out! The apartment is dark. Get to the exit!'); }, POWER_OUT_DELAY));
      timers.push(setTimeout(() => { startTimer(); setObjective('⏱️ 60 seconds! Get out now!'); }, FIRE_START_DELAY + 5000));
    } else if (scenario === 'earthquake') {
      timers.push(setTimeout(() => {
        startEarthquake();
        setObjective('🌍 EARTHQUAKE! Drop, Cover, and Hold On!');
      }, 2000));
      timers.push(setTimeout(() => {
        // Auto-trigger the first earthquake decision
        const firstDecision = EARTHQUAKE_DECISIONS[0];
        markDecisionTriggered(firstDecision.id);
        showDecision(firstDecision);
      }, 4000));
      timers.push(setTimeout(() => { startTimer(); setObjective('⏱️ Get out of the building!'); }, 8000));
    } else if (scenario === 'flood') {
      timers.push(setTimeout(() => {
        startFlood();
        setObjective('🌊 Water is rising! Move to higher ground!');
      }, 2000));
      timers.push(setTimeout(() => {
        const firstDecision = FLOOD_DECISIONS[0];
        markDecisionTriggered(firstDecision.id);
        showDecision(firstDecision);
      }, 4000));
      timers.push(setTimeout(() => { startTimer(); setObjective('⏱️ Get to the roof!'); }, 8000));
    } else if (scenario === 'gas-leak') {
      timers.push(setTimeout(() => {
        startGasLeak();
        setObjective('☠️ GAS LEAK! Do NOT use any flames or switches!');
      }, 2000));
      timers.push(setTimeout(() => {
        const firstDecision = GAS_LEAK_DECISIONS[0];
        markDecisionTriggered(firstDecision.id);
        showDecision(firstDecision);
      }, 4000));
      timers.push(setTimeout(() => { startTimer(); setObjective('⏱️ Get out NOW — the building could explode!'); }, 7000));
    }

    return () => timers.forEach(clearTimeout);
  }, [phase, gameStartTime, scenario]);

  // ─── Keyboard handler for pause ────────────────────────────
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        const state = useGameStore.getState();
        // Don't toggle pause if education or game over is showing
        if (!state.showEducation && state.phase === 'playing') {
          useGameStore.getState().togglePause();
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  // ─── Pointer lock ──────────────────────────────────────────
  const handleOverlayClick = useCallback(() => {
    const canvas = document.querySelector('canvas');
    if (canvas) {
      canvas.requestPointerLock();
    }
  }, []);

  useEffect(() => {
    const onChange = () => {
      setIsLocked(document.pointerLockElement != null);
    };
    document.addEventListener('pointerlockchange', onChange);
    return () => document.removeEventListener('pointerlockchange', onChange);
  }, []);

  // ─── Exit handler ──────────────────────────────────────────
  const handleExit = useCallback(() => {
    useGameStore.getState().stopTimer();
    useGameStore.getState().setPhase('landing');
    navigate('/scenarios');
  }, [navigate]);

  // ─── Handle education dismiss for game over ────────────────
  const handleDismissEducation = useCallback(() => {
    const state = useGameStore.getState();
    dismissEducation();
    // If game is over, navigate to ending page
    if (state.phase === 'ending') {
      navigate('/ending');
    }
  }, [dismissEducation, navigate]);

  // Determine if education is game-over / survived
  const isGameOver = pendingEducation?.title === 'GAME OVER';
  const isSurvived = pendingEducation?.title === 'SURVIVED';
  const isEndingEducation = isGameOver || isSurvived;

  return (
    <div className="relative w-full h-full">
      {/* 3D Scene */}
      <div className="absolute inset-0">
        <Canvas
          shadows
          camera={{ fov: 75, near: 0.1, far: 100, position: [0, 1.7, 0] }}
          gl={{ antialias: true, alpha: false }}
          style={{ background: '#000' }}
        >
          <Suspense fallback={null}>
            <ApartmentScene />
          </Suspense>
        </Canvas>
      </div>

      {/* Audio Manager */}
      <AudioManager />

      {/* Click-to-Play Overlay */}
      <AnimatePresence>
        {!isLocked && phase === 'playing' && !showEducation && !showPauseMenu && (
          <motion.div
            key="click-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0 z-40 flex flex-col items-center justify-center cursor-pointer"
            style={{ background: 'rgba(0,0,0,0.5)' }}
            onClick={handleOverlayClick}
          >
            <motion.div
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="text-center"
            >
              <div className="w-16 h-16 mx-auto mb-6 border-2 border-fire-400/40 rounded-full flex items-center justify-center">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-fire-400">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14.5v-9l6 4.5-6 4.5z" fill="currentColor"/>
                </svg>
              </div>
              <p className="font-display text-xl tracking-[0.2em] text-fire-400 mb-3">
                CLICK TO PLAY
              </p>
              <p className="font-body text-sm text-smoke-400 mb-6">
                Click anywhere to start moving
              </p>
              <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-left max-w-xs mx-auto">
                <ControlKey keys="W A S D" action="Move" />
                <ControlKey keys="Mouse" action="Look around" />
                <ControlKey keys="Shift" action="Run" />
                <ControlKey keys="C" action="Crouch" />
                <ControlKey keys="E" action="Interact" />
                <ControlKey keys="F" action="Extinguish" />
                <ControlKey keys="Esc" action="Pause" />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Crosshair - only when locked and playing */}
      {isLocked && phase === 'playing' && <Crosshair />}

      {/* HUD */}
      <HUD />

      {/* Decision Modal */}
      <DecisionModal />

      {/* Education Overlay - for both mid-game lessons AND game over */}
      {showEducation && pendingEducation && (
        <EducationOverlay
          isEnding={isEndingEducation}
          onDismissEnding={handleDismissEducation}
        />
      )}

      {/* Pause Menu */}
      {showPauseMenu && phase === 'playing' && <PauseMenu onExit={handleExit} />}

      {/* Subtitles */}
      <SubtitleBar />

      {/* Interaction Hint */}
      <InteractionHint />
    </div>
  );
}

function ControlKey({ keys, action }) {
  return (
    <div className="flex items-center gap-2">
      <span className="font-mono text-[10px] px-1.5 py-0.5 border border-fire-500/30 rounded text-fire-400/80 bg-fire-500/5">
        {keys}
      </span>
      <span className="font-body text-xs text-smoke-400">{action}</span>
    </div>
  );
}

function InteractionHint() {
  const show = useGameStore((s) => s.showInteractionHint);
  const hint = useGameStore((s) => s.currentHint);
  const currentDecision = useGameStore((s) => s.currentDecision);
  const showEducation = useGameStore((s) => s.showEducation);

  // Hide hint when a decision modal or education overlay is showing
  if (!show || currentDecision || showEducation) return null;

  return (
    <div className="absolute bottom-24 left-1/2 -translate-x-1/2 z-30">
      <div className="glass px-6 py-3 rounded-sm flex items-center gap-3">
        <span className="w-8 h-8 flex items-center justify-center border border-fire-500/40 rounded-sm font-display text-xs text-fire-400">
          E
        </span>
        <span className="font-body text-sm text-smoke-200 tracking-wide">{hint}</span>
      </div>
    </div>
  );
}
