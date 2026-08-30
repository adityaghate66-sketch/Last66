import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { EffectComposer, Bloom, Vignette, ChromaticAberration, Noise } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import useGameStore from '../../store/gameStore';

/**
 * PostEffects - Cinematic post-processing pipeline
 * Bloom, vignette, chromatic aberration, noise, screen shake.
 */
export default function PostEffects() {
  const fireIntensity = useGameStore((s) => s.fireIntensity);
  const health = useGameStore((s) => s.health);
  const earthquakeActive = useGameStore((s) => s.earthquakeActive);
  const smokeExposure = useGameStore((s) => s.smokeExposure);

  const bloomIntensity = 0.3 + (fireIntensity / 100) * 0.7;
  const aberrationOffset = health < 30 ? 0.004 : smokeExposure > 60 ? 0.002 : 0.001;
  const noiseOpacity = earthquakeActive ? 0.12 : 0.05;
  const vignetteDarkness = 0.7 + (100 - health) / 100 * 0.3;

  return (
    <EffectComposer multisampling={0}>
      <Bloom
        intensity={bloomIntensity}
        luminanceThreshold={0.6}
        luminanceSmoothing={0.4}
        mipmapBlur
      />
      <Vignette
        offset={0.3}
        darkness={vignetteDarkness}
        blendFunction={BlendFunction.NORMAL}
      />
      <ChromaticAberration
        offset={[aberrationOffset, aberrationOffset]}
        blendFunction={BlendFunction.NORMAL}
      />
      <Noise
        premultiply
        blendFunction={BlendFunction.ADD}
        opacity={noiseOpacity}
      />
    </EffectComposer>
  );
}

/**
 * ScreenShake - Applies camera shake during earthquakes or explosions.
 * Mount inside the R3F Canvas.
 */
export function ScreenShake() {
  const earthquakeActive = useGameStore((s) => s.earthquakeActive);
  const smokeExposure = useGameStore((s) => s.smokeExposure);
  const groupRef = useRef();

  useFrame(({ camera }) => {
    if (earthquakeActive) {
      const intensity = 0.08;
      camera.position.x += (Math.random() - 0.5) * intensity;
      camera.position.y += (Math.random() - 0.5) * intensity * 0.5;
      camera.position.z += (Math.random() - 0.5) * intensity;
    }
    // Subtle shake when health is low
    if (smokeExposure > 80) {
      const intensity = 0.015;
      camera.position.x += (Math.random() - 0.5) * intensity;
      camera.position.y += (Math.random() - 0.5) * intensity;
    }
  });

  return null;
}
