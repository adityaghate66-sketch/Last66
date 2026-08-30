import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import useGameStore from '../../store/gameStore';
import { DECISIONS, EARTHQUAKE_DECISIONS, FLOOD_DECISIONS, GAS_LEAK_DECISIONS, FIRE_SPREAD_RATE, SMOKE_SPREAD_RATE, SMOKE_DAMAGE_RATE, SMOKE_DAMAGE_CRAWL, OXYGEN_DRAIN_RATE, INTERACTABLES } from '../../utils/constants';
import { distance3D } from '../../utils/helpers';

/** Get all decisions for the current scenario */
function getAllDecisions() {
  const scenario = useGameStore.getState().scenario;
  switch (scenario) {
    case 'earthquake': return [...DECISIONS, ...EARTHQUAKE_DECISIONS];
    case 'flood': return [...DECISIONS, ...FLOOD_DECISIONS];
    case 'gas-leak': return [...DECISIONS, ...GAS_LEAK_DECISIONS];
    default: return DECISIONS;
  }
}

/**
 * GameLogic - Invisible component that manages all game systems
 * Fire spread, smoke damage, interaction detection, decision triggers, chaining.
 *
 * IMPORTANT: All decisions are triggered via E key interaction only.
 * There are NO auto-triggers — the player is always in control.
 */
