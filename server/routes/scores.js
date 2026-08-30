import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { scoreStore, userStore } from '../database/store.js';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'project_safe_secret_key';

// Auth middleware
function auth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'No token provided' });
  }
  try {
    const token = authHeader.split(' ')[1];
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: 'Invalid token' });
  }
}

// ─── Submit score (requires auth) ─────────────────────────
router.post('/', auth, (req, res) => {
  try {
    const { scenario, score, survived, correctDecisions, wrongDecisions, timeTaken } = req.body;

    const record = scoreStore.create({
      userId: req.user.id,
      userName: userStore.findById(req.user.id)?.name || 'Unknown',
      scenario: scenario || 'fire',
      score: score || 0,
      survived: survived || false,
      correctDecisions: correctDecisions || 0,
      wrongDecisions: wrongDecisions || 0,
      timeTaken: timeTaken || 0,
    });

    console.log(`  🏆 Score submitted: ${record.userName} — ${record.score} pts (${record.scenario})`);
    res.status(201).json({ score: record });
  } catch (err) {
    console.error('Score submit error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── Get my scores ────────────────────────────────────────
router.get('/my', auth, (req, res) => {
  try {
    const myScores = scoreStore.findByUser(req.user.id);
    res.json({ scores: myScores });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
