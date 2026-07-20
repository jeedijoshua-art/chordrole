import { useEffect, useState, useRef } from 'react';
import { handTrackingService } from '../services/HandTrackingService';
import type { HandLandmarkerResult } from '@mediapipe/tasks-vision';

export function useHandTracking(videoRef: React.RefObject<HTMLVideoElement | null>) {
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const resultRef = useRef<HandLandmarkerResult | null>(null);

  useEffect(() => {
    let mounted = true;

    async function init() {
      try {
        await handTrackingService.initialize();
        if (mounted) setIsReady(true);
      } catch (err: any) {
        if (mounted) setError(err.message || 'Failed to initialize hand tracking');
      }
    }
    
    init();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    console.log('[useHandTracking] Effect triggered. isReady:', isReady, 'videoRef.current:', !!videoRef.current);
    if (!isReady) return;
    if (!videoRef.current) {
      console.warn('[useHandTracking] videoRef.current is NULL! Tracking will NOT start.');
      return;
    }

    // We store the latest result in a ref to avoid triggering React re-renders 60 times a second
    const unsubscribe = handTrackingService.onResults((res) => {
      resultRef.current = res;
    });

    console.log('[useHandTracking] Starting tracking loop on videoElement');
    handTrackingService.startTracking(videoRef.current);

    return () => {
      console.log('[useHandTracking] Stopping tracking loop');
      unsubscribe();
      handTrackingService.stopTracking();
    };
  }, [isReady, videoRef]);

  return { isReady, error, resultRef };
}
