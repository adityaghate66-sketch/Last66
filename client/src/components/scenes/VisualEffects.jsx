import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import useGameStore from '../../store/gameStore';

/**
 * VisualEffects - Additional atmospheric effects
 * Handles ash particles, embers, dust, and ambient environmental effects.
 */
export default function VisualEffects() {
  return (
    <>
      <AshParticles />
      <EmberParticles />
      <DustParticles />
    </>
  );
}

/** Floating ash particles */
function AshParticles() {
  const ref = useRef();
  const fireIntensity = useGameStore((s) => s.fireIntensity);

  const { positions, velocities } = useMemo(() => {
    const count = 40;
    const pos = new Float32Array(count * 3);
    const vel = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 10;
      pos[i * 3 + 1] = Math.random() * 3;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 8;
      vel[i * 3] = (Math.random() - 0.5) * 0.01;
      vel[i * 3 + 1] = -Math.random() * 0.005 - 0.002;
      vel[i * 3 + 2] = (Math.random() - 0.5) * 0.01;
    }
    return { positions: pos, velocities: vel };
  }, []);

  useFrame((_, delta) => {
    if (!ref.current || fireIntensity < 10) return;
    const posArr = ref.current.geometry.attributes.position.array;

    for (let i = 0; i < 40; i++) {
      posArr[i * 3] += velocities[i * 3] + Math.sin(Date.now() * 0.001 + i) * 0.001;
      posArr[i * 3 + 1] += velocities[i * 3 + 1];
      posArr[i * 3 + 2] += velocities[i * 3 + 2];

      if (posArr[i * 3 + 1] < 0) {
        posArr[i * 3] = (Math.random() - 0.5) * 10;
        posArr[i * 3 + 1] = 3;
        posArr[i * 3 + 2] = (Math.random() - 0.5) * 8;
      }
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={40} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial
        size={0.02}
        color="#999999"
        transparent
        opacity={Math.min(0.5, fireIntensity / 100)}
        depthWrite={false}
      />
    </points>
  );
}

/** Rising ember particles */
function EmberParticles() {
  const ref = useRef();
  const fireStarted = useGameStore((s) => s.fireStarted);

  const { positions, velocities } = useMemo(() => {
    const count = 25;
    const pos = new Float32Array(count * 3);
    const vel = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      pos[i * 3] = 3.5 + (Math.random() - 0.5) * 2;
      pos[i * 3 + 1] = Math.random() * 2;
      pos[i * 3 + 2] = -2.5 + (Math.random() - 0.5) * 2;
      vel[i * 3] = (Math.random() - 0.5) * 0.03;
      vel[i * 3 + 1] = Math.random() * 0.05 + 0.02;
      vel[i * 3 + 2] = (Math.random() - 0.5) * 0.03;
    }
    return { positions: pos, velocities: vel };
  }, []);

  useFrame((_, delta) => {
    if (!ref.current || !fireStarted) return;
    const posArr = ref.current.geometry.attributes.position.array;

    for (let i = 0; i < 25; i++) {
      posArr[i * 3] += velocities[i * 3];
      posArr[i * 3 + 1] += velocities[i * 3 + 1];
      posArr[i * 3 + 2] += velocities[i * 3 + 2];

      // Reset
      if (posArr[i * 3 + 1] > 3) {
        posArr[i * 3] = 3.5 + (Math.random() - 0.5) * 2;
        posArr[i * 3 + 1] = 0.5;
        posArr[i * 3 + 2] = -2.5 + (Math.random() - 0.5) * 2;
      }
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={25} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial
        size={0.04}
        color="#ff6600"
        transparent
        opacity={0.8}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

/** Ambient dust particles */
function DustParticles() {
  const ref = useRef();
  const timeRef = useRef(0);

  const positions = useMemo(() => {
    const count = 50;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 10;
      pos[i * 3 + 1] = Math.random() * 3;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 8;
    }
    return pos;
  }, []);

  useFrame((_, delta) => {
    if (!ref.current) return;
    timeRef.current += delta;
    const posArr = ref.current.geometry.attributes.position.array;

    for (let i = 0; i < 50; i++) {
      posArr[i * 3] += Math.sin(timeRef.current * 0.3 + i * 0.5) * delta * 0.02;
      posArr[i * 3 + 1] += Math.sin(timeRef.current * 0.2 + i * 0.3) * delta * 0.01;
      posArr[i * 3 + 2] += Math.cos(timeRef.current * 0.3 + i * 0.4) * delta * 0.02;
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={50} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial
        size={0.015}
        color="#aaaaaa"
        transparent
        opacity={0.2}
        depthWrite={false}
      />
    </points>
  );
}
