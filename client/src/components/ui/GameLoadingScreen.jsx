import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { LOADING_TIPS } from '../../utils/constants';

/**
 * GameLoadingScreen - In-game loading screen between landing and gameplay
 */
export default function GameLoadingScreen() {
  const [progress, setProgress] = useState(0);
  const [tipIndex, setTipIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + Math.random() * 15 + 5;
      });
    }, 200);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setTipIndex((prev) => (prev + 1) % LOADING_TIPS.length);
      return () => clearInterval(interval);
    }, 3000);
  }, []);

  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-black z-[100]">
      <div
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(ellipse at center, rgba(249,115,22,0.05) 0%, transparent 60%)',
        }}
      />

      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
        className="mb-8"
      >
        <div className="w-12 h-12 border-2 border-fire-500/30 border-t-fire-500 rounded-full" />
      </motion.div>

      <p className="font-display text-sm tracking-[0.3em] text-fire-400/40 mb-6">
        PREPARING SIMULATION
      </p>

      <div className="w-48 h-0.5 bg-smoke-800 rounded-full overflow-hidden mb-4">
        <motion.div
          className="h-full bg-fire-500"
          style={{ width: `${Math.min(progress, 100)}%` }}
        />
      </div>

      <motion.p
        key={tipIndex}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="font-body text-xs text-smoke-500 max-w-xs text-center"
      >
        {LOADING_TIPS[tipIndex]}
      </motion.p>
    </div>
  );
}
