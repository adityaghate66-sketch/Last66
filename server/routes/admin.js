import { Router } from 'express';
import { scoreStore, userStore } from '../database/store.js';

const router = Router();

// ─── Dashboard stats ──────────────────────────────────────
router.get('/stats', (req, res) => {
  try {
    const scoreStats = scoreStore.getStats();
    const userCount = userStore.count();

    res.json({
      users: userCount,
      totalGames: scoreStats.total,
      survived: scoreStats.survived,
      survivalRate: scoreStats.survivalRate,
      avgScore: scoreStats.avgScore,
      avgTime: scoreStats.avgTime,
      scenarios: scoreStats.scenarios,
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── All scores ───────────────────────────────────────────
router.get('/scores', (req, res) => {
  try {
    const allScores = scoreStore.findAll();
    res.json({ scores: allScores });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
