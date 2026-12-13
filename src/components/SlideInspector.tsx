import React from "react";
import {
  VideoSlide,
  SlideLayout,
  SlideVisualType,
  LAYOUT_OPTIONS,
  VISUAL_TYPE_OPTIONS,
} from "../data/videoSlides";
import { formatTimecode } from "../lib/audioEngine";
import { Trash2, Copy, ImageDown } from "lucide-react";

interface SlideInspectorProps {
  slide: VideoSlide;
  canDelete: boolean;
  onUpdateSlide: (id: string, patch: Partial<VideoSlide>) => void;
  onDuplicateSlide: (id: string) => void;
  onDeleteSlide: (id: string) => void;
  onDownloadPng: () => void;
}

const ACCENT_SWATCHES = [
  { hex: "#EA580C", label: "Copper" },
  { hex: "#D97706", label: "Amber" },
  { hex: "#16A34A", label: "Emerald" },
  { hex: "#DC2626", label: "Crimson" },
  { hex: "#2563EB", label: "Cobalt" },
];

export const SlideInspector: React.FC<SlideInspectorProps> = ({
  slide,
  canDelete,
  onUpdateSlide,
  onDuplicateSlide,
  onDeleteSlide,
  onDownloadPng,
}) => {
  const handleBulletChange = (idx: number, val: string) => {
    const next = [...slide.bullets];
    next[idx] = val;
    onUpdateSlide(slide.id, { bullets: next });
  };

  return (
    <section
      aria-label="Active slide editor"
      className="border-t border-slate-200 bg-white px-5 sm:px-7 py-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div className="min-w-0">
          <h2 className="text-base font-bold text-slate-900">
            Scene {String(slide.index).padStart(2, "0")} Inspector
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 font-mono tabular-nums">
            {slide.chapterLabel} · {formatTimecode(slide.startSec)} –{" "}
            {formatTimecode(slide.endSec)} (
            {Math.max(0, Math.round(slide.endSec - slide.startSec))}s)
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onDownloadPng}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 whitespace-nowrap"
          >
            <ImageDown className="w-3.5 h-3.5" />
            <span>Save 1080p PNG</span>
          </button>
          <button
            type="button"
            onClick={() => onDuplicateSlide(slide.id)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 whitespace-nowrap"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>Duplicate</span>
          </button>
          {canDelete && (
            <button
              type="button"
              onClick={() => onDeleteSlide(slide.id)}
              aria-label="Delete slide"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:border-red-300 hover:text-red-700 text-xs font-medium text-slate-600 whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete</span>
            </button>
          )}
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Column 1: Copy & Takeaways */}
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Kicker Label
              </label>
              <input
                type="text"
                value={slide.kicker}
                onChange={(e) =>
                  onUpdateSlide(slide.id, { kicker: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-[#C2410C] focus:outline-none focus:ring-2 focus:ring-[#C2410C]/20"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Chapter Name
              </label>
              <input
                type="text"
                value={slide.chapterLabel}
                onChange={(e) =>
                  onUpdateSlide(slide.id, { chapterLabel: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-[#C2410C] focus:outline-none focus:ring-2 focus:ring-[#C2410C]/20"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Scene Headline
            </label>
            <input
              type="text"
              value={slide.headline}
              onChange={(e) =>
                onUpdateSlide(slide.id, { headline: e.target.value })
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900 focus:border-[#C2410C] focus:outline-none focus:ring-2 focus:ring-[#C2410C]/20"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Subheadline
            </label>
            <textarea
              rows={2}
              value={slide.subheadline}
              onChange={(e) =>
                onUpdateSlide(slide.id, { subheadline: e.target.value })
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs leading-relaxed text-slate-800 focus:border-[#C2410C] focus:outline-none focus:ring-2 focus:ring-[#C2410C]/20"
            />
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-medium text-slate-700">
              Key Takeaways (3 Lines)
            </span>
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="text-[11px] font-mono text-slate-400 w-5 shrink-0 tabular-nums">
                  0{i + 1}
                </span>
                <input
                  type="text"
                  value={slide.bullets[i] ?? ""}
                  onChange={(e) => handleBulletChange(i, e.target.value)}
                  placeholder={`Takeaway point ${i + 1}`}
                  className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-800 focus:border-[#C2410C] focus:outline-none focus:ring-2 focus:ring-[#C2410C]/20"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Column 2: Scene Composition, Diagram, Stat Callout & Timing */}
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Cinematic Scene Layout
              </label>
              <select
                value={slide.layout}
                onChange={(e) =>
                  onUpdateSlide(slide.id, {
                    layout: e.target.value as SlideLayout,
                  })
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-[#C2410C] focus:outline-none focus:ring-2 focus:ring-[#C2410C]/20"
              >
                {LAYOUT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Diagram Style (Split Layouts)
              </label>
              <select
                value={slide.visualType}
                onChange={(e) =>
                  onUpdateSlide(slide.id, {
                    visualType: e.target.value as SlideVisualType,
                  })
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-[#C2410C] focus:outline-none focus:ring-2 focus:ring-[#C2410C]/20"
              >
                {VISUAL_TYPE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Metric Callout Value
              </label>
              <input
                type="text"
                value={slide.statValue}
                onChange={(e) =>
                  onUpdateSlide(slide.id, { statValue: e.target.value })
                }
                placeholder="e.g. 100x"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-mono text-slate-900 focus:border-[#C2410C] focus:outline-none focus:ring-2 focus:ring-[#C2410C]/20"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Metric Callout Label
              </label>
              <input
                type="text"
                value={slide.statLabel}
                onChange={(e) =>
                  onUpdateSlide(slide.id, { statLabel: e.target.value })
                }
                placeholder="e.g. Execution Leverage"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-[#C2410C] focus:outline-none focus:ring-2 focus:ring-[#C2410C]/20"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Start Time (seconds)
              </label>
              <input
                type="number"
                min={0}
                step={0.5}
                value={slide.startSec}
                onChange={(e) => {
                  const val = Math.max(0, Number(e.target.value) || 0);
                  onUpdateSlide(slide.id, {
                    startSec: Math.min(val, Math.max(0, slide.endSec - 0.5)),
                  });
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-mono tabular-nums text-slate-900 focus:border-[#C2410C] focus:outline-none focus:ring-2 focus:ring-[#C2410C]/20"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                End Time (seconds)
              </label>
              <input
                type="number"
                min={0.5}
                step={0.5}
                value={slide.endSec}
                onChange={(e) => {
                  const val = Math.max(
                    slide.startSec + 0.5,
                    Number(e.target.value) || slide.startSec + 1
                  );
                  onUpdateSlide(slide.id, { endSec: val });
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-mono tabular-nums text-slate-900 focus:border-[#C2410C] focus:outline-none focus:ring-2 focus:ring-[#C2410C]/20"
              />
            </div>
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-700 mb-2">
              Slide Accent Tone
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {ACCENT_SWATCHES.map((swatch) => {
                const active =
                  slide.accentColor.toLowerCase() === swatch.hex.toLowerCase();
                return (
                  <button
                    key={swatch.hex}
                    type="button"
                    onClick={() =>
                      onUpdateSlide(slide.id, { accentColor: swatch.hex })
                    }
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                      active
                        ? "border-slate-900 bg-slate-900 text-white"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: swatch.hex }}
                      aria-hidden="true"
                    />
                    <span>{swatch.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
