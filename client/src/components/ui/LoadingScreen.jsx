import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { LOADING_TIPS } from '../../utils/constants';

/**
 * LoadingScreen - Beautiful loading screen with animated progress
 * Shows rotating logo, tips, and smooth progress bar.
 */
export default function LoadingScreen({ progress = 0 }) {
  const [tipIndex, setTipIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setTipIndex((prev) => (prev + 1) % LOADING_TIPS.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-black z-[100]">
      {/* Background gradient */}
      <div
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(ellipse at center, rgba(249,115,22,0.03) 0%, transparent 60%)',
        }}
      />

      {/* Rotating logo */}
      <motion.div
        animate={{ rotateY: 360 }}
        transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
        className="mb-12"
      >
        <div className="w-16 h-16 border border-fire-500/30 rounded-sm flex items-center justify-center">
          <span className="font-display text-2xl text-fire-400 font-bold">S</span>
        </div>
      </motion.div>

      {/* Title */}
      <h2 className="font-display text-lg tracking-[0.3em] text-fire-400/60 mb-8">
        PROJECT SAFE
      </h2>

      {/* Progress Bar */}
      <div className="w-64 h-0.5 bg-smoke-800 rounded-full overflow-hidden mb-6">
        <motion.div
          className="h-full bg-fire-500 rounded-full"
          animate={{ width: `${Math.max(progress, 10)}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>

      {/* Loading text */}
      <p className="font-mono text-xs text-smoke-500 mb-8">
        {progress > 0 ? `Loading... ${Math.round(progress)}%` : 'Initializing...'}
      </p>

      {/* Safety Tip */}
      <motion.div
        key={tipIndex}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        className="max-w-sm text-center"
      >
        <p className="font-display text-[10px] tracking-[0.2em] text-fire-400/40 uppercase mb-2">
          Safety Tip
        </p>
        <p className="font-body text-xs text-smoke-400 leading-relaxed">
          {LOADING_TIPS[tipIndex]}
        </p>
      </motion.div>
    </div>
  );
}
