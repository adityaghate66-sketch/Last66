import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';

/**
 * RegisterPage - Cinematic registration form
 */
export default function RegisterPage() {
  const navigate = useNavigate();
  const { register, loading, error, clearError } = useAuthStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [localError, setLocalError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    if (password !== confirm) {
      setLocalError('Passwords do not match');
      return;
    }
    if (password.length < 6) {
      setLocalError('Password must be at least 6 characters');
      return;
    }
    const success = await register(name, email, password);
    if (success) navigate('/scenarios');
  };

  const displayError = localError || error;

  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden"
      style={{ background: 'linear-gradient(180deg, #0a0a0a 0%, #0f172a 50%, #0a0a0a 100%)' }}>

      <div className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse at center, rgba(249,115,22,0.04) 0%, transparent 60%)' }} />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
        className="relative z-10 w-full max-w-sm mx-4"
      >
        <div className="text-center mb-8">
          <h1 className="font-display text-3xl font-black tracking-[0.3em] text-fire-400 text-glow">SAFE</h1>
          <p className="font-body text-xs text-smoke-500 tracking-widest mt-2">Create Your Account</p>
        </div>

        <div className="glass rounded-sm p-8">
          <h2 className="font-display text-sm tracking-[0.3em] text-fire-400/60 uppercase text-center mb-6">Register</h2>

          {displayError && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 p-3 rounded-sm border border-danger/30 bg-danger/5"
            >
              <p className="font-body text-xs text-danger">{displayError}</p>
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="font-display text-[10px] tracking-[0.2em] text-smoke-500 uppercase mb-1.5 block">Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => { setName(e.target.value); clearError(); setLocalError(''); }}
                className="w-full bg-white/5 border border-white/10 rounded-sm px-4 py-2.5 font-body text-sm text-white outline-none focus:border-fire-500/40 transition-colors"
                placeholder="Your name"
                required
              />
            </div>
            <div>
              <label className="font-display text-[10px] tracking-[0.2em] text-smoke-500 uppercase mb-1.5 block">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => { setEmail(e.target.value); clearError(); setLocalError(''); }}
                className="w-full bg-white/5 border border-white/10 rounded-sm px-4 py-2.5 font-body text-sm text-white outline-none focus:border-fire-500/40 transition-colors"
                placeholder="you@example.com"
                required
              />
            </div>
            <div>
              <label className="font-display text-[10px] tracking-[0.2em] text-smoke-500 uppercase mb-1.5 block">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => { setPassword(e.target.value); clearError(); setLocalError(''); }}
                className="w-full bg-white/5 border border-white/10 rounded-sm px-4 py-2.5 font-body text-sm text-white outline-none focus:border-fire-500/40 transition-colors"
                placeholder="••••••••"
                required
              />
            </div>
            <div>
              <label className="font-display text-[10px] tracking-[0.2em] text-smoke-500 uppercase mb-1.5 block">Confirm Password</label>
              <input
                type="password"
                value={confirm}
                onChange={(e) => { setConfirm(e.target.value); clearError(); setLocalError(''); }}
                className="w-full bg-white/5 border border-white/10 rounded-sm px-4 py-2.5 font-body text-sm text-white outline-none focus:border-fire-500/40 transition-colors"
                placeholder="••••••••"
                required
              />
            </div>

            <motion.button
              type="submit"
              disabled={loading}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              className="w-full btn-cinematic mt-2 disabled:opacity-50"
            >
              {loading ? 'Creating account...' : 'Create Account'}
            </motion.button>
          </form>

          <div className="mt-6 text-center">
            <p className="font-body text-xs text-smoke-500">
              Already have an account?{' '}
              <button onClick={() => navigate('/login')} className="text-fire-400 hover:text-fire-300 transition-colors">
                Sign in
              </button>
            </p>
          </div>

          <div className="mt-4 text-center">
            <button
              onClick={() => navigate('/scenarios')}
              className="font-display text-[10px] tracking-[0.2em] text-smoke-600 hover:text-smoke-400 transition-colors"
            >
              Skip for now →
            </button>
          </div>
        </div>

        <div className="mt-6 text-center">
          <button
            onClick={() => navigate('/')}
            className="font-display text-[10px] tracking-[0.2em] text-smoke-600 hover:text-smoke-400 transition-colors"
          >
            ← Back to Home
          </button>
        </div>
      </motion.div>
    </div>
  );
}
