import React from 'react';
import useGameStore from '../../store/gameStore';

/**
 * Crosshair - Minimal center crosshair for first-person view
 */
export default function Crosshair() {
  const showCrosshair = useGameStore((s) => s.showCrosshair);
  const showInteractionHint = useGameStore((s) => s.showInteractionHint);

  if (!showCrosshair) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-30">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
        {/* Outer ring */}
        <div
          className={`w-6 h-6 rounded-full border transition-all duration-300 ${
            showInteractionHint
              ? 'border-fire-400/80 scale-125'
              : 'border-white/30'
          }`}
        />
        {/* Center dot */}
        <div
          className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1 h-1 rounded-full transition-colors ${
            showInteractionHint ? 'bg-fire-400' : 'bg-white/50'
          }`}
        />
      </div>
    </div>
  );
}
