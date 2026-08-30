import Leaderboard from '../models/Leaderboard.js';

export const getLeaderboard = async (req, res) => {
  try {
    const { scenario, difficulty, limit = 50 } = req.query;

    const query = {};
    if (scenario) query.scenario = scenario;
    if (difficulty) query.difficulty = difficulty;

    const leaderboard = await Leaderboard.find(query)
      .sort({ score: -1 })
      .limit(parseInt(limit))
      .populate('user', 'username avatar');

    res.json({ leaderboard });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getTopPlayers = async (req, res) => {
  try {
    const topPlayers = await Leaderboard.aggregate([
      {
        $group: {
          _id: '$user',
          username: { $first: '$username' },
          bestScore: { $max: '$score' },
          gamesPlayed: { $sum: 1 },
          survived: { $sum: { $cond: ['$survived', 1, 0] } },
        },
      },
      { $sort: { bestScore: -1 } },
      { $limit: 10 },
    ]);

    res.json({ topPlayers });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
