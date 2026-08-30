/**
 * In-Memory Data Store
 * Replaces MongoDB so the server works out of the box.
 * Data persists for the lifetime of the server process.
 */

let users = [];
let scores = [];
let nextUserId = 1;
let nextScoreId = 1;

// ─── Users ────────────────────────────────────────────────
export const userStore = {
  findByEmail(email) {
    return users.find((u) => u.email === email);
  },
  findById(id) {
    return users.find((u) => u.id === id);
  },
  create({ name, email, passwordHash }) {
    const user = {
      id: nextUserId++,
      name,
      email,
      passwordHash,
      createdAt: new Date().toISOString(),
    };
    users.push(user);
    return { id: user.id, name: user.name, email: user.email };
  },
  count() {
    return users.length;
  },
};

// ─── Scores ───────────────────────────────────────────────
export const scoreStore = {
  create(data) {
    const score = {
      id: nextScoreId++,
      ...data,
      createdAt: new Date().toISOString(),
    };
    scores.push(score);
    return score;
  },
  findByUser(userId) {
    return scores
      .filter((s) => s.userId === userId)
      .sort((a, b) => b.score - a.score);
  },
  findTop(limit = 50, scenario = null) {
    let filtered = scores;
    if (scenario) filtered = filtered.filter((s) => s.scenario === scenario);
    return filtered.sort((a, b) => b.score - a.score).slice(0, limit);
  },
  findAll() {
    return scores.sort((a, b) => b.score - a.score);
  },
  count() {
    return scores.length;
  },
  getStats() {
    const total = scores.length;
    const survived = scores.filter((s) => s.survived).length;
    const avgScore = total > 0 ? Math.round(scores.reduce((sum, s) => sum + s.score, 0) / total) : 0;
    const avgTime = total > 0 ? Math.round(scores.reduce((sum, s) => sum + (s.timeTaken || 0), 0) / total) : 0;
    const scenarios = {};
    scores.forEach((s) => {
      const sc = s.scenario || 'fire';
      if (!scenarios[sc]) scenarios[sc] = { count: 0, avgScore: 0 };
      scenarios[sc].count++;
    });
    Object.keys(scenarios).forEach((sc) => {
      const scScores = scores.filter((s) => (s.scenario || 'fire') === sc);
      scenarios[sc].avgScore = Math.round(scScores.reduce((sum, s) => sum + s.score, 0) / scScores.length);
    });
    return { total, survived, survivalRate: total > 0 ? Math.round((survived / total) * 100) : 0, avgScore, avgTime, scenarios };
  },
};
