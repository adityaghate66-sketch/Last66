import { Router } from 'express';
import { scoreStore } from '../database/store.js';

const router = Router();

// ─── Global leaderboard ───────────────────────────────────
router.get('/', (req, res) => {
  try {
    const { scenario, limit } = req.query;
    const top = scoreStore.findTop(parseInt(limit) || 50, scenario || null);
    res.json({ leaderboard: top });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
