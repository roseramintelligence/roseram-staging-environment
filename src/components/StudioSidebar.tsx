import React from "react";
import { Volume2, Loader2, SlidersHorizontal, Mic2 } from "lucide-react";
import {
  VOICE_PRESETS,
  STYLE_PRESETS,
  VoicePreset,
} from "../data/roseramScript";

export type TtsModelId = "gemini-3.8-flash-lite-tts" | "gemini-3.8-flash-tts";

interface StudioSidebarProps {
  selectedVoice: VoicePreset["id"];
  onSelectVoice: (voice: VoicePreset["id"]) => void;
  selectedStyleId: string;
  customStyle: string;
  onSelectStylePreset: (presetId: string, prompt: string) => void;
  onChangeCustomStyle: (val: string) => void;
  model: TtsModelId;
  onChangeModel: (model: TtsModelId) => void;
  mp3Bitrate: 128 | 192 | 256;
  onChangeBitrate: (kbps: 128 | 192 | 256) => void;
  pauseMs: number;
  onChangePauseMs: (ms: number) => void;
  normalizeAudio: boolean;
  onToggleNormalize: () => void;
  exportFilename: string;
  onChangeExportFilename: (name: string) => void;
  isAuditioning: boolean;
  onAuditionVoice: () => void;
  isBatchGenerating: boolean;
}

