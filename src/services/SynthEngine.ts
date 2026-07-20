import * as Tone from 'tone';
import type { MusicEvent } from '../utils/music/MusicEvent';
import { buildChord } from '../utils/music/Chord';

export class SynthEngine {
  private static instance: SynthEngine;
  private synth: Tone.PolySynth;
  private isInitialized = false;
  private previousEvent: MusicEvent | null = null;
  private currentPlayingNotes: number[] = [];

  private constructor() {
    // Create a smooth, premium sounding PolySynth
    this.synth = new Tone.PolySynth(Tone.Synth, {
      oscillator: {
        type: 'sine'
      },
      envelope: {
        attack: 0.1,
        decay: 0.2,
        sustain: 0.8,
        release: 1.5
      }
    }).toDestination();
    
    // Set default master volume to a pleasant level
    Tone.getDestination().volume.value = -12; // -12dB
  }

  public static getInstance(): SynthEngine {
    if (!SynthEngine.instance) {
      SynthEngine.instance = new SynthEngine();
    }
    return SynthEngine.instance;
  }

  /**
   * Initializes the Tone.js audio context.
   * MUST be called from a user interaction event (e.g. onClick)
   */
  public async initialize(): Promise<void> {
    if (this.isInitialized) return;
    
    await Tone.start();
    this.isInitialized = true;
    console.log('SynthEngine: Audio Context Initialized');
  }

  /**
   * Updates the synth based on the current MusicEvent.
   * If root changes, restarts all notes.
   * If only quality changes, transitions smoothly.
   */
  public updateMusicEvent(event: MusicEvent | null): void {
    if (!this.isInitialized) return;

    if (!event) {
      this.stop();
      return;
    }

    // Check if anything actually changed
    if (this.previousEvent &&
        this.previousEvent.root === event.root &&
        this.previousEvent.quality === event.quality &&
        this.previousEvent.octave === event.octave &&
        this.previousEvent.scale === event.scale) {
      return; // No change, do nothing
    }

    const newNotes = buildChord(event.root, event.quality, event.octave);
    
    // Debug logging
    console.log('SynthEngine Event:', {
      Root: event.root,
      Quality: event.quality,
      Waveform: event.waveform,
      MIDINotes: newNotes
    });

    const now = Tone.now();

    // If root note or octave changed, release all and play new
    if (!this.previousEvent || this.previousEvent.root !== event.root || this.previousEvent.octave !== event.octave) {
      if (this.currentPlayingNotes.length > 0) {
        this.synth.releaseAll(now);
      }
      
      const freqsToPlay = newNotes.map(midi => Tone.Frequency(midi, "midi").toNote());
      this.synth.triggerAttack(freqsToPlay, now);
      this.currentPlayingNotes = newNotes;
    } 
    // If only quality changed, find diff and transition smoothly
    else if (this.previousEvent.quality !== event.quality) {
      const notesToRelease = this.currentPlayingNotes.filter(n => !newNotes.includes(n));
      const notesToAttack = newNotes.filter(n => !this.currentPlayingNotes.includes(n));

      if (notesToRelease.length > 0) {
        const freqsToRelease = notesToRelease.map(midi => Tone.Frequency(midi, "midi").toNote());
        this.synth.triggerRelease(freqsToRelease, now);
      }

      if (notesToAttack.length > 0) {
        const freqsToAttack = notesToAttack.map(midi => Tone.Frequency(midi, "midi").toNote());
        this.synth.triggerAttack(freqsToAttack, now);
      }
      
      this.currentPlayingNotes = newNotes;
    }

    this.previousEvent = { ...event };
  }

  /**
   * Releases all playing notes gracefully.
   */
  public stop(): void {
    if (!this.isInitialized) return;
    if (this.currentPlayingNotes.length > 0) {
      this.synth.releaseAll(Tone.now());
      this.currentPlayingNotes = [];
    }
    this.previousEvent = null;
  }

  public setWaveform(type: Tone.ToneOscillatorType): void {
    this.synth.set({
      oscillator: { type: type as any }
    });
  }

  public setMasterVolume(db: number): void {
    Tone.getDestination().volume.value = db;
  }

  public setAttack(value: number): void {
    this.synth.set({
      envelope: { attack: value }
    });
  }

  public setRelease(value: number): void {
    this.synth.set({
      envelope: { release: value }
    });
  }

  public dispose(): void {
    this.stop();
    this.synth.dispose();
    this.isInitialized = false;
  }
}
