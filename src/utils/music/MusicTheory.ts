import type { MusicEvent } from './MusicEvent';

export const NOTE_WHEEL_LABELS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
export const CHORD_WHEEL_LABELS = ['Major', 'Minor', 'maj7', 'm7', 'dim', 'aug', 'sus2', 'sus4'];

export function segmentToNote(segmentIndex: number): string {
  if (segmentIndex < 0 || segmentIndex >= NOTE_WHEEL_LABELS.length) return 'C';
  return NOTE_WHEEL_LABELS[segmentIndex];
}

export function segmentToChord(segmentIndex: number): string {
  if (segmentIndex < 0 || segmentIndex >= CHORD_WHEEL_LABELS.length) return 'Major';
  return CHORD_WHEEL_LABELS[segmentIndex];
}

export function generateEvent(
  noteSegmentIndex: number | null, 
  chordSegmentIndex: number | null,
  octave: number = 4,
  scale: string = 'Major',
  waveform: string = 'Sine'
): MusicEvent | null {
  if (noteSegmentIndex === null || chordSegmentIndex === null) {
    return null;
  }
  
  const root = segmentToNote(noteSegmentIndex);
  const quality = segmentToChord(chordSegmentIndex);
  
  return {
    root,
    quality,
    octave,
    scale,
    waveform
  };
}
