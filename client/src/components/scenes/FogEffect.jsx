import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import useGameStore from '../../store/gameStore';

/**
 * FogEffect - Volumetric fog that adds cinematic atmosphere
 * Fog density increases as smoke level rises.
 */
export default function FogEffect() {
  const smokeLevel = useGameStore((s) => s.smokeLevel);
  const powerOn = useGameStore((s) => s.powerOn);

  const fogColor = powerOn ? '#1a1a2e' : '#0a0505';
  const nearFog = 1;
  const farFog = Math.max(3, 12 - (smokeLevel / 100) * 8);

  return <fog attach="fog" args={[fogColor, nearFog, farFog]} />;
}
