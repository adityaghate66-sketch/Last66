import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * SmokeParticles - Floating smoke effect for landing page background
 * Creates an atmospheric, cinematic feel.
 */
export default function SmokeParticles({ count = 200, opacity = 0.15 }) {
  const meshRef = useRef();
  const timeRef = useRef(0);

  const { positions, velocities, sizes, opacities } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const vel = new Float32Array(count * 3);
    const sz = new Float32Array(count);
    const op = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      // Spread particles in a large volume
      pos[i * 3] = (Math.random() - 0.5) * 20;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 15;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 10 - 2;

      // Slow upward drift with slight horizontal movement
      vel[i * 3] = (Math.random() - 0.5) * 0.02;
      vel[i * 3 + 1] = Math.random() * 0.01 + 0.005;
      vel[i * 3 + 2] = (Math.random() - 0.5) * 0.01;

      sz[i] = Math.random() * 0.5 + 0.1;
      op[i] = Math.random() * 0.5 + 0.1;
    }

    return { positions: pos, velocities: vel, sizes: sz, opacities: op };
  }, [count]);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    timeRef.current += delta;

    const posArray = meshRef.current.geometry.attributes.position.array;
    const opArray = meshRef.current.geometry.attributes.opacity.array;

    for (let i = 0; i < count; i++) {
      // Drift upward
      posArray[i * 3] += velocities[i * 3];
      posArray[i * 3 + 1] += velocities[i * 3 + 1];
      posArray[i * 3 + 2] += velocities[i * 3 + 2];

      // Add subtle wave motion
      posArray[i * 3] += Math.sin(timeRef.current * 0.5 + i * 0.1) * 0.002;

      // Fade out as particles rise
      const life = posArray[i * 3 + 1];
      opArray[i] = Math.max(0, opacities[i] * (1 - (life + 7) / 15));

      // Reset particles that drift too far
      if (posArray[i * 3 + 1] > 8 || opArray[i] <= 0) {
        posArray[i * 3] = (Math.random() - 0.5) * 20;
        posArray[i * 3 + 1] = -7;
        posArray[i * 3 + 2] = (Math.random() - 0.5) * 10 - 2;
        opArray[i] = opacities[i];
      }
    }

    meshRef.current.geometry.attributes.position.needsUpdate = true;
    meshRef.current.geometry.attributes.opacity.needsUpdate = true;
  });

  return (
    <points ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-opacity"
          count={count}
          array={opacities}
          itemSize={1}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.3}
        color="#f97316"
        transparent
        opacity={opacity}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
      />
    </points>
  );
}
