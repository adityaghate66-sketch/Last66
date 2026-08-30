import React, { useRef, useEffect } from 'react';
import useGameStore from '../../store/gameStore';
import { APARTMENT, ROOMS } from '../../utils/constants';

/**
 * Minimap - Top-down view of the apartment showing player position
 * Uses requestAnimationFrame for smooth real-time updates.
 */
export default function Minimap() {
  const canvasRef = useRef();
  const rafRef = useRef();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const size = 160;
    canvas.width = size;
    canvas.height = size;

    const scale = size / Math.max(APARTMENT.width, APARTMENT.depth);
    const offsetX = size / 2;
    const offsetY = size / 2;

    const draw = () => {
      // Get latest state directly (no React re-render needed)
      const state = useGameStore.getState();
      const playerPos = state.playerPosition;
      const hasFire = state.fireStarted;

      // Clear
      ctx.clearRect(0, 0, size, size);

      // Background
      ctx.fillStyle = 'rgba(10, 15, 30, 0.9)';
      ctx.fillRect(0, 0, size, size);

      // Border
      ctx.strokeStyle = 'rgba(249, 115, 22, 0.25)';
      ctx.lineWidth = 1;
      ctx.strokeRect(0.5, 0.5, size - 1, size - 1);

      // Draw rooms
      Object.entries(ROOMS).forEach(([key, room]) => {
        const x = offsetX + room.x * scale - (room.width * scale) / 2;
        const y = offsetY + room.z * scale - (room.depth * scale) / 2;
        const w = room.width * scale;
        const h = room.depth * scale;

        // Room fill
        ctx.fillStyle = key === 'kitchen' && hasFire
          ? 'rgba(239, 68, 68, 0.25)'
          : 'rgba(255, 255, 255, 0.04)';
        ctx.fillRect(x, y, w, h);

        // Room border
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
        ctx.lineWidth = 0.5;
        ctx.strokeRect(x, y, w, h);

        // Room label
        ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
        ctx.font = '6px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(room.label, offsetX + room.x * scale, offsetY + room.z * scale);
      });

      // Draw fire indicator
      if (hasFire) {
        const fireX = offsetX + ROOMS.kitchen.x * scale;
        const fireY = offsetY + ROOMS.kitchen.z * scale;

        // Fire glow
        const gradient = ctx.createRadialGradient(fireX, fireY, 0, fireX, fireY, 8);
        gradient.addColorStop(0, 'rgba(255, 68, 0, 0.5)');
        gradient.addColorStop(1, 'rgba(255, 68, 0, 0)');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(fireX, fireY, 8, 0, Math.PI * 2);
        ctx.fill();

        // Fire dot
        ctx.fillStyle = '#ff4400';
        ctx.beginPath();
        ctx.arc(fireX, fireY, 3, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw player position
      const px = offsetX + playerPos[0] * scale;
      const py = offsetY + playerPos[2] * scale;

      // Player glow
      const playerGlow = ctx.createRadialGradient(px, py, 0, px, py, 8);
      playerGlow.addColorStop(0, 'rgba(249, 115, 22, 0.4)');
      playerGlow.addColorStop(1, 'rgba(249, 115, 22, 0)');
      ctx.fillStyle = playerGlow;
      ctx.beginPath();
      ctx.arc(px, py, 8, 0, Math.PI * 2);
      ctx.fill();

      // Player dot
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(px, py, 3.5, 0, Math.PI * 2);
      ctx.fill();

      // Player border
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(px, py, 3.5, 0, Math.PI * 2);
      ctx.stroke();

      rafRef.current = requestAnimationFrame(draw);
    };

    // Start render loop
    rafRef.current = requestAnimationFrame(draw);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <div className="glass rounded-sm overflow-hidden">
      <div className="px-2 py-1 border-b border-white/5">
        <p className="font-display text-[8px] tracking-[0.2em] text-fire-400/60 uppercase">Map</p>
      </div>
      <canvas ref={canvasRef} className="block" style={{ width: 160, height: 160 }} />
    </div>
  );
}
