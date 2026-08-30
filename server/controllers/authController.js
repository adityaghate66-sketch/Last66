import User from '../models/User.js';
import jwt from 'jsonwebtoken';

const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

export const register = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    const user = new User({ username, email, password });
    await user.save();

    const token = generateToken(user._id);

    res.status(201).json({
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        totalScore: user.totalScore,
        gamesPlayed: user.gamesPlayed,
        bestScore: user.bestScore,
        achievements: user.achievements,
        settings: user.settings,
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = generateToken(user._id);

    res.json({
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        totalScore: user.totalScore,
        gamesPlayed: user.gamesPlayed,
        bestScore: user.bestScore,
        achievements: user.achievements,
        settings: user.settings,
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getProfile = async (req, res) => {
  res.json({
    user: {
      id: req.user._id,
      username: req.user.username,
      email: req.user.email,
      totalScore: req.user.totalScore,
      gamesPlayed: req.user.gamesPlayed,
      bestScore: req.user.bestScore,
      achievements: req.user.achievements,
      settings: req.user.settings,
    },
  });
};

export const updateSettings = async (req, res) => {
  try {
    const { difficulty, soundEnabled, volume, subtitles, accessibilityMode } = req.body;

    if (difficulty) req.user.settings.difficulty = difficulty;
    if (soundEnabled !== undefined) req.user.settings.soundEnabled = soundEnabled;
    if (volume !== undefined) req.user.settings.volume = volume;
    if (subtitles !== undefined) req.user.settings.subtitles = subtitles;
    if (accessibilityMode !== undefined) req.user.settings.accessibilityMode = accessibilityMode;

    await req.user.save();

    res.json({ settings: req.user.settings });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
