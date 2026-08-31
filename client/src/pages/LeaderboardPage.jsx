import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'https://last66.onrender.com/api';

const SCENARIOS = [
  { id: null, label: 'All', icon: '📊' },
  { id: 'fire', label: 'Fire', icon: '🔥' },
  { id: 'earthquake', label: 'Earthquake', icon: '🌍' },
  { id: 'flood', label: 'Flood', icon: '🌊' },
  { id: 'gas-leak', label: 'Gas Leak', icon: '☠️' },
];

/**
 * LeaderboardPage - Global leaderboard with scenario filtering
 */
export default function LeaderboardPage() {
  const navigate = useNavigate();
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeScenario, setActiveScenario] = useState(null);
  const [stats, setStats] = useState(null);

  const fetchLeaderboard = async (scenario) => {
    setLoading(true);
    try {
      const url = scenario
        ? `${API_URL}/leaderboard?scenario=${scenario}`
        : `${API_URL}/leaderboard`;
      const res = await fetch(url);
      const data = await res.json();
      setLeaderboard(data.leaderboard || []);
    } catch {
      setLeaderboard([]);
    }
    setLoading(false);
  };

  const fetchStats = async () => {
    try {
      const res = await fetch(`${API_URL}/admin/stats`);
      const data = await res.json();
      setStats(data);
    } catch {
      // Server might not be running
    }
  };

  useEffect(() => {
    fetchLeaderboard(activeScenario);
    fetchStats();
  }, [activeScenario]);

  return (
    <div
      className="relative w-full h-full overflow-y-auto"
      style={{ background: 'linear-gradient(180deg, #0a0a0a 0%, #0f172a 40%, #0a0a0a 100%)' }}
    >
      <div className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse at center, rgba(249,115,22,0.03) 0%, transparent 50%)' }} />

      <div className="relative z-10 max-w-3xl mx-auto px-6 py-12">
        {/* Header */}
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-10"
        >
          <div className="flex items-center justify-center gap-4 mb-4">
            <div className="h-px w-12 bg-fire-500/20" />
            <p className="font-display text-[10px] tracking-[0.4em] text-fire-400/40 uppercase">Global Rankings</p>
            <div className="h-px w-12 bg-fire-500/20" />
          </div>
          <h1 className="font-display text-3xl md:text-4xl font-black tracking-[0.2em] text-white mb-3">
            LEADER<span className="text-fire-400">BOARD</span>
          </h1>
        </motion.div>

        {/* Stats Cards */}
        {stats && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10"
          >
            <StatCard label="Players" value={stats.users} />
            <StatCard label="Games Played" value={stats.totalGames} />
            <StatCard label="Survival Rate" value={`${stats.survivalRate}%`} />
            <StatCard label="Avg Score" value={stats.avgScore} />
          </motion.div>
        )}

        {/* Scenario Filter */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="flex items-center justify-center gap-2 mb-8"
        >
          {SCENARIOS.map((sc) => (
            <button
              key={sc.id || 'all'}
              onClick={() => setActiveScenario(sc.id)}
              className={`px-3 py-1.5 rounded-sm border text-xs font-display tracking-wider transition-all ${
                activeScenario === sc.id
                  ? 'border-fire-500/40 bg-fire-500/10 text-fire-400'
                  : 'border-white/10 text-smoke-500 hover:border-white/20'
              }`}
            >
              {sc.icon} {sc.label}
            </button>
          ))}
        </motion.div>

        {/* Leaderboard Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass rounded-sm overflow-hidden"
        >
          {/* Header Row */}
          <div className="grid grid-cols-12 gap-4 px-6 py-3 border-b border-white/5">
            <span className="col-span-1 font-display text-[10px] tracking-wider text-smoke-500">#</span>
            <span className="col-span-3 font-display text-[10px] tracking-wider text-smoke-500">Player</span>
            <span className="col-span-2 font-display text-[10px] tracking-wider text-smoke-500">Score</span>
            <span className="col-span-2 font-display text-[10px] tracking-wider text-smoke-500">Scenario</span>
            <span className="col-span-2 font-display text-[10px] tracking-wider text-smoke-500">Result</span>
            <span className="col-span-2 font-display text-[10px] tracking-wider text-smoke-500">Time</span>
          </div>

          {/* Rows */}
          {loading ? (
            <div className="px-6 py-12 text-center">
              <p className="font-body text-sm text-smoke-500">Loading...</p>
            </div>
          ) : leaderboard.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <p className="font-body text-sm text-smoke-500">No scores yet. Be the first!</p>
            </div>
          ) : (
            leaderboard.map((entry, i) => (
              <div
                key={entry.id || i}
                className={`grid grid-cols-12 gap-4 px-6 py-3 border-b border-white/5 transition-colors hover:bg-white/[0.02] ${
                  i < 3 ? 'bg-fire-500/[0.02]' : ''
                }`}
              >
                <span className="col-span-1 font-mono text-sm text-smoke-400">
                  {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1}
                </span>
                <span className="col-span-3 font-body text-sm text-white truncate">{entry.userName || 'Anonymous'}</span>
                <span className="col-span-2 font-mono text-sm text-fire-400 font-bold">{entry.score}</span>
                <span className="col-span-2 font-body text-xs text-smoke-400">
                  {SCENARIOS.find((s) => s.id === entry.scenario)?.icon || '🔥'} {entry.scenario || 'fire'}
                </span>
                <span className="col-span-2">
                  <span className={`font-body text-xs px-2 py-0.5 rounded-sm ${
                    entry.survived
                      ? 'bg-safe/10 text-safe border border-safe/20'
                      : 'bg-danger/10 text-danger border border-danger/20'
                  }`}>
                    {entry.survived ? 'Survived' : 'KIA'}
                  </span>
                </span>
                <span className="col-span-2 font-mono text-xs text-smoke-400">
                  {entry.timeTaken ? `${entry.timeTaken}s` : '—'}
                </span>
              </div>
            ))
          )}
        </motion.div>

        {/* Back */}
        <div className="mt-8 text-center">
          <button
            onClick={() => navigate('/scenarios')}
            className="font-display text-[10px] tracking-[0.2em] text-smoke-600 hover:text-smoke-400 transition-colors"
          >
            ← Back to Scenarios
          </button>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="glass rounded-sm p-4 text-center">
      <p className="font-display text-[10px] tracking-[0.2em] text-smoke-500 uppercase mb-1">{label}</p>
      <p className="font-display text-2xl font-bold text-fire-400">{value}</p>
    </div>
  );
}
