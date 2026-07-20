import React, { useRef, useCallback } from 'react';
import { MusicWheel } from './MusicWheel';
import type { DualCursorState, CursorState } from '../../hooks/useGestureCursor';
import { generateEvent } from '../../utils/music/MusicTheory';
import { SynthEngine } from '../../services/SynthEngine';

interface WheelLayoutProps {
  cursorStateRef?: React.RefObject<DualCursorState>;
}

export const WheelLayout: React.FC<WheelLayoutProps> = ({ cursorStateRef }) => {
  const leftLabels = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  const rightLabels = ['Major', 'Minor', 'maj7', 'm7', 'dim', 'aug', 'sus2', 'sus4'];

  // We use refs instead of state to avoid React re-renders which would disrupt the 60FPS animation loop
  const activeNoteIndexRef = useRef<number | null>(null);
  const activeChordIndexRef = useRef<number | null>(null);

  // Create proxy refs for the individual cursors
  const leftCursorProxy = useRef<CursorState | null>(null);
  const rightCursorProxy = useRef<CursorState | null>(null);
  
  if (cursorStateRef?.current) {
    // Map LEFT hand -> LEFT note wheel
    leftCursorProxy.current = cursorStateRef.current.left;
    // Map RIGHT hand -> RIGHT chord wheel
    rightCursorProxy.current = cursorStateRef.current.right;
  }

  const handleNoteChange = useCallback((index: number | null) => {
    if (activeNoteIndexRef.current !== index) {
      activeNoteIndexRef.current = index;
      updateSynth();
    }
  }, []);

  const handleChordChange = useCallback((index: number | null) => {
    if (activeChordIndexRef.current !== index) {
      activeChordIndexRef.current = index;
      updateSynth();
    }
  }, []);

  const updateSynth = () => {
    const event = generateEvent(activeNoteIndexRef.current, activeChordIndexRef.current);
    SynthEngine.getInstance().updateMusicEvent(event);
  };

  return (
    <div className="absolute inset-0 flex items-center justify-between px-16 pointer-events-auto z-30 overflow-hidden">
      {/* Subtle breathing animation wrapper for left wheel */}
      <div className="animate-breathe">
        <MusicWheel 
          labels={leftLabels} 
          size={380} 
          cursorStateRef={leftCursorProxy as React.RefObject<CursorState>} 
          onChange={handleNoteChange}
        />
      </div>
      
      {/* Subtle breathing animation wrapper for right wheel, delayed */}
      <div className="animate-breathe-delayed">
        <MusicWheel 
          labels={rightLabels} 
          size={380} 
          cursorStateRef={rightCursorProxy as React.RefObject<CursorState>}
          onChange={handleChordChange}
        />
      </div>
    </div>
  );
};