export const StudioSidebar: React.FC<StudioSidebarProps> = ({
  selectedVoice,
  onSelectVoice,
  selectedStyleId,
  customStyle,
  onSelectStylePreset,
  onChangeCustomStyle,
  model,
  onChangeModel,
  mp3Bitrate,
  onChangeBitrate,
  pauseMs,
  onChangePauseMs,
  normalizeAudio,
  onToggleNormalize,
  exportFilename,
  onChangeExportFilename,
  isAuditioning,
  onAuditionVoice,
  isBatchGenerating,
}) => {
  return (
    <aside className="w-full lg:w-[320px] xl:w-[340px] shrink-0 bg-[#F3F5F8] border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col">
      <div className="p-5 sm:p-6 space-y-7">
        {/* Section 1: Voice Talent */}
        <section aria-labelledby="voice-talent-heading">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2
              id="voice-talent-heading"
              className="text-sm font-semibold text-slate-900 flex items-center gap-2"
            >
              <Mic2 className="w-4 h-4 text-slate-500" />
              <span>Voice Talent</span>
            </h2>
            <button
              type="button"
              onClick={onAuditionVoice}
              disabled={isAuditioning || isBatchGenerating}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 disabled:opacity-45 transition-colors whitespace-nowrap shrink-0"
            >
              {isAuditioning ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#C2410C]" />
                  <span>Testing…</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-[#C2410C]" />
                  <span>Test Voice</span>
                </>
              )}
            </button>
          </div>

          <div
            role="radiogroup"
            aria-label="Select narrator voice"
            className="divide-y divide-slate-200 border border-slate-200 rounded-lg bg-white overflow-hidden"
          >
            {VOICE_PRESETS.map((voice) => {
              const active = selectedVoice === voice.id;
              return (
                <button
                  key={voice.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onSelectVoice(voice.id)}
                  className={`w-full text-left px-3.5 py-2.5 transition-colors flex items-start justify-between gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#C2410C] ${
                    active
                      ? "bg-[#C2410C]/[0.06]"
                      : "hover:bg-slate-50"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-sm font-medium ${
                          active ? "text-[#9A3412]" : "text-slate-900"
                        }`}
                      >
                        {voice.label}
                      </span>
                      <span className="text-xs text-slate-500 truncate">
                        {voice.tone}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">
                      {voice.bestFor}
                    </p>
                  </div>
                  <span
                    aria-hidden="true"
                    className={`mt-1 w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                      active
                        ? "border-[#C2410C] bg-[#C2410C]"
                        : "border-slate-300 bg-white"
                    }`}
                  >
                    {active && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Section 2: Delivery Direction */}
        <section aria-labelledby="delivery-style-heading" className="pt-5 border-t border-slate-200">
          <h2
            id="delivery-style-heading"
            className="text-sm font-semibold text-slate-900 mb-3"
          >
            Delivery Direction
          </h2>

          <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-200/70 rounded-lg mb-3">
            {STYLE_PRESETS.map((preset) => {
              const active = selectedStyleId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onSelectStylePreset(preset.id, preset.prompt)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap truncate ${
                    active
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          <label htmlFor="style-direction-input" className="sr-only">
            Voice direction prompt
          </label>
          <textarea
            id="style-direction-input"
            value={customStyle}
            onChange={(e) => onChangeCustomStyle(e.target.value)}
            rows={3}
            maxLength={300}
            placeholder="Describe pacing, tone, and vocal emphasis…"
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-[#C2410C] focus:outline-none focus:ring-2 focus:ring-[#C2410C]/20 resize-none"
          />
        </section>

        {/* Section 3: Voice Engine & Mastering */}
        <section aria-labelledby="mastering-heading" className="pt-5 border-t border-slate-200 space-y-4">
          <h2
            id="mastering-heading"
            className="text-sm font-semibold text-slate-900 flex items-center gap-2"
          >
            <SlidersHorizontal className="w-4 h-4 text-slate-500" />
            <span>MP3 Mastering</span>
          </h2>

          <div>
            <div className="text-xs font-medium text-slate-600 mb-1.5">
              Voice Synthesis Model
            </div>
            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-200/70 rounded-lg">
              <button
                type="button"
                onClick={() => onChangeModel("gemini-3.8-flash-lite-tts")}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  model === "gemini-3.8-flash-lite-tts"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Flash Lite
              </button>
              <button
                type="button"
                onClick={() => onChangeModel("gemini-3.8-flash-tts")}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  model === "gemini-3.8-flash-tts"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Flash Studio
              </button>
            </div>
            <p className="text-[11px] text-slate-500 mt-1.5 leading-snug">
              {model === "gemini-3.8-flash-lite-tts"
                ? "Fast, high-clarity narration optimized for long-form episodes."
                : "Flagship expressive voice synthesis with richer broadcast cadence."}
            </p>
          </div>

          <div>
            <div className="text-xs font-medium text-slate-600 mb-1.5">
              MP3 Bitrate
            </div>
            <div className="grid grid-cols-3 gap-1 p-1 bg-slate-200/70 rounded-lg">
              {([128, 192, 256] as const).map((kbps) => (
                <button
                  key={kbps}
                  type="button"
                  onClick={() => onChangeBitrate(kbps)}
                  className={`px-2 py-1.5 text-xs font-mono font-medium rounded-md transition-colors tabular-nums whitespace-nowrap ${
                    mp3Bitrate === kbps
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {kbps}k
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <label htmlFor="pause-range" className="font-medium text-slate-600">
                Chapter Pause
              </label>
              <span className="font-mono text-slate-800 tabular-nums">
                {pauseMs} ms
              </span>
            </div>
            <input
              id="pause-range"
              type="range"
              min={0}
              max={1200}
              step={50}
              value={pauseMs}
              onChange={(e) => onChangePauseMs(Number(e.target.value))}
              className="w-full accent-[#C2410C] cursor-pointer"
            />
          </div>

          <label className="flex items-center justify-between gap-3 pt-1 cursor-pointer">
            <div>
              <div className="text-xs font-medium text-slate-800">
                Broadcast Normalization
              </div>
              <div className="text-[11px] text-slate-500">
                Balance loudness to -1.0 dBFS peak
              </div>
            </div>
            <input
              type="checkbox"
              checked={normalizeAudio}
              onChange={onToggleNormalize}
              className="w-4 h-4 rounded accent-[#C2410C] cursor-pointer"
            />
          </label>

          <div className="pt-1">
            <label
              htmlFor="export-filename"
              className="block text-xs font-medium text-slate-600 mb-1.5"
            >
              Export File Name
            </label>
            <div className="flex items-center rounded-lg border border-slate-200 bg-white overflow-hidden focus-within:border-[#C2410C] focus-within:ring-2 focus-within:ring-[#C2410C]/20">
              <input
                id="export-filename"
                type="text"
                value={exportFilename}
                onChange={(e) => onChangeExportFilename(e.target.value)}
                className="flex-1 min-w-0 px-3 py-2 text-xs font-mono text-slate-800 focus:outline-none"
                placeholder="super-intelligence-ep1"
              />
              <span className="px-2.5 py-2 text-xs font-mono text-slate-500 bg-slate-50 border-l border-slate-200 shrink-0">
                .mp3
              </span>
            </div>
          </div>
        </section>
      </div>
    </aside>
  );
};
