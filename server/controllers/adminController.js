import Score from '../models/Score.js';
import User from '../models/User.js';
import Leaderboard from '../models/Leaderboard.js';

export const getAnalytics = async (req, res) => {
  try {
    const totalGames = await Score.countDocuments();
    const survived = await Score.countDocuments({ survived: true });
    const avgScore = await Score.aggregate([{ $group: { _id: null, avg: { $avg: '$score' } } }]);
    const avgTime = await Score.aggregate([{ $group: { _id: null, avg: { $avg: '$timeTaken' } } }]);
    const totalUsers = await User.countDocuments();

    // Most common mistakes
    const commonMistakes = await Score.aggregate([
      { $unwind: '$decisionHistory' },
      { $match: { 'decisionHistory.correct': false } },
      { $group: { _id: '$decisionHistory.decisionId', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    res.json({
      totalGames,
      survived,
      survivalRate: totalGames > 0 ? ((survived / totalGames) * 100).toFixed(1) : 0,
      avgScore: avgScore[0]?.avg?.toFixed(0) || 0,
      avgTime: avgTime[0]?.avg?.toFixed(0) || 0,
      totalUsers,
      commonMistakes,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select('-password')
      .sort({ totalScore: -1 })
      .limit(100);

    res.json({ users });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getAllScores = async (req, res) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    const scores = await Score.find()
      .populate('user', 'username')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Score.countDocuments();

    res.json({ scores, total, pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
