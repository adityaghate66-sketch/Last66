import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Canvas } from '@react-three/fiber';
import { motion, AnimatePresence } from 'framer-motion';
import useGameStore from '../store/gameStore';
import useAuthStore from '../store/authStore';
import SmokeParticles from '../components/scenes/SmokeParticles';

/**
 * Landing Page - Cinematic intro experience
 */
export default function LandingPage() {
  const navigate = useNavigate();
  const [stage, setStage] = useState(0);
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  useEffect(() => {
    const timers = [
      setTimeout(() => setStage(1), 1500),
      setTimeout(() => setStage(2), 4000),
      setTimeout(() => setStage(3), 6500),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  const handleStart = useCallback(() => {
    navigate('/scenarios');
  }, [navigate]);

  return (
    <motion.div
      className="relative w-full h-full"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1 }}
    >
      {/* 3D Background */}
      <div className="absolute inset-0">
        <Canvas
          camera={{ position: [0, 0, 5], fov: 60 }}
          gl={{ antialias: true, alpha: true }}
          style={{ background: 'transparent' }}
        >
          <SmokeParticles count={200} />
          <ambientLight intensity={0.05} color="#f97316" />
        </Canvas>
      </div>

      {/* Vignette */}
      <div className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,0.8) 100%)' }}
      />

      {/* Top Right - Auth */}
      <div className="absolute top-6 right-6 z-20 flex items-center gap-4">
        {user ? (
          <div className="flex items-center gap-3">
            <span className="font-body text-xs text-smoke-400">{user.name}</span>
            <button
              onClick={logout}
              className="font-display text-[10px] tracking-[0.15em] text-smoke-600 hover:text-smoke-400 transition-colors"
            >
              Logout
            </button>
          </div>
        ) : (
          <button
            onClick={() => navigate('/login')}
            className="font-display text-[10px] tracking-[0.15em] text-smoke-500 hover:text-fire-400 transition-colors border border-white/10 px-4 py-1.5 rounded-sm"
          >
            Sign In
          </button>
        )}
      </div>

      {/* Content */}
      <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
        <AnimatePresence>
          {stage >= 1 && (
            <motion.div key="title" initial={{ opacity: 0, y: 30, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 2, ease: 'easeOut' }} className="text-center">
              <h1 className="font-display text-6xl md:text-8xl lg:text-9xl font-black tracking-[0.3em] text-fire-400 text-glow">PROJECT</h1>
              <h1 className="font-display text-6xl md:text-8xl lg:text-9xl font-black tracking-[0.3em] text-white mt-[-0.1em]">SAFE</h1>
            </motion.div>
          )}

          {stage >= 2 && (
            <motion.p key="subtitle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 2 }} className="mt-8 font-display text-lg md:text-xl tracking-[0.2em] text-fire-300/60 uppercase">
              You have 60 seconds to survive.
            </motion.p>
          )}

          {stage >= 3 && (
            <motion.div key="start" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.5 }} className="mt-16">
              <button onClick={handleStart} className="btn-cinematic group relative overflow-hidden">
                <span className="relative z-10">Begin Simulation</span>
                <motion.div className="absolute inset-0 bg-fire-500/10" initial={{ x: '-100%' }} whileHover={{ x: 0 }} transition={{ duration: 0.4 }} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: stage >= 3 ? 0.3 : 0 }} transition={{ duration: 2 }} className="absolute bottom-8 left-0 right-0 text-center">
        <p className="font-body text-xs tracking-[0.3em] uppercase text-smoke-400">Disaster Preparedness Simulation</p>
      </motion.div>
    </motion.div>
  );
}
