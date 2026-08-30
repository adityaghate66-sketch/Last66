import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import useGameStore from '../../store/gameStore';

/**
 * PauseMenu - Full pause menu with Resume, Restart, Main Menu, Settings
 */
export default function PauseMenu({ onExit }) {
  const navigate = useNavigate();
  const togglePause = useGameStore((s) => s.togglePause);
  const startGame = useGameStore((s) => s.startGame);
  const volume = useGameStore((s) => s.volume);
  const setVolume = useGameStore((s) => s.setVolume);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const setSoundEnabled = useGameStore((s) => s.setSoundEnabled);
  const subtitles = useGameStore((s) => s.subtitles);
  const setSubtitles = useGameStore((s) => s.setSubtitles);
  const [showSettings, setShowSettings] = useState(false);

  const handleResume = () => {
    togglePause();
  };

  const handleRestart = () => {
    startGame();
    navigate('/play');
  };

  const handleMainMenu = () => {
    if (onExit) onExit();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-50 flex items-center justify-center"
      style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(12px)' }}
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="glass rounded-sm p-8 w-full max-w-sm mx-4"
      >
        {/* Title */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 mx-auto mb-4 border border-fire-500/30 rounded-full flex items-center justify-center">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="text-fire-400">
              <rect x="6" y="4" width="4" height="16" rx="1" fill="currentColor" />
              <rect x="14" y="4" width="4" height="16" rx="1" fill="currentColor" />
            </svg>
          </div>
          <h2 className="font-display text-lg tracking-[0.3em] text-fire-400 uppercase">Paused</h2>
        </div>

        {!showSettings ? (
          /* Main Menu Buttons */
          <div className="space-y-3">
            <PauseButton onClick={handleResume} icon="▶" label="Resume" primary />
            <PauseButton onClick={handleRestart} icon="↻" label="Restart Scenario" />
            <PauseButton onClick={handleMainMenu} icon="⌂" label="Main Menu" />
            <PauseButton onClick={() => setShowSettings(true)} icon="⚙" label="Settings" />
          </div>
        ) : (
          /* Settings Panel */
          <div className="space-y-5">
            <button
              onClick={() => setShowSettings(false)}
              className="font-display text-[10px] tracking-[0.2em] text-fire-400/60 hover:text-fire-400 transition-colors mb-2"
            >
              ← BACK
            </button>

            {/* Volume */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-display text-[10px] tracking-[0.2em] text-smoke-400 uppercase">Volume</span>
                <span className="font-mono text-xs text-fire-400">{Math.round(volume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={volume}
                onChange={(e) => setVolume(parseFloat(e.target.value))}
                className="w-full h-1 bg-smoke-800 rounded-full appearance-none cursor-pointer accent-fire-500"
              />
            </div>

            {/* Sound Toggle */}
            <div className="flex items-center justify-between">
              <span className="font-display text-[10px] tracking-[0.2em] text-smoke-400 uppercase">Sound Effects</span>
              <ToggleSwitch enabled={soundEnabled} onToggle={() => setSoundEnabled(!soundEnabled)} />
            </div>

            {/* Subtitles */}
            <div className="flex items-center justify-between">
              <span className="font-display text-[10px] tracking-[0.2em] text-smoke-400 uppercase">Subtitles</span>
              <ToggleSwitch enabled={subtitles} onToggle={() => setSubtitles(!subtitles)} />
            </div>

            {/* Difficulty */}
            <div>
              <span className="font-display text-[10px] tracking-[0.2em] text-smoke-400 uppercase block mb-2">Difficulty</span>
              <div className="flex gap-2">
                {['normal', 'hard', 'nightmare'].map((d) => (
                  <button
                    key={d}
                    onClick={() => useGameStore.getState().setDifficulty(d)}
                    className={`flex-1 py-1.5 rounded-sm border text-xs font-display tracking-wider transition-all ${
                      useGameStore.getState().difficulty === d
                        ? 'border-fire-500/50 bg-fire-500/10 text-fire-400'
                        : 'border-white/10 text-smoke-500 hover:border-white/20'
                    }`}
                  >
                    {d.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            {/* Controls Reference */}
            <div className="border-t border-white/5 pt-4">
              <span className="font-display text-[10px] tracking-[0.2em] text-smoke-500 uppercase block mb-3">Controls</span>
              <div className="grid grid-cols-2 gap-y-1.5">
                <ControlRef keys="WASD" action="Move" />
                <ControlRef keys="Mouse" action="Look" />
                <ControlRef keys="Shift" action="Run" />
                <ControlRef keys="C" action="Crouch" />
                <ControlRef keys="E" action="Interact" />
                <ControlRef keys="F" action="Extinguish" />
                <ControlRef keys="Space" action="Jump" />
                <ControlRef keys="Esc" action="Pause" />
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-6 text-center">
          <p className="font-mono text-[9px] text-smoke-600">Press ESC to resume</p>
        </div>
      </motion.div>
    </motion.div>
  );
}

function PauseButton({ onClick, icon, label, primary }) {
  return (
    <motion.button
      onClick={onClick}
      whileHover={{ x: 4 }}
      whileTap={{ scale: 0.98 }}
      className={`w-full flex items-center gap-4 p-3.5 rounded-sm border transition-all ${
        primary
          ? 'border-fire-500/40 bg-fire-500/5 text-fire-400 hover:bg-fire-500/10'
          : 'border-white/10 text-smoke-300 hover:border-white/20 hover:text-white'
      }`}
    >
      <span className="text-sm w-6 text-center">{icon}</span>
      <span className="font-display text-xs tracking-[0.15em]">{label}</span>
    </motion.button>
  );
}

function ToggleSwitch({ enabled, onToggle }) {
  return (
    <button
      onClick={onToggle}
      className={`relative w-10 h-5 rounded-full transition-colors ${
        enabled ? 'bg-fire-500/40' : 'bg-smoke-800'
      }`}
    >
      <motion.div
        animate={{ x: enabled ? 20 : 2 }}
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        className={`absolute top-0.5 w-4 h-4 rounded-full transition-colors ${
          enabled ? 'bg-fire-400' : 'bg-smoke-500'
        }`}
      />
    </button>
  );
}

function ControlRef({ keys, action }) {
  return (
    <div className="flex items-center gap-2">
      <span className="font-mono text-[9px] px-1.5 py-0.5 border border-smoke-700 rounded text-smoke-400">{keys}</span>
      <span className="font-body text-[10px] text-smoke-500">{action}</span>
    </div>
  );
}
