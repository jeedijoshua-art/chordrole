import { useState, useEffect, useRef } from 'react';
import { cameraService } from '../services/CameraService';

interface UseCameraResult {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  stream: MediaStream | null;
  error: string | null;
  isLoading: boolean;
}

export function useCamera(): UseCameraResult {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    console.log('[useCamera] Mount effect triggered');
    let mounted = true;

    async function initCamera() {
      try {
        console.log('[useCamera] Calling startCamera()');
        const mediaStream = await cameraService.startCamera();
        console.log('[useCamera] Received mediaStream', mediaStream);
        if (mounted) {
          setStream(mediaStream);
          if (videoRef.current) {
            cameraService.attachVideoElement(videoRef.current);
          }
        }
      } catch (err: any) {
        console.error('[useCamera] initCamera error:', err);
        if (mounted) {
          setError(err.message || 'Failed to access camera.');
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    }

    initCamera();

    return () => {
      mounted = false;
      cameraService.stopCamera();
    };
  }, []);

  // Ensure video element updates if the ref is attached late
  useEffect(() => {
    if (videoRef.current && stream) {
      cameraService.attachVideoElement(videoRef.current);
    }
  }, [stream]);

  return { videoRef, stream, error, isLoading };
}
