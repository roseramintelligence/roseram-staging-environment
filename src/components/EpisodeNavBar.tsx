import React, { useMemo } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { EpisodeId } from "../data/roseramScript";

interface EpisodeMetaItem {
  id: EpisodeId;
  num: string;
  shortTitle: string;
  fullTitle: string;
  runtime: string;
  partitionId: PartitionId;
}

type PartitionId = "s1-foundations" | "s1-scale" | "s2-global" | "s2-craft";

interface EpisodePartition {
  id: PartitionId;
  label: string;
  rangeLabel: string;
}

const PARTITIONS: EpisodePartition[] = [
  { id: "s1-foundations", label: "S1 · Foundations", rangeLabel: "01–05" },
  { id: "s1-scale", label: "S1 · Scale & Ops", rangeLabel: "06–10" },
  { id: "s2-global", label: "S2 · Global & Agency", rangeLabel: "11–13" },
  { id: "s2-craft", label: "S2 · Velocity & Craft", rangeLabel: "14–16" },
];

const EPISODE_ITEMS: EpisodeMetaItem[] = [
  {
    id: "ep1",
    num: "01",
    shortTitle: "Coding Is Dead",
    fullTitle: "Ep 01 · Traditional Coding Is Dead",
    runtime: "10m",
    partitionId: "s1-foundations",
  },
  {
    id: "ep2",
    num: "02",
    shortTitle: "Build & Monetize",
    fullTitle: "Ep 02 · Build, Launch & Monetize",
    runtime: "05m",
    partitionId: "s1-foundations",
  },
  {
    id: "ep3",
    num: "03",
    shortTitle: "Monetization Assets",
    fullTitle: "Ep 03 · Monetization Assets",
    runtime: "30m",
    partitionId: "s1-foundations",
  },
  {
    id: "ep4",
    num: "04",
    shortTitle: "Distribution at Scale",
    fullTitle: "Ep 04 · Distribution at Scale",
    runtime: "25m",
    partitionId: "s1-foundations",
  },
  {
    id: "ep5",
    num: "05",
    shortTitle: "Dev Team Optional",
    fullTitle: "Ep 05 · Dev Team Optional",
    runtime: "62m",
    partitionId: "s1-foundations",
  },
  {
    id: "ep6",
    num: "06",
    shortTitle: "Multi-Model Edge",
    fullTitle: "Ep 06 · Multi-Model Edge",
    runtime: "62m",
    partitionId: "s1-scale",
  },
  {
    id: "ep7",
    num: "07",
    shortTitle: "Prototype to Profit",
    fullTitle: "Ep 07 · Prototype to Profit",
    runtime: "55m",
    partitionId: "s1-scale",
  },
  {
    id: "ep8",
    num: "08",
    shortTitle: "AI Traffic Flywheel",
    fullTitle: "Ep 08 · AI Traffic Flywheel",
    runtime: "50m",
    partitionId: "s1-scale",
  },
  {
    id: "ep9",
    num: "09",
    shortTitle: "Autonomous Ops",
    fullTitle: "Ep 09 · Autonomous Operations",
    runtime: "56m",
    partitionId: "s1-scale",
  },
  {
    id: "ep10",
    num: "10",
    shortTitle: "AI Portfolio Finale",
    fullTitle: "Ep 10 · AI Portfolio Playbook (S1 Finale)",
    runtime: "61m",
    partitionId: "s1-scale",
  },
  {
    id: "ep11",
    num: "11",
    shortTitle: "Global Reach Day One",
    fullTitle: "Ep 11 · Global Reach From Day One",
    runtime: "48m",
    partitionId: "s2-global",
  },
  {
    id: "ep12",
    num: "12",
    shortTitle: "Future-Proofing Edge",
    fullTitle: "Ep 12 · Future-Proofing Your Edge",
    runtime: "42m",
    partitionId: "s2-global",
  },
  {
    id: "ep13",
    num: "13",
    shortTitle: "AI-Native Agency",
    fullTitle: "Ep 13 · AI-Native Agency & Service Engine",
    runtime: "42m",
    partitionId: "s2-global",
  },
  {
    id: "ep14",
    num: "14",
    shortTitle: "Velocity Advantage",
    fullTitle: "Ep 14 · The Velocity Advantage",
    runtime: "36m",
    partitionId: "s2-craft",
  },
  {
    id: "ep15",
    num: "15",
    shortTitle: "Asymmetric Builder",
    fullTitle: "Ep 15 · The Asymmetric Builder's Playbook",
    runtime: "39m",
    partitionId: "s2-craft",
  },
  {
    id: "ep16",
    num: "16",
    shortTitle: "Prompt-to-Product",
    fullTitle: "Ep 16 · The Prompt-to-Product Pipeline",
    runtime: "35m",
    partitionId: "s2-craft",
  },
];

interface EpisodeNavBarProps {
  activeEpisodeId: EpisodeId;
  onSelectEpisode: (epId: EpisodeId) => void;
  disabled?: boolean;
}

