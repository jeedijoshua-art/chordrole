

interface CameraViewProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  isLoading: boolean;
  error: string | null;
}

export const CameraView: React.FC<CameraViewProps> = ({ videoRef, isLoading, error }) => {
  return (
    <div className="absolute inset-0 w-full h-full bg-slate-900 flex items-center justify-center overflow-hidden">
      {isLoading && (
        <div className="flex flex-col items-center justify-center gap-4">
          <div className="w-12 h-12 border-4 border-slate-700 border-t-emerald-500 rounded-full animate-spin"></div>
          <p className="text-slate-400 font-medium tracking-wide">Initializing Camera...</p>
        </div>
      )}
      
      {error && (
        <div className="flex flex-col items-center justify-center gap-4 bg-red-900/20 p-8 rounded-2xl border border-red-500/30">
          <svg className="w-12 h-12 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <div className="text-center">
            <h3 className="text-red-400 font-semibold text-lg">Camera Access Denied</h3>
            <p className="text-red-300/80 text-sm mt-1">{error}</p>
          </div>
          <button 
            onClick={() => window.location.reload()}
            className="mt-2 px-6 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors"
          >
            Try Again
          </button>
        </div>
      )}

      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className={`absolute inset-0 w-full h-full object-cover -scale-x-100 transition-opacity duration-700 ${
          isLoading || error ? 'opacity-0' : 'opacity-100'
        }`}
      />
    </div>
  );
};
