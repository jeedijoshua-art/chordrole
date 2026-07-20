import React, { useEffect, useRef, useState } from 'react';

import type { HandLandmarkerResult } from '@mediapipe/tasks-vision';

// MediaPipe connections for drawing the hand skeleton
const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4], // Thumb
  [0, 5], [5, 6], [6, 7], [7, 8], // Index finger
  [5, 9], [9, 10], [10, 11], [11, 12], // Middle finger
  [9, 13], [13, 14], [14, 15], [15, 16], // Ring finger
  [13, 17], [0, 17], [17, 18], [18, 19], [19, 20] // Pinky
];

interface CanvasOverlayProps {
  isReady: boolean;
  resultRef: React.RefObject<HandLandmarkerResult | null>;
}

export const CanvasOverlay: React.FC<CanvasOverlayProps> = ({ isReady, resultRef }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fps, setFps] = useState(0);

  useEffect(() => {
    if (!isReady || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let lastTime = performance.now();
    let frameCount = 0;

    // To smooth out the landmarks, we store their last known positions
    let smoothedLandmarks: { x: number; y: number }[][] = [];
    const SMOOTHING_FACTOR = 0.5; // Lower is smoother but slower to react

    const draw = () => {
      // Calculate FPS
      const now = performance.now();
      frameCount++;
      if (now - lastTime >= 1000) {
        setFps(Math.round((frameCount * 1000) / (now - lastTime)));
        frameCount = 0;
        lastTime = now;
      }

      // Resize canvas to match window
      if (canvas.width !== window.innerWidth || canvas.height !== window.innerHeight) {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const result = resultRef.current;
      if (Math.floor(performance.now()) % 1000 < 20) {
        console.log('[CanvasOverlay] draw() loop running. resultRef populated:', !!result, result?.landmarks?.length || 0, 'hands');
      }

      if (result && result.landmarks) {
        // Interpolate landmarks
        const currentLandmarks = result.landmarks;
        
        // Match the shape of smoothedLandmarks to currentLandmarks if hands appear/disappear
        if (smoothedLandmarks.length !== currentLandmarks.length) {
          smoothedLandmarks = currentLandmarks.map(hand => 
            hand.map(lm => ({ x: lm.x, y: lm.y }))
          );
        } else {
          for (let h = 0; h < currentLandmarks.length; h++) {
            for (let i = 0; i < currentLandmarks[h].length; i++) {
              smoothedLandmarks[h][i].x += (currentLandmarks[h][i].x - smoothedLandmarks[h][i].x) * SMOOTHING_FACTOR;
              smoothedLandmarks[h][i].y += (currentLandmarks[h][i].y - smoothedLandmarks[h][i].y) * SMOOTHING_FACTOR;
            }
          }
        }

        smoothedLandmarks.forEach((landmarks) => {
          // Draw thin blue connection lines
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.6)'; // sky-400
          ctx.lineWidth = 1.5;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';

          HAND_CONNECTIONS.forEach(([startIdx, endIdx]) => {
            const start = landmarks[startIdx];
            const end = landmarks[endIdx];

            ctx.beginPath();
            ctx.moveTo(start.x * canvas.width, start.y * canvas.height);
            ctx.lineTo(end.x * canvas.width, end.y * canvas.height);
            ctx.stroke();
          });

          // Draw cyan glowing joints
          landmarks.forEach((landmark, index) => {
            const cx = landmark.x * canvas.width;
            const cy = landmark.y * canvas.height;
            
            // Check if it's a fingertip (indices 4, 8, 12, 16, 20)
            const isFingertip = [4, 8, 12, 16, 20].includes(index);
            
            if (isFingertip) {
              // Soft bloom around fingertips
              const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, 15);
              gradient.addColorStop(0, 'rgba(6, 182, 212, 0.8)'); // cyan-500
              gradient.addColorStop(1, 'rgba(6, 182, 212, 0)');
              ctx.fillStyle = gradient;
              ctx.beginPath();
              ctx.arc(cx, cy, 15, 0, 2 * Math.PI);
              ctx.fill();
            }

            // Core joint dot
            ctx.fillStyle = '#22d3ee'; // cyan-400
            ctx.shadowBlur = 10;
            ctx.shadowColor = '#06b6d4'; // cyan-500
            ctx.beginPath();
            ctx.arc(cx, cy, isFingertip ? 4 : 2.5, 0, 2 * Math.PI);
            ctx.fill();
            
            // Reset shadow to avoid affecting other drawings
            ctx.shadowBlur = 0;
          });
        });
      } else {
        // If no hands detected, slowly clear the smoothed array so if one appears it resets
        smoothedLandmarks = [];
      }

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [isReady, resultRef]);

  return (
    <>
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none z-20 -scale-x-100"
      />
      
      {/* FPS Display */}
      <div className="absolute top-4 right-4 bg-slate-900/80 backdrop-blur-sm border border-slate-700 rounded-lg px-3 py-1.5 z-30 font-mono text-sm text-emerald-400">
        FPS: {fps}
      </div>
    </>
  );
};
