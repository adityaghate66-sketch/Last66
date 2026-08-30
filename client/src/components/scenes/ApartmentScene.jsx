import React, { useRef, useEffect, useCallback } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { PointerLockControls } from '@react-three/drei';
import * as THREE from 'three';
import useGameStore from '../../store/gameStore';
import { ROOMS, APARTMENT, WALK_SPEED, RUN_SPEED, CROUCH_SPEED, PLAYER_HEIGHT, CROUCH_HEIGHT, INTERACTABLES } from '../../utils/constants';
import { distance3D, clamp } from '../../utils/helpers';
import FireEffect from './FireEffect';
import SmokeEffect from './SmokeEffect';
import FogEffect from './FogEffect';
import PostEffects, { ScreenShake } from './PostEffects';
import VisualEffects from './VisualEffects';
import GameLogic from './GameLogic';

/**
 * ApartmentScene - The main 3D environment
 * Contains all rooms, furniture, interactive objects, lighting, and effects.
 */
export default function ApartmentScene({ onLock, onUnlock }) {
  const controlsRef = useRef();
  const { camera } = useThree();
  const keys = useRef({});
  const isPointerLocked = useRef(false);

  const phase = useGameStore((s) => s.phase);
  const isCrouching = useGameStore((s) => s.isCrouching);
  const isRunning = useGameStore((s) => s.isRunning);
  const powerOn = useGameStore((s) => s.powerOn);
  const lightsFlickering = useGameStore((s) => s.lightsFlickering);
  const fireStarted = useGameStore((s) => s.fireStarted);
  const smokeLevel = useGameStore((s) => s.smokeLevel);

  // ─── Keyboard Input ────────────────────────────────────────
  useEffect(() => {
    const handleKeyDown = (e) => {
      keys.current[e.code] = true;
      if (e.code === 'KeyC') useGameStore.getState().setCrouching(true);
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') useGameStore.getState().setRunning(true);
    };
    const handleKeyUp = (e) => {
      keys.current[e.code] = false;
      if (e.code === 'KeyC') useGameStore.getState().setCrouching(false);
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') useGameStore.getState().setRunning(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // ─── Set Initial Camera Position ───────────────────────────
  useEffect(() => {
    camera.position.set(ROOMS.bedroom.x, PLAYER_HEIGHT, ROOMS.bedroom.z);
    camera.rotation.set(0, 0, 0);
    // Update store immediately so minimap shows correct starting position
    useGameStore.getState().setPlayerPosition([camera.position.x, camera.position.y, camera.position.z]);
  }, [camera]);

  // ─── Pointer Lock Callbacks ────────────────────────────────
  const handleLock = useCallback(() => {
    isPointerLocked.current = true;
    if (onLock) onLock();
  }, [onLock]);

  const handleUnlock = useCallback(() => {
    isPointerLocked.current = false;
    if (onUnlock) onUnlock();
  }, [onUnlock]);

  // ─── Player Movement (every frame) ─────────────────────────
  useFrame((_, delta) => {
    if (phase !== 'playing') return;

    const clampedDelta = Math.min(delta, 0.1);

    // Movement speed
    let speed = WALK_SPEED;
    if (isRunning) speed = RUN_SPEED;
    if (isCrouching) speed = CROUCH_SPEED;

    // Build movement vector from keys
    let moveX = 0;
    let moveZ = 0;
    if (keys.current['KeyW'] || keys.current['ArrowUp']) moveZ -= 1;
    if (keys.current['KeyS'] || keys.current['ArrowDown']) moveZ += 1;
    if (keys.current['KeyA'] || keys.current['ArrowLeft']) moveX -= 1;
    if (keys.current['KeyD'] || keys.current['ArrowRight']) moveX += 1;

    // Only move if there's input AND pointer is locked
    if ((moveX !== 0 || moveZ !== 0) && isPointerLocked.current) {
      // Normalize diagonal movement
      const len = Math.sqrt(moveX * moveX + moveZ * moveZ);
      moveX /= len;
      moveZ /= len;

      // Get camera rotation (Y axis only for movement)
      const euler = new THREE.Euler().setFromQuaternion(camera.quaternion, 'YXZ');

      // Forward and right vectors based on camera facing
      const forward = new THREE.Vector3(0, 0, -1).applyAxisAngle(new THREE.Vector3(0, 1, 0), euler.y);
      const right = new THREE.Vector3(1, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), euler.y);

      // Calculate movement
      const movement = new THREE.Vector3()
        .addScaledVector(forward, -moveZ)
        .addScaledVector(right, moveX)
        .normalize()
        .multiplyScalar(speed * clampedDelta);

      // Apply movement with boundary collision
      const newX = camera.position.x + movement.x;
      const newZ = camera.position.z + movement.z;
      const halfW = APARTMENT.width / 2 - 0.5;
      const halfD = APARTMENT.depth / 2 - 0.5;

      camera.position.x = clamp(newX, -halfW, halfW);
      camera.position.z = clamp(newZ, -halfD, halfD);

      // Simple interior wall collision
      camera.position.x = resolveWallCollision(
        camera.position.x,
        camera.position.z,
        movement.x
      );
    }

    // Smooth height transition for crouching
    const targetHeight = isCrouching ? CROUCH_HEIGHT : PLAYER_HEIGHT;
    camera.position.y += (targetHeight - camera.position.y) * 0.12;

    // ALWAYS update the store position (even when not moving) for minimap
    useGameStore.getState().setPlayerPosition([
      camera.position.x,
      camera.position.y,
      camera.position.z,
    ]);

    // Check for nearby interactables
    checkInteractions(camera.position);
  });

  // ─── Interaction Detection ─────────────────────────────────
  const checkInteractions = (playerPos) => {
    let nearestInteractable = null;
    let nearestDist = Infinity;

    Object.entries(INTERACTABLES).forEach(([key, obj]) => {
      const dist = distance3D(playerPos.toArray(), obj.position);
      if (dist < obj.range && dist < nearestDist) {
        nearestDist = dist;
        nearestInteractable = { key, ...obj };
      }
    });

    if (nearestInteractable) {
      useGameStore.getState().setHint(`Press E: ${nearestInteractable.label}`);
    } else {
      useGameStore.getState().clearHint();
    }
  };

  return (
    <>
      {/* Pointer Lock Controls - click canvas to lock */}
      <PointerLockControls
        ref={controlsRef}
        onLock={handleLock}
        onUnlock={handleUnlock}
        makeDefault
      />

      {/* ═══ LIGHTING ═══ */}
      <ambientLight
        intensity={powerOn ? (lightsFlickering ? 0.3 + Math.random() * 0.3 : 0.5) : 0.05}
        color={powerOn ? '#ffeedd' : '#331111'}
      />

      {/* Emergency light when power is out */}
      {!powerOn && (
        <>
          <pointLight position={[0, 2.5, 0]} color="#ff3300" intensity={3} distance={10} />
          <pointLight position={[-3.5, 2.5, -2.5]} color="#ff3300" intensity={2} distance={6} />
        </>
      )}

      {/* Room lights (when power is on) */}
      {powerOn && (
        <>
          {/* Hallway main light */}
          <pointLight position={[0, 2.7, 0]} color="#fff5e6" intensity={lightsFlickering ? Math.random() * 5 : 6} distance={12} castShadow />
          {/* Bedroom light */}
          <pointLight position={[-3.5, 2.7, -2.5]} color="#fff5e6" intensity={4} distance={8} castShadow />
          {/* Kitchen light */}
          <pointLight position={[3.5, 2.7, -2.5]} color="#fff5e6" intensity={4} distance={8} castShadow />
          {/* Living room light */}
          <pointLight position={[-3.5, 2.7, 2.5]} color="#fff5e6" intensity={3} distance={8} />
          {/* Bathroom light */}
          <pointLight position={[3.5, 2.7, 2.5]} color="#e8f0ff" intensity={3} distance={6} />
        </>
      )}

      {/* Fire light */}
      {fireStarted && (
        <>
          <pointLight position={[3.5, 1.0, -2.5]} color="#ff4400" intensity={8} distance={8} castShadow />
          <pointLight position={[3.5, 0.5, -2.5]} color="#ff8800" intensity={4} distance={5} />
        </>
      )}

      {/* Directional fill light */}
      <directionalLight position={[5, 8, 5]} intensity={0.3} color="#aabbcc" />

      {/* ═══ FLOOR & CEILING ═══ */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[APARTMENT.width, APARTMENT.depth]} />
        <meshStandardMaterial color="#3a3a3a" roughness={0.7} metalness={0.15} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, APARTMENT.height, 0]}>
        <planeGeometry args={[APARTMENT.width, APARTMENT.depth]} />
        <meshStandardMaterial color="#333333" roughness={0.9} />
      </mesh>

      {/* ═══ OUTER WALLS ═══ */}
      <Wall position={[0, APARTMENT.height / 2, -APARTMENT.depth / 2]} size={[APARTMENT.width, APARTMENT.height]} />
      <Wall position={[0, APARTMENT.height / 2, APARTMENT.depth / 2]} rotation={[0, Math.PI, 0]} size={[APARTMENT.width, APARTMENT.height]} />
      <Wall position={[-APARTMENT.width / 2, APARTMENT.height / 2, 0]} rotation={[0, Math.PI / 2, 0]} size={[APARTMENT.depth, APARTMENT.height]} />
      <Wall position={[APARTMENT.width / 2, APARTMENT.height / 2, 0]} rotation={[0, -Math.PI / 2, 0]} size={[APARTMENT.depth, APARTMENT.height]} />

      {/* ═══ INTERIOR WALLS ═══ */}
      <Wall position={[1.25, APARTMENT.height / 2, -2]} rotation={[0, Math.PI / 2, 0]} size={[APARTMENT.height, 3]} />
      <Wall position={[1.25, APARTMENT.height / 2, 2]} rotation={[0, Math.PI / 2, 0]} size={[APARTMENT.height, 3]} />

      {/* ═══ DOORS ═══ */}
      <FrontDoor position={[0, APARTMENT.height / 2, -APARTMENT.depth / 2 + 0.1]} />

      {/* ═══ FURNITURE ═══ */}
      <Bed position={[ROOMS.bedroom.x, 0.3, ROOMS.bedroom.z - 0.5]} />
      <Nightstand position={[ROOMS.bedroom.x - 1.5, 0.3, ROOMS.bedroom.z - 1.5]} />
      <Wardrobe position={[ROOMS.bedroom.x - 1.8, 1, ROOMS.bedroom.z + 0.5]} />
      <KitchenCounter position={[3.5, 0.45, -3.8]} />
      <Stove position={[3.5, 0.45, -2.5]} />
      <Fridge position={[5.5, 0.9, -2.5]} />
      <Sofa position={[-3.5, 0.35, 3]} />
      <TV position={[-3.5, 0.6, 1.5]} />
      <DiningTable position={[-2.5, 0.4, 2.5]} />
      <Bathtub position={[3.5, 0.2, 3.5]} />

      {/* ═══ SAFETY EQUIPMENT ═══ */}
      <SmokeDetector position={[0, APARTMENT.height - 0.05, 0]} />
      <FireExtinguisher position={[INTERACTABLES.extinguisher.position[0], INTERACTABLES.extinguisher.position[1], INTERACTABLES.extinguisher.position[2]]} />
      <ExitSign position={[0, APARTMENT.height - 0.3, APARTMENT.depth / 2 - 0.1]} />

      {/* ═══ EFFECTS ═══ */}
      {fireStarted && <FireEffect position={[3.5, 0.2, -2.5]} />}
      {smokeLevel > 5 && <SmokeEffect />}
      <FogEffect />
      <VisualEffects />
      <PostEffects />
      <ScreenShake />
      <GameLogic />
    </>
  );
}

