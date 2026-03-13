"use client";

interface PlayButtonProps {
  onClick: () => void;
  isLoading: boolean;
  isPlaying: boolean;
  disabled?: boolean;
  label?: string;
  variant?: "primary" | "secondary";
}

export default function PlayButton({
  onClick,
  isLoading,
  isPlaying,
  disabled = false,
  label = "Play",
  variant = "primary",
}: PlayButtonProps) {
  const isPrimary = variant === "primary";

  return (
    <button
      onClick={onClick}
      disabled={disabled || isLoading || isPlaying}
      className={`
        relative flex items-center gap-3 px-6 py-3 rounded-2xl font-semibold text-base
        transition-all duration-200 select-none
        ${isPrimary
          ? "bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/50 hover:scale-105 active:scale-95"
          : "bg-white/15 text-white hover:bg-white/25 active:scale-95"
        }
        disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100
      `}
    >
      {/* Icon */}
      <span className="relative flex h-6 w-6 items-center justify-center">
        {isLoading ? (
          /* Spinner */
          <svg
            className="animate-spin h-5 w-5 text-white"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        ) : isPlaying ? (
          /* Pulse waves */
          <span className="flex items-end gap-0.5 h-5">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="w-1 bg-white rounded-full animate-bounce"
                style={{
                  height: `${12 + i * 4}px`,
                  animationDelay: `${i * 0.15}s`,
                }}
              />
            ))}
          </span>
        ) : (
          /* Play triangle */
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <polygon points="5,3 19,12 5,21" />
          </svg>
        )}
      </span>

      <span>{isLoading ? "Loading…" : isPlaying ? "Playing…" : label}</span>
    </button>
  );
}