export default function GameLogic() {
  const { camera } = useThree();
  const lastDamageTick = useRef(0);
  const lastFireTick = useRef(0);

  const phase = useGameStore((s) => s.phase);

  // ─── Keyboard for interactions ─────────────────────────────
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.code === 'KeyE') {
        handleEInteraction();
      }
      if (e.code === 'KeyF') {
        handleFExtinguisher();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []); // intentionally empty — uses getState() inside handlers

  // ─── E Key: Interact with nearby objects ───────────────────
  const handleEInteraction = () => {
    const state = useGameStore.getState();
    if (state.phase !== 'playing') return;
    if (state.currentDecision || state.showEducation || state.showPauseMenu) return;

    const playerPos = camera.position.toArray();

    // Find the nearest interactable within range
    let bestMatch = null;
    let bestDist = Infinity;

    Object.entries(INTERACTABLES).forEach(([key, obj]) => {
      const dist = distance3D(playerPos, obj.position);
      if (dist <= obj.range && dist < bestDist) {
        bestDist = dist;
        bestMatch = { key, ...obj };
      }
    });

    if (!bestMatch) return;

    // Check if we've already triggered this interactable's decision
    const interactionKey = bestMatch.interaction;
    if (useGameStore.getState().isDecisionTriggered(interactionKey)) return;

    // PRIORITY FIX: The peephole and front door are at the same location.
    // door-check should always fire first. If the player is near the peephole
    // but door-check hasn't triggered yet, redirect to door-check.
    if (bestMatch.key === 'peephole') {
      const doorCheckTriggered = useGameStore.getState().isDecisionTriggered('door-check');
      if (!doorCheckTriggered) {
        // Also near the door? Redirect to door-check
        const doorDist = distance3D(playerPos, INTERACTABLES.frontDoor.position);
        if (doorDist < INTERACTABLES.frontDoor.range) {
          const doorDecision = DECISIONS.find((d) => d.id === 'door-check');
          if (doorDecision) {
            useGameStore.getState().markDecisionTriggered('check-door');
            useGameStore.getState().markDecisionTriggered('door-check');
            useGameStore.getState().showDecision(doorDecision);
            return;
          }
        }
      }
    }

    // Find the matching decision by trigger OR id (check all scenario decisions)
    const allDecisions = getAllDecisions();
    const decision = findDecisionForInteractable(interactionKey, allDecisions);
    if (!decision) return;

    // Mark BOTH the interaction key AND the decision ID as triggered
    // This prevents the same decision from firing via a different interactable
    useGameStore.getState().markDecisionTriggered(interactionKey);
    useGameStore.getState().markDecisionTriggered(decision.id);
    useGameStore.getState().showDecision(decision);
  };

  // ─── F Key: Use fire extinguisher ──────────────────────────
  const handleFExtinguisher = () => {
    const state = useGameStore.getState();
    if (state.phase !== 'playing') return;
    if (!state.hasExtinguisher) return;
    if (!state.fireStarted) return;
    if (state.currentDecision || state.showEducation) return;

    const playerPos = camera.position.toArray();
    const firePos = INTERACTABLES.kitchenFire.position;
    const dist = distance3D(playerPos, firePos);

    if (dist < INTERACTABLES.kitchenFire.range + 1.5) {
      const extinguisherDecision = DECISIONS.find((d) => d.id === 'extinguisher-decision');
      if (extinguisherDecision && !useGameStore.getState().isDecisionTriggered('extinguisher-decision')) {
        useGameStore.getState().markDecisionTriggered('extinguisher-decision');
        useGameStore.getState().showDecision(extinguisherDecision);
      }
    }
  };

  // ─── Frame update: fire spread + damage ────────────────────
  useFrame((_, delta) => {
    const state = useGameStore.getState();
    if (state.phase !== 'playing') return;

    const now = Date.now();
    const scenario = state.scenario;

    // Fire spread (every 500ms) — fire scenario only
    if (scenario === 'fire' && state.fireStarted && now - lastFireTick.current > 500) {
      lastFireTick.current = now;
      useGameStore.getState().increaseFireIntensity(FIRE_SPREAD_RATE * delta * 2);
      useGameStore.getState().increaseSmokeLevel(SMOKE_SPREAD_RATE * delta * 2);
    }

    // Damage tick (every 500ms)
    if (now - lastDamageTick.current > 500) {
      lastDamageTick.current = now;

      if (scenario === 'fire') {
        // Smoke damage
        if (state.smokeLevel > 5) {
          const damage = state.isCrawling ? SMOKE_DAMAGE_CRAWL : SMOKE_DAMAGE_RATE;
          useGameStore.getState().takeSmokeDamage(damage * (state.smokeLevel / 100));
        }
        // Oxygen drain
        if (state.smokeLevel > 20) {
          useGameStore.getState().reduceOxygen(OXYGEN_DRAIN_RATE * (state.smokeLevel / 100));
        }
        // Fire proximity damage
        if (state.fireStarted) {
          const playerPos = camera.position.toArray();
          const fireDist = distance3D(playerPos, INTERACTABLES.kitchenFire.position);
          if (fireDist < 2.0) {
            useGameStore.getState().takeDamage(2);
          }
        }
      } else if (scenario === 'earthquake' && state.earthquakeActive) {
        // Earthquake: debris damage
        useGameStore.getState().takeDamage(0.5);
      } else if (scenario === 'flood' && state.floodLevel > 0) {
        // Flood: rising water damage
        useGameStore.getState().increaseFlood(0.3);
        if (state.floodLevel > 50) useGameStore.getState().takeDamage(1);
      } else if (scenario === 'gas-leak' && state.gasLeakActive) {
        // Gas leak: oxygen depletion
        useGameStore.getState().reduceOxygen(0.2);
      }
    }
  });

  return null;
}

/**
 * Find the matching decision for an interactable's interaction key.
 * Checks direct trigger/id matches first, then a mapping table.
 */
function findDecisionForInteractable(interactionKey, decisionsList) {
  const list = decisionsList || DECISIONS;
  // Direct match by trigger
  let decision = list.find((d) => d.trigger === interactionKey);
  if (decision) return decision;

  // Direct match by id
  decision = list.find((d) => d.id === interactionKey);
  if (decision) return decision;

  // Map interactable interaction keys to decision ids
  const triggerMap = {
    'grab-extinguisher': 'extinguisher-decision',
    'notice-alarm': 'door-check',
    'use-elevator': 'exit-decision',
    'use-stairs': 'exit-decision',
    'extinguish-fire': 'extinguisher-decision',
    'look-peephole': 'door-open',
    'grab-valuables': 'valuables',
  };

  const mappedId = triggerMap[interactionKey];
  if (mappedId) {
    decision = list.find((d) => d.id === mappedId);
  }

  return decision || null;
}
