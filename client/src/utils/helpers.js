/**
 * Utility functions for Project SAFE
 */

/**
 * Format time in MM:SS
 */
export const formatTime = (seconds) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

/**
 * Calculate distance between two 3D points
 */
export const distance3D = (a, b) => {
  const dx = a[0] - b[0];
  const dy = a[1] - b[1];
  const dz = a[2] - b[2];
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
};

/**
 * Linear interpolation
 */
export const lerp = (start, end, t) => start + (end - start) * t;

/**
 * Clamp a value between min and max
 */
export const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

/**
 * Map a value from one range to another
 */
export const mapRange = (value, inMin, inMax, outMin, outMax) => {
  return ((value - inMin) * (outMax - outMin)) / (inMax - inMin) + outMin;
};

/**
 * Generate a random value between min and max
 */
export const randomBetween = (min, max) => Math.random() * (max - min) + min;

/**
 * Simple color interpolation (hex)
 */
export const lerpColor = (color1, color2, t) => {
  const r1 = parseInt(color1.slice(1, 3), 16);
  const g1 = parseInt(color1.slice(3, 5), 16);
  const b1 = parseInt(color1.slice(5, 7), 16);
  const r2 = parseInt(color2.slice(1, 3), 16);
  const g2 = parseInt(color2.slice(3, 5), 16);
  const b2 = parseInt(color2.slice(5, 7), 16);
  const r = Math.round(r1 + (r2 - r1) * t);
  const g = Math.round(g1 + (g2 - g1) * t);
  const b = Math.round(b1 + (b2 - b1) * t);
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
};

/**
 * Calculate safety score from game stats
 */
export const calculateSafetyScore = (correctDecisions, wrongDecisions, timeTaken, survived) => {
  if (!survived) return 0;
  
  const maxDecisions = correctDecisions + wrongDecisions;
  const accuracy = maxDecisions > 0 ? correctDecisions / maxDecisions : 0;
  const timeScore = Math.max(0, (60 - timeTaken) / 60);
  
  const baseScore = Math.round(accuracy * 700 + timeScore * 300);
  return Math.min(1000, baseScore);
};

/**
 * Get health color based on value
 */
export const getHealthColor = (health) => {
  if (health > 70) return '#22c55e';
  if (health > 40) return '#f59e0b';
  return '#ef4444';
};

/**
 * Get smoke danger level
 */
export const getSmokeLevel = (exposure) => {
  if (exposure < 20) return 'Clear';
  if (exposure < 50) return 'Light Smoke';
  if (exposure < 75) return 'Heavy Smoke';
  return 'Dangerous';
};
