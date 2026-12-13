import React, { useRef } from "react";

interface WaveformBarProps {
  peaks: number[];
  progress: number; // 0 to 1
  onSeek?: (ratio: number) => void;
  height?: number;
  variant?: "light" | "dark";
  markerRatios?: number[];
  ariaLabel?: string;
}

export const WaveformBar: React.FC<WaveformBarProps> = ({
  peaks,
  progress,
  onSeek,
  height = 36,
  variant = "light",
  markerRatios = [],
  ariaLabel = "Audio waveform timeline",
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!onSeek || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    onSeek(ratio);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!onSeek) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      onSeek(Math.min(1, progress + 0.05));
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      onSeek(Math.max(0, progress - 0.05));
    }
  };

  const safePeaks = peaks.length > 0 ? peaks : Array.from({ length: 44 }, () => 0.12);
  const clampedProgress = Math.max(0, Math.min(1, progress));

  return (
    <div
      ref={containerRef}
      role={onSeek ? "slider" : "img"}
      tabIndex={onSeek ? 0 : undefined}
      aria-label={ariaLabel}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clampedProgress * 100)}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      style={{ height: `${height}px` }}
      className={`relative w-full flex items-center gap-[2px] select-none rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C2410C] ${
        onSeek ? "cursor-pointer" : ""
      }`}
    >
      {safePeaks.map((level, idx) => {
        const barRatio = (idx + 0.5) / safePeaks.length;
        const isPlayed = barRatio <= clampedProgress;
        const barHeightPct = Math.max(14, Math.round(level * 100));

        const colorClass =
          variant === "dark"
            ? isPlayed
              ? "bg-[#EA580C]"
              : "bg-slate-600/80"
            : isPlayed
              ? "bg-[#C2410C]"
              : "bg-slate-300";

        return (
          <span
            key={idx}
            style={{ height: `${barHeightPct}%` }}
            className={`flex-1 rounded-[1px] transition-colors duration-100 ${colorClass}`}
          />
        );
      })}

      {markerRatios.map((ratio, idx) =>
        ratio > 0.01 && ratio < 0.99 ? (
          <span
            key={`m-${idx}`}
            style={{ left: `${ratio * 100}%` }}
            aria-hidden="true"
            className={`pointer-events-none absolute top-0 bottom-0 w-px ${
              variant === "dark" ? "bg-slate-500/40" : "bg-slate-400/40"
            }`}
          />
        ) : null
      )}
    </div>
  );
};
