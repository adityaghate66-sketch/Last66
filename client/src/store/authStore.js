import { create } from 'zustand';

const API_URL = import.meta.env.VITE_API_URL || 'https://last66.onrender.com/api';

/**
 * Auth Store - Manages user authentication state
 */
const useAuthStore = create((set, get) => ({
  user: null,
  token: localStorage.getItem('safe_token') || null,
  loading: false,
  error: null,

  setUser: (user) => set({ user }),
  setToken: (token) => {
    if (token) localStorage.setItem('safe_token', token);
    else localStorage.removeItem('safe_token');
    set({ token });
  },
  setError: (error) => set({ error }),
  clearError: () => set({ error: null }),

  register: async (name, email, password) => {
    set({ loading: true, error: null });
    try {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Registration failed');
      get().setToken(data.token);
      set({ user: data.user, loading: false });
      return true;
    } catch (err) {
      set({ error: err.message, loading: false });
      return false;
    }
  },

  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Login failed');
      get().setToken(data.token);
      set({ user: data.user, loading: false });
      return true;
    } catch (err) {
      set({ error: err.message, loading: false });
      return false;
    }
  },

  logout: () => {
    get().setToken(null);
    set({ user: null });
  },

  // Fetch user profile using stored token
  fetchProfile: async () => {
    const { token } = get();
    if (!token) return;
    try {
      const res = await fetch(`${API_URL}/auth/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        get().setToken(null);
        set({ user: null });
        return;
      }
      const data = await res.json();
      set({ user: data.user });
    } catch {
      // Server might not be running — gracefully handle
    }
  },

  // Submit score to server
  submitScore: async (scoreData) => {
    const { token } = get();
    if (!token) return;
    try {
      await fetch(`${API_URL}/scores`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(scoreData),
      });
    } catch {
      // Server might not be running — gracefully handle
    }
  },
}));

export default useAuthStore;
