import { useEffect, useRef } from 'react';
import type { CursorState } from './useGestureCursor';
import { pointInsideCircle, calculateAngle, angleToSegment } from '../utils/geometry';

interface UseWheelInteractionProps {
  cursorStateRef: React.RefObject<CursorState>;
  wheelRef: React.RefObject<SVGSVGElement | null>;
  segmentRefs: React.MutableRefObject<(SVGPathElement | null)[]>;
  centerTextRef: React.RefObject<SVGTextElement | null>;
  labels: string[];
  onChange?: (index: number | null) => void;
}

export function useWheelInteraction({
  cursorStateRef,
  wheelRef,
  segmentRefs,
  centerTextRef,
  labels,
  onChange,
}: UseWheelInteractionProps) {
  const activeSegmentRef = useRef<number | null>(null);

  useEffect(() => {
    let animationFrameId: number;
    let wheelRect: DOMRect | null = null;
    let radius = 0;
    
    const updateWheelMetrics = () => {
      if (wheelRef.current) {
        wheelRect = wheelRef.current.getBoundingClientRect();
        radius = wheelRect.width / 2;
      }
    };

    // Initialize and listen for resize
    updateWheelMetrics();
    window.addEventListener('resize', updateWheelMetrics);

    const loop = () => {
      if (!wheelRect || !cursorStateRef.current?.isVisible) {
        // If cursor disappears or wheel not ready, clear active state
        if (activeSegmentRef.current !== null) {
          clearActiveState();
        }
        animationFrameId = requestAnimationFrame(loop);
        return;
      }

      const state = cursorStateRef.current;
      // Convert normalized cursor state [0,1] to screen pixel coordinates
      // Since the video and canvas are visually flipped using CSS (-scale-x-100), 
      // the x coordinate must be inverted to match screen pixels.
      const px = (1 - state.x) * window.innerWidth;
      const py = state.y * window.innerHeight;

      // Wheel center in screen coordinates
      const cx = wheelRect.left + radius;
      const cy = wheelRect.top + radius;

      // Check if inside wheel
      if (pointInsideCircle(px, py, cx, cy, radius)) {
        // We are inside the wheel, calculate angle
        const angle = calculateAngle(px, py, cx, cy);
        let segmentIndex = angleToSegment(angle, labels.length);
        
        // Hysteresis / Debounce edge-case logic could go here
        // For now, smooth transition using simple mapping is very fast and stable, 
        // as the gesture cursor itself has an exponential smoothing filter applied to it.
        
        if (activeSegmentRef.current !== segmentIndex) {
          updateActiveState(segmentIndex);
        }
      } else {
        // Outside wheel
        if (activeSegmentRef.current !== null) {
          clearActiveState();
        }
      }

      animationFrameId = requestAnimationFrame(loop);
    };

    const updateActiveState = (index: number) => {
      // Clear old
      if (activeSegmentRef.current !== null) {
        const oldSeg = segmentRefs.current[activeSegmentRef.current];
        if (oldSeg) {
          oldSeg.classList.remove('wheel-segment-active');
        }
      }

      // Set new
      activeSegmentRef.current = index;
      const newSeg = segmentRefs.current[index];
      if (newSeg) {
        newSeg.classList.add('wheel-segment-active');
      }

      // Update center text
      if (centerTextRef.current) {
        centerTextRef.current.textContent = labels[index];
        centerTextRef.current.style.opacity = '1';
        centerTextRef.current.style.transform = 'scale(1.1)';
      }

      if (onChange) {
        onChange(index);
      }
    };

    const clearActiveState = () => {
      if (activeSegmentRef.current !== null) {
        const oldSeg = segmentRefs.current[activeSegmentRef.current];
        if (oldSeg) {
          oldSeg.classList.remove('wheel-segment-active');
        }
      }
      activeSegmentRef.current = null;
      
      // Clear center text
      if (centerTextRef.current) {
        centerTextRef.current.style.opacity = '0.5';
        centerTextRef.current.style.transform = 'scale(1)';
        centerTextRef.current.textContent = '---';
      }

      if (onChange) {
        onChange(null);
      }
    };

    loop();

    return () => {
      window.removeEventListener('resize', updateWheelMetrics);
      cancelAnimationFrame(animationFrameId);
    };
  }, [cursorStateRef, wheelRef, segmentRefs, centerTextRef, labels]);
}
