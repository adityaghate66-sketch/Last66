import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import useGameStore from '../store/gameStore';
import useAuthStore from '../store/authStore';
import { formatTime, calculateSafetyScore, getHealthColor } from '../utils/helpers';
import { SAFETY_TIPS, ACHIEVEMENTS } from '../utils/constants';

/**
 * Ending Page - Cinematic survival report after game completion
 * Reads from gameResults which persists through education dismiss.
 */
export default function EndingPage() {
  const navigate = useNavigate();
  const phase = useGameStore((s) => s.phase);
  const gameResults = useGameStore((s) => s.gameResults);
  const scenario = useGameStore((s) => s.scenario);
  const startGame = useGameStore((s) => s.startGame);
  const submitScore = useAuthStore((s) => s.submitScore);

  // If no results (direct navigation), redirect home
  useEffect(() => {
    if (!gameResults) {
      navigate('/');
    }
  }, [gameResults, navigate]);

  // Submit score to server if logged in
  useEffect(() => {
    if (gameResults) {
      submitScore({
        scenario,
        score: gameResults.score,
        survived: gameResults.survived,
        correctDecisions: gameResults.correctDecisions,
        wrongDecisions: gameResults.wrongDecisions,
        timeTaken: gameResults.timeTaken,
      });
    }
  }, [gameResults]);

  if (!gameResults) return null;

  const {
    survived,
    score,
    health,
    correctDecisions,
    wrongDecisions,
    decisionHistory,
    timeTaken,
    timer,
    speedBonus = 0,
    perfectBonus = 0,
    lessons = [],
  } = gameResults;

  const safetyScore = calculateSafetyScore(correctDecisions, wrongDecisions, timeTaken, survived);
  const totalDecisions = correctDecisions + wrongDecisions;
  const accuracy = totalDecisions > 0 ? Math.round((correctDecisions / totalDecisions) * 100) : 0;

  const randomTip = SAFETY_TIPS[Math.floor(Math.random() * SAFETY_TIPS.length)];

  // Determine achievements
  const unlockedAchievements = [];
  if (survived) unlockedAchievements.push(ACHIEVEMENTS.find((a) => a.id === 'first_survival'));
  if (wrongDecisions === 0 && survived) unlockedAchievements.push(ACHIEVEMENTS.find((a) => a.id === 'perfect_run'));
  if (timeTaken < 30 && survived) unlockedAchievements.push(ACHIEVEMENTS.find((a) => a.id === 'speed_run'));
  if (health >= 100 && survived) unlockedAchievements.push(ACHIEVEMENTS.find((a) => a.id === 'no_damage'));

  const handleReplay = () => {
    startGame();
    navigate('/play');
  };

  const handleHome = () => {
    navigate('/');
  };

  const handleScenarios = () => {
    navigate('/scenarios');
  };

  return (
    <motion.div
      className="relative w-full h-full flex items-center justify-center overflow-y-auto"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.5 }}
      style={{ background: 'linear-gradient(180deg, #0a0a0a 0%, #0f172a 50%, #0a0a0a 100%)' }}
    >
      {/* Background glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: survived
            ? 'radial-gradient(ellipse at center, rgba(34,197,94,0.06) 0%, transparent 60%)'
            : 'radial-gradient(ellipse at center, rgba(239,68,68,0.06) 0%, transparent 60%)',
        }}
      />

      <div className="relative z-10 max-w-2xl w-full px-8 py-12">
        {/* Header */}
        <motion.div
          initial={{ y: -30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3, duration: 1 }}
          className="text-center mb-12"
        >
          <h2
            className={`font-display text-5xl md:text-6xl font-black tracking-[0.2em] mb-4 ${
              survived ? 'text-safe text-glow-green' : 'text-danger text-glow-red'
            }`}
          >
            {survived ? 'SURVIVED' : 'GAME OVER'}
          </h2>
          <p className="font-body text-smoke-400 tracking-widest uppercase text-sm">
            Survival Report
          </p>
        </motion.div>

        {/* Report Card */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6, duration: 1 }}
          className="glass rounded-sm p-8 mb-8"
        >
          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
            <StatBlock label="Time" value={formatTime(timeTaken)} />
            <StatBlock label="Safety Score" value={safetyScore} suffix="/1000" />
            <StatBlock
              label="Health"
              value={`${Math.round(health)}%`}
              color={getHealthColor(health)}
            />
            <StatBlock label="Accuracy" value={`${accuracy}%`} />
          </div>

          {/* Score Breakdown */}
          <div className="flex items-center justify-center gap-8 mb-8">
            <div className="text-center">
              <p className="font-display text-xs tracking-[0.2em] text-smoke-500 uppercase">Total Score</p>
              <p className="font-mono text-3xl text-fire-400 font-bold">{score}</p>
            </div>
            {speedBonus > 0 && (
              <div className="text-center">
                <p className="font-display text-xs tracking-[0.2em] text-smoke-500 uppercase">Speed Bonus</p>
                <p className="font-mono text-lg text-safe">+{speedBonus}</p>
              </div>
            )}
            {perfectBonus > 0 && (
              <div className="text-center">
                <p className="font-display text-xs tracking-[0.2em] text-smoke-500 uppercase">Perfect Run</p>
                <p className="font-mono text-lg text-fire-300">+{perfectBonus}</p>
              </div>
            )}
          </div>

          {/* Decision Breakdown */}
          <div className="border-t border-white/5 pt-6">
            <h3 className="font-display text-xs tracking-[0.3em] text-fire-400/60 uppercase mb-4">
              Decision Log
            </h3>
            {decisionHistory.length > 0 ? (
              <div className="space-y-2">
                {decisionHistory.map((d, i) => (
                  <div key={i} className="flex items-center gap-3 text-sm">
                    <span
                      className={`w-2 h-2 rounded-full flex-shrink-0 ${
                        d.correct ? 'bg-safe' : 'bg-danger'
                      }`}
                    />
                    <span className="font-body text-smoke-300 truncate flex-1">{d.id}</span>
                    <span
                      className={`font-mono text-xs ${
                        d.correct ? 'text-safe' : 'text-danger'
                      }`}
                    >
                      {d.correct ? '+100' : '-50'}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="font-body text-sm text-smoke-500 text-center">No decisions made</p>
            )}
          </div>

          {/* Wrong Decisions Education */}
          {wrongDecisions > 0 && (
            <div className="border-t border-white/5 pt-6 mt-6">
              <h3 className="font-display text-xs tracking-[0.3em] text-fire-400/60 uppercase mb-4">
                Lessons Learned
              </h3>
              <div className="space-y-4">
                {decisionHistory
                  .filter((d) => !d.correct)
                  .map((d, i) => (
                    <div key={i} className="glass-light rounded-sm p-4">
                      <p className="font-body text-sm text-smoke-300 mb-1">
                        {d.lesson || d.explanation || 'Incorrect decision'}
                      </p>
                      {d.safetyTip && (
                        <p className="font-body text-xs text-fire-400/80 italic mt-1">
                          💡 {d.safetyTip}
                        </p>
                      )}
                    </div>
                  ))}
              </div>
            </div>
          )}
        </motion.div>

        {/* Achievements */}
        {unlockedAchievements.filter(Boolean).length > 0 && (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 1.0, duration: 1 }}
            className="mb-8"
          >
            <h3 className="font-display text-xs tracking-[0.3em] text-fire-400/60 uppercase mb-4 text-center">
              Achievements Unlocked
            </h3>
            <div className="flex flex-wrap justify-center gap-4">
              {unlockedAchievements.filter(Boolean).map((a) => (
                <div key={a.id} className="glass rounded-sm px-5 py-3 flex items-center gap-3">
                  <span className="text-2xl">{a.icon}</span>
                  <div>
                    <p className="font-display text-xs text-fire-300">{a.name}</p>
                    <p className="font-body text-xs text-smoke-400">{a.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Safety Tip */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 1.3, duration: 1 }}
          className="glass-light rounded-sm p-6 mb-10 text-center"
        >
          <p className="font-display text-xs tracking-[0.2em] text-fire-400/60 uppercase mb-2">
            Did You Know?
          </p>
          <p className="font-body text-sm text-smoke-200">{randomTip}</p>
        </motion.div>

        {/* Scenario badge */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5, duration: 1 }}
          className="text-center mb-6"
        >
          <span className="font-display text-[10px] tracking-[0.2em] text-smoke-600 uppercase">
            Scenario: {scenario?.replace('-', ' ').toUpperCase()}
          </span>
        </motion.div>

        {/* Actions */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 1.6, duration: 1 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <button onClick={handleReplay} className="btn-cinematic">
            Play Again
          </button>
          <button onClick={handleScenarios} className="btn-cinematic" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
            Choose Scenario
          </button>
          <button onClick={handleHome} className="font-display text-[10px] tracking-[0.15em] text-smoke-600 hover:text-smoke-400 transition-colors">
            Main Menu
          </button>
        </motion.div>
      </div>
    </motion.div>
  );
}

function StatBlock({ label, value, suffix = '', color }) {
  return (
    <div className="text-center">
      <p className="font-display text-xs tracking-[0.2em] text-smoke-500 uppercase mb-1">
        {label}
      </p>
      <p className="font-display text-2xl font-bold" style={{ color: color || '#f97316' }}>
        {value}
        {suffix && <span className="text-sm text-smoke-500">{suffix}</span>}
      </p>
    </div>
  );
}
