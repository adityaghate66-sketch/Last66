import React from 'react';
import { motion } from 'framer-motion';

/**
 * LandingOverlay - Overlay content for the landing page
 * Used for any additional UI elements layered on top of the 3D scene.
 */
export default function LandingOverlay({ stage, onStart }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center z-10 pointer-events-none">
      <div className="pointer-events-auto">
        {stage >= 3 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.5 }}
            className="mt-16"
          >
            <button onClick={onStart} className="btn-cinematic">
              Begin Simulation
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
