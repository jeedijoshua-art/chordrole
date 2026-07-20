import { useEffect, useRef } from 'react';
import type { HandLandmarkerResult } from '@mediapipe/tasks-vision';

export interface CursorState {
  x: number;
  y: number;
  isVisible: boolean;
}

export interface DualCursorState {
  left: CursorState;
  right: CursorState;
}

export function useGestureCursor(resultRef: React.RefObject<HandLandmarkerResult | null>) {
  const cursorStateRef = useRef<DualCursorState>({
    left: { x: 0, y: 0, isVisible: false },
    right: { x: 0, y: 0, isVisible: false }
  });

  useEffect(() => {
    let animationFrameId: number;
    const SMOOTHING_FACTOR = 0.4; // Exponential moving average factor (0-1, lower is smoother)

    const updateCursor = () => {
      const result = resultRef.current;
      const state = cursorStateRef.current;

      let foundLeft = false;
      let foundRight = false;

      if (result && result.landmarks && result.landmarks.length > 0) {
        for (let i = 0; i < result.landmarks.length; i++) {
          const landmarks = result.landmarks[i];
          const handednessCategory = result.handedness[i][0].categoryName;
          
          // MediaPipe treats the camera feed as unmirrored. Since the webcam is
          // usually rendered mirrored (selfie mode), the user's actual left hand
          // appears on the left side of the screen but the raw feed sees it on the right,
          // so MediaPipe classifies it as a "Right" hand. 
          // We invert it here so it accurately corresponds to the user's physical body.
          const isLeftHand = handednessCategory === "Right";
          
          // Use the index finger tip (landmark 8)
          const indexTip = landmarks[8];
          const cursor = isLeftHand ? state.left : state.right;

          if (isLeftHand) foundLeft = true;
          else foundRight = true;

          if (!cursor.isVisible) {
            // If just appeared, snap to position
            cursor.x = indexTip.x;
            cursor.y = indexTip.y;
            cursor.isVisible = true;
          } else {
            // Interpolate for smoothness
            cursor.x += (indexTip.x - cursor.x) * SMOOTHING_FACTOR;
            cursor.y += (indexTip.y - cursor.y) * SMOOTHING_FACTOR;
          }

          // Clamp to [0, 1] bounds
          cursor.x = Math.max(0, Math.min(1, cursor.x));
          cursor.y = Math.max(0, Math.min(1, cursor.y));
        }
      } 
      
      if (!foundLeft) state.left.isVisible = false;
      if (!foundRight) state.right.isVisible = false;

      animationFrameId = requestAnimationFrame(updateCursor);
    };

    updateCursor();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [resultRef]);

  return cursorStateRef;
}