// ═══════════════════════════════════════════════════════════════
// FURNITURE & STRUCTURE COMPONENTS
// ═══════════════════════════════════════════════════════════════

function Wall({ position, rotation, size }) {
  return (
    <mesh position={position} rotation={rotation || [0, 0, 0]} receiveShadow castShadow>
      <planeGeometry args={size} />
      <meshStandardMaterial color="#2a2a3e" roughness={0.85} side={THREE.DoubleSide} />
    </mesh>
  );
}

function FrontDoor({ position }) {
  return (
    <group position={position}>
      <mesh castShadow>
        <boxGeometry args={[0.9, 2.1, 0.08]} />
        <meshStandardMaterial color="#4a3728" roughness={0.7} metalness={0.1} />
      </mesh>
      <mesh position={[0.3, 0, 0.05]}>
        <boxGeometry args={[0.05, 0.15, 0.05]} />
        <meshStandardMaterial color="#c4a35a" metalness={0.8} roughness={0.2} />
      </mesh>
    </group>
  );
}

function Bed({ position }) {
  return (
    <group position={position}>
      <mesh castShadow>
        <boxGeometry args={[1.8, 0.2, 2.2]} />
        <meshStandardMaterial color="#3d2b1f" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.18, 0]}>
        <boxGeometry args={[1.7, 0.15, 2.1]} />
        <meshStandardMaterial color="#e8e0d4" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.3, -0.8]}>
        <boxGeometry args={[0.5, 0.08, 0.35]} />
        <meshStandardMaterial color="#f5f0eb" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.5, -1.1]}>
        <boxGeometry args={[1.8, 0.8, 0.08]} />
        <meshStandardMaterial color="#2d1f14" roughness={0.7} />
      </mesh>
    </group>
  );
}