export const EpisodeNavBar: React.FC<EpisodeNavBarProps> = ({
  activeEpisodeId,
  onSelectEpisode,
  disabled = false,
}) => {
  const activeIdx = useMemo(
    () => Math.max(0, EPISODE_ITEMS.findIndex((item) => item.id === activeEpisodeId)),
    [activeEpisodeId]
  );
  const activeItem = EPISODE_ITEMS[activeIdx] ?? EPISODE_ITEMS[EPISODE_ITEMS.length - 1];
  const activePartitionId = activeItem.partitionId;

  const visibleEpisodes = useMemo(
    () => EPISODE_ITEMS.filter((item) => item.partitionId === activePartitionId),
    [activePartitionId]
  );

  const handleSelectPartition = (partitionId: PartitionId) => {
    if (disabled || partitionId === activePartitionId) return;
    const itemsInPartition = EPISODE_ITEMS.filter(
      (item) => item.partitionId === partitionId
    );
    const target = itemsInPartition[itemsInPartition.length - 1];
    if (target) onSelectEpisode(target.id);
  };

  const handleStep = (delta: -1 | 1) => {
    if (disabled) return;
    const nextIdx = activeIdx + delta;
    if (nextIdx >= 0 && nextIdx < EPISODE_ITEMS.length) {
      onSelectEpisode(EPISODE_ITEMS[nextIdx].id);
    }
  };

  return (
    <div
      aria-label="Episode catalog navigation"
      className="mb-4 rounded-lg border border-slate-200 bg-[#F8F9FB] overflow-hidden"
    >
      {/* Top Partition Strip: Arc Switcher | Quick Jump Selector | Prev/Next Stepper */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-b border-slate-200 bg-white">
        {/* Partition 1: Season & Series Arc Tabs */}
        <div
          role="tablist"
          aria-label="Episode series arcs"
          className="inline-flex items-center gap-1 p-0.5 rounded-md bg-slate-100"
        >
          {PARTITIONS.map((part) => {
            const isSelected = part.id === activePartitionId;
            return (
              <button
                key={part.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                disabled={disabled}
                onClick={() => handleSelectPartition(part.id)}
                className={`px-2.5 py-1 text-xs rounded-[5px] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 ${
                  isSelected
                    ? "bg-white text-slate-900 font-semibold shadow-xs"
                    : "text-slate-600 hover:text-slate-900 font-medium"
                }`}
              >
                <span>{part.label}</span>
                <span className="ml-1.5 font-mono text-[11px] text-slate-400 tabular-nums">
                  {part.rangeLabel}
                </span>
              </button>
            );
          })}
        </div>

        {/* Partition 2 & 3: Direct Episode Jump + Stepper */}
        <div className="flex items-center gap-2.5 ml-auto">
          <div className="hidden sm:block h-4 w-px bg-slate-200" aria-hidden="true" />

          <label className="sr-only" htmlFor="episode-quick-jump">
            Jump directly to episode
          </label>
          <select
            id="episode-quick-jump"
            value={activeEpisodeId}
            disabled={disabled}
            onChange={(e) => onSelectEpisode(e.target.value as EpisodeId)}
            className="h-7 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-800 focus:outline-none focus:border-slate-400 cursor-pointer disabled:opacity-50 max-w-[240px] truncate"
          >
            {PARTITIONS.map((part) => (
              <optgroup key={part.id} label={`${part.label} (${part.rangeLabel})`}>
                {EPISODE_ITEMS.filter((ep) => ep.partitionId === part.id).map(
                  (ep) => (
                    <option key={ep.id} value={ep.id}>
                      {ep.fullTitle} ({ep.runtime})
                    </option>
                  )
                )}
              </optgroup>
            ))}
          </select>

          <div className="h-4 w-px bg-slate-200" aria-hidden="true" />

          <div className="inline-flex items-center gap-1">
            <button
              type="button"
              onClick={() => handleStep(-1)}
              disabled={disabled || activeIdx === 0}
              aria-label="Previous episode"
              className="h-7 w-7 inline-flex items-center justify-center rounded-md border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900 disabled:opacity-40 cursor-pointer transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="px-1.5 text-[11px] font-mono text-slate-600 tabular-nums whitespace-nowrap">
              {String(activeIdx + 1).padStart(2, "0")} / {String(EPISODE_ITEMS.length).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={() => handleStep(1)}
              disabled={disabled || activeIdx === EPISODE_ITEMS.length - 1}
              aria-label="Next episode"
              className="h-7 w-7 inline-flex items-center justify-center rounded-md border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900 disabled:opacity-40 cursor-pointer transition-colors"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Episode Strip: Single Clean Row of Episodes Inside Active Partition */}
      <div className="flex items-center divide-x divide-slate-200/80 overflow-x-auto">
        {visibleEpisodes.map((ep) => {
          const isActive = ep.id === activeEpisodeId;
          return (
            <button
              key={ep.id}
              type="button"
              disabled={disabled}
              onClick={() => onSelectEpisode(ep.id)}
              className={`flex-1 min-w-[140px] px-3 py-2 text-left transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50 relative ${
                isActive
                  ? "bg-white text-slate-900"
                  : "bg-transparent text-slate-600 hover:bg-white/60 hover:text-slate-900"
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-0.5 bg-[#C2410C]"
                />
              )}
              <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
                <span className={isActive ? "font-semibold text-[#C2410C]" : "text-slate-400"}>
                  EP {ep.num}
                </span>
                <span className="text-slate-400">{ep.runtime}</span>
              </div>
              <div
                className={`mt-0.5 text-xs truncate ${
                  isActive ? "font-semibold text-slate-900" : "font-medium"
                }`}
              >
                {ep.shortTitle}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
