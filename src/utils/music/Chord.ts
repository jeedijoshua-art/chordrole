import { noteToMidi } from './Note';

// Intervals from root for each chord quality (in semitones)
export const CHORD_INTERVALS: Record<string, number[]> = {
  'Major': [0, 4, 7],         // 1, 3, 5
  'Minor': [0, 3, 7],         // 1, b3, 5
  'maj7': [0, 4, 7, 11],      // 1, 3, 5, 7
  'm7': [0, 3, 7, 10],        // 1, b3, 5, b7
  'dim': [0, 3, 6],           // 1, b3, b5
  'aug': [0, 4, 8],           // 1, 3, #5
  'sus2': [0, 2, 7],          // 1, 2, 5
  'sus4': [0, 5, 7],          // 1, 4, 5
};

/**
 * Builds a chord by returning an array of MIDI note numbers.
 */
export function buildChord(rootNote: string, quality: string, octave: number): number[] {
  const rootMidi = noteToMidi(rootNote, octave);
  const intervals = CHORD_INTERVALS[quality] || CHORD_INTERVALS['Major'];
  
  return intervals.map(interval => rootMidi + interval);
}
