import React, { useCallback, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useGameStore from '../../store/gameStore';

/**
 * DecisionModal - Presents critical decisions to the player
 * Uses processDecision as the single source of truth for scoring.
 */
export default function DecisionModal() {
  const currentDecision = useGameStore((s) => s.currentDecision);
  const processDecision = useGameStore((s) => s.processDecision);
  const setEducation = useGameStore((s) => s.setEducation);

  const [selectedIndex, setSelectedIndex] = useState(null);
  const [showResult, setShowResult] = useState(false);

  // Reset state when new decision appears
  useEffect(() => {
    setSelectedIndex(null);
    setShowResult(false);
  }, [currentDecision?.id]);

  const handleChoice = useCallback((option, index) => {
    const state = useGameStore.getState();
    // Prevent double-clicking
    if (selectedIndex !== null) return;
    // Don't process if already showing education or game is over
    if (state.showEducation || state.phase !== 'playing') return;

    setSelectedIndex(index);
    setShowResult(true);

    // Process the decision (single source of truth for scoring)
    processDecision(option);

    // If this option triggers game over or victory, DON'T call setEducation.
    // gameOver() and victory() set their own pendingEducation (GAME OVER / SURVIVED).
    // Calling setEducation after would overwrite that with the decision result.
    if (option.triggersGameOver || option.triggersVictory) {
      return;
    }

    // Show educational feedback after a brief delay
    setTimeout(() => {
      // Re-check state — game may have ended during the delay
      const s = useGameStore.getState();
      if (s.phase !== 'playing') return;
      setEducation({
        title: option.correct ? '✓ Correct' : '✗ Wrong',
        body: option.explanation,
        safetyTip: option.safetyTip,
        correct: option.correct,
      });
    }, 1800);
  }, [selectedIndex, processDecision, setEducation]);

  if (!currentDecision) return null;

  return (
    <AnimatePresence>
      <motion.div
        key={currentDecision.id}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 flex items-center justify-center z-40 pointer-events-auto"
        style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
      >
        <motion.div
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="glass rounded-sm p-8 max-w-lg w-full mx-4"
        >
          {/* Prompt */}
          <div className="mb-6">
            <p className="font-display text-[10px] tracking-[0.3em] text-fire-400/60 uppercase mb-2">
              Critical Decision
            </p>
            <h3 className="font-body text-lg text-white leading-relaxed">
              {currentDecision.prompt}
            </h3>
          </div>

          {/* Options */}
          <div className="space-y-3">
            {currentDecision.options.map((option, index) => {
              const isSelected = selectedIndex === index;
              const isCorrect = option.correct;

              let borderColor = 'border-white/10 hover:border-fire-500/30';
              if (isSelected && showResult) {
                borderColor = isCorrect ? 'border-safe/50' : 'border-danger/50';
              }

              let bgColor = '';
              if (isSelected && showResult) {
                bgColor = isCorrect ? 'bg-safe/5' : 'bg-danger/5';
              }

              return (
                <motion.button
                  key={option.id}
                  onClick={() => handleChoice(option, index)}
                  disabled={selectedIndex !== null}
                  className={`w-full text-left p-4 rounded-sm border transition-all duration-300 ${borderColor} ${bgColor} ${
                    selectedIndex !== null && !isSelected ? 'opacity-40' : ''
                  }`}
                  whileHover={selectedIndex === null ? { x: 4 } : {}}
                  whileTap={selectedIndex === null ? { scale: 0.98 } : {}}
                >
                  <div className="flex items-start gap-3">
                    <span className="font-mono text-xs text-fire-400/60 mt-0.5">
                      {String.fromCharCode(65 + index)}
                    </span>
                    <div className="flex-1">
                      <p className="font-body text-sm text-smoke-100">{option.label}</p>
                      {isSelected && showResult && (
                        <motion.p
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          className="mt-2 font-body text-xs text-smoke-400 leading-relaxed"
                        >
                          {option.explanation}
                        </motion.p>
                      )}
                    </div>
                    {isSelected && showResult && (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className={`text-lg ${isCorrect ? 'text-safe' : 'text-danger'}`}
                      >
                        {isCorrect ? '✓' : '✗'}
                      </motion.span>
                    )}
                  </div>
                </motion.button>
              );
            })}
          </div>

          {/* Timer bar - auto-selects first option if no choice made */}
          {!showResult && (
            <motion.div className="mt-4 h-0.5 bg-fire-500/20 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-fire-500/40"
                initial={{ width: '100%' }}
                animate={{ width: '0%' }}
                transition={{ duration: 20, ease: 'linear' }}
                onAnimationComplete={() => {
                  // Auto-select first option if time runs out
                  if (selectedIndex === null && currentDecision.options.length > 0) {
                    handleChoice(currentDecision.options[0], 0);
                  }
                }}
              />
            </motion.div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
