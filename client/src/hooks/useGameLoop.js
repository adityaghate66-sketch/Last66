import { useRef, useCallback, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';

/**
 * useGameLoop - Custom hook for running game logic each frame
 * Provides a stable reference for frame-by-frame updates.
 */
export default function useGameLoop(callback) {
  const callbackRef = useRef(callback);
  callbackRef.current = callback;

  useFrame((state, delta) => {
    callbackRef.current(state, delta);
  });
}
