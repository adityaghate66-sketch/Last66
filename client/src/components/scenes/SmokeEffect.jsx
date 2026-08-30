import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import useGameStore from '../../store/gameStore';
import { APARTMENT } from '../../utils/constants';

/**
 * SmokeEffect - Dynamic smoke that fills the apartment realistically
 * Smoke rises to the ceiling and spreads horizontally.
 */
export default function SmokeEffect() {
  const meshRef = useRef();
  const cloudRef = useRef();
  const smokeLevel = useGameStore((s) => s.smokeLevel);
  const timeRef = useRef(0);

  const count = 150;

  const { positions, velocities, sizes } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const vel = new Float32Array(count * 3);
    const sz = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      // Start from kitchen area and spread
      pos[i * 3] = (Math.random() - 0.5) * APARTMENT.width;
      pos[i * 3 + 1] = 2.5 + Math.random() * 0.5; // Near ceiling
      pos[i * 3 + 2] = (Math.random() - 0.5) * APARTMENT.depth;

      vel[i * 3] = (Math.random() - 0.5) * 0.1;
      vel[i * 3 + 1] = (Math.random() - 0.5) * 0.02;
      vel[i * 3 + 2] = (Math.random() - 0.5) * 0.1;

      sz[i] = Math.random() * 1.5 + 0.5;
    }
    return { positions: pos, velocities: vel, sizes: sz };
  }, []);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    timeRef.current += delta;
    const t = timeRef.current;
    const level = smokeLevel / 100;

    const posArr = meshRef.current.geometry.attributes.position.array;

    for (let i = 0; i < count; i++) {
      // Drift slowly with turbulence
      posArr[i * 3] += velocities[i * 3] * delta * level;
      posArr[i * 3 + 1] += velocities[i * 3 + 1] * delta * level;
      posArr[i * 3 + 2] += velocities[i * 3 + 2] * delta * level;

      // Turbulence
      posArr[i * 3] += Math.sin(t + i * 0.5) * delta * 0.03;
      posArr[i * 3 + 2] += Math.cos(t + i * 0.3) * delta * 0.03;

      // Keep near ceiling but allow some descent as smoke thickens
      const targetY = 3.0 - level * 1.5;
      if (posArr[i * 3 + 1] < targetY) {
        posArr[i * 3 + 1] += delta * 0.1;
      }

      // Wrap around apartment bounds
      if (Math.abs(posArr[i * 3]) > APARTMENT.width / 2) {
        velocities[i * 3] *= -1;
      }
      if (Math.abs(posArr[i * 3 + 2]) > APARTMENT.depth / 2) {
        velocities[i * 3 + 2] *= -1;
      }
    }

    meshRef.current.geometry.attributes.position.needsUpdate = true;
    meshRef.current.material.opacity = Math.min(0.35, level * 0.4);

    // Cloud layer
    if (cloudRef.current) {
      cloudRef.current.position.y = 2.8 - level * 0.5;
      cloudRef.current.material.opacity = level * 0.3;
      cloudRef.current.rotation.y += delta * 0.02;
    }
  });

  return (
    <group>
      {/* Individual smoke particles */}
      <points ref={meshRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
        </bufferGeometry>
        <pointsMaterial
          size={0.8}
          color="#888888"
          transparent
          opacity={0.2}
          depthWrite={false}
          blending={THREE.NormalBlending}
          sizeAttenuation
        />
      </points>

      {/* Cloud/smoke layer at ceiling */}
      <mesh ref={cloudRef} position={[0, 2.8, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[APARTMENT.width, APARTMENT.depth]} />
        <meshBasicMaterial
          color="#555555"
          transparent
          opacity={0}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}
