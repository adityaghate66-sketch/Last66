import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useGameStore from '../../store/gameStore';

/**
 * SubtitleBar - Accessibility subtitle/caption display
 * Shows timed messages for sound effects, alarms, and dialogue.
 */
export default function SubtitleBar() {
  const subtitles = useGameStore((s) => s.subtitles);
  const alarmActive = useGameStore((s) => s.alarmActive);
  const fireStarted = useGameStore((s) => s.fireStarted);
  const powerOn = useGameStore((s) => s.powerOn);
  const phase = useGameStore((s) => s.phase);

  const [currentSubtitle, setCurrentSubtitle] = useState('');

  useEffect(() => {
    if (phase !== 'playing' || !subtitles) return;

    if (alarmActive && !fireStarted) {
      setCurrentSubtitle('🔊 Smoke alarm: BEEP BEEP BEEP');
    } else if (fireStarted && powerOn) {
      setCurrentSubtitle('🔥 Fire crackling in the kitchen...');
    } else if (!powerOn) {
      setCurrentSubtitle('⚡ Power has gone out. Darkness fills the apartment.');
    }
  }, [alarmActive, fireStarted, powerOn, phase, subtitles]);

  if (!subtitles || !currentSubtitle || phase !== 'playing') return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 10 }}
        className="absolute bottom-16 left-1/2 -translate-x-1/2 z-30 max-w-md"
      >
        <div className="glass rounded-sm px-6 py-2 text-center">
          <p className="font-body text-sm text-smoke-200">{currentSubtitle}</p>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
