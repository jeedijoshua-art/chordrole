import { noteToMidi } from './Note';

// Intervals for scales (in semitones from root)
export const SCALES: Record<string, number[]> = {
  'Major': [0, 2, 4, 5, 7, 9, 11],
  'Minor': [0, 2, 3, 5, 7, 8, 10],
  'Pentatonic Major': [0, 2, 4, 7, 9],
  'Pentatonic Minor': [0, 3, 5, 7, 10]
};

/**
 * Transposes a note by a given number of semitones.
 */
export function transpose(rootNote: string, octave: number, semitones: number): number {
  return noteToMidi(rootNote, octave) + semitones;
}
