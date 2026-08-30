import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import useGameStore from '../../store/gameStore';

/**
 * FireEffect - Dynamic procedural fire using animated billboard particles
 * Creates realistic fire with flickering light, sparks, and heat distortion.
 */
export default function FireEffect({ position = [0, 0, 0], scale = 1 }) {
  const groupRef = useRef();
  const particlesRef = useRef();
  const sparkRef = useRef();
  const fireIntensity = useGameStore((s) => s.fireIntensity);
  const timeRef = useRef(0);

  // Fire particle data
  const { positions: firePositions, colors: fireColors, sizes: fireSizes } = useMemo(() => {
    const count = 60;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const sz = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 0.8 * scale;
      pos[i * 3 + 1] = Math.random() * 1.5 * scale;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 0.8 * scale;

      // Color gradient: white -> yellow -> orange -> red
      const t = Math.random();
      if (t < 0.2) {
        col[i * 3] = 1; col[i * 3 + 1] = 1; col[i * 3 + 2] = 0.8; // White-hot
      } else if (t < 0.5) {
        col[i * 3] = 1; col[i * 3 + 1] = 0.8; col[i * 3 + 2] = 0; // Yellow
      } else if (t < 0.8) {
        col[i * 3] = 1; col[i * 3 + 1] = 0.3; col[i * 3 + 2] = 0; // Orange
      } else {
        col[i * 3] = 0.8; col[i * 3 + 1] = 0.1; col[i * 3 + 2] = 0; // Red
      }

      sz[i] = Math.random() * 0.3 + 0.15;
    }

    return { positions: pos, colors: col, sizes: sz };
  }, [scale]);

  // Spark particles
  const sparkData = useMemo(() => {
    const count = 30;
    const pos = new Float32Array(count * 3);
    const vel = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 0.4;
      pos[i * 3 + 1] = Math.random() * 0.5;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 0.4;
      vel[i * 3] = (Math.random() - 0.5) * 0.02;
      vel[i * 3 + 1] = Math.random() * 0.05 + 0.02;
      vel[i * 3 + 2] = (Math.random() - 0.5) * 0.02;
    }
    return { positions: pos, velocities: vel };
  }, []);

  useFrame((_, delta) => {
    timeRef.current += delta;
    const t = timeRef.current;
    const intensityFactor = fireIntensity / 100;

    // Animate fire particles
    if (particlesRef.current) {
      const posArr = particlesRef.current.geometry.attributes.position.array;
      const sizeArr = particlesRef.current.geometry.attributes.size.array;

      for (let i = 0; i < 60; i++) {
        // Rise upward
        posArr[i * 3 + 1] += delta * (1.5 + Math.random() * 0.5) * intensityFactor;
        // Slight horizontal wobble
        posArr[i * 3] += Math.sin(t * 5 + i) * delta * 0.1;
        posArr[i * 3 + 2] += Math.cos(t * 4 + i) * delta * 0.1;

        // Size pulsation
        sizeArr[i] = (Math.random() * 0.3 + 0.1) * scale * (0.5 + intensityFactor * 0.5);

        // Reset particles that go too high
        if (posArr[i * 3 + 1] > 2.0 * scale) {
          posArr[i * 3] = (Math.random() - 0.5) * 0.8 * scale;
          posArr[i * 3 + 1] = 0;
          posArr[i * 3 + 2] = (Math.random() - 0.5) * 0.8 * scale;
        }
      }

      particlesRef.current.geometry.attributes.position.needsUpdate = true;
      particlesRef.current.geometry.attributes.size.needsUpdate = true;
    }

    // Animate sparks
    if (sparkRef.current) {
      const sPos = sparkRef.current.geometry.attributes.position.array;

      for (let i = 0; i < 30; i++) {
        sPos[i * 3] += sparkData.velocities[i * 3];
        sPos[i * 3 + 1] += sparkData.velocities[i * 3 + 1];
        sPos[i * 3 + 2] += sparkData.velocities[i * 3 + 2];

        // Gravity
        sparkData.velocities[i * 3 + 1] -= delta * 0.03;

        if (sPos[i * 3 + 1] < -0.1 || Math.random() < 0.01) {
          sPos[i * 3] = (Math.random() - 0.5) * 0.5;
          sPos[i * 3 + 1] = 0;
          sPos[i * 3 + 2] = (Math.random() - 0.5) * 0.5;
          sparkData.velocities[i * 3 + 1] = Math.random() * 0.05 + 0.02;
        }
      }

      sparkRef.current.geometry.attributes.position.needsUpdate = true;
    }

    // Flicker the fire group
    if (groupRef.current) {
      groupRef.current.scale.setScalar(0.95 + Math.sin(t * 15) * 0.05 + Math.random() * 0.03);
    }
  });

  return (
    <group ref={groupRef} position={position}>
      {/* Fire particles */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={60} array={firePositions} itemSize={3} />
          <bufferAttribute attach="attributes-size" count={60} array={fireSizes} itemSize={1} />
        </bufferGeometry>
        <pointsMaterial
          size={0.2}
          vertexColors
          transparent
          opacity={0.8}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          sizeAttenuation
        />
      </points>

      {/* Sparks */}
      <points ref={sparkRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={30} array={sparkData.positions} itemSize={3} />
        </bufferGeometry>
        <pointsMaterial
          size={0.03}
          color="#ffaa44"
          transparent
          opacity={0.9}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>

      {/* Core glow */}
      <mesh position={[0, 0.3, 0]}>
        <sphereGeometry args={[0.3 * scale, 12, 12]} />
        <meshBasicMaterial
          color="#ff6600"
          transparent
          opacity={0.4}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}
