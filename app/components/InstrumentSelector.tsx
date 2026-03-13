"use client";

import type { InstrumentType } from "@/app/hooks/useAudio";

interface InstrumentSelectorProps {
  value: InstrumentType;
  onChange: (inst: InstrumentType) => void;
}

export default function InstrumentSelector({ value, onChange }: InstrumentSelectorProps) {
  return (
    <div className="flex items-center gap-2 bg-white/10 rounded-xl p-1">
      <button
        onClick={() => onChange("piano")}
        className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
          value === "piano"
            ? "bg-indigo-500 text-white shadow-lg shadow-indigo-500/30"
            : "text-white/70 hover:text-white hover:bg-white/10"
        }`}
        title="Piano"
      >
        {/* Piano SVG icon */}
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="4" width="20" height="16" rx="2" />
          <path d="M7 4v8M10 4v8M14 4v8M17 4v8" />
          <rect x="5" y="4" width="3" height="6" rx="1" fill="currentColor" stroke="none" className="opacity-80" />
          <rect x="9" y="4" width="3" height="6" rx="1" fill="currentColor" stroke="none" className="opacity-80" />
          <rect x="14" y="4" width="3" height="6" rx="1" fill="currentColor" stroke="none" className="opacity-80" />
        </svg>
        Piano
      </button>
      <button
        onClick={() => onChange("guitar")}
        className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
          value === "guitar"
            ? "bg-amber-500 text-white shadow-lg shadow-amber-500/30"
            : "text-white/70 hover:text-white hover:bg-white/10"
        }`}
        title="Guitar"
      >
        {/* Guitar SVG icon */}
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M11 4 L20 13" />
          <path d="M8.5 6.5 C5 8 3 11 3 14 C3 17.3 5.7 20 9 20 C12 20 15 18 16.5 14.5 L17 13" />
          <circle cx="9" cy="15" r="2.5" />
          <path d="M14 5 L19 10" strokeWidth="2" />
          <path d="M16 3 L21 8" />
        </svg>
        Guitar
      </button>
    </div>
  );
}
