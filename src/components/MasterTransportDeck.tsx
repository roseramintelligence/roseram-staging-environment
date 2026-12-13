import React, { useState } from "react";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Download,
  FileAudio,
  Loader2,
  AudioLines,
} from "lucide-react";
import { WaveformBar } from "./WaveformBar";
import { ChapterMarker, formatTimecode } from "../lib/audioEngine";

interface MasterTransportDeckProps {
  episodeTitle: string;
  voiceLabel: string;
  readyCount: number;
  totalCount: number;
  isPlaying: boolean;
  currentTime: number;
  durationSec: number;
  playbackRate: number;
  peaks: number[];
  chapterMarkers: ChapterMarker[];
  activeChapterLabel: string;
  mp3Bitrate: 128 | 192 | 256;
  isEncodingMp3: boolean;
  mp3Progress: number;
  onTogglePlay: () => void;
  onSeek: (timeSec: number) => void;
  onSkipChapter: (direction: -1 | 1) => void;
  onChangePlaybackRate: (rate: number) => void;
  onDownloadMp3: () => void;
  onDownloadWav: () => void;
}

const PLAYBACK_RATES = [0.9, 1.0, 1.15, 1.25];

export const MasterTransportDeck: React.FC<MasterTransportDeckProps> = ({
  episodeTitle,
  voiceLabel,
  readyCount,
  totalCount,
  isPlaying,
  currentTime,
  durationSec,
  playbackRate,
  peaks,
  chapterMarkers,
  activeChapterLabel,
  mp3Bitrate,
  isEncodingMp3,
  mp3Progress,
  onTogglePlay,
  onSeek,
  onSkipChapter,
  onChangePlaybackRate,
  onDownloadMp3,
  onDownloadWav,
}) => {
  const [coverFailed, setCoverFailed] = useState(false);
  const hasMasterAudio = durationSec > 0 && readyCount > 0;
  const progress = durationSec > 0 ? currentTime / durationSec : 0;
  const markerRatios =
    durationSec > 0 ? chapterMarkers.map((m) => m.startSec / durationSec) : [];

  const cycleRate = () => {
    const idx = PLAYBACK_RATES.indexOf(playbackRate);
    const next = PLAYBACK_RATES[(idx + 1) % PLAYBACK_RATES.length];
    onChangePlaybackRate(next);
  };

  return (
    <div className="sticky bottom-0 z-30 border-t border-slate-800 bg-[#0F172A] text-slate-100">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3 flex flex-col lg:flex-row lg:items-center gap-3 lg:gap-6">
        {/* Left: Cover artwork + Episode Info */}
        <div className="flex items-center gap-3 min-w-0 lg:w-[270px] shrink-0">
          <div className="w-11 h-11 rounded-md overflow-hidden border border-slate-700 bg-slate-800 shrink-0 flex items-center justify-center">
            {!coverFailed ? (
              <img
                src="/src/assets/images/episode_cover_art_1796658513411.jpg"
                alt="Super Intelligence Episode One studio cover"
                referrerPolicy="no-referrer"
                onError={() => setCoverFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <AudioLines className="w-5 h-5 text-slate-400" />
            )}
          </div>
          <div className="min-w-0">
            <div className="text-sm font-medium text-white truncate tracking-[0.01em]">
              {episodeTitle}
            </div>
            <div className="text-xs text-slate-400 truncate flex items-center gap-1.5 tabular-nums">
              <span className="truncate">{activeChapterLabel || voiceLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="shrink-0">
                {readyCount}/{totalCount} cues
              </span>
            </div>
          </div>
        </div>

        {/* Center: Playback Controls + Master Waveform Scrubber */}
        <div className="flex-1 flex items-center gap-3 sm:gap-4 min-w-0">
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => onSkipChapter(-1)}
              disabled={!hasMasterAudio}
              aria-label="Previous chapter"
              className="w-9 h-9 rounded-md flex items-center justify-center text-slate-300 hover:text-white hover:bg-slate-800 disabled:opacity-35 disabled:pointer-events-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EA580C]"
            >
              <SkipBack className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onTogglePlay}
              disabled={!hasMasterAudio}
              aria-label={isPlaying ? "Pause master audio" : "Play master audio"}
              className="w-10 h-10 rounded-md flex items-center justify-center bg-[#C2410C] hover:bg-[#EA580C] text-white disabled:bg-slate-700 disabled:text-slate-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0F172A] focus-visible:ring-[#EA580C]"
            >
              {isPlaying ? (
                <Pause className="w-4 h-4 fill-current" />
              ) : (
                <Play className="w-4 h-4 fill-current ml-0.5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => onSkipChapter(1)}
              disabled={!hasMasterAudio}
              aria-label="Next chapter"
              className="w-9 h-9 rounded-md flex items-center justify-center text-slate-300 hover:text-white hover:bg-slate-800 disabled:opacity-35 disabled:pointer-events-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EA580C]"
            >
              <SkipForward className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 flex items-center gap-3 min-w-0">
            <span className="font-mono text-xs text-slate-300 tabular-nums shrink-0 w-10 text-right">
              {formatTimecode(currentTime)}
            </span>

            <div className="flex-1 min-w-0">
              <WaveformBar
                peaks={peaks}
                progress={progress}
                height={32}
                variant="dark"
                markerRatios={markerRatios}
                ariaLabel="Master episode playback scrubber"
                onSeek={
                  hasMasterAudio
                    ? (ratio) => onSeek(ratio * durationSec)
                    : undefined
                }
              />
            </div>

            <span className="font-mono text-xs text-slate-400 tabular-nums shrink-0 w-10">
              {formatTimecode(durationSec)}
            </span>
          </div>

          <button
            type="button"
            onClick={cycleRate}
            disabled={!hasMasterAudio}
            title="Cycle playback speed"
            className="hidden sm:inline-flex items-center justify-center px-2.5 h-8 rounded border border-slate-700 text-xs font-mono text-slate-300 hover:text-white hover:border-slate-500 disabled:opacity-35 transition-colors tabular-nums whitespace-nowrap shrink-0"
          >
            {playbackRate.toFixed(2).replace(/\.00$/, ".0")}x
          </button>
        </div>

        {/* Right: Export Actions (.MP3 primary + .WAV secondary) */}
        <div className="flex items-center gap-2 shrink-0 justify-end">
          <button
            type="button"
            onClick={onDownloadWav}
            disabled={!hasMasterAudio || isEncodingMp3}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-slate-700 bg-slate-800/70 hover:bg-slate-800 text-xs font-medium text-slate-200 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0"
          >
            <FileAudio className="w-3.5 h-3.5 text-slate-400" />
            <span>Export .WAV</span>
          </button>

          <button
            type="button"
            onClick={onDownloadMp3}
            disabled={!hasMasterAudio || isEncodingMp3}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-white hover:bg-slate-100 text-xs font-semibold text-[#0F172A] disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0"
          >
            {isEncodingMp3 ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#C2410C]" />
                <span className="tabular-nums">Encoding MP3 ({mp3Progress}%)</span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5 text-[#C2410C]" />
                <span>Download .MP3 ({mp3Bitrate}k)</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