function Nightstand({ position }) {
  return (
    <group position={position}>
      <mesh castShadow>
        <boxGeometry args={[0.5, 0.5, 0.4]} />
        <meshStandardMaterial color="#2d1f14" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.4, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 0.25, 8]} />
        <meshStandardMaterial color="#c4a35a" metalness={0.6} />
      </mesh>
      <mesh position={[0, 0.55, 0]}>
        <coneGeometry args={[0.12, 0.15, 12]} />
        <meshStandardMaterial color="#f5e6c8" roughness={0.9} emissive="#f5e6c8" emissiveIntensity={0.3} />
      </mesh>
    </group>
  );
}

function Wardrobe({ position }) {
  return (
    <group position={position}>
      <mesh castShadow>
        <boxGeometry args={[0.6, 2, 0.5]} />
        <meshStandardMaterial color="#2d1f14" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0, 0.26]}>
        <boxGeometry args={[0.01, 1.8, 0.01]} />
        <meshStandardMaterial color="#1a1208" />
      </mesh>
    </group>
  );
}

function KitchenCounter({ position }) {
  return (
    <group position={position}>
      <mesh castShadow>
        <boxGeometry args={[3, 0.9, 0.6]} />
        <meshStandardMaterial color="#333333" roughness={0.4} metalness={0.3} />
      </mesh>
      <mesh position={[0, 0.45, 0]}>
        <boxGeometry args={[3, 0.04, 0.65]} />
        <meshStandardMaterial color="#555555" roughness={0.2} metalness={0.5} />
      </mesh>
    </group>
  );
}

