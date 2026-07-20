import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import type { HandLandmarkerResult } from '@mediapipe/tasks-vision';

export type LandmarkCallback = (result: HandLandmarkerResult) => void;

export class HandTrackingService {
  private static instance: HandTrackingService;
  private handLandmarker: HandLandmarker | null = null;
  private isInitialized = false;
  private callbacks: Set<LandmarkCallback> = new Set();
  private animationFrameId: number | null = null;

  private constructor() {}

  public static getInstance(): HandTrackingService {
    if (!HandTrackingService.instance) {
      HandTrackingService.instance = new HandTrackingService();
    }
    return HandTrackingService.instance;
  }

  public async initialize() {
    console.log('[HandTracking] initialize() called');
    if (this.isInitialized) return;

    try {
      console.log('[HandTracking] Loading FilesetResolver...');
      const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm"
      );

      this.handLandmarker = await HandLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: "/hand_landmarker.task",
          delegate: "GPU"
        },
        runningMode: "VIDEO",
        numHands: 2,
        minHandDetectionConfidence: 0.5,
        minHandPresenceConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });

      console.log('[HandTracking] HandLandmarker created successfully');
      this.isInitialized = true;
    } catch (error) {
      console.error("Failed to initialize HandLandmarker:", error);
      throw error;
    }
  }

  public startTracking(videoElement: HTMLVideoElement) {
    if (!this.isInitialized || !this.handLandmarker) {
      console.warn("HandTrackingService is not initialized yet.");
      return;
    }

    const detectFrame = () => {
      if (videoElement.readyState >= 2) {
        const startTimeMs = performance.now();
        
        if (Math.floor(startTimeMs) % 1000 < 20) {
           console.log('[HandTracking] loop running, video.currentTime:', videoElement.currentTime);
        }

        try {
          const result = this.handLandmarker!.detectForVideo(videoElement, startTimeMs);
          
          if (Math.floor(startTimeMs) % 1000 < 20) {
              console.log(`[HandTracking] Hands detected: ${result.landmarks.length}`);
              if (result.landmarks.length > 0) {
                console.log(`[HandTracking] Landmarks received: ${result.landmarks[0].length}`);
              }
          }

          this.callbacks.forEach(cb => cb(result));
        } catch (e) {
          console.error('[HandTracking] detectForVideo error:', e);
        }
      }
      this.animationFrameId = requestAnimationFrame(detectFrame);
    };

    detectFrame();
  }

  public stopTracking() {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  public onResults(callback: LandmarkCallback) {
    this.callbacks.add(callback);
    return () => {
      this.callbacks.delete(callback);
    };
  }

  public close() {
    this.stopTracking();
    if (this.handLandmarker) {
      this.handLandmarker.close();
      this.handLandmarker = null;
    }
    this.isInitialized = false;
    this.callbacks.clear();
  }
}

export const handTrackingService = HandTrackingService.getInstance();
