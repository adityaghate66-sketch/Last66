import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

/**
 * Admin Page - Analytics dashboard for viewing game data
 */
export default function AdminPage() {
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [analyticsRes, leaderboardRes] = await Promise.all([
        fetch(`${import.meta.env.VITE_API_URL || 'https://last66.onrender.com/api'}/admin/stats`).catch(() => null),
        fetch(`${import.meta.env.VITE_API_URL || 'https://last66.onrender.com/api'}/leaderboard`).catch(() => null),
      ]);

      if (analyticsRes?.ok) {
        const data = await analyticsRes.json();
        setAnalytics(data);
      }
      if (leaderboardRes?.ok) {
        const data = await leaderboardRes.json();
        setLeaderboard(data.topPlayers || []);
      }
    } catch (error) {
      console.error('Failed to fetch admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      className="min-h-screen p-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      style={{ background: 'linear-gradient(180deg, #0a0a0a 0%, #0f172a 100%)' }}
    >
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-12">
          <div>
            <h1 className="font-display text-3xl font-bold tracking-wider text-fire-400">
              ADMIN DASHBOARD
            </h1>
            <p className="font-body text-sm text-smoke-400 mt-1">
              Project SAFE Analytics
            </p>
          </div>
          <button
            onClick={() => navigate('/')}
            className="btn-cinematic text-xs"
          >
            Back to Game
          </button>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <p className="font-body text-smoke-400">Loading analytics...</p>
          </div>
        ) : (
          <>
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
              <AdminCard
                title="Total Games"
                value={analytics?.totalGames || 0}
                icon="🎮"
              />
              <AdminCard
                title="Survival Rate"
                value={`${analytics?.survivalRate || 0}%`}
                icon="🛡️"
                color="#22c55e"
              />
              <AdminCard
                title="Avg Score"
                value={analytics?.avgScore || 0}
                icon="⭐"
                color="#f97316"
              />
              <AdminCard
                title="Avg Time"
                value={`${analytics?.avgTime || 0}s`}
                icon="⏱️"
                color="#3b82f6"
              />
              <AdminCard
                title="Total Users"
                value={analytics?.totalUsers || 0}
                icon="👥"
              />
              <AdminCard
                title="Games Survived"
                value={analytics?.survived || 0}
                icon="✅"
                color="#22c55e"
              />
            </div>

            {/* Two Column Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Common Mistakes */}
              <div className="glass rounded-sm p-6">
                <h3 className="font-display text-xs tracking-[0.3em] text-fire-400/60 uppercase mb-6">
                  Most Common Mistakes
                </h3>
                <div className="space-y-3">
                  {analytics?.commonMistakes?.length > 0 ? (
                    analytics.commonMistakes.map((mistake, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-3 glass-light rounded-sm p-3"
                      >
                        <span className="font-mono text-xs text-smoke-500 w-6">
                          #{i + 1}
                        </span>
                        <span className="font-body text-sm text-smoke-300 flex-1">
                          {mistake._id}
                        </span>
                        <span className="font-mono text-xs text-fire-400">
                          {mistake.count}x
                        </span>
                      </div>
                    ))
                  ) : (
                    <p className="font-body text-sm text-smoke-500 text-center py-8">
                      No data yet. Play some games first!
                    </p>
                  )}
                </div>
              </div>

              {/* Top Players */}
              <div className="glass rounded-sm p-6">
                <h3 className="font-display text-xs tracking-[0.3em] text-fire-400/60 uppercase mb-6">
                  Top Players
                </h3>
                <div className="space-y-3">
                  {leaderboard.length > 0 ? (
                    leaderboard.map((player, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-3 glass-light rounded-sm p-3"
                      >
                        <span className="font-display text-lg w-8">
                          {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}
                        </span>
                        <span className="font-body text-sm text-smoke-200 flex-1">
                          {player.username}
                        </span>
                        <div className="text-right">
                          <p className="font-mono text-sm text-fire-400">
                            {player.bestScore}
                          </p>
                          <p className="font-body text-xs text-smoke-500">
                            {player.gamesPlayed} games
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="font-body text-sm text-smoke-500 text-center py-8">
                      No leaderboard data yet.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </motion.div>
  );
}

/** Admin stat card */
function AdminCard({ title, value, icon, color = '#f97316' }) {
  return (
    <div className="glass rounded-sm p-6">
      <div className="flex items-center gap-3 mb-3">
        <span className="text-xl">{icon}</span>
        <p className="font-display text-xs tracking-[0.2em] text-smoke-400 uppercase">
          {title}
        </p>
      </div>
      <p className="font-display text-3xl font-bold" style={{ color }}>
        {value}
      </p>
    </div>
  );
}
