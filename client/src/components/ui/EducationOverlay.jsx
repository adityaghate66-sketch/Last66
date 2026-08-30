import React from 'react';
import { motion } from 'framer-motion';
import useGameStore from '../../store/gameStore';

/**
 * EducationOverlay - Displays educational content after decisions
 * Also handles GAME OVER and SURVIVED endings.
 */
export default function EducationOverlay({ isEnding = false, onDismissEnding }) {
  const pendingEducation = useGameStore((s) => s.pendingEducation);
  const dismissEducation = useGameStore((s) => s.dismissEducation);

  if (!pendingEducation) return null;

  const isGameOver = pendingEducation.title === 'GAME OVER';
  const isSurvived = pendingEducation.title === 'SURVIVED';
  const isDecisionResult = !isGameOver && !isSurvived;

  const handleDismiss = () => {
    if (isEnding && onDismissEnding) {
      onDismissEnding();
    } else {
      dismissEducation();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 flex items-center justify-center z-50 pointer-events-auto"
      style={{ background: 'rgba(0,0,0,0.88)', backdropFilter: 'blur(8px)' }}
    >
      <motion.div
        initial={{ scale: 0.9, y: 30 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="glass rounded-sm p-8 max-w-xl w-full mx-4 max-h-[85vh] overflow-y-auto"
      >
        {/* Title */}
        <motion.h2
          initial={{ y: -10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className={`font-display text-3xl font-bold tracking-wider mb-4 text-center ${
            isGameOver
              ? 'text-danger text-glow-red'
              : isSurvived
              ? 'text-safe text-glow-green'
              : pendingEducation.correct
              ? 'text-safe text-glow-green'
              : 'text-fire-400 text-glow'
          }`}
        >
          {pendingEducation.title}
        </motion.h2>

        {/* Body */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="font-body text-sm text-smoke-300 text-center mb-6 leading-relaxed"
        >
          {pendingEducation.body}
        </motion.p>

        {/* Safety Tip */}
        {pendingEducation.safetyTip && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="glass-light rounded-sm p-5 mb-6"
          >
            <div className="flex items-start gap-3">
              <span className="text-fire-400 text-xl mt-0.5">💡</span>
              <div>
                <p className="font-display text-xs tracking-[0.2em] text-fire-400/60 uppercase mb-1">
                  Safety Advice
                </p>
                <p className="font-body text-sm text-smoke-200 leading-relaxed">
                  {pendingEducation.safetyTip}
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Lessons from wrong decisions (game over only) */}
        {isGameOver && pendingEducation.lessons && pendingEducation.lessons.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="mb-6"
          >
            <p className="font-display text-[10px] tracking-[0.2em] text-smoke-500 uppercase mb-3">
              What Went Wrong
            </p>
            <div className="space-y-2">
              {pendingEducation.lessons.map((lesson, i) => (
                <div key={i} className="flex items-start gap-2 glass-light rounded-sm p-3">
                  <span className="text-danger text-xs mt-0.5">•</span>
                  <p className="font-body text-xs text-smoke-400">{lesson}</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Survived stats */}
        {isSurvived && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="mb-6 text-center"
          >
            <div className="flex items-center justify-center gap-8">
              <div>
                <p className="font-display text-[10px] tracking-[0.2em] text-smoke-500 uppercase">Decisions</p>
                <p className="font-mono text-lg text-safe">
                  {useGameStore.getState().correctDecisions} correct
                </p>
              </div>
              <div>
                <p className="font-display text-[10px] tracking-[0.2em] text-smoke-500 uppercase">Score</p>
                <p className="font-mono text-lg text-fire-400">
                  {useGameStore.getState().score}
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Action Button */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.0 }}
          className="text-center"
        >
          <button
            onClick={handleDismiss}
            className="btn-cinematic text-xs"
          >
            {isEnding ? 'View Report' : 'Continue'}
          </button>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
