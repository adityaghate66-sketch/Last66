import { create } from 'zustand';
import { DECISIONS } from '../utils/constants.js';

/**
 * Game State Store - Central state management for Project SAFE
 * Manages game phase, player health, decisions, timer, and all game logic.
 */
const useGameStore = create((set, get) => ({
  // ─── Game Phase ───────────────────────────────────────────
  phase: 'landing', // landing | loading | intro | playing | paused | ending | replay

  // ─── Player State ─────────────────────────────────────────
  health: 100,
  smokeExposure: 0,
  isCrouching: false,
  isRunning: false,
  hasExtinguisher: false,
  isCrawling: false,
  oxygen: 100,

  // ─── Timer ────────────────────────────────────────────────
  timer: 60,
  timerInterval: null,
  gameStartTime: null,

  // ─── Scenario State ───────────────────────────────────────
  scenario: 'fire', // fire | earthquake | flood | gas-leak
  fireIntensity: 0,
  smokeLevel: 0,
  powerOn: true,
  lightsFlickering: false,
  fireStarted: false,
  alarmActive: false,
  earthquakeActive: false,
  floodLevel: 0,
  gasLeakActive: false,
  currentRoom: 'bedroom',

  // ─── Decision System ──────────────────────────────────────
  currentDecision: null,
  pendingDecisionId: null, // ID of next decision to chain to
  decisionHistory: [],
  correctDecisions: 0,
  wrongDecisions: 0,
  score: 0,
  pendingEducation: null,
  showEducation: false,
  triggeredDecisions: [], // Track which decision IDs have been triggered

  // ─── Player Position ──────────────────────────────────────
  playerPosition: [0, 1.7, 0],
  playerRotation: [0, 0, 0],

  // ─── Ending Results (persists through education dismiss) ──
  gameResults: null,

  // ─── Settings ─────────────────────────────────────────────
  difficulty: 'normal',
  soundEnabled: true,
  volume: 0.8,
  subtitles: false,
  accessibilityMode: false,

  // ─── UI State ─────────────────────────────────────────────
  showMinimap: true,
  showCrosshair: true,
  showInteractionHint: false,
  currentHint: '',
  objectiveText: 'Wake up and assess the situation',
  showPauseMenu: false,

  // ─── Actions ──────────────────────────────────────────────

  setPhase: (phase) => set({ phase }),
  setScenario: (scenario) => set({ scenario }),

  startGame: () => {
    set({
      phase: 'playing',
      health: 100,
      smokeExposure: 0,
      fireIntensity: 0,
      smokeLevel: 0,
      powerOn: true,
      lightsFlickering: false,
      fireStarted: false,
      alarmActive: false,
      currentDecision: null,
      pendingDecisionId: null,
      decisionHistory: [],
      correctDecisions: 0,
      wrongDecisions: 0,
      score: 0,
      pendingEducation: null,
      showEducation: false,
      triggeredDecisions: [],
      gameResults: null,
      timer: 60,
      hasExtinguisher: false,
      isCrouching: false,
      isRunning: false,
      isCrawling: false,
      oxygen: 100,
      gameStartTime: Date.now(),
      objectiveText: 'Wake up and assess the situation',
      currentRoom: 'bedroom',
      showInteractionHint: false,
      currentHint: '',
      showPauseMenu: false,
      earthquakeActive: false,
      floodLevel: 0,
      gasLeakActive: false,
    });
  },

  triggerAlarm: () => set({ alarmActive: true }),

  startFire: () => set({ fireStarted: true, fireIntensity: 15 }),

  startEarthquake: () => set({ earthquakeActive: true }),
  stopEarthquake: () => set({ earthquakeActive: false }),

  startFlood: () => set({ floodLevel: 10 }),
  increaseFlood: (amount) => set((s) => ({ floodLevel: Math.min(100, s.floodLevel + amount) })),

  startGasLeak: () => set({ gasLeakActive: true }),

  increaseFireIntensity: (amount) => set((state) => ({
    fireIntensity: Math.min(100, state.fireIntensity + amount),
  })),

  increaseSmokeLevel: (amount) => set((state) => ({
    smokeLevel: Math.min(100, state.smokeLevel + amount),
  })),

  flickerLights: () => set({ lightsFlickering: true }),

  powerOut: () => set({ powerOn: false, lightsFlickering: false }),

  startTimer: () => {
    const interval = setInterval(() => {
      const { timer, phase } = get();
      if (phase !== 'playing') {
        clearInterval(interval);
        return;
      }
      if (timer <= 0) {
        clearInterval(interval);
        get().gameOver('Time ran out! You didn\'t escape in time.');
        return;
      }
      set({ timer: timer - 1 });
    }, 1000);
    set({ timerInterval: interval, timer: 60 });
  },

  stopTimer: () => {
    const { timerInterval } = get();
    if (timerInterval) clearInterval(timerInterval);
    set({ timerInterval: null });
  },

  // ─── Health System ────────────────────────────────────────
  takeDamage: (amount) => {
    const state = get();
    if (state.phase !== 'playing') return;
    const newHealth = Math.max(0, state.health - amount);
    if (newHealth <= 0) {
      set({ health: 0 });
      setTimeout(() => get().gameOver('Health reached zero — smoke inhalation or fire damage.'), 0);
      return;
    }
    set({ health: newHealth });
  },

  takeSmokeDamage: (amount) => {
    const state = get();
    if (state.phase !== 'playing') return;
    const newExposure = Math.min(100, state.smokeExposure + amount);
    const healthReduction = state.isCrawling || state.isCrouching ? amount * 0.3 : amount * 0.7;
    const newHealth = Math.max(0, state.health - healthReduction);
    if (newHealth <= 0) {
      set({ smokeExposure: newExposure, health: 0 });
      setTimeout(() => get().gameOver('Smoke inhalation — you couldn\'t breathe.'), 0);
      return;
    }
    set({ smokeExposure: newExposure, health: newHealth });
  },

  reduceOxygen: (amount) => {
    const state = get();
    if (state.phase !== 'playing') return;
    const newOxygen = Math.max(0, state.oxygen - amount);
    if (newOxygen <= 0) {
      set({ oxygen: 0 });
      setTimeout(() => get().gameOver('Oxygen depletion — the smoke has consumed all breathable air.'), 0);
      return;
    }
    set({ oxygen: newOxygen });
  },

  // ─── Movement ─────────────────────────────────────────────
  setCrouching: (val) => set({ isCrouching: val, isCrawling: val }),
  setRunning: (val) => set({ isRunning: val }),
  setPlayerPosition: (pos) => set({ playerPosition: pos }),

  // ─── Decision System ──────────────────────────────────────

  /**
   * Mark a decision as triggered so it doesn't fire again
   */
  markDecisionTriggered: (decisionId) => set((state) => ({
    triggeredDecisions: [...state.triggeredDecisions, decisionId],
  })),

  isDecisionTriggered: (decisionId) => {
    return get().triggeredDecisions.includes(decisionId);
  },

  /**
   * Show a decision modal to the player
   */
  showDecision: (decision) => {
    const state = get();
    // Don't show if already showing something
    if (state.currentDecision || state.showEducation || state.showPauseMenu) return;
    set({ currentDecision: decision });
  },

  /**
   * Hide the current decision modal
   */
  hideDecision: () => set({ currentDecision: null }),

  /**
   * Process a decision choice - records it, applies consequences, chains to next
   * This is the SINGLE source of truth for decision scoring.
   */
  processDecision: (option) => {
    const state = get();

    // Record in history
    const historyEntry = {
      id: option.id,
      correct: option.correct,
      lesson: option.explanation,
      safetyTip: option.safetyTip,
      timestamp: Date.now(),
    };

    const newHistory = [...state.decisionHistory, historyEntry];

    // Calculate new score
    let newScore = state.score;
    if (option.correct) {
      newScore += Math.abs(option.points || 100);
    } else {
      newScore = Math.max(0, newScore - Math.abs(option.points || 50));
    }

    // Apply health damage
    let newHealth = state.health;
    if (option.healthDamage) {
      newHealth = Math.max(0, newHealth - option.healthDamage);
    }

    // Apply smoke damage
    let newSmoke = state.smokeExposure;
    if (option.smokeDamage) {
      newSmoke = Math.min(100, newSmoke + option.smokeDamage);
    }

    set({
      decisionHistory: newHistory,
      correctDecisions: option.correct ? state.correctDecisions + 1 : state.correctDecisions,
      wrongDecisions: option.correct ? state.wrongDecisions : state.wrongDecisions + 1,
      score: newScore,
      health: newHealth,
      smokeExposure: newSmoke,
      hasExtinguisher: option.requiresExtinguisher ? true : state.hasExtinguisher,
    });

    // Check for game over from this decision
    if (option.triggersGameOver) {
      setTimeout(() => get().gameOver(option.gameOverReason || 'A fatal mistake.'), 1500);
      return;
    }

    // Check for victory
    if (option.triggersVictory) {
      setTimeout(() => get().victory(), 1500);
      return;
    }

    // Chain to next decision if specified
    if (option.nextDecision) {
      set({ pendingDecisionId: option.nextDecision });
    }
  },

  /**
   * Show education content after a decision
   */
  setEducation: (content) => set({ pendingEducation: content, showEducation: true }),

  /**
   * Dismiss education and optionally chain to next decision
   */
  dismissEducation: () => {
    const state = get();
    const nextId = state.pendingDecisionId;

    set({
      pendingEducation: null,
      showEducation: false,
      currentDecision: null,
      pendingDecisionId: null,
    });

    // If there's a chained decision, show it after a brief delay
    if (nextId && state.phase === 'playing') {
      setTimeout(() => {
        const nextDecision = DECISIONS.find((d) => d.id === nextId);
        if (nextDecision) {
          // Mark the chained decision as triggered so E interactions
          // don't show it again
          useGameStore.getState().markDecisionTriggered(nextId);
          useGameStore.getState().showDecision(nextDecision);
        }
      }, 500);
    }
  },

  setObjective: (text) => set({ objectiveText: text }),
  setCurrentRoom: (room) => set({ currentRoom: room }),
  setHint: (hint) => set({ showInteractionHint: true, currentHint: hint }),
  clearHint: () => set({ showInteractionHint: false, currentHint: '' }),

  // ─── Game Over ────────────────────────────────────────────
  gameOver: (reason) => {
    const state = get();
    // Prevent double-triggering
    if (state.phase === 'ending') return;

    if (state.timerInterval) clearInterval(state.timerInterval);

    // Build lessons from wrong decisions
    const wrongLessons = state.decisionHistory
      .filter((d) => !d.correct)
      .map((d) => d.lesson || d.explanation || '');

    // Capture persistent results for EndingPage
    const timeTaken = state.gameStartTime ? Math.round((Date.now() - state.gameStartTime) / 1000) : 0;

    set({
      phase: 'ending',
      timerInterval: null,
      currentDecision: null,
      showEducation: true, // MUST be true — GamePage checks showEducation && pendingEducation
      showPauseMenu: false, // Clear pause menu if player paused during the 1.5s delay
      gameResults: {
        survived: false,
        reason,
        score: state.score,
        health: state.health,
        correctDecisions: state.correctDecisions,
        wrongDecisions: state.wrongDecisions,
        decisionHistory: state.decisionHistory,
        timeTaken,
        lessons: wrongLessons,
      },
      pendingEducation: {
        title: 'GAME OVER',
        body: reason,
        lessons: wrongLessons,
      },
    });
  },

  // ─── Victory ──────────────────────────────────────────────
  victory: () => {
    const state = get();
    // Prevent double-triggering
    if (state.phase === 'ending') return;

    if (state.timerInterval) clearInterval(state.timerInterval);

    const speedBonus = state.timer * 5;
    const perfectBonus = state.wrongDecisions === 0 ? 500 : 0;
    const finalScore = state.score + speedBonus + perfectBonus;
    const timeTaken = state.gameStartTime ? Math.round((Date.now() - state.gameStartTime) / 1000) : 0;

    set({
      phase: 'ending',
      timerInterval: null,
      currentDecision: null,
      showEducation: true, // MUST be true — GamePage checks showEducation && pendingEducation
      showPauseMenu: false, // Clear pause menu if player paused during the 1.5s delay
      score: finalScore,
      gameResults: {
        survived: true,
        score: finalScore,
        health: state.health,
        correctDecisions: state.correctDecisions,
        wrongDecisions: state.wrongDecisions,
        decisionHistory: state.decisionHistory,
        timeTaken,
        timer: state.timer,
        speedBonus,
        perfectBonus,
      },
      pendingEducation: {
        title: 'SURVIVED',
        body: `You escaped with ${state.timer} seconds remaining! +${speedBonus} speed bonus${perfectBonus ? ' +500 perfect run!' : ''}`,
      },
    });
  },

  // ─── Settings ─────────────────────────────────────────────
  setDifficulty: (difficulty) => set({ difficulty }),
  setSoundEnabled: (val) => set({ soundEnabled: val }),
  setVolume: (val) => set({ volume: val }),
  setSubtitles: (val) => set({ subtitles: val }),
  setAccessibilityMode: (val) => set({ accessibilityMode: val }),
  togglePause: () => set((state) => ({ showPauseMenu: !state.showPauseMenu })),
}));

export default useGameStore;
