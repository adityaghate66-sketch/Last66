import Score from '../models/Score.js';
import User from '../models/User.js';
import Leaderboard from '../models/Leaderboard.js';

export const submitScore = async (req, res) => {
  try {
    const {
      score,
      timeTaken,
      correctDecisions,
      wrongDecisions,
      survived,
      decisionHistory,
      smokeExposure,
      healthRemaining,
      difficulty,
    } = req.body;

    const newScore = new Score({
      user: req.user._id,
      score,
      timeTaken,
      correctDecisions,
      wrongDecisions,
      survived,
      decisionHistory,
      smokeExposure,
      healthRemaining,
      difficulty: difficulty || 'normal',
    });

    await newScore.save();

    // Update user stats
    req.user.totalScore += score;
    req.user.gamesPlayed += 1;
    if (score > req.user.bestScore) {
      req.user.bestScore = score;
    }
    await req.user.save();

    // Update leaderboard
    const leaderboardEntry = new Leaderboard({
      user: req.user._id,
      username: req.user.username,
      score,
      timeTaken,
      survived,
      difficulty: difficulty || 'normal',
      perfectRun: wrongDecisions === 0,
    });
    await leaderboardEntry.save();

    res.status(201).json({
      score: newScore,
      userStats: {
        totalScore: req.user.totalScore,
        gamesPlayed: req.user.gamesPlayed,
        bestScore: req.user.bestScore,
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getMyScores = async (req, res) => {
  try {
    const scores = await Score.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(20);

    res.json({ scores });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getMyStats = async (req, res) => {
  try {
    const scores = await Score.find({ user: req.user._id });
    const totalGames = scores.length;
    const survived = scores.filter((s) => s.survived).length;
    const avgScore = totalGames > 0 ? scores.reduce((a, b) => a + b.score, 0) / totalGames : 0;
    const avgTime = totalGames > 0 ? scores.reduce((a, b) => a + b.timeTaken, 0) / totalGames : 0;

    res.json({
      totalGames,
      survived,
      survivalRate: totalGames > 0 ? (survived / totalGames) * 100 : 0,
      avgScore: Math.round(avgScore),
      avgTime: Math.round(avgTime),
      bestScore: req.user.bestScore,
      totalScore: req.user.totalScore,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
