import React, { Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ScenarioSelect from './pages/ScenarioSelect';
import LeaderboardPage from './pages/LeaderboardPage';
import GamePage from './pages/GamePage';
import EndingPage from './pages/EndingPage';
import AdminPage from './pages/AdminPage';
import LoadingScreen from './components/ui/LoadingScreen';
import useAuthStore from './store/authStore';

export default function App() {
  const fetchProfile = useAuthStore((s) => s.fetchProfile);

  // Try to restore session on mount
  useEffect(() => {
    fetchProfile();
  }, []);

  return (
    <BrowserRouter>
      <div className="w-full h-full bg-black text-white overflow-hidden">
        <AnimatePresence mode="wait">
          <Suspense fallback={<LoadingScreen progress={50} />}>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/scenarios" element={<ScenarioSelect />} />
              <Route path="/leaderboard" element={<LeaderboardPage />} />
              <Route path="/play" element={<GamePage />} />
              <Route path="/ending" element={<EndingPage />} />
              <Route path="/admin" element={<AdminPage />} />
            </Routes>
          </Suspense>
        </AnimatePresence>
      </div>
    </BrowserRouter>
  );
}
