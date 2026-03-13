"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  LEVELS,
  generateQuestion,
  generateOptions,
  type Level,
  type Question,
} from "@/app/lib/music";
import { useAudio } from "@/app/hooks/useAudio";
import InstrumentSelector from "./InstrumentSelector";
import ScoreBoard from "./ScoreBoard";
import PlayButton from "./PlayButton";

type AnswerState = "idle" | "correct" | "wrong";

const AUTO_ADVANCE_MS = 1600;

export default function EarTrainer() {
  const [level, setLevel] = useState<Level>("notes");
  const [question, setQuestion] = useState<Question | null>(null);
  const [options, setOptions] = useState<string[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [answerState, setAnswerState] = useState<AnswerState>("idle");
  const [correct, setCorrect] = useState(0);
  const [total, setTotal] = useState(0);
  const [streak, setStreak] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const { isLoading, isReady, playNote, playChord, playInterval, instrument, setInstrument } =
    useAudio("piano");

  const autoAdvanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Generate a new question
  const newQuestion = useCallback(
    (lvl: Level) => {
      const q = generateQuestion(lvl);
      const opts = generateOptions(q, 4);
      setQuestion(q);
      setOptions(opts);
      setSelected(null);
      setAnswerState("idle");
    },
    []
  );

  // Initialize question when level changes
  useEffect(() => {
    newQuestion(level);
    if (autoAdvanceTimer.current) clearTimeout(autoAdvanceTimer.current);
  }, [level, newQuestion]);

  // Play current question
  const playQuestion = useCallback(async () => {
    if (!question || isPlaying) return;
    setIsPlaying(true);
    try {
      if (question.type === "note") {
        await playNote(question.midi);
        await new Promise((r) => setTimeout(r, 1800));
      } else if (question.type === "interval") {
        await playInterval(question.midiNotes);
        await new Promise((r) => setTimeout(r, 2000));
      } else {
        // chord
        await playChord(question.midiNotes);
        const strumTime =
          instrument === "guitar"
            ? question.midiNotes.length * 40 + 2000
            : 2200;
        await new Promise((r) => setTimeout(r, strumTime));
      }
    } finally {
      setIsPlaying(false);
    }
  }, [question, isPlaying, playNote, playInterval, playChord, instrument]);

  // Auto-play when question changes and audio is ready
  const prevQuestionRef = useRef<Question | null>(null);
  useEffect(() => {
    if (isReady && question && question !== prevQuestionRef.current) {
      prevQuestionRef.current = question;
      playQuestion();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [question, isReady]);

  const handleAnswer = useCallback(
    (opt: string) => {
      if (selected || !question) return;

      const isCorrect = opt === question.answer;
      setSelected(opt);
      setTotal((t) => t + 1);

      if (isCorrect) {
        setCorrect((c) => c + 1);
        setStreak((s) => s + 1);
        setAnswerState("correct");
      } else {
        setStreak(0);
        setAnswerState("wrong");
      }

      // Auto-advance
      autoAdvanceTimer.current = setTimeout(() => {
        newQuestion(level);
      }, AUTO_ADVANCE_MS);
    },
    [selected, question, level, newQuestion]
  );

  const handleNext = useCallback(() => {
    if (autoAdvanceTimer.current) clearTimeout(autoAdvanceTimer.current);
    newQuestion(level);
  }, [level, newQuestion]);

  const handleLevelChange = useCallback(
    (lvl: Level) => {
      if (lvl === level) return;
      setLevel(lvl);
      setCorrect(0);
      setTotal(0);
      setStreak(0);
    },
    [level]
  );

  // Button color logic
  const getOptionClass = (opt: string) => {
    if (!selected) {
      return "bg-white/10 hover:bg-white/20 text-white border border-white/20 hover:border-white/40";
    }
    if (opt === question?.answer) {
      return "bg-green-500/80 text-white border border-green-400 shadow-lg shadow-green-500/30";
    }
    if (opt === selected) {
      return "bg-red-500/80 text-white border border-red-400 shadow-lg shadow-red-500/30";
    }
    return "bg-white/5 text-white/40 border border-white/10 cursor-default";
  };

  const levelLabel = LEVELS.find((l) => l.id === level)?.label ?? level;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex flex-col">
      {/* Header */}
      <header className="flex flex-col sm:flex-row items-center justify-between gap-4 px-6 py-4 border-b border-white/10 backdrop-blur-sm bg-white/5">
        <div className="flex items-center gap-3">
          {/* Music note logo */}
          <div className="flex items-center justify-center w-10 h-10 bg-indigo-500 rounded-xl shadow-lg shadow-indigo-500/30">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="white">
              <path d="M9 18V5l12-2v13" />
              <circle cx="6" cy="18" r="3" />
              <circle cx="18" cy="16" r="3" />
            </svg>
          </div>
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight">Ear Trainer</h1>
            <p className="text-xs text-white/50">Train your musical ear</p>
          </div>
        </div>
        <InstrumentSelector value={instrument} onChange={setInstrument} />
      </header>

      {/* Level tabs */}
      <nav className="flex overflow-x-auto gap-1 px-6 py-3 border-b border-white/10 bg-white/3 scrollbar-hide">
        {LEVELS.map((lvl) => (
          <button
            key={lvl.id}
            onClick={() => handleLevelChange(lvl.id)}
            className={`flex-shrink-0 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              level === lvl.id
                ? "bg-indigo-500 text-white shadow-md shadow-indigo-500/40"
                : "text-white/60 hover:text-white hover:bg-white/10"
            }`}
          >
            {lvl.label}
          </button>
        ))}
      </nav>

      {/* Score bar */}
      <div className="px-6 py-3 border-b border-white/10 bg-black/20 flex items-center justify-between">
        <ScoreBoard correct={correct} total={total} streak={streak} level={level} />
        <button
          onClick={() => {
            setCorrect(0);
            setTotal(0);
            setStreak(0);
          }}
          className="text-xs text-white/30 hover:text-white/60 transition-colors ml-4"
          title="Reset score"
        >
          Reset
        </button>
      </div>

      {/* Main game area */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 py-10 gap-8">
        {/* Question card */}
        <div className="w-full max-w-lg">
          <div className="relative rounded-3xl bg-white/5 border border-white/10 backdrop-blur-sm p-8 shadow-2xl">
            {/* Level badge */}
            <div className="absolute top-4 right-4">
              <span className="text-xs font-semibold text-white/40 uppercase tracking-wider bg-white/10 px-2 py-1 rounded-full">
                {levelLabel}
              </span>
            </div>

            {/* Question label */}
            <div className="mb-6 text-center">
              <p className="text-white/50 text-sm mb-1">
                {level === "notes"
                  ? "Which note is this?"
                  : level === "intervals"
                  ? "Which interval is this?"
                  : "Which chord is this?"}
              </p>
              <div className="flex items-center justify-center gap-3">
                <PlayButton
                  onClick={playQuestion}
                  isLoading={isLoading}
                  isPlaying={isPlaying}
                  disabled={!isReady}
                  label="Play"
                  variant="primary"
                />
                {selected && (
                  <PlayButton
                    onClick={handleNext}
                    isLoading={false}
                    isPlaying={false}
                    label="Next →"
                    variant="secondary"
                  />
                )}
              </div>
            </div>

            {/* Feedback banner */}
            {answerState !== "idle" && (
              <div
                className={`mb-6 text-center rounded-xl py-3 px-4 font-semibold text-base transition-all ${
                  answerState === "correct"
                    ? "bg-green-500/20 text-green-300 border border-green-500/30"
                    : "bg-red-500/20 text-red-300 border border-red-500/30"
                }`}
              >
                {answerState === "correct" ? (
                  <span>✓ Correct! {streak >= 3 ? "🔥 " + streak + " in a row!" : ""}</span>
                ) : (
                  <span>✗ Wrong — it was <strong className="text-white">{question?.answer}</strong></span>
                )}
              </div>
            )}

            {/* Multiple choice options */}
            <div className="grid grid-cols-2 gap-3">
              {options.map((opt) => (
                <button
                  key={opt}
                  onClick={() => handleAnswer(opt)}
                  disabled={!!selected}
                  className={`
                    py-3 px-4 rounded-xl text-sm font-semibold transition-all duration-200
                    ${getOptionClass(opt)}
                    ${!selected ? "hover:scale-105 active:scale-95" : ""}
                    disabled:cursor-default
                  `}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Visual hint: Mini piano keyboard for notes/chords level */}
        {(level === "notes" || level === "chords" || level === "extended") && selected && question && (
          <MiniKeyboard question={question} />
        )}

        {/* Info card for intervals */}
        {level === "intervals" && selected && question && question.type === "interval" && (
          <div className="w-full max-w-lg rounded-2xl bg-white/5 border border-white/10 p-4">
            <p className="text-center text-white/50 text-xs uppercase tracking-wider mb-3">Interval Info</p>
            <div className="flex justify-around text-center">
              <div>
                <p className="text-white/40 text-xs">Name</p>
                <p className="text-white font-semibold">{question.intervalDef.name}</p>
              </div>
              <div>
                <p className="text-white/40 text-xs">Semitones</p>
                <p className="text-white font-semibold">{question.intervalDef.semitones}</p>
              </div>
              <div>
                <p className="text-white/40 text-xs">Abbrev</p>
                <p className="text-white font-semibold">{question.intervalDef.abbreviation}</p>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="text-center text-white/20 text-xs py-4 border-t border-white/10">
        Ear Trainer — built with Next.js, Tone.js &amp; Soundfont Player
      </footer>
    </div>
  );
}

// ─── Mini Keyboard hint ───────────────────────────────────────────────────────

interface MiniKeyboardProps {
  question: Question;
}

function MiniKeyboard({ question }: MiniKeyboardProps) {
  // Build list of highlighted MIDI notes
  const highlightedMidi = new Set<number>(
    question.type === "note"
      ? [question.midi]
      : question.type === "chord"
      ? question.midiNotes
      : []
  );

  if (highlightedMidi.size === 0) return null;

  // Show 2 octaves starting from C4 (MIDI 60)
  const START_MIDI = 48; // C3
  const NUM_KEYS = 25; // 2 octaves + 1

  const keys: { midi: number; isBlack: boolean; position: number }[] = [];
  const WHITE_PATTERN = [0, 2, 4, 5, 7, 9, 11]; // semitones of white keys in an octave
  const BLACK_PATTERN = [1, 3, 6, 8, 10]; // semitones of black keys in an octave

  let whiteCount = 0;
  for (let i = 0; i < NUM_KEYS; i++) {
    const midi = START_MIDI + i;
    const semitone = midi % 12;
    const isBlack = BLACK_PATTERN.includes(semitone);
    if (!isBlack) {
      keys.push({ midi, isBlack: false, position: whiteCount });
      whiteCount++;
    }
  }
  // Add black keys with fractional positions
  for (let i = 0; i < NUM_KEYS; i++) {
    const midi = START_MIDI + i;
    const semitone = midi % 12;
    const isBlack = BLACK_PATTERN.includes(semitone);
    if (isBlack) {
      // Find position between white keys
      const whiteIdx = WHITE_PATTERN.findIndex((w) => semitone === w + 1 || semitone === w - 1 + 2);
      const octaveOffset = Math.floor((midi - START_MIDI) / 12);
      // Map semitone to position between white keys
      const BLACK_OFFSETS: Record<number, number> = { 1: 0.65, 3: 1.65, 6: 3.65, 8: 4.65, 10: 5.65 };
      const pos = octaveOffset * 7 + (BLACK_OFFSETS[semitone] ?? whiteIdx);
      keys.push({ midi, isBlack: true, position: pos });
    }
  }

  const totalWhiteKeys = whiteCount;
  const keyWidth = 100 / totalWhiteKeys;

  return (
    <div className="w-full max-w-lg rounded-2xl bg-white/5 border border-white/10 p-4">
      <p className="text-center text-white/40 text-xs uppercase tracking-wider mb-3">Keyboard Hint</p>
      <div className="relative overflow-hidden rounded-lg" style={{ height: "80px" }}>
        {/* White keys */}
        {keys
          .filter((k) => !k.isBlack)
          .map((k) => {
            const isHighlighted = highlightedMidi.has(k.midi);
            return (
              <div
                key={k.midi}
                className={`absolute top-0 bottom-0 rounded-b-md border border-white/20 transition-colors ${
                  isHighlighted
                    ? "bg-indigo-400 shadow-lg shadow-indigo-400/50"
                    : "bg-white/90"
                }`}
                style={{
                  left: `${k.position * keyWidth}%`,
                  width: `${keyWidth - 0.5}%`,
                }}
              />
            );
          })}

        {/* Black keys */}
        {keys
          .filter((k) => k.isBlack)
          .map((k) => {
            const isHighlighted = highlightedMidi.has(k.midi);
            return (
              <div
                key={k.midi}
                className={`absolute top-0 rounded-b-md z-10 transition-colors ${
                  isHighlighted
                    ? "bg-indigo-500 shadow-lg shadow-indigo-500/60"
                    : "bg-slate-800"
                }`}
                style={{
                  left: `${k.position * keyWidth}%`,
                  width: `${keyWidth * 0.65}%`,
                  height: "55%",
                }}
              />
            );
          })}
      </div>
    </div>
  );
}
