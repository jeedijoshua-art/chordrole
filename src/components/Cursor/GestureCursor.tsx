import React, { useEffect, useRef } from 'react';
import type { DualCursorState, CursorState } from '../../hooks/useGestureCursor';

interface GestureCursorProps {
  cursorStateRef: React.RefObject<DualCursorState>;
}

interface TrailParticle {
  x: number;
  y: number;
  life: number;
}

export const GestureCursor: React.FC<GestureCursorProps> = ({ cursorStateRef }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    const trailLeft: TrailParticle[] = [];
    const trailRight: TrailParticle[] = [];
    const MAX_TRAIL_LENGTH = 15;

    const drawCursor = (state: CursorState, trail: TrailParticle[]) => {
      const cx = state.x * canvas.width;
      const cy = state.y * canvas.height;

      if (state.isVisible) {
        trail.push({ x: cx, y: cy, life: 1.0 });
        if (trail.length > MAX_TRAIL_LENGTH) {
          trail.shift();
        }
      }

      if (trail.length > 0) {
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        
        ctx.beginPath();
        for (let i = 0; i < trail.length; i++) {
          const p = trail[i];
          if (i === 0) {
            ctx.moveTo(p.x, p.y);
          } else {
            ctx.lineTo(p.x, p.y);
          }
          p.life *= 0.8;
        }

        ctx.strokeStyle = 'rgba(6, 182, 212, 0.4)';
        ctx.lineWidth = 4;
        ctx.stroke();

        while (trail.length > 0 && trail[0].life < 0.05) {
          trail.shift();
        }
      }

      if (state.isVisible) {
        const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, 30);
        gradient.addColorStop(0, 'rgba(6, 182, 212, 0.8)');
        gradient.addColorStop(0.5, 'rgba(6, 182, 212, 0.3)');
        gradient.addColorStop(1, 'rgba(6, 182, 212, 0)');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(cx, cy, 30, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#67e8f9';
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#06b6d4';
        ctx.beginPath();
        ctx.arc(cx, cy, 6, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.shadowBlur = 0;
      }
    };

    const draw = () => {
      if (canvas.width !== window.innerWidth || canvas.height !== window.innerHeight) {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const dualState = cursorStateRef.current;
      if (dualState) {
        drawCursor(dualState.left, trailLeft);
        drawCursor(dualState.right, trailRight);
      }

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [cursorStateRef]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none z-50 -scale-x-100"
    />
  );
};
