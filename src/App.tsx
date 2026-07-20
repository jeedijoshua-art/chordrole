import { useState } from 'react';
import { CameraView } from './components/Camera/CameraView';
import { CanvasOverlay } from './components/Canvas/CanvasOverlay';
import { GestureCursor } from './components/Cursor/GestureCursor';
import { WheelLayout } from './components/Wheels/WheelLayout';
import { useCamera } from './hooks/useCamera';
import { useHandTracking } from './hooks/useHandTracking';
import { useGestureCursor } from './hooks/useGestureCursor';
import { SynthEngine } from './services/SynthEngine';

function App() {
  const { videoRef, isLoading, error: cameraError } = useCamera();
  const { isReady: isTrackingReady, error: trackingError, resultRef } = useHandTracking(videoRef);
  const [isAudioInitialized, setIsAudioInitialized] = useState(false);
  
  // Track cursor globally
  const cursorStateRef = useGestureCursor(resultRef);

  const hasError = cameraError || trackingError;

  const handleInitializeAudio = async () => {
    await SynthEngine.getInstance().initialize();
    setIsAudioInitialized(true);
  };

  return (
    <div className="w-screen h-screen bg-slate-900 text-white flex flex-col relative overflow-hidden">
      {/* Background Camera Layer */}
      <CameraView videoRef={videoRef} isLoading={isLoading} error={cameraError} />

      {/* Hand Tracking Overlay */}
      {!isLoading && !hasError && (
        <>
          <CanvasOverlay isReady={isTrackingReady} resultRef={resultRef} />
          <GestureCursor cursorStateRef={cursorStateRef} />
        </>
      )}

      {/* Wheel Interface Layer */}
      {isAudioInitialized && <WheelLayout cursorStateRef={cursorStateRef} />}

      {/* UI Overlay Layer */}
      <div className="relative z-40 p-8 pointer-events-none">
        <h1 className="text-3xl font-light tracking-wide text-white/80 mix-blend-difference drop-shadow-md">
          Hand Gesture Synthesizer
        </h1>
        {trackingError && (
          <p className="text-red-400 mt-2">{trackingError}</p>
        )}
      </div>

      {/* Audio Initialization Overlay */}
      {!isAudioInitialized && !hasError && !isLoading && isTrackingReady && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm">
          <button
            onClick={handleInitializeAudio}
            className="px-8 py-4 bg-cyan-600 hover:bg-cyan-500 text-white font-medium rounded-full shadow-[0_0_20px_rgba(6,182,212,0.4)] transition-all transform hover:scale-105 active:scale-95"
          >
            Initialize Audio Engine
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
