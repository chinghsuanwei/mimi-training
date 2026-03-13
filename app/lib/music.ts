// ─── Note names and MIDI ─────────────────────────────────────────────────────

export const CHROMATIC_NOTES = [
  "C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B",
] as const;

export type ChromaticNote = (typeof CHROMATIC_NOTES)[number];

// Natural notes only (for Level 1)
export const NATURAL_NOTES: ChromaticNote[] = ["C", "D", "E", "F", "G", "A", "B"];

// MIDI note number for a given note name + octave (e.g. C4 = 60)
export function noteNameToMidi(note: ChromaticNote, octave: number): number {
  const idx = CHROMATIC_NOTES.indexOf(note);
  return (octave + 1) * 12 + idx;
}

// Convert MIDI to soundfont-player string: e.g. 60 → "C4"
export function midiToSoundfontNote(midi: number): string {
  const octave = Math.floor(midi / 12) - 1;
  const noteIdx = midi % 12;
  return `${CHROMATIC_NOTES[noteIdx]}${octave}`;
}

// ─── Levels ───────────────────────────────────────────────────────────────────

export type Level = "notes" | "intervals" | "chords" | "extended";

export const LEVELS: { id: Level; label: string }[] = [
  { id: "notes", label: "Single Notes" },
  { id: "intervals", label: "Intervals" },
  { id: "chords", label: "Basic Chords" },
  { id: "extended", label: "Extended Chords" },
];

// ─── Intervals ────────────────────────────────────────────────────────────────

export interface IntervalDef {
  name: string;
  semitones: number;
  abbreviation: string;
}

export const INTERVALS: IntervalDef[] = [
  { name: "Minor 2nd", semitones: 1, abbreviation: "m2" },
  { name: "Major 2nd", semitones: 2, abbreviation: "M2" },
  { name: "Minor 3rd", semitones: 3, abbreviation: "m3" },
  { name: "Major 3rd", semitones: 4, abbreviation: "M3" },
  { name: "Perfect 4th", semitones: 5, abbreviation: "P4" },
  { name: "Tritone", semitones: 6, abbreviation: "TT" },
  { name: "Perfect 5th", semitones: 7, abbreviation: "P5" },
  { name: "Minor 6th", semitones: 8, abbreviation: "m6" },
  { name: "Major 6th", semitones: 9, abbreviation: "M6" },
  { name: "Minor 7th", semitones: 10, abbreviation: "m7" },
  { name: "Major 7th", semitones: 11, abbreviation: "M7" },
  { name: "Octave", semitones: 12, abbreviation: "P8" },
];

// ─── Chord definitions ────────────────────────────────────────────────────────

export interface ChordTypeDef {
  name: string;
  suffix: string; // e.g. "" for major, "m" for minor
  intervals: number[]; // semitones from root
  level: "chords" | "extended";
}

export const CHORD_TYPES: ChordTypeDef[] = [
  // Basic chords
  { name: "Major",  suffix: "",    intervals: [0, 4, 7],       level: "chords" },
  { name: "Minor",  suffix: "m",   intervals: [0, 3, 7],       level: "chords" },
  // Extended chords
  { name: "Dom7",   suffix: "7",   intervals: [0, 4, 7, 10],   level: "extended" },
  { name: "Maj7",   suffix: "maj7",intervals: [0, 4, 7, 11],   level: "extended" },
  { name: "Min7",   suffix: "m7",  intervals: [0, 3, 7, 10],   level: "extended" },
  { name: "9th",    suffix: "9",   intervals: [0, 4, 7, 10, 14], level: "extended" },
  { name: "Maj9",   suffix: "maj9",intervals: [0, 4, 7, 11, 14], level: "extended" },
];

// ─── Question types ───────────────────────────────────────────────────────────

export interface NoteQuestion {
  type: "note";
  noteName: ChromaticNote;
  midi: number; // single MIDI note
  answer: string; // display name, e.g. "C"
}

export interface IntervalQuestion {
  type: "interval";
  rootMidi: number;
  intervalDef: IntervalDef;
  midiNotes: [number, number];
  answer: string; // e.g. "Perfect 5th"
}

export interface ChordQuestion {
  type: "chord";
  root: ChromaticNote;
  chordType: ChordTypeDef;
  midiNotes: number[];
  answer: string; // e.g. "Cmaj7"
}

export type Question = NoteQuestion | IntervalQuestion | ChordQuestion;

// ─── Helpers ─────────────────────────────────────────────────────────────────

function randomItem<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffleArray<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ─── getChordNotes ────────────────────────────────────────────────────────────

export function getChordMidiNotes(root: ChromaticNote, intervals: number[], octave = 4): number[] {
  const rootMidi = noteNameToMidi(root, octave);
  return intervals.map((semis) => rootMidi + semis);
}

// ─── generateQuestion ─────────────────────────────────────────────────────────

export function generateQuestion(level: Level): Question {
  if (level === "notes") {
    const noteName = randomItem(NATURAL_NOTES);
    const octave = 4;
    const midi = noteNameToMidi(noteName, octave);
    return { type: "note", noteName, midi, answer: noteName };
  }

  if (level === "intervals") {
    const intervalDef = randomItem(INTERVALS);
    const rootNote = randomItem(CHROMATIC_NOTES);
    const rootMidi = noteNameToMidi(rootNote, 4);
    const secondMidi = rootMidi + intervalDef.semitones;
    return {
      type: "interval",
      rootMidi,
      intervalDef,
      midiNotes: [rootMidi, secondMidi],
      answer: intervalDef.name,
    };
  }

  if (level === "chords") {
    const chordType = randomItem(CHORD_TYPES.filter((c) => c.level === "chords"));
    const root = randomItem([...CHROMATIC_NOTES]);
    const midiNotes = getChordMidiNotes(root, chordType.intervals, 4);
    const displayName = `${root}${chordType.suffix}`;
    return { type: "chord", root, chordType, midiNotes, answer: displayName };
  }

  // extended
  const chordType = randomItem(CHORD_TYPES.filter((c) => c.level === "extended"));
  const root = randomItem([...CHROMATIC_NOTES]);
  const midiNotes = getChordMidiNotes(root, chordType.intervals, 3);
  const displayName = `${root}${chordType.suffix}`;
  return { type: "chord", root, chordType, midiNotes, answer: displayName };
}

// ─── generateOptions ──────────────────────────────────────────────────────────

export function generateOptions(question: Question, count = 4): string[] {
  const correct = question.answer;
  const wrongPool: string[] = [];

  if (question.type === "note") {
    NATURAL_NOTES.forEach((n) => { if (n !== correct) wrongPool.push(n); });
  } else if (question.type === "interval") {
    INTERVALS.forEach((i) => { if (i.name !== correct) wrongPool.push(i.name); });
  } else {
    // chord or extended chord
    const pool = question.chordType.level === "chords"
      ? CHORD_TYPES.filter((c) => c.level === "chords")
      : CHORD_TYPES.filter((c) => c.level === "extended");

    CHROMATIC_NOTES.forEach((root) => {
      pool.forEach((ct) => {
        const name = `${root}${ct.suffix}`;
        if (name !== correct) wrongPool.push(name);
      });
    });
  }

  const shuffledWrong = shuffleArray(wrongPool).slice(0, count - 1);
  return shuffleArray([correct, ...shuffledWrong]);
}
