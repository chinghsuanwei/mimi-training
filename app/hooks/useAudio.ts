"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { midiToSoundfontNote } from "@/app/lib/music";

export type InstrumentType = "piano" | "guitar";

// soundfont-player instrument names
const SOUNDFONT_NAMES: Record<InstrumentType, string> = {
  piano: "acoustic_grand_piano",
  guitar: "acoustic_guitar_nylon",
};

// Strum delay between notes in ms
const PIANO_STRUM_DELAY = 10;
const GUITAR_STRUM_DELAY = 40;

interface SoundfontInstrument {
  play: (
    note: string,
    time?: number,
    options?: { duration?: number; gain?: number }
  ) => { stop: (time?: number) => void };
  stop: () => void;
  disconnect: () => void;
}

export interface AudioHook {
  isLoading: boolean;
  isReady: boolean;
  playNote: (midiNote: number) => Promise<void>;
  playChord: (midiNotes: number[]) => Promise<void>;
  playInterval: (midiNotes: [number, number]) => Promise<void>;
  instrument: InstrumentType;
  setInstrument: (inst: InstrumentType) => void;
}

export function useAudio(initialInstrument: InstrumentType = "piano"): AudioHook {
  const [instrument, setInstrument] = useState<InstrumentType>(initialInstrument);
  const [isLoading, setIsLoading] = useState(false);
  const [isReady, setIsReady] = useState(false);

  const soundfontRef = useRef<SoundfontInstrument | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const tonePolyRef = useRef<import("tone").PolySynth | null>(null);
  const useToneFallbackRef = useRef(false);
  const loadedInstrumentRef = useRef<InstrumentType | null>(null);

  const getAudioContext = useCallback((): AudioContext => {
    if (!audioCtxRef.current || audioCtxRef.current.state === "closed") {
      audioCtxRef.current = new AudioContext();
    }
    return audioCtxRef.current;
  }, []);

  const loadSoundfont = useCallback(
    async (inst: InstrumentType) => {
      setIsLoading(true);
      setIsReady(false);
      useToneFallbackRef.current = false;

      try {
        // Dynamic import so it only runs client-side
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const Soundfont = (await import("soundfont-player")).default as unknown as {
          instrument: (
            ac: AudioContext,
            name: string,
            options: Record<string, unknown>
          ) => Promise<SoundfontInstrument>;
        };

        const ac = getAudioContext();
        if (ac.state === "suspended") {
          await ac.resume();
        }

        const sf = await Soundfont.instrument(ac, SOUNDFONT_NAMES[inst], {
          soundfont: "FluidR3_GM",
          nameToUrl: (name: string, soundfont: string, format: string) =>
            `https://gleitz.github.io/midi-js-soundfonts/${soundfont}/${name}-${format}.js`,
          format: "mp3",
        });

        soundfontRef.current = sf;
        loadedInstrumentRef.current = inst;
        useToneFallbackRef.current = false;
        setIsReady(true);
      } catch (err) {
        console.warn("Soundfont failed to load, falling back to Tone.js", err);
        useToneFallbackRef.current = true;

        // Lazy-load Tone.js fallback
        try {
          const Tone = await import("tone");
          if (!tonePolyRef.current) {
            tonePolyRef.current = new Tone.PolySynth(Tone.Synth).toDestination();
            tonePolyRef.current.set({
              oscillator: { type: "triangle" },
              envelope: { attack: 0.02, decay: 0.3, sustain: 0.4, release: 1 },
            });
          }
          loadedInstrumentRef.current = inst;
          setIsReady(true);
        } catch (toneErr) {
          console.error("Tone.js also failed", toneErr);
        }
      } finally {
        setIsLoading(false);
      }
    },
    [getAudioContext]
  );

  // Load soundfont whenever instrument changes
  useEffect(() => {
    if (loadedInstrumentRef.current !== instrument) {
      loadSoundfont(instrument);
    }
  }, [instrument, loadSoundfont]);

  // Initial load
  useEffect(() => {
    loadSoundfont(initialInstrument);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const resumeContext = useCallback(async () => {
    if (audioCtxRef.current && audioCtxRef.current.state === "suspended") {
      await audioCtxRef.current.resume();
    }
  }, []);

  const playNote = useCallback(
    async (midiNote: number) => {
      await resumeContext();

      if (!useToneFallbackRef.current && soundfontRef.current) {
        const ac = getAudioContext();
        const noteName = midiToSoundfontNote(midiNote);
        soundfontRef.current.play(noteName, ac.currentTime, { duration: 2 });
        return;
      }

      // Tone.js fallback
      if (tonePolyRef.current) {
        const Tone = await import("tone");
        const freq = Tone.Frequency(midiNote, "midi").toFrequency();
        tonePolyRef.current.triggerAttackRelease(freq, "2n");
      }
    },
    [resumeContext]
  );

  const playChord = useCallback(
    async (midiNotes: number[]) => {
      await resumeContext();
      const delay = instrument === "guitar" ? GUITAR_STRUM_DELAY : PIANO_STRUM_DELAY;

      if (!useToneFallbackRef.current && soundfontRef.current) {
        const ac = getAudioContext();
        midiNotes.forEach((midi, i) => {
          const noteName = midiToSoundfontNote(midi);
          const when = ac.currentTime + (i * delay) / 1000;
          soundfontRef.current!.play(noteName, when, { duration: 2.5 });
        });
        return;
      }

      // Tone.js fallback
      if (tonePolyRef.current) {
        const Tone = await import("tone");
        const now = Tone.now();
        midiNotes.forEach((midi, i) => {
          const freq = Tone.Frequency(midi, "midi").toFrequency();
          tonePolyRef.current!.triggerAttackRelease(freq, "2n", now + (i * delay) / 1000);
        });
      }
    },
    [instrument, resumeContext, getAudioContext]
  );

  const playInterval = useCallback(
    async (midiNotes: [number, number]) => {
      await resumeContext();
      const gapMs = 600; // play root, then interval note

      if (!useToneFallbackRef.current && soundfontRef.current) {
        const ac = getAudioContext();
        soundfontRef.current.play(midiToSoundfontNote(midiNotes[0]), ac.currentTime, { duration: 1.5 });
        soundfontRef.current.play(midiToSoundfontNote(midiNotes[1]), ac.currentTime + gapMs / 1000, { duration: 1.5 });
        return;
      }

      // Tone.js fallback
      if (tonePolyRef.current) {
        const Tone = await import("tone");
        const now = Tone.now();
        const f0 = Tone.Frequency(midiNotes[0], "midi").toFrequency();
        const f1 = Tone.Frequency(midiNotes[1], "midi").toFrequency();
        tonePolyRef.current.triggerAttackRelease(f0, "4n", now);
        tonePolyRef.current.triggerAttackRelease(f1, "4n", now + gapMs / 1000);
      }
    },
    [resumeContext, getAudioContext]
  );

  const handleSetInstrument = useCallback(
    (inst: InstrumentType) => {
      if (inst !== instrument) {
        setInstrument(inst);
      }
    },
    [instrument]
  );

  return {
    isLoading,
    isReady,
    playNote,
    playChord,
    playInterval,
    instrument,
    setInstrument: handleSetInstrument,
  };
}