function Stove({ position }) {
  return (
    <group position={position}>
      <mesh castShadow>
        <boxGeometry args={[0.7, 0.9, 0.6]} />
        <meshStandardMaterial color="#222222" roughness={0.3} metalness={0.6} />
      </mesh>
      {[[-0.15, 0.46, -0.1], [0.15, 0.46, -0.1], [-0.15, 0.46, 0.1], [0.15, 0.46, 0.1]].map((pos, i) => (
        <mesh key={i} position={pos} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.08, 16]} />
          <meshStandardMaterial color="#111111" metalness={0.8} />
        </mesh>
      ))}
    </group>
  );
}

function Fridge({ position }) {
  return (
    <group position={position}>
      <mesh castShadow>
        <boxGeometry args={[0.7, 1.8, 0.7]} />
        <meshStandardMaterial color="#e0e0e0" roughness={0.3} metalness={0.4} />
      </mesh>
      <mesh position={[-0.25, 0.2, 0.36]}>
        <boxGeometry args={[0.03, 0.3, 0.03]} />
        <meshStandardMaterial color="#aaa" metalness={0.7} />
      </mesh>
    </group>
  );
}

function Sofa({ position }) {
  return (
    <group position={position}>
      <mesh castShadow>
        <boxGeometry args={[2, 0.4, 0.8]} />
        <meshStandardMaterial color="#1a1a3e" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.35, -0.3]} castShadow>
        <boxGeometry args={[2, 0.5, 0.2]} />
        <meshStandardMaterial color="#15153a" roughness={0.85} />
      </mesh>
      <mesh position={[-0.95, 0.2, 0]} castShadow>
        <boxGeometry args={[0.1, 0.5, 0.8]} />
        <meshStandardMaterial color="#1a1a3e" roughness={0.85} />
      </mesh>
      <mesh position={[0.95, 0.2, 0]} castShadow>
        <boxGeometry args={[0.1, 0.5, 0.8]} />
        <meshStandardMaterial color="#1a1a3e" roughness={0.85} />
      </mesh>
    </group>
  );
}

