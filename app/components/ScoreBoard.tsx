"use client";

import type { Level } from "@/app/lib/music";

interface ScoreBoardProps {
  correct: number;
  total: number;
  streak: number;
  level: Level;
}

const STREAK_MESSAGES: { min: number; message: string; color: string }[] = [
  { min: 10, message: "Legendary! 🎵", color: "text-yellow-300" },
  { min: 7, message: "On fire! 🔥", color: "text-orange-300" },
  { min: 5, message: "Fantastic! ⭐", color: "text-purple-300" },
  { min: 3, message: "Great streak! ✨", color: "text-green-300" },
];

function getStreakMessage(streak: number): { message: string; color: string } | null {
  for (const entry of STREAK_MESSAGES) {
    if (streak >= entry.min) {
      return { message: entry.message, color: entry.color };
    }
  }
  return null;
}

export default function ScoreBoard({ correct, total, streak }: ScoreBoardProps) {
  const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
  const streakInfo = getStreakMessage(streak);

  return (
    <div className="flex items-center gap-6">
      {/* Score */}
      <div className="flex flex-col items-center">
        <span className="text-xs text-white/50 uppercase tracking-wider">Score</span>
        <span className="text-2xl font-bold text-white">
          {correct}
          <span className="text-white/40 text-lg">/{total}</span>
        </span>
      </div>

      {/* Divider */}
      <div className="h-10 w-px bg-white/20" />

      {/* Accuracy */}
      <div className="flex flex-col items-center">
        <span className="text-xs text-white/50 uppercase tracking-wider">Accuracy</span>
        <span className={`text-2xl font-bold ${pct >= 80 ? "text-green-400" : pct >= 50 ? "text-yellow-400" : "text-red-400"}`}>
          {pct}%
        </span>
      </div>

      {/* Divider */}
      <div className="h-10 w-px bg-white/20" />

      {/* Streak */}
      <div className="flex flex-col items-center">
        <span className="text-xs text-white/50 uppercase tracking-wider">Streak</span>
        <div className="flex items-center gap-1">
          <span className="text-2xl font-bold text-amber-400">{streak}</span>
          {streak >= 3 && <span className="text-lg">🔥</span>}
        </div>
      </div>

      {/* Streak message */}
      {streakInfo && (
        <div className={`hidden sm:flex items-center ${streakInfo.color} font-semibold text-sm animate-bounce`}>
          {streakInfo.message}
        </div>
      )}
    </div>
  );
}
