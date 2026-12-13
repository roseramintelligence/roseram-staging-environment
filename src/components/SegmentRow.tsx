import React, { useState } from "react";
import {
  Play,
  Pause,
  RefreshCw,
  Download,
  Pencil,
  Check,
  Trash2,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { ScriptSegment } from "../data/roseramScript";
import {
  DecodedPcmAudio,
  countWords,
  estimateSpeechSeconds,
  formatTimecode,
} from "../lib/audioEngine";
import { WaveformBar } from "./WaveformBar";

export type CueStatus = "idle" | "generating" | "ready" | "error";

export interface CueAudioState {
  status: CueStatus;
  pcm?: DecodedPcmAudio;
  wavUrl?: string;
  error?: string;
  stale?: boolean;
  voiceUsed?: string;
}

interface SegmentRowProps {
  segment: ScriptSegment;
  audioState: CueAudioState;
  isPlayingThisCue: boolean;
  cueCurrentTime: number;
  isActiveInMaster: boolean;
  isBatchGenerating: boolean;
  canDelete: boolean;
  onGenerate: (id: string) => void;
  onTogglePlayCue: (id: string) => void;
  onSeekCue: (id: string, timeSec: number) => void;
  onDownloadCueMp3: (id: string) => void;
  onUpdateSegment: (id: string, chapter: string, text: string) => void;
  onDeleteSegment: (id: string) => void;
}

export const SegmentRow: React.FC<SegmentRowProps> = ({
  segment,
  audioState,
  isPlayingThisCue,
  cueCurrentTime,
  isActiveInMaster,
  isBatchGenerating,
  canDelete,
  onGenerate,
  onTogglePlayCue,
  onSeekCue,
  onDownloadCueMp3,
  onUpdateSegment,
  onDeleteSegment,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [draftChapter, setDraftChapter] = useState(segment.chapter);
  const [draftText, setDraftText] = useState(segment.text);

  const words = countWords(isEditing ? draftText : segment.text);
  const durationDisplay = audioState.pcm
    ? formatTimecode(audioState.pcm.durationSec)
    : `~${formatTimecode(estimateSpeechSeconds(segment.text))}`;

  const handleSaveEdit = () => {
    const cleanChapter = draftChapter.trim() || segment.chapter;
    const cleanText = draftText.trim();
    if (cleanText) {
      onUpdateSegment(segment.id, cleanChapter, cleanText);
    }
    setIsEditing(false);
  };

  const handleStartEdit = () => {
    setDraftChapter(segment.chapter);
    setDraftText(segment.text);
    setIsEditing(true);
  };

  const cueDuration = audioState.pcm?.durationSec ?? 0;
  const cueProgress =
    isPlayingThisCue && cueDuration > 0 ? cueCurrentTime / cueDuration : 0;

  return (
    <article
      className={`px-5 sm:px-7 py-5 border-b border-slate-200 transition-colors ${
        isActiveInMaster || isPlayingThisCue
          ? "bg-[#C2410C]/[0.03]"
          : "bg-white hover:bg-slate-50/50"
      }`}
    >
      {/* Top Row: Chapter Heading + Unboxed Metadata + Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
        <div className="min-w-0">
          {isEditing ? (
            <input
              type="text"
              value={draftChapter}
              onChange={(e) => setDraftChapter(e.target.value)}
              aria-label="Chapter title"
              className="w-full sm:w-80 rounded border border-slate-300 bg-white px-2.5 py-1 text-sm font-semibold text-slate-900 focus:border-[#C2410C] focus:outline-none focus:ring-2 focus:ring-[#C2410C]/20"
            />
          ) : (
            <h3 className="text-[15px] font-semibold text-slate-900 tracking-tight truncate">
              {segment.chapter}
            </h3>
          )}

          {/* Clean unboxed inline metadata (Zero-Pill Discipline) */}
          <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 tabular-nums">
            <span>{words} words</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{durationDisplay}</span>
            <span aria-hidden="true">·</span>
            {audioState.status === "generating" && (
              <span className="text-[#D97706] font-medium">Synthesizing…</span>
            )}
            {audioState.status === "ready" && !audioState.stale && (
              <span className="text-[#16A34A] font-medium">
                Ready{audioState.voiceUsed ? ` (${audioState.voiceUsed})` : ""}
              </span>
            )}
            {audioState.status === "ready" && audioState.stale && (
              <span className="text-[#D97706] font-medium">
                Edited — regenerate cue
              </span>
            )}
            {audioState.status === "error" && (
              <span className="text-[#DC2626] font-medium">Synthesis failed</span>
            )}
            {audioState.status === "idle" && (
              <span className="text-slate-500">Pending</span>
            )}
          </div>
        </div>

        {/* Functional Action Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          {audioState.status === "ready" && (
            <>
              <button
                type="button"
                onClick={() => onTogglePlayCue(segment.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isPlayingThisCue
                    ? "bg-[#C2410C] text-white"
                    : "border border-slate-200 bg-white text-slate-800 hover:bg-slate-50"
                }`}
              >
                {isPlayingThisCue ? (
                  <>
                    <Pause className="w-3.5 h-3.5 fill-current" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Play</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => onDownloadCueMp3(segment.id)}
                title="Download this chapter as MP3"
                className="inline-flex items-center justify-center w-8 h-8 rounded-md border border-slate-200 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors shrink-0"
                aria-label={`Download ${segment.chapter} as MP3`}
              >
                <Download className="w-3.5 h-3.5" />
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => onGenerate(segment.id)}
            disabled={audioState.status === "generating" || isBatchGenerating}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 disabled:opacity-45 disabled:pointer-events-none ${
              audioState.status === "ready" && !audioState.stale
                ? "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                : "bg-slate-900 text-white hover:bg-slate-800"
            }`}
          >
            {audioState.status === "generating" ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Generating</span>
              </>
            ) : audioState.status === "ready" ? (
              <>
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Regenerate</span>
              </>
            ) : (
              <span>Generate Cue</span>
            )}
          </button>

          {isEditing ? (
            <button
              type="button"
              onClick={handleSaveEdit}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#16A34A] text-white text-xs font-medium hover:bg-[#15803D] transition-colors whitespace-nowrap shrink-0"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Save</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleStartEdit}
              aria-label={`Edit ${segment.chapter}`}
              title="Edit script text"
              className="inline-flex items-center justify-center w-8 h-8 rounded-md border border-slate-200 bg-white text-slate-500 hover:text-slate-900 hover:bg-slate-50 transition-colors shrink-0"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
          )}

          {canDelete && (
            <button
              type="button"
              onClick={() => onDeleteSegment(segment.id)}
              disabled={audioState.status === "generating" || isBatchGenerating}
              aria-label={`Remove ${segment.chapter}`}
              title="Remove cue"
              className="inline-flex items-center justify-center w-8 h-8 rounded-md border border-slate-200 bg-white text-slate-400 hover:text-[#DC2626] hover:border-red-200 hover:bg-red-50/50 disabled:opacity-35 transition-colors shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Script Prose Body or Editor */}
      {isEditing ? (
        <textarea
          value={draftText}
          onChange={(e) => setDraftText(e.target.value)}
          rows={6}
          aria-label="Segment script text"
          className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-3 text-[15px] leading-[1.65] text-slate-900 focus:border-[#C2410C] focus:outline-none focus:ring-2 focus:ring-[#C2410C]/20"
        />
      ) : (
        <div className="max-w-[74ch] space-y-2.5 text-[15px] leading-[1.65] text-slate-700">
          {segment.text.split(/\n\s*\n/).map((para, idx) => (
            <p key={idx}>{para.trim()}</p>
          ))}
        </div>
      )}

      {/* Waveform / Loading Skeleton / Error Strip */}
      {audioState.status === "generating" && (
        <div className="mt-4 h-9 rounded-md bg-slate-100 border border-slate-200/80 px-3 flex items-center gap-3">
          <Loader2 className="w-3.5 h-3.5 animate-spin text-[#C2410C] shrink-0" />
          <div className="flex-1 h-1.5 rounded-full bg-slate-200 overflow-hidden">
            <div className="h-full w-1/2 bg-[#C2410C]/70 rounded-full animate-pulse" />
          </div>
          <span className="text-xs font-mono text-slate-500 shrink-0">
            Rendering audio…
          </span>
        </div>
      )}

      {audioState.status === "ready" && audioState.pcm && (
        <div className="mt-4 flex items-center gap-3 pt-3 border-t border-slate-100">
          <span className="font-mono text-[11px] text-slate-500 tabular-nums w-9 shrink-0">
            {isPlayingThisCue ? formatTimecode(cueCurrentTime) : "00:00"}
          </span>
          <div className="flex-1 min-w-0">
            <WaveformBar
              peaks={audioState.pcm.peaks}
              progress={cueProgress}
              height={28}
              variant="light"
              ariaLabel={`Waveform for ${segment.chapter}`}
              onSeek={(ratio) =>
                onSeekCue(segment.id, ratio * audioState.pcm!.durationSec)
              }
            />
          </div>
          <span className="font-mono text-[11px] text-slate-500 tabular-nums w-9 text-right shrink-0">
            {formatTimecode(audioState.pcm.durationSec)}
          </span>
        </div>
      )}

      {audioState.status === "error" && (
        <div
          role="alert"
          className="mt-3 rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs text-[#991B1B]"
        >
          <div className="flex items-center gap-2 min-w-0">
            <AlertCircle className="w-4 h-4 shrink-0 text-[#DC2626]" />
            <span className="truncate">
              {audioState.error || "Could not synthesize this chapter."}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onGenerate(segment.id)}
            className="font-medium underline underline-offset-2 hover:text-red-900 whitespace-nowrap shrink-0"
          >
            Retry
          </button>
        </div>
      )}
    </article>
  );
};