function TV({ position }) {
  return (
    <group position={position}>
      <mesh castShadow>
        <boxGeometry args={[1.5, 0.5, 0.4]} />
        <meshStandardMaterial color="#111111" roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.8, 0]} castShadow>
        <boxGeometry args={[1.3, 0.75, 0.05]} />
        <meshStandardMaterial color="#0a0a0a" roughness={0.1} metalness={0.8} />
      </mesh>
      <mesh position={[0, 0.8, 0.03]}>
        <planeGeometry args={[1.2, 0.7]} />
        <meshStandardMaterial color="#0f0f2a" emissive="#1a1a4a" emissiveIntensity={0.2} />
      </mesh>
    </group>
  );
}

function DiningTable({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.4, 0]} castShadow>
        <boxGeometry args={[1.2, 0.05, 0.8]} />
        <meshStandardMaterial color="#4a3728" roughness={0.6} />
      </mesh>
      {[[-0.5, 0.2, -0.3], [0.5, 0.2, -0.3], [-0.5, 0.2, 0.3], [0.5, 0.2, 0.3]].map((pos, i) => (
        <mesh key={i} position={pos}>
          <boxGeometry args={[0.05, 0.4, 0.05]} />
          <meshStandardMaterial color="#3d2b1f" roughness={0.7} />
        </mesh>
      ))}
    </group>
  );
}

function Bathtub({ position }) {
  return (
    <group position={position}>
      <mesh castShadow>
        <boxGeometry args={[1.5, 0.5, 0.7]} />
        <meshStandardMaterial color="#e0e0e0" roughness={0.2} metalness={0.3} />
      </mesh>
      <mesh position={[0, 0.05, 0]}>
        <boxGeometry args={[1.3, 0.45, 0.55]} />
        <meshStandardMaterial color="#f5f5f5" roughness={0.15} />
      </mesh>
    </group>
  );
}

function SmokeDetector({ position }) {
  const alarmActive = useGameStore((s) => s.alarmActive);
  return (
    <group position={position}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 0.03, 16]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive={alarmActive ? '#ff0000' : '#000000'}
          emissiveIntensity={alarmActive ? 2 : 0}
        />
      </mesh>
      {alarmActive && <pointLight color="#ff0000" intensity={1} distance={3} />}
    </group>
  );
}

function FireExtinguisher({ position }) {
  return (
    <group position={position}>
      <mesh castShadow>
        <cylinderGeometry args={[0.06, 0.06, 0.4, 8]} />
        <meshStandardMaterial color="#cc0000" roughness={0.6} metalness={0.3} />
      </mesh>
      <mesh position={[0.05, 0.22, 0]} rotation={[0, 0, -0.3]}>
        <cylinderGeometry args={[0.015, 0.015, 0.12, 6]} />
        <meshStandardMaterial color="#333" metalness={0.7} />
      </mesh>
      <mesh position={[0, 0.22, 0]}>
        <boxGeometry args={[0.08, 0.02, 0.03]} />
        <meshStandardMaterial color="#333" metalness={0.6} />
      </mesh>
    </group>
  );
}

function ExitSign({ position }) {
  return (
    <group position={position}>
      <mesh>
        <boxGeometry args={[0.5, 0.2, 0.03]} />
        <meshStandardMaterial color="#003300" emissive="#00ff00" emissiveIntensity={1} />
      </mesh>
      <pointLight color="#00ff00" intensity={0.5} distance={2} />
    </group>
  );
}

// ═══════════════════════════════════════════════════════════════
// WALL COLLISION
// ═══════════════════════════════════════════════════════════════

function resolveWallCollision(x, z, moveX) {
  const walls = [
    { axis: 'x', pos: 1.25, zMin: -3.5, zMax: -0.5, thickness: 0.35 },
    { axis: 'x', pos: 1.25, zMin: 0.5, zMax: 3.5, thickness: 0.35 },
  ];

  let resolvedX = x;

  walls.forEach((wall) => {
    if (z >= wall.zMin && z <= wall.zMax) {
      const dist = Math.abs(x - wall.pos);
      if (dist < wall.thickness) {
        if (x < wall.pos) resolvedX = wall.pos - wall.thickness;
        else resolvedX = wall.pos + wall.thickness;
      }
    }
  });

  return resolvedX;
}
