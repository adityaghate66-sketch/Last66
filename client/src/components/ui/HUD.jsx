import React from 'react';
import { motion } from 'framer-motion';
import useGameStore from '../../store/gameStore';
import { formatTime } from '../../utils/helpers';
import { getHealthColor, getSmokeLevel } from '../../utils/helpers';
import Minimap from './Minimap';

/**
 * HUD - Heads-Up Display overlay during gameplay
 * Shows timer, health, smoke exposure, objective, and minimap.
 */
export default function HUD() {
  const timer = useGameStore((s) => s.timer);
  const health = useGameStore((s) => s.health);
  const smokeExposure = useGameStore((s) => s.smokeExposure);
  const objectiveText = useGameStore((s) => s.objectiveText);
  const score = useGameStore((s) => s.score);
  const phase = useGameStore((s) => s.phase);

  if (phase !== 'playing') return null;

  return (
    <div className="absolute inset-0 pointer-events-none z-20">
      {/* Top Left - Vital Info */}
      <div className="absolute top-6 left-6 space-y-3">
        {/* Timer */}
        <motion.div
          initial={{ x: -50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="glass rounded-sm px-4 py-2 flex items-center gap-3"
        >
          <div className="w-2 h-2 rounded-full bg-fire-500 animate-pulse" />
          <span className="font-display text-2xl font-bold tracking-wider" style={{
            color: timer <= 10 ? '#ef4444' : timer <= 30 ? '#f59e0b' : '#f97316'
          }}>
            {formatTime(timer)}
          </span>
        </motion.div>

        {/* Health Bar */}
        <motion.div
          initial={{ x: -50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="glass rounded-sm px-4 py-2"
        >
          <div className="flex items-center gap-2 mb-1">
            <span className="font-display text-[10px] tracking-[0.2em] text-smoke-400 uppercase">Health</span>
            <span className="font-mono text-xs" style={{ color: getHealthColor(health) }}>
              {Math.round(health)}%
            </span>
          </div>
          <div className="w-40 h-1.5 bg-smoke-800 rounded-full overflow-hidden">
            <motion.div
              className="h-full rounded-full"
              style={{ backgroundColor: getHealthColor(health) }}
              animate={{ width: `${health}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </motion.div>

        {/* Smoke Exposure */}
        <motion.div
          initial={{ x: -50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="glass rounded-sm px-4 py-2"
        >
          <div className="flex items-center gap-2 mb-1">
            <span className="font-display text-[10px] tracking-[0.2em] text-smoke-400 uppercase">Smoke</span>
            <span className="font-mono text-xs text-smoke-300">
              {getSmokeLevel(smokeExposure)}
            </span>
          </div>
          <div className="w-40 h-1.5 bg-smoke-800 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-smoke-400 rounded-full"
              animate={{ width: `${smokeExposure}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </motion.div>

        {/* Objective */}
        <motion.div
          initial={{ x: -50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="glass rounded-sm px-4 py-2 max-w-xs"
        >
          <p className="font-display text-[10px] tracking-[0.2em] text-fire-400/60 uppercase mb-1">
            Objective
          </p>
          <p className="font-body text-xs text-smoke-200 leading-relaxed">
            {objectiveText}
          </p>
        </motion.div>

        {/* Score */}
        <motion.div
          initial={{ x: -50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="glass rounded-sm px-4 py-2"
        >
          <p className="font-display text-[10px] tracking-[0.2em] text-smoke-400 uppercase mb-1">
            Score
          </p>
          <p className="font-mono text-lg text-fire-400 font-bold">
            {score}
          </p>
        </motion.div>
      </div>

      {/* Top Right - Minimap */}
      <motion.div
        initial={{ x: 50, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="absolute top-6 right-6"
      >
        <Minimap />
      </motion.div>

      {/* Bottom - Controls hint */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 0.5 }}
        transition={{ delay: 1 }}
        className="absolute bottom-4 left-0 right-0 flex justify-center"
      >
        <div className="flex items-center gap-6 text-smoke-500">
          <ControlHint keys="WASD" label="Move" />
          <ControlHint keys="Mouse" label="Look" />
          <ControlHint keys="Shift" label="Run" />
          <ControlHint keys="C" label="Crouch" />
          <ControlHint keys="E" label="Interact" />
          <ControlHint keys="F" label="Extinguish" />
          <ControlHint keys="Esc" label="Pause" />
        </div>
      </motion.div>

      {/* Low health warning overlay */}
      {health < 30 && (
        <motion.div
          className="absolute inset-0 pointer-events-none"
          animate={{ opacity: [0.1, 0.3, 0.1] }}
          transition={{ duration: 2, repeat: Infinity }}
          style={{
            background: 'radial-gradient(ellipse at center, transparent 40%, rgba(239,68,68,0.2) 100%)',
          }}
        />
      )}

      {/* Heavy smoke overlay */}
      {smokeExposure > 60 && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `rgba(0,0,0,${smokeExposure / 200})`,
          }}
        />
      )}
    </div>
  );
}

/** Single control hint */
function ControlHint({ keys, label }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="font-mono text-[10px] px-1.5 py-0.5 border border-smoke-700 rounded text-smoke-300">
        {keys}
      </span>
      <span className="font-body text-[10px] text-smoke-500">{label}</span>
    </div>
  );
}
