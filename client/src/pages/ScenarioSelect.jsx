import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import useGameStore from '../store/gameStore';
import useAuthStore from '../store/authStore';

const SCENARIOS = [
  {
    id: 'fire',
    title: 'APARTMENT FIRE',
    subtitle: 'Kitchen fire spreads rapidly',
    description: 'A cooking fire ignites in the kitchen. Smoke fills the apartment as the fire spreads. You have 60 seconds to make the right decisions and escape.',
    difficulty: 'Medium',
    duration: '60s',
    icon: '🔥',
    color: '#ef4444',
    glowColor: 'rgba(239,68,68,0.15)',
    lessons: ['Check doors before opening', 'Stay low under smoke', 'Know your exit routes'],
  },
  {
    id: 'earthquake',
    title: 'EARTHQUAKE',
    subtitle: 'Magnitude 7.2 strikes the city',
    description: 'The ground shakes violently. Cracks form in the walls, furniture topples, and gas lines rupture. Protect yourself and find safe evacuation.',
    difficulty: 'Hard',
    duration: '90s',
    icon: '🌍',
    color: '#f59e0b',
    glowColor: 'rgba(245,158,11,0.15)',
    lessons: ['Drop, Cover, Hold On', 'Stay away from windows', 'Check for gas leaks after shaking'],
  },
  {
    id: 'flood',
    title: 'FLASH FLOOD',
    subtitle: 'Rising water from burst pipe',
    description: 'A major water main breaks below the building. Water rushes in through the ground floor. Electrical hazards multiply as water levels rise.',
    difficulty: 'Medium',
    duration: '75s',
    icon: '🌊',
    color: '#3b82f6',
    glowColor: 'rgba(59,130,246,0.15)',
    lessons: ['Never touch electrical outlets in water', 'Move to higher ground', 'Avoid elevator shafts'],
  },
  {
    id: 'gas-leak',
    title: 'GAS LEAK',
    subtitle: 'Natural gas detected in building',
    description: 'A strong gas smell fills the apartment. A single spark could cause an explosion. Do NOT create any ignition sources.',
    difficulty: 'Hard',
    duration: '45s',
    icon: '☠️',
    color: '#a855f7',
    glowColor: 'rgba(168,85,247,0.15)',
    lessons: ['Never light matches or lighters', 'Open windows for ventilation', 'Leave the building immediately'],
  },
];

/**
 * ScenarioSelect - Choose which disaster to simulate
 */
export default function ScenarioSelect() {
  const navigate = useNavigate();
  const startGame = useGameStore((s) => s.startGame);
  const setScenario = useGameStore((s) => s.setScenario);
  const user = useAuthStore((s) => s.user);

  const handleSelect = (scenarioId) => {
    setScenario(scenarioId);
    startGame();
    navigate('/play');
  };

  return (
    <div className="relative w-full h-full overflow-y-auto"
      style={{ background: 'linear-gradient(180deg, #0a0a0a 0%, #0f172a 40%, #0a0a0a 100%)' }}>

      {/* Background glow */}
      <div className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse at center, rgba(249,115,22,0.03) 0%, transparent 50%)' }} />

      <div className="relative z-10 max-w-4xl mx-auto px-6 py-12">
        {/* Header */}
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-12"
        >
          <div className="flex items-center justify-center gap-4 mb-4">
            <div className="h-px w-12 bg-fire-500/20" />
            <p className="font-display text-[10px] tracking-[0.4em] text-fire-400/40 uppercase">Select Scenario</p>
            <div className="h-px w-12 bg-fire-500/20" />
          </div>
          <h1 className="font-display text-3xl md:text-4xl font-black tracking-[0.2em] text-white mb-3">
            CHOOSE YOUR <span className="text-fire-400">DISASTER</span>
          </h1>
          <p className="font-body text-sm text-smoke-400 max-w-lg mx-auto">
            Each scenario teaches critical survival skills through realistic simulations.
            Make the right decisions to survive.
          </p>
          {user && (
            <p className="font-body text-xs text-fire-400/40 mt-3">Welcome, {user.name}</p>
          )}
        </motion.div>

        {/* Scenario Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-12">
          {SCENARIOS.map((scenario, index) => (
            <motion.div
              key={scenario.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * index, duration: 0.6 }}
            >
              <button
                onClick={() => handleSelect(scenario.id)}
                className="w-full text-left group"
              >
                <div
                  className="glass rounded-sm p-6 h-full border border-transparent transition-all duration-300 group-hover:border-white/10"
                  style={{ '--glow': scenario.glowColor }}
                >
                  {/* Icon + Header */}
                  <div className="flex items-start gap-4 mb-4">
                    <span className="text-3xl">{scenario.icon}</span>
                    <div className="flex-1">
                      <h3 className="font-display text-sm tracking-[0.15em] text-white mb-1 group-hover:text-fire-400 transition-colors">
                        {scenario.title}
                      </h3>
                      <p className="font-body text-xs text-smoke-500">{scenario.subtitle}</p>
                    </div>
                  </div>

                  {/* Description */}
                  <p className="font-body text-xs text-smoke-400 leading-relaxed mb-4">
                    {scenario.description}
                  </p>

                  {/* Tags */}
                  <div className="flex items-center gap-3 mb-4">
                    <span className="font-mono text-[10px] px-2 py-0.5 rounded-sm border border-white/10 text-smoke-500">
                      {scenario.difficulty}
                    </span>
                    <span className="font-mono text-[10px] px-2 py-0.5 rounded-sm border border-white/10 text-smoke-500">
                      {scenario.duration}
                    </span>
                  </div>

                  {/* Lessons Preview */}
                  <div className="border-t border-white/5 pt-3">
                    <p className="font-display text-[9px] tracking-[0.2em] text-smoke-600 uppercase mb-2">You'll Learn</p>
                    <div className="space-y-1">
                      {scenario.lessons.map((lesson, i) => (
                        <div key={i} className="flex items-center gap-2">
                          <div className="w-1 h-1 rounded-full" style={{ backgroundColor: scenario.color }} />
                          <p className="font-body text-[10px] text-smoke-500">{lesson}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Hover arrow */}
                  <div className="mt-4 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="font-display text-[10px] tracking-[0.15em]" style={{ color: scenario.color }}>
                      BEGIN SIMULATION
                    </span>
                    <span style={{ color: scenario.color }}>→</span>
                  </div>
                </div>
              </button>
            </motion.div>
          ))}
        </div>

        {/* Footer Nav */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="text-center space-y-3"
        >
          <button
            onClick={() => navigate('/leaderboard')}
            className="font-display text-[10px] tracking-[0.2em] text-smoke-600 hover:text-smoke-400 transition-colors"
          >
            View Leaderboard →
          </button>
          <br />
          <button
            onClick={() => navigate('/')}
            className="font-display text-[10px] tracking-[0.2em] text-smoke-700 hover:text-smoke-500 transition-colors"
          >
            ← Back to Home
          </button>
        </motion.div>
      </div>
    </div>
  );
}
