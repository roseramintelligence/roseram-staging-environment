import {
  ROSERAM_SUITE_TIERS,
  type SuiteEpisode,
  type SuiteTierId,
} from "../data/roseramSuiteCatalog.ts";

export type VisualLayoutId =
  | "editorial-cover-stage"
  | "split-contrast-versus"
  | "commission-growth-chart"
  | "process-blueprint-flow"
  | "pullquote-spotlight"
  | "live-script-terminal"
  | "staircase-ascension-ladder"
  | "scorecard-kpi-dashboard"
  | "objection-reframe-matrix"
  | "layered-pyramid-stack"
  | "execution-checklist-board"
  | "closing-action-manifesto";

export type BackgroundMotifId =
  | "orbital-rings"
  | "architectural-grid"
  | "diagonal-brass-rays"
  | "topographic-contours"
  | "isometric-lattice"
  | "prism-horizon"
  | "golden-spiral-arcs"
  | "dot-matrix-wave";

export interface VisualSlideBeat {
  beatIndex: number;
  totalBeats: number;
  layout: VisualLayoutId;
  stage: 0 | 1 | 2; // 3 progressive animation reveals per beat!
  speaker: "Marcus" | "Devon";
  chapterLabel: string;
  kicker: string;
  headline: string;
  subheadline: string;
  statValue: string;
  statLabel: string;
  quoteText: string;
  beforeTitle: string;
  beforePoints: string[];
  afterTitle: string;
  afterPoints: string[];
  steps: Array<{ tag: string; title: string; detail: string }>;
  metrics: Array<{ label: string; value: string; pct: number; note: string }>;
  objections: Array<{ pushback: string; reframe: string }>;
  promptText: string;
  outputItems: string[];
  actionDrill: string;
  captionLine: string;
  timeSec: number;
  totalDurationSec: number;
}

export function getTierAccentHex(tierId: SuiteTierId): string {
  return TIER_PALETTES[tierId]?.accent ?? "#D9A74A";
}

interface TierVisualPalette {
  bg0: string;
  bg1: string;
  bg2: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  accent: string;
  accentSoft: string;
  accentAlt: string;
  positive: string;
  negative: string;
  ink: string;
  inkMuted: string;
  badgeBg: string;
}

const TIER_PALETTES: Record<SuiteTierId, TierVisualPalette> = {
  spark: {
    bg0: "#050C1A",
    bg1: "#0B1933",
    bg2: "#10254A",
    surface: "#0F2242",
    surfaceAlt: "#142B52",
    border: "#36507A",
    accent: "#CBD5E1",
    accentSoft: "#93C5FD",
    accentAlt: "#38BDF8",
    positive: "#34D399",
    negative: "#FB7185",
    ink: "#F8FAFC",
    inkMuted: "#9FB2CC",
    badgeBg: "#13294D",
  },
  neural: {
    bg0: "#05120D",
    bg1: "#0B241B",
    bg2: "#113628",
    surface: "#0F2F23",
    surfaceAlt: "#143D2E",
    border: "#2E6B50",
    accent: "#D4A359",
    accentSoft: "#F0C987",
    accentAlt: "#34D399",
    positive: "#34D399",
    negative: "#F87171",
    ink: "#FAF8F3",
    inkMuted: "#B7C9BC",
    badgeBg: "#15382A",
  },
  agentic: {
    bg0: "#17050B",
    bg1: "#2B0C16",
    bg2: "#401222",
    surface: "#37101D",
    surfaceAlt: "#481627",
    border: "#783148",
    accent: "#E2B45C",
    accentSoft: "#F5D28B",
    accentAlt: "#FB7185",
    positive: "#34D399",
    negative: "#FDA4AF",
    ink: "#FDF8F4",
    inkMuted: "#D4B5BC",
    badgeBg: "#441525",
  },
  hyper: {
    bg0: "#070709",
    bg1: "#111116",
    bg2: "#1B1B24",
    surface: "#17171E",
    surfaceAlt: "#20202A",
    border: "#463D2A",
    accent: "#D9A74A",
    accentSoft: "#F3CE7E",
    accentAlt: "#F59E0B",
    positive: "#34D399",
    negative: "#FB7185",
    ink: "#FAFAFA",
    inkMuted: "#A8A8B3",
    badgeBg: "#211C12",
  },
  apex: {
    bg0: "#0B0907",
    bg1: "#16130E",
    bg2: "#241E15",
    surface: "#1E1912",
    surfaceAlt: "#292218",
    border: "#5E4D30",
    accent: "#E5C169",
    accentSoft: "#F8DFA0",
    accentAlt: "#F5EFE4",
    positive: "#34D399",
    negative: "#FB7185",
    ink: "#FCF9F2",
    inkMuted: "#C7BCA6",
    badgeBg: "#2A2215",
  },
};

const ALL_MOTIFS: BackgroundMotifId[] = [
  "orbital-rings",
  "architectural-grid",
  "diagonal-brass-rays",
  "topographic-contours",
  "isometric-lattice",
  "prism-horizon",
  "golden-spiral-arcs",
  "dot-matrix-wave",
];

const MIDDLE_LAYOUTS: VisualLayoutId[] = [
  "split-contrast-versus",
  "commission-growth-chart",
  "process-blueprint-flow",
  "pullquote-spotlight",
  "live-script-terminal",
  "staircase-ascension-ladder",
  "scorecard-kpi-dashboard",
  "objection-reframe-matrix",
  "layered-pyramid-stack",
  "execution-checklist-board",
];

function esc(str: string): string {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function wrapText(text: string, maxChars: number, maxLines: number): string[] {
  const words = String(text || "")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean);
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (next.length <= maxChars) {
      cur = next;
    } else {
      if (cur) lines.push(cur);
      cur = w;
      if (lines.length >= maxLines) break;
    }
  }
  if (cur && lines.length < maxLines) lines.push(cur);
  if (lines.length === maxLines && words.join(" ").length > lines.join(" ").length + 3) {
    lines[maxLines - 1] = lines[maxLines - 1].replace(/[.,;:\s]+$/, "") + "…";
  }
  return lines;
}

function fmtClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  return `${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
}

/**
 * Deterministic unique layout order per episode so NO TWO EPISODES share
 * the same layout sequence or background motif combination!
 */
export function getUniqueLayoutSequenceForEpisode(
  episodeNumber: number,
  beatCount: number
): VisualLayoutId[] {
  const seq: VisualLayoutId[] = ["editorial-cover-stage"];
  // Permute MIDDLE_LAYOUTS uniquely using episodeNumber as stride & offset
  const len = MIDDLE_LAYOUTS.length;
  const offset = (episodeNumber * 3) % len;
  const stride = [1, 3, 7, 9][episodeNumber % 4];
  const permuted: VisualLayoutId[] = [];
  for (let i = 0; i < len; i++) {
    permuted.push(MIDDLE_LAYOUTS[(offset + i * stride) % len]);
  }
  for (let b = 1; b < beatCount - 1; b++) {
    // Rotate secondary cycles cleanly so adjacent beats never repeat
    const cycleShift = Math.floor((b - 1) / len);
    const pick = permuted[(b - 1 + cycleShift * 3) % len];
    seq.push(pick === seq[seq.length - 1] ? permuted[(b + 1) % len] : pick);
  }
  if (beatCount > 1) {
    seq.push("closing-action-manifesto");
  }
  return seq;
}

export function getMotifForEpisodeBeat(
  episodeNumber: number,
  beatIndex: number
): BackgroundMotifId {
  return ALL_MOTIFS[(episodeNumber * 5 + beatIndex * 3) % ALL_MOTIFS.length];
}

function renderBackgroundMotif(
  motif: BackgroundMotifId,
  p: TierVisualPalette,
  phase: number,
  seed: number
): string {
  const driftX = Math.round(Math.sin(phase * 1.4 + seed) * 28);
  const driftY = Math.round(Math.cos(phase * 1.1 + seed) * 18);

  switch (motif) {
    case "orbital-rings":
      return `
        <g opacity="0.14" stroke="${p.accent}" fill="none">
          <circle cx="${1060 + driftX}" cy="${210 + driftY}" r="220" stroke-width="1.5"/>
          <circle cx="${1060 + driftX}" cy="${210 + driftY}" r="340" stroke-width="1" stroke-dasharray="10 12"/>
          <circle cx="${1060 + driftX}" cy="${210 + driftY}" r="470" stroke-width="0.9"/>
          <circle cx="${180 - driftX}" cy="${640 - driftY}" r="240" stroke-width="1" stroke-dasharray="6 10"/>
        </g>`;
    case "architectural-grid":
      return `
        <g opacity="0.09" stroke="${p.accent}" stroke-width="1">
          ${Array.from({ length: 14 }, (_, i) => `<line x1="${i * 96 + (driftX % 48)}" y1="0" x2="${i * 96 + (driftX % 48)}" y2="720"/>`).join("")}
          ${Array.from({ length: 8 }, (_, i) => `<line x1="0" y1="${i * 96 + (driftY % 48)}" x2="1280" y2="${i * 96 + (driftY % 48)}"/>`).join("")}
        </g>`;
    case "diagonal-brass-rays":
      return `
        <g opacity="0.11" stroke="${p.accent}" stroke-width="1.2">
          ${Array.from({ length: 10 }, (_, i) => {
            const x = -120 + i * 165 + driftX;
            return `<line x1="${x}" y1="0" x2="${x + 360}" y2="720"/>`;
          }).join("")}
        </g>`;
    case "topographic-contours":
      return `
        <g opacity="0.12" fill="none" stroke="${p.accent}" stroke-width="1.2">
          ${[0, 1, 2, 3, 4].map((i) => `<path d="M -40 ${540 + i * 36 + driftY} Q 340 ${430 + i * 30 - driftY} 660 ${510 + i * 28} T 1340 ${450 + i * 32 + driftY}"/>`).join("")}
        </g>`;
    case "isometric-lattice":
      return `
        <g opacity="0.10" fill="none" stroke="${p.accent}" stroke-width="1.1">
          ${[0, 1, 2, 3, 4, 5].map((i) => {
            const cx = 140 + i * 220 + (driftX % 40);
            const cy = 120 + ((i + seed) % 3) * 200 + (driftY % 30);
            return `<polygon points="${cx},${cy - 54} ${cx + 64},${cy} ${cx},${cy + 54} ${cx - 64},${cy}"/>`;
          }).join("")}
        </g>`;
    case "prism-horizon":
      return `
        <g opacity="0.12">
          <polygon points="${860 + driftX},0 1280,0 1280,720 ${540 + driftX},720" fill="${p.accent}" opacity="0.35"/>
          <line x1="${860 + driftX}" y1="0" x2="${540 + driftX}" y2="720" stroke="${p.accentSoft}" stroke-width="2"/>
          <line x1="${920 + driftX}" y1="0" x2="${600 + driftX}" y2="720" stroke="${p.accent}" stroke-width="1" stroke-dasharray="8 8"/>
        </g>`;
    case "golden-spiral-arcs":
      return `
        <g opacity="0.13" fill="none" stroke="${p.accent}" stroke-width="1.4">
          <path d="M ${940 + driftX} 720 A 420 420 0 0 1 1280 ${260 + driftY}"/>
          <path d="M ${780 + driftX} 720 A 560 560 0 0 1 1280 ${110 + driftY}" stroke-dasharray="10 10"/>
          <path d="M 0 ${190 - driftY} A 340 340 0 0 1 ${360 - driftX} 0"/>
        </g>`;
    case "dot-matrix-wave":
    default: {
      const dots: string[] = [];
      for (let gx = 0; gx < 16; gx++) {
        for (let gy = 0; gy < 8; gy++) {
          const cx = 56 + gx * 80;
          const cy = 64 + gy * 84 + Math.round(Math.sin(gx * 0.55 + phase) * 10);
          dots.push(`<circle cx="${cx}" cy="${cy}" r="1.8" fill="${p.accent}"/>`);
        }
      }
      return `<g opacity="0.14">${dots.join("")}</g>`;
    }
  }
}

function renderLiveAudioWaveform(
  p: TierVisualPalette,
  x: number,
  y: number,
  phase: number,
  speaker: "Marcus" | "Devon"
): string {
  const bars = 18;
  const color = speaker === "Marcus" ? p.accent : p.accentAlt;
  const rects = Array.from({ length: bars }, (_, i) => {
    const h = Math.max(
      4,
      Math.round(6 + Math.abs(Math.sin(phase * 3.1 + i * 0.72 + (speaker === "Devon" ? 1.4 : 0))) * 20)
    );
    return `<rect x="${x + i * 6}" y="${y + (26 - h) / 2}" width="3.5" height="${h}" rx="1.75" fill="${color}" opacity="${0.55 + (i % 3) * 0.15}"/>`;
  }).join("");
  return `<g>${rects}</g>`;
}

/**
 * Renders a completely bespoke 1280x720 broadcast frame SVG across 12 distinct
 * architectural visual layouts with 3 progressive reveal stages & live kinetic motion!
 */
export function renderDynamicSuiteFrameSvg(
  episode: SuiteEpisode,
  beat: VisualSlideBeat
): string {
  const tier =
    ROSERAM_SUITE_TIERS.find((t) => t.id === episode.tierId) ?? ROSERAM_SUITE_TIERS[0];
  const p = TIER_PALETTES[episode.tierId] ?? TIER_PALETTES.spark;
  const W = 1280;
  const H = 720;
  const phase = beat.beatIndex * 1.15 + beat.stage * 0.85 + episode.number * 0.37;
  const motif = getMotifForEpisodeBeat(episode.number, beat.beatIndex);
  const progressRatio = Math.max(
    0.01,
    Math.min(1, beat.timeSec / Math.max(1, beat.totalDurationSec))
  );
  const revealPct = beat.stage === 0 ? 0.55 : beat.stage === 1 ? 0.82 : 1.0;

  // Ambient glow position shifts smoothly per beat & stage (kinetic lighting)
  const glowX = Math.round(220 + ((beat.beatIndex * 197 + beat.stage * 90 + episode.number * 53) % 840));
  const glowY = Math.round(110 + ((beat.beatIndex * 131 + beat.stage * 60) % 440));

  // Shared ultra-clean editorial header chrome
  const headerSvg = `
    <g>
      <rect x="52" y="34" width="372" height="32" rx="6" fill="${p.badgeBg}" stroke="${p.accent}" stroke-opacity="0.55" stroke-width="1.2"/>
      <circle cx="70" cy="50" r="4" fill="${p.accent}"/>
      <text x="84" y="55" fill="${p.accent}" font-family="DejaVu Sans Mono, monospace" font-size="13" font-weight="700" letter-spacing="0.8">${esc(`${tier.name.toUpperCase()} · LESSON ${String(episode.number).padStart(2, "0")}`)}</text>
      <text x="444" y="55" fill="${p.inkMuted}" font-family="DejaVu Sans Mono, monospace" font-size="13" font-weight="600">${esc(beat.chapterLabel.toUpperCase().slice(0, 38))}</text>

      <!-- Live Active Host Indicator + Equalizer -->
      <rect x="920" y="32" width="308" height="36" rx="8" fill="${p.surface}" stroke="${p.border}" stroke-width="1.2"/>
      <circle cx="940" cy="50" r="4.5" fill="${beat.speaker === "Marcus" ? p.accent : p.accentAlt}"/>
      <text x="954" y="54" fill="${p.ink}" font-family="DejaVu Sans Mono, monospace" font-size="12.5" font-weight="700">${beat.speaker === "Marcus" ? "MARCUS · HOST" : "DEVON · CO-HOST"}</text>
      ${renderLiveAudioWaveform(p, 1106, 37, phase, beat.speaker)}
    </g>`;

  // Bottom HUD: live caption pill + sweeping progress bar + clock
  const captionLines = wrapText(beat.captionLine, 86, 1);
  const footerSvg = `
    <g>
      <rect x="0" y="${H - 58}" width="${W}" height="58" fill="${p.bg0}" opacity="0.95"/>
      <line x1="0" y1="${H - 58}" x2="${W}" y2="${H - 58}" stroke="${p.border}" stroke-opacity="0.6" stroke-width="1"/>
      <rect x="52" y="${H - 34}" width="1020" height="6" rx="3" fill="${p.surfaceAlt}"/>
      <rect x="52" y="${H - 34}" width="${Math.max(14, Math.round(1020 * progressRatio))}" height="6" rx="3" fill="${p.accent}"/>
      <circle cx="${52 + Math.max(14, Math.round(1020 * progressRatio))}" cy="${H - 31}" r="5" fill="${p.ink}"/>
      <text x="1228" y="${H - 26}" text-anchor="end" fill="${p.inkMuted}" font-family="DejaVu Sans Mono, monospace" font-size="14" font-weight="700">${fmtClock(beat.timeSec)} / ${fmtClock(beat.totalDurationSec)}</text>
      ${
        captionLines.length > 0
          ? `<rect x="52" y="${H - 106}" width="1176" height="38" rx="8" fill="${p.bg0}" opacity="0.86" stroke="${p.border}" stroke-opacity="0.6" stroke-width="1"/>
             <text x="72" y="${H - 82}" fill="${p.accent}" font-family="DejaVu Sans Mono, monospace" font-size="12" font-weight="700">${beat.speaker.toUpperCase()}:</text>
             <text x="148" y="${H - 82}" fill="${p.ink}" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="15.5" font-weight="600">${esc(captionLines[0])}</text>`
          : ""
      }
    </g>`;

  // Build bespoke central stage body for each of the 12 completely unique layouts
  let bodySvg = "";

  switch (beat.layout) {
    case "editorial-cover-stage": {
      const hLines = wrapText(beat.headline, 38, 2);
      const sLines = wrapText(beat.subheadline, 66, 2);
      const statLines = wrapText(beat.statLabel, 30, 3);
      bodySvg = `
        <text x="56" y="118" fill="${p.accentSoft}" font-family="DejaVu Sans Mono, monospace" font-size="14.5" font-weight="700" letter-spacing="1.2">${esc(beat.kicker.toUpperCase())}</text>
        ${hLines.map((l, i) => `<text x="56" y="${168 + i * 48}" fill="${p.ink}" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="40" font-weight="700">${esc(l)}</text>`).join("")}
        ${sLines.map((l, i) => `<text x="56" y="${258 + i * 28}" fill="${p.inkMuted}" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="19.5" font-weight="400">${esc(l)}</text>`).join("")}

        <!-- Left slot reserved cleanly at x=56, y=340, 424x238 for real book-cloth edition cover composite -->
        <rect x="52" y="336" width="432" height="246" rx="12" fill="${p.surface}" stroke="${p.accent}" stroke-opacity="0.45" stroke-width="1.5"/>

        <!-- Right Executive Edition Panel -->
        <rect x="520" y="336" width="708" height="246" rx="14" fill="${p.surface}" stroke="${p.border}" stroke-width="1.5"/>
        <text x="552" y="376" fill="${p.accent}" font-family="DejaVu Sans Mono, monospace" font-size="13.5" font-weight="700" letter-spacing="1">EDITION BRIEF · ${esc(tier.level.toUpperCase())}</text>
        <text x="552" y="424" fill="${p.ink}" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="34" font-weight="700">${esc(beat.statValue)}</text>
        ${statLines.map((l, i) => `<text x="552" y="${456 + i * 24}" fill="${p.inkMuted}" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="17">${esc(l)}</text>`).join("")}
        <line x1="552" y1="532" x2="1194" y2="532" stroke="${p.border}" stroke-width="1"/>
        <text x="552" y="560" fill="${p.positive}" font-family="DejaVu Sans Mono, monospace" font-size="14" font-weight="700">$${tier.priceUsd.toLocaleString()} ONE-TIME · 75% COMMISSION ($${tier.commissionUsd.toLocaleString()} NET)</text>
      `;
      break;
    }

    case "split-contrast-versus": {
      const hLines = wrapText(beat.headline, 44, 1);
      const bTitle = wrapText(beat.beforeTitle, 32, 2);
      const aTitle = wrapText(beat.afterTitle, 32, 2);
      const showRightBright = beat.stage >= 1;
      bodySvg = `
        <text x="56" y="114" fill="${p.accentSoft}" font-family="DejaVu Sans Mono, monospace" font-size="14" font-weight="700">${esc(beat.kicker.toUpperCase())}</text>
        <text x="56" y="158" fill="${p.ink}" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="35" font-weight="700">${esc(hLines[0] || beat.headline)}</text>

        <!-- LEFT: Amateur Trap Panel -->
        <rect x="56" y="190" width="554" height="394" rx="16" fill="#210E14" stroke="${p.negative}" stroke-opacity="0.55" stroke-width="1.8"/>
        <rect x="82" y="216" width="168" height="28" rx="6" fill="#3D1420"/>
        <text x="96" y="235" fill="${p.negative}" font-family="DejaVu Sans Mono, monospace" font-size="12.5" font-weight="700">AMATEUR TRAP</text>
        ${bTitle.map((l, i) => `<text x="82" y="${282 + i * 32}" fill="#FFE4E6" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="24" font-weight="700">${esc(l)}</text>`).join("")}
        ${beat.beforePoints.slice(0, 3).map((pt, idx) => {
          const lines = wrapText(pt, 42, 2);
          const py = 360 + idx * 68;
          return `
            <circle cx="94" cy="${py - 5}" r="5" fill="${p.negative}"/>
            ${lines.map((ln, li) => `<text x="112" y="${py + li * 22}" fill="#FDA4AF" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="16.5">${esc(ln)}</text>`).join("")}`;
        }).join("")}

        <!-- CENTER VS MEDALLION -->
        <circle cx="640" cy="387" r="32" fill="${p.bg0}" stroke="${p.accent}" stroke-width="2.2"/>
        <text x="640" y="394" text-anchor="middle" fill="${p.accent}" font-family="DejaVu Sans Mono, monospace" font-size="18" font-weight="700">VS</text>

        <!-- RIGHT: Roseram Standard Panel (illuminates on stage >= 1) -->
        <rect x="670" y="190" width="554" height="394" rx="16" fill="${p.surface}" stroke="${showRightBright ? p.positive : p.border}" stroke-width="${showRightBright ? 2.4 : 1.5}" opacity="${showRightBright ? 1 : 0.72}"/>
        <rect x="696" y="216" width="224" height="28" rx="6" fill="${p.badgeBg}"/>
        <text x="710" y="235" fill="${p.positive}" font-family="DejaVu Sans Mono, monospace" font-size="12.5" font-weight="700">${esc(tier.name.toUpperCase())} OPERATOR</text>
        ${aTitle.map((l, i) => `<text x="696" y="${282 + i * 32}" fill="${p.ink}" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="24" font-weight="700">${esc(l)}</text>`).join("")}
        ${beat.afterPoints.slice(0, beat.stage === 0 ? 1 : beat.stage === 1 ? 2 : 3).map((pt, idx) => {
          const lines = wrapText(pt, 42, 2);
          const py = 360 + idx * 68;
          return `
            <rect x="696" y="${py - 14}" width="18" height="18" rx="4" fill="${p.positive}" opacity="0.22" stroke="${p.positive}" stroke-width="1.4"/>
            <text x="705" y="${py - 1}" text-anchor="middle" fill="${p.positive}" font-family="DejaVu Sans Mono, monospace" font-size="12" font-weight="700">✓</text>
            ${lines.map((ln, li) => `<text x="726" y="${py + li * 22}" fill="${p.ink}" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="16.5" font-weight="600">${esc(ln)}</text>`).join("")}`;
        }).join("")}
      `;
      break;
    }

    case "commission-growth-chart": {
      const hLines = wrapText(beat.headline, 44, 1);
      const bars = beat.metrics.slice(0, 4);
      const chartBaseY = 530;
      const chartMaxH = 270;
      bodySvg = `
        <text x="56" y="114" fill="${p.accentSoft}" font-family="DejaVu Sans Mono, monospace" font-size="14" font-weight="700">${esc(beat.kicker.toUpperCase())}</text>
        <text x="56" y="158" fill="${p.ink}" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="35" font-weight="700">${esc(hLines[0] || beat.headline)}</text>

        <!-- Left Animated Vertical Bar Chart -->
        <rect x="56" y="186" width="760" height="404" rx="16" fill="${p.surface}" stroke="${p.border}" stroke-width="1.5"/>
        ${[0, 1, 2, 3].map((g) => `<line x1="96" y1="${chartBaseY - g * 80}" x2="780" y2="${chartBaseY - g * 80}" stroke="${p.border}" stroke-opacity="0.45" stroke-dasharray="4 6"/>`).join("")}
        ${bars
          .map((m, idx) => {
            const bw = 112;
            const gap = (660 - bars.length * bw) / Math.max(1, bars.length + 1);
            const bx = Math.round(96 + gap + idx * (bw + gap));
            const animatedH = Math.max(26, Math.round((m.pct / 100) * chartMaxH * revealPct));
            const by = chartBaseY - animatedH;
            const fillCol = idx === bars.length - 1 ? p.accent : idx % 2 === 0 ? p.accentAlt : p.positive;
            return `
              <rect x="${bx}" y="${by}" width="${bw}" height="${animatedH}" rx="10" fill="${fillCol}" opacity="0.88"/>
              <text x="${bx + bw / 2}" y="${by - 12}" text-anchor="middle" fill="${p.ink}" font-family="DejaVu Sans Mono, monospace" font-size="17" font-weight="700">${esc(m.value)}</text>
              <text x="${bx + bw / 2}" y="${chartBaseY + 26}" text-anchor="middle" fill="${p.inkMuted}" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="13" font-weight="600">${esc(m.label.slice(0, 18))}</text>
            `;
          })
          .join("")}

        <!-- Right Unit Economics Callout Stack -->
        <rect x="844" y="186" width="384" height="404" rx="16" fill="${p.surfaceAlt}" stroke="${p.accent}" stroke-opacity="0.5" stroke-width="1.5"/>
        <text x="874" y="228" fill="${p.accent}" font-family="DejaVu Sans Mono, monospace" font-size="13.5" font-weight="700">75% NET ECONOMICS</text>
        <text x="874" y="280" fill="${p.ink}" font-family="DejaVu Sans Mono, monospace" font-size="42" font-weight="700">$${tier.commissionUsd.toLocaleString()}</text>
        <text x="874" y="310" fill="${p.inkMuted}" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="15.5">Per $${tier.priceUsd.toLocaleString()} ${esc(tier.shortName)} conversion</text>
        <line x1="874" y1="336" x2="1196" y2="336" stroke="${p.border}" stroke-width="1"/>
        ${bars.slice(0, 3).map((m, idx) => {
          const y = 374 + idx * 68;
          return `
            <text x="874" y="${y}" fill="${p.ink}" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="15" font-weight="700">${esc(m.label.slice(0, 30))}</text>
            <text x="874" y="${y + 22}" fill="${p.inkMuted}" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="13.5">${esc(m.note.slice(0, 42))}</text>
          `;
        }).join("")}
      `;
      break;
    }

    case "process-blueprint-flow": {
      const hLines = wrapText(beat.headline, 44, 1);
      const nodes = beat.steps.slice(0, 3);
      const activeNode = beat.stage;
      bodySvg = `
        <text x="56" y="114" fill="${p.accentSoft}" font-family="DejaVu Sans Mono, monospace" font-size="14" font-weight="700">${esc(beat.kicker.toUpperCase())}</text>
        <text x="56" y="158" fill="${p.ink}" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="35" font-weight="700">${esc(hLines[0] || beat.headline)}</text>

        <!-- Connecting Blueprint Arrows -->
        <line x1="410" y1="376" x2="458" y2="376" stroke="${p.accent}" stroke-width="3"/>
        <polygon points="458,368 474,376 458,384" fill="${p.accent}"/>
        <line x1="816" y1="376" x2="864" y2="376" stroke="${p.accent}" stroke-width="3"/>
        <polygon points="864,368 880,376 864,384" fill="${p.accent}"/>

        ${nodes
          .map((n, idx) => {
            const nx = 56 + idx * 408;
            const isHot = idx <= activeNode;
            const tLines = wrapText(n.title, 20, 2);
            const dLines = wrapText(n.detail, 28, 4);
            return `
              <rect x="${nx}" y="206" width="356" height="354" rx="18" fill="${isHot ? p.surfaceAlt : p.surface}" stroke="${idx === activeNode ? p.accent : p.border}" stroke-width="${idx === activeNode ? 2.6 : 1.4}"/>
              <rect x="${nx + 24}" y="232" width="116" height="28" rx="6" fill="${p.badgeBg}"/>
              <text x="${nx + 38}" y="251" fill="${p.accent}" font-family="DejaVu Sans Mono, monospace" font-size="12.5" font-weight="700">${esc(n.tag)}</text>
              <text x="${nx + 322}" y="254" text-anchor="end" fill="${p.accent}" opacity="0.45" font-family="DejaVu Sans Mono, monospace" font-size="26" font-weight="700">0${idx + 1}</text>
              ${tLines.map((l, li) => `<text x="${nx + 24}" y="${308 + li * 32}" fill="${p.ink}" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="24" font-weight="700">${esc(l)}</text>`).join("")}
              <line x1="${nx + 24}" y1="372" x2="${nx + 332}" y2="372" stroke="${p.border}" stroke-width="1"/>
              ${dLines.map((l, li) => `<text x="${nx + 24}" y="${406 + li * 27}" fill="${p.inkMuted}" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="17">${esc(l)}</text>`).join("")}
            `;
          })
          .join("")}
      `;
      break;
    }

    case "pullquote-spotlight": {
      const qLines = wrapText(beat.quoteText || beat.headline, 34, 4);
      const sub = wrapText(beat.subheadline, 66, 2);
      bodySvg = `
        <rect x="82" y="132" width="1116" height="446" rx="22" fill="${p.surface}" stroke="${p.accent}" stroke-opacity="0.55" stroke-width="2"/>
        <text x="128" y="236" fill="${p.accent}" opacity="0.28" font-family="Georgia, serif" font-size="140" font-weight="700">“</text>
        <text x="136" y="182" fill="${p.accentSoft}" font-family="DejaVu Sans Mono, monospace" font-size="14" font-weight="700" letter-spacing="1.4">${esc(beat.kicker.toUpperCase())} · CORE CONVICTION</text>
        ${qLines
          .map(
            (l, i) =>
              `<text x="136" y="${252 + i * 54}" fill="${i === 0 ? p.ink : i === qLines.length - 1 ? p.accent : p.ink}" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="40" font-weight="700">${esc(l)}</text>`
          )
          .join("")}
        <line x1="136" y1="478" x2="1144" y2="478" stroke="${p.border}" stroke-width="1.2"/>
        ${sub.map((l, i) => `<text x="136" y="${514 + i * 26}" fill="${p.inkMuted}" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="18">${esc(l)}</text>`).join("")}
        <text x="1144" y="534" text-anchor="end" fill="${p.accent}" font-family="DejaVu Sans Mono, monospace" font-size="14" font-weight="700">— ${beat.speaker.toUpperCase()} · ROSERAM ACADEMY</text>
      `;
      break;
    }

    case "live-script-terminal": {
      const hLines = wrapText(beat.headline, 44, 1);
      const pLines = wrapText(beat.promptText, 48, 7);
      const visiblePromptLines = beat.stage === 0 ? 3 : beat.stage === 1 ? 5 : pLines.length;
      const outItems = beat.outputItems.slice(0, beat.stage + 1);
      bodySvg = `
        <text x="56" y="114" fill="${p.accentSoft}" font-family="DejaVu Sans Mono, monospace" font-size="14" font-weight="700">${esc(beat.kicker.toUpperCase())}</text>
        <text x="56" y="158" fill="${p.ink}" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="35" font-weight="700">${esc(hLines[0] || beat.headline)}</text>

        <!-- Left Dark Terminal Window -->
        <rect x="56" y="190" width="676" height="394" rx="14" fill="#070B13" stroke="${p.border}" stroke-width="1.8"/>
        <rect x="56" y="190" width="676" height="38" rx="14" fill="#101726"/>
        <circle cx="82" cy="209" r="5.5" fill="#FB7185"/>
        <circle cx="100" cy="209" r="5.5" fill="#FBBF24"/>
        <circle cx="118" cy="209" r="5.5" fill="#34D399"/>
        <text x="144" y="214" fill="#94A3B8" font-family="DejaVu Sans Mono, monospace" font-size="12.5" font-weight="600">roseram.studio // ${esc(tier.shortName.toLowerCase())}-playbook.prompt</text>
        <text x="82" y="264" fill="${p.accent}" font-family="DejaVu Sans Mono, monospace" font-size="13.5" font-weight="700">&gt; EXECUTE WORKSPACE PROMPT</text>
        ${pLines.slice(0, visiblePromptLines).map((l, i) => `<text x="82" y="${302 + i * 32}" fill="#E2E8F0" font-family="DejaVu Sans Mono, monospace" font-size="17">${esc(l)}</text>`).join("")}
        <rect x="82" y="${302 + visiblePromptLines * 32 - 14}" width="10" height="20" fill="${p.accent}"/>

        <!-- Right Verified Output Panel -->
        <rect x="758" y="190" width="466" height="394" rx="14" fill="${p.surface}" stroke="${p.accent}" stroke-opacity="0.45" stroke-width="1.6"/>
        <text x="786" y="232" fill="${p.positive}" font-family="DejaVu Sans Mono, monospace" font-size="13.5" font-weight="700">VERIFIED DELIVERABLES</text>
        ${outItems.map((item, idx) => {
          const lines = wrapText(item, 35, 3);
          const y = 276 + idx * 96;
          return `
            <rect x="784" y="${y - 22}" width="414" height="80" rx="10" fill="${p.surfaceAlt}" stroke="${p.border}" stroke-width="1.2"/>
            <text x="804" y="${y + 4}" fill="${p.accent}" font-family="DejaVu Sans Mono, monospace" font-size="13" font-weight="700">0${idx + 1}</text>
            ${lines.map((ln, li) => `<text x="836" y="${y + 4 + li * 22}" fill="${p.ink}" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="15.5" font-weight="600">${esc(ln)}</text>`).join("")}`;
        }).join("")}
      `;
      break;
    }

    case "staircase-ascension-ladder": {
      const hLines = wrapText(beat.headline, 44, 1);
      bodySvg = `
        <text x="56" y="114" fill="${p.accentSoft}" font-family="DejaVu Sans Mono, monospace" font-size="14" font-weight="700">${esc(beat.kicker.toUpperCase())}</text>
        <text x="56" y="158" fill="${p.ink}" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="35" font-weight="700">${esc(hLines[0] || beat.headline)}</text>

        ${ROSERAM_SUITE_TIERS.map((t, idx) => {
          const isCur = t.id === episode.tierId;
          const stepW = 212;
          const sx = 64 + idx * 230;
          const sh = 128 + idx * 54;
          const sy = 576 - sh;
          const lit = isCur || idx <= beat.stage + 2;
          return `
            <rect x="${sx}" y="${sy}" width="${stepW}" height="${sh}" rx="12" fill="${isCur ? p.surfaceAlt : p.surface}" stroke="${isCur ? p.accent : p.border}" stroke-width="${isCur ? 2.8 : 1.3}" opacity="${lit ? 1 : 0.65}"/>
            <text x="${sx + 18}" y="${sy + 30}" fill="${isCur ? p.accent : p.inkMuted}" font-family="DejaVu Sans Mono, monospace" font-size="12" font-weight="700">${t.index} · ${t.level.toUpperCase()}</text>
            <text x="${sx + 18}" y="${sy + 62}" fill="${p.ink}" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="22" font-weight="700">${esc(t.shortName)}</text>
            <text x="${sx + 18}" y="${sy + 94}" fill="${p.accent}" font-family="DejaVu Sans Mono, monospace" font-size="22" font-weight="700">$${t.priceUsd.toLocaleString()}</text>
            <text x="${sx + 18}" y="${sy + 118}" fill="${p.positive}" font-family="DejaVu Sans Mono, monospace" font-size="13" font-weight="700">$${t.commissionUsd.toLocaleString()} (75%)</text>
          `;
        }).join("")}
      `;
      break;
    }

    case "scorecard-kpi-dashboard": {
      const hLines = wrapText(beat.headline, 44, 1);
      const kpis = beat.metrics.slice(0, 3);
      bodySvg = `
        <text x="56" y="114" fill="${p.accentSoft}" font-family="DejaVu Sans Mono, monospace" font-size="14" font-weight="700">${esc(beat.kicker.toUpperCase())}</text>
        <text x="56" y="158" fill="${p.ink}" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="35" font-weight="700">${esc(hLines[0] || beat.headline)}</text>

        ${kpis
          .map((m, idx) => {
            const cx = 56 + idx * 398;
            const r = 56;
            const circ = Math.round(2 * Math.PI * r);
            const filled = Math.round(circ * (m.pct / 100) * revealPct);
            const nLines = wrapText(m.note, 28, 3);
            return `
              <rect x="${cx}" y="196" width="372" height="384" rx="18" fill="${p.surface}" stroke="${idx === beat.stage ? p.accent : p.border}" stroke-width="${idx === beat.stage ? 2.4 : 1.4}"/>
              <circle cx="${cx + 186}" cy="294" r="${r}" fill="none" stroke="${p.surfaceAlt}" stroke-width="11"/>
              <circle cx="${cx + 186}" cy="294" r="${r}" fill="none" stroke="${idx === 2 ? p.positive : p.accent}" stroke-width="11" stroke-dasharray="${filled} ${circ}" stroke-linecap="round" transform="rotate(-90 ${cx + 186} 294)"/>
              <text x="${cx + 186}" y="302" text-anchor="middle" fill="${p.ink}" font-family="DejaVu Sans Mono, monospace" font-size="22" font-weight="700">${esc(m.value)}</text>
              <text x="${cx + 186}" y="394" text-anchor="middle" fill="${p.ink}" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="19" font-weight="700">${esc(m.label.slice(0, 26))}</text>
              ${nLines.map((ln, li) => `<text x="${cx + 186}" y="${432 + li * 25}" text-anchor="middle" fill="${p.inkMuted}" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="15.5">${esc(ln)}</text>`).join("")}
            `;
          })
          .join("")}
      `;
      break;
    }

    case "objection-reframe-matrix": {
      const hLines = wrapText(beat.headline, 44, 1);
      const cards = beat.objections.slice(0, 4);
      bodySvg = `
        <text x="56" y="114" fill="${p.accentSoft}" font-family="DejaVu Sans Mono, monospace" font-size="14" font-weight="700">${esc(beat.kicker.toUpperCase())} · OBJECTION CLINIC</text>
        <text x="56" y="158" fill="${p.ink}" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="35" font-weight="700">${esc(hLines[0] || beat.headline)}</text>

        ${cards
          .map((ob, idx) => {
            const col = idx % 2;
            const row = Math.floor(idx / 2);
            const x = 56 + col * 598;
            const y = 192 + row * 198;
            const hot = idx <= beat.stage + 1;
            const rLines = wrapText(ob.reframe, 44, 3);
            return `
              <rect x="${x}" y="${y}" width="572" height="178" rx="14" fill="${p.surface}" stroke="${hot ? p.accent : p.border}" stroke-width="${hot ? 2 : 1.2}" opacity="${hot ? 1 : 0.72}"/>
              <text x="${x + 24}" y="${y + 34}" fill="${p.negative}" font-family="DejaVu Sans Mono, monospace" font-size="13" font-weight="700">PUSHBACK: ${esc(ob.pushback.slice(0, 42))}</text>
              <line x1="${x + 24}" y1="${y + 50}" x2="${x + 548}" y2="${y + 50}" stroke="${p.border}" stroke-width="1"/>
              <text x="${x + 24}" y="${y + 76}" fill="${p.positive}" font-family="DejaVu Sans Mono, monospace" font-size="12" font-weight="700">EXECUTIVE REFRAME →</text>
              ${rLines.map((ln, li) => `<text x="${x + 24}" y="${y + 104 + li * 23}" fill="${p.ink}" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="16.5" font-weight="600">${esc(ln)}</text>`).join("")}
            `;
          })
          .join("")}
      `;
      break;
    }

    case "layered-pyramid-stack": {
      const hLines = wrapText(beat.headline, 44, 1);
      const layers = [
        { tag: "APEX LAYER", title: "Sovereign Wealth & High-Ticket Income", note: `$${tier.commissionUsd.toLocaleString()} net commissions compounding monthly` },
        { tag: "VOICE LAYER", title: "Unapologetic Communication & Proof", note: beat.afterPoints[0] || beat.subheadline },
        { tag: "SYSTEM LAYER", title: `${tier.name} Execution Architecture`, note: beat.steps[1]?.detail || beat.subheadline || beat.actionDrill },
        { tag: "BEDROCK", title: "Personal Discipline & Standards", note: beat.quoteText.slice(0, 74) },
      ];
      bodySvg = `
        <text x="56" y="114" fill="${p.accentSoft}" font-family="DejaVu Sans Mono, monospace" font-size="14" font-weight="700">${esc(beat.kicker.toUpperCase())}</text>
        <text x="56" y="158" fill="${p.ink}" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="35" font-weight="700">${esc(hLines[0] || beat.headline)}</text>

        ${layers
          .map((ly, idx) => {
            const inset = (3 - idx) * 62;
            const lw = 1168 - inset * 2;
            const lx = 56 + inset;
            const lyY = 194 + idx * 96;
            const active = 3 - idx <= beat.stage + 1;
            return `
              <rect x="${lx}" y="${lyY}" width="${lw}" height="80" rx="12" fill="${active ? p.surfaceAlt : p.surface}" stroke="${active ? p.accent : p.border}" stroke-width="${active ? 2 : 1.2}"/>
              <text x="${lx + 24}" y="${lyY + 32}" fill="${p.accent}" font-family="DejaVu Sans Mono, monospace" font-size="12.5" font-weight="700">${esc(ly.tag)}</text>
              <text x="${lx + 24}" y="${lyY + 60}" fill="${p.ink}" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="21" font-weight="700">${esc(ly.title)}</text>
              <text x="${lx + lw - 24}" y="${lyY + 46}" text-anchor="end" fill="${p.inkMuted}" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="14.5">${esc(ly.note.slice(0, 46))}</text>
            `;
          })
          .join("")}
      `;
      break;
    }

    case "execution-checklist-board": {
      const hLines = wrapText(beat.headline, 44, 1);
      const items = beat.steps.slice(0, 3);
      bodySvg = `
        <text x="56" y="114" fill="${p.accentSoft}" font-family="DejaVu Sans Mono, monospace" font-size="14" font-weight="700">${esc(beat.kicker.toUpperCase())} · FIELD CHECKLIST</text>
        <text x="56" y="158" fill="${p.ink}" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="35" font-weight="700">${esc(hLines[0] || beat.headline)}</text>

        ${items
          .map((it, idx) => {
            const checked = idx <= beat.stage;
            const y = 198 + idx * 126;
            const dLines = wrapText(it.detail, 76, 2);
            return `
              <rect x="56" y="${y}" width="1168" height="106" rx="14" fill="${checked ? p.surfaceAlt : p.surface}" stroke="${checked ? p.positive : p.border}" stroke-width="${checked ? 2.2 : 1.3}"/>
              <rect x="84" y="${y + 30}" width="44" height="44" rx="10" fill="${checked ? p.positive : p.badgeBg}" opacity="${checked ? 0.22 : 1}" stroke="${checked ? p.positive : p.accent}" stroke-width="2"/>
              <text x="106" y="${y + 59}" text-anchor="middle" fill="${checked ? p.positive : p.accent}" font-family="DejaVu Sans Mono, monospace" font-size="22" font-weight="700">${checked ? "✓" : `0${idx + 1}`}</text>
              <text x="150" y="${y + 42}" fill="${p.ink}" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="22" font-weight="700">${esc(it.title)}</text>
              ${dLines.map((ln, li) => `<text x="150" y="${y + 70 + li * 22}" fill="${p.inkMuted}" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="16">${esc(ln)}</text>`).join("")}
            `;
          })
          .join("")}
      `;
      break;
    }

    case "closing-action-manifesto":
    default: {
      const drillLines = wrapText(beat.actionDrill, 62, 3);
      const hLines = wrapText(beat.headline, 36, 2);
      bodySvg = `
        <!-- Editorial Corner Crop Marks -->
        <path d="M 64 148 L 64 114 L 98 114 M 1216 148 L 1216 114 L 1182 114 M 64 544 L 64 578 L 98 578 M 1216 544 L 1216 578 L 1182 578" fill="none" stroke="${p.accent}" stroke-width="2.4"/>

        <text x="640" y="164" text-anchor="middle" fill="${p.accent}" font-family="DejaVu Sans Mono, monospace" font-size="14.5" font-weight="700" letter-spacing="1.6">NON-NEGOTIABLE ACTION DRILL · ${esc(tier.name.toUpperCase())}</text>
        ${hLines.map((l, i) => `<text x="640" y="${224 + i * 50}" text-anchor="middle" fill="${p.ink}" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="40" font-weight="700">${esc(l)}</text>`).join("")}

        <rect x="136" y="314" width="1008" height="156" rx="16" fill="${p.surfaceAlt}" stroke="${p.accent}" stroke-width="2"/>
        ${drillLines.map((l, i) => `<text x="640" y="${366 + i * 32}" text-anchor="middle" fill="${p.ink}" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="22" font-weight="600">${esc(l)}</text>`).join("")}

        <text x="640" y="524" text-anchor="middle" fill="${p.positive}" font-family="DejaVu Sans Mono, monospace" font-size="15.5" font-weight="700">${esc(tier.productUrl.replace("https://", ""))}  ·  $${tier.priceUsd.toLocaleString()} ONE-TIME  ·  75% ELIGIBLE NET COMMISSION</text>
      `;
      break;
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="bgGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${p.bg0}"/>
      <stop offset="52%" stop-color="${p.bg1}"/>
      <stop offset="100%" stop-color="${p.bg2}"/>
    </linearGradient>
    <radialGradient id="glowGrad" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${p.accent}" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="${p.accent}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bgGrad)"/>
  <circle cx="${glowX}" cy="${glowY}" r="360" fill="url(#glowGrad)"/>
  ${renderBackgroundMotif(motif, p, phase, episode.number)}
  ${headerSvg}
  ${bodySvg}
  ${footerSvg}
</svg>`;
}

/**
 * Generates a rich, zero-duplicate sequence of 24 distinct macro beats × 3 progressive
 * animation sub-stages (= 72 unique evolving HD visual scenes per 60+ minute episode,
 * changing every ~45–55 seconds with zero repeated layouts back-to-back!).
 */
export function buildUniqueVisualStoryboard(
  episode: SuiteEpisode,
  totalDurationSec: number,
  moduleHeads?: Array<{
    beatLabel: string;
    kicker: string;
    headline: string;
    subheadline: string;
    statValue: string;
    statLabel: string;
    points: string[];
    captionSnippets?: string[];
  }>
): VisualSlideBeat[] {
  const tier =
    ROSERAM_SUITE_TIERS.find((t) => t.id === episode.tierId) ?? ROSERAM_SUITE_TIERS[0];

  const baseScenes = episode.scenes;

  const defaultObjections: Array<{ pushback: string; reframe: string }> = [
    {
      pushback: `"$${tier.priceUsd.toLocaleString()} feels steep right now."`,
      reframe: `Compare a one-time $${tier.priceUsd.toLocaleString()} skill asset against another 12 months stuck at the same income ceiling.`,
    },
    {
      pushback: `"Anyone can build apps with AI now."`,
      reframe: `Exactly — tools got cheap. Becoming the disciplined operator who communicates and sells real value is priceless.`,
    },
    {
      pushback: `"I don't have a huge audience yet."`,
      reframe: `100 qualified buyers with real urgency crush 100,000 passive scrollers. Qualified demand beats vanity reach.`,
    },
    {
      pushback: `"I need more time to think about it."`,
      reframe: `Isolate the single unanswered question calmly — leaders make clear decisions once the math and fit are obvious.`,
    },
  ];

  // Rotate objection emphasis uniquely per episode
  const epObjections = defaultObjections.map(
    (_, i) => defaultObjections[(i + episode.number) % defaultObjections.length]
  );

  const defaultDialogueLines = episode.dialogue.map((d) =>
    d.text
      .replace(/<[^>]+>/g, "")
      .replace(/\|[^|]+\|/g, "")
      .replace(/\s+/g, " ")
      .trim()
  );

  const fmtMoney = (n: number) =>
    n % 1 === 0
      ? `$${n.toLocaleString("en-US")}`
      : `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const chapterDecks: Array<{
    theme: string;
    headline: string;
    subheadline: string;
    beforeTitle: string;
    beforePoints: string[];
    afterTitle: string;
    afterPoints: string[];
    steps: Array<{ tag: string; title: string; detail: string }>;
    quote: string;
  }> = [
    {
      theme: "Cold Open · Identity First",
      headline: episode.title,
      subheadline: episode.hook,
      beforeTitle: "Thinks a shiny AI prompt replaces character",
      beforePoints: [
        "Launches 10 half-finished projects and finishes zero",
        "Hides behind tools to avoid talking to real buyers",
        "Expects passive cash before earning personal trust",
      ],
      afterTitle: `${tier.name} Identity-First Builder`,
      afterPoints: [
        "Builds the discipline worthy of high-ticket income first",
        "Shows up daily with undeniable proof and calm conviction",
        `Earns ${fmtMoney(tier.commissionUsd)} per ${tier.shortName} sale at 75% net`,
      ],
      steps: [
        { tag: "01 · AUDIT", title: "Strip Out Excuses", detail: "Eliminate passive scrolling and half-measures." },
        { tag: "02 · CRAFT", title: "Master Value Language", detail: "Translate software outcomes into clear ROI." },
        { tag: "03 · COLLECT", title: "Command 75% Margin", detail: `Turn ${tier.name} clarity into recurring revenue.` },
      ],
      quote: episode.coreTruth,
    },
    {
      theme: "Amateur Trap vs Operator Standard",
      headline: "Why 95% Stay Broke With Better Tools",
      subheadline: "Software got effortless — personal reliability became the real scarcity.",
      beforeTitle: "Waits for motivation and discounts their worth",
      beforePoints: [
        "Drops prices the second a prospect hesitates",
        "Consumes tutorials for 6 hours instead of shipping",
        "Blames algorithms for zero outbound conversations",
      ],
      afterTitle: "Unshakeable High-Ticket Operator",
      afterPoints: [
        "Protects standards and frames value with zero apology",
        "Publishes proof artifacts before noon every single day",
        "Treats silence and dry weeks as conditioning reps",
      ],
      steps: [
        { tag: "01 · MINDSET", title: "Kill Amateur Habits", detail: "Stop acting like a hobbyist expecting pro pay." },
        { tag: "02 · PROOF", title: "Document Real Wins", detail: "Show live breakdowns buyers can verify fast." },
        { tag: "03 · FRAME", title: "Lead the Conversation", detail: "Guide buyers with executive authority." },
      ],
      quote: "Anyone can generate an app in five minutes — almost nobody builds the person worthy of closing a deal.",
    },
    {
      theme: "Core Execution Architecture",
      headline: `${tier.shortName} Architecture That Moves Money`,
      subheadline: `How ${tier.name} converts clarity, proof, and conviction into consistent decisions.`,
      beforeTitle: "Random posts with zero commercial structure",
      beforePoints: [
        "Posts generic tips that attract broke spectators",
        "Has no clear bridge from content to an offer",
        "Confuses vanity likes with qualified buyer intent",
      ],
      afterTitle: "Intentional Revenue Architecture",
      afterPoints: [
        "Every piece of media solves one expensive bottleneck",
        "Directs qualified decision-makers to clear next steps",
        `Anchors ${fmtMoney(tier.priceUsd)} value against 12-month cost of inaction`,
      ],
      steps: [
        { tag: "01 · SIGNAL", title: "Publish High-Intent Hooks", detail: "Call out the exact buyer problem bluntly." },
        { tag: "02 · BRIDGE", title: "Demonstrate the Engine", detail: "Walk through real systems, not empty hype." },
        { tag: "03 · OFFER", title: `Position ${tier.shortName}`, detail: `${fmtMoney(tier.priceUsd)} one-time asset with 75% commission.` },
      ],
      quote: "Systems beat moods every single morning of the year.",
    },
    {
      theme: "High-Ticket Buyer Psychology",
      headline: "Inside the Serious Buyer's Decision Brain",
      subheadline: "Why leaders happily invest $100 to $3,000 when certainty replaces noise.",
      beforeTitle: "Begs for attention with needy pitch energy",
      beforePoints: [
        "Over-explains features nobody asked about",
        "Sounds desperate when stating the investment",
        "Tries to convince skeptics who never buy anything",
      ],
      afterTitle: "Calm Diagnostic Executive Framing",
      afterPoints: [
        "Diagnoses the bottleneck like a trusted surgeon",
        "States price cleanly and lets the math breathe",
        "Disqualifies tire-kickers to protect energy and status",
      ],
      steps: [
        { tag: "01 · DIAGNOSE", title: "Quantify the Leak", detail: "Put real dollars on staying stuck another year." },
        { tag: "02 · CLARIFY", title: "Show the Mechanism", detail: "Make the path simple, concrete, and believable." },
        { tag: "03 · INVITE", title: "Ask Cleanly", detail: "High-status leaders invite — amateurs chase." },
      ],
      quote: "Premium buyers never look for the cheapest voice; they look for the clearest leader.",
    },
    {
      theme: "Live Script & Workspace Lab",
      headline: "Word-for-Word Value Communication Lab",
      subheadline: "Deploy high-conviction messaging inside your Roseram studio today.",
      beforeTitle: "Copies robotic AI clichés buyers scroll past",
      beforePoints: [
        "Opens with 'In today's fast-paced digital world...'",
        "Sounds indistinguishable from 10,000 generic feeds",
        "Zero personal conviction or sharp point of view",
      ],
      afterTitle: "Sharp Personality-Driven Authority Copy",
      afterPoints: [
        "Opens with a polarizing truth buyers immediately feel",
        "Backs every claim with clear math and real stories",
        "Closes with one unmistakable action step",
      ],
      steps: [
        { tag: "01 · HOOK", title: "Lead With Truth", detail: "Challenge the comfortable excuse in line one." },
        { tag: "02 · PROOF", title: "Show the Math", detail: `Illustrate ${fmtMoney(tier.commissionUsd)} net margin clearly.` },
        { tag: "03 · CTA", title: "Direct the Move", detail: `Point cleanly to ${tier.productUrl.replace("https://", "")}.` },
      ],
      quote: "Boring copy is invisible — sharp conviction commands attention on sight.",
    },
    {
      theme: "75% Commission Economics",
      headline: `The ${fmtMoney(tier.commissionUsd)} Net Commission Multiplier`,
      subheadline: `Exact unit math for ${tier.name} (${fmtMoney(tier.priceUsd)} one-time · 75% eligible net).`,
      beforeTitle: "Trades hours for tiny 5% affiliate pennies",
      beforePoints: [
        "Needs 500 desperate clicks to earn one grocery run",
        "Burns out chasing viral luck instead of real margin",
        "Never stacks multi-tier customer lifetime value",
      ],
      afterTitle: "High-Margin 75% Commission Engine",
      afterPoints: [
        `Collects ${fmtMoney(tier.commissionUsd)} eligible net per ${tier.shortName} decision`,
        "Ascends satisfied buyers from $25 Spark up to $3,000 Apex",
        "Turns small qualified audiences into serious monthly cashflow",
      ],
      steps: [
        { tag: "01 · BASELINE", title: "First 5 Decisions", detail: `${fmtMoney(tier.commissionUsd * 5)} monthly proof of concept.` },
        { tag: "02 · MOMENTUM", title: "Scale to 10/Month", detail: `${fmtMoney(tier.commissionUsd * 10)} consistent monthly run-rate.` },
        { tag: "03 · ASCEND", title: "Stack Higher Tiers", detail: "One buyer ascending Spark → Apex = $3,468.75 net." },
      ],
      quote: "High-margin math rewards depth of trust, not volume of noise.",
    },
    {
      theme: "5-Tier Suite Ascension Ladder",
      headline: "Spark $25 to Apex $3,000 Ascension Path",
      subheadline: "Meet every buyer where they stand — then guide them upward through proof.",
      beforeTitle: "Sells one disconnected product with no journey",
      beforePoints: [
        "Starts over from zero after every single transaction",
        "Leaves loyal customers with nowhere higher to grow",
        "Ignores executive buyers ready for $1,000–$3,000 depth",
      ],
      afterTitle: "Integrated 5-Tier Roseram Ecosystem",
      afterPoints: [
        "Spark ($25) & Neural ($100) build unstoppable momentum",
        "Agentic ($500) & Hyper ($1,000) build real scale systems",
        "Apex ($3,000) delivers $2,250 net per executive leader",
      ],
      steps: [
        { tag: "01 · ENTRY", title: "Spark & Neural", detail: "Build foundation, writing voice, and SEO reach." },
        { tag: "02 · SCALE", title: "Agentic & Hyper", detail: "Ship real apps and engineer qualified demand." },
        { tag: "03 · LEAD", title: "Apex Sovereign", detail: "Lead portfolios with executive governance." },
      ],
      quote: "Great ecosystems earn trust at $25 and compound it all the way to $3,000.",
    },
    {
      theme: "Executive Scorecard & KPIs",
      headline: "Metrics That Matter vs Vanity Noise",
      subheadline: "Measure output, conversations, and conversion — ignore applause.",
      beforeTitle: "Obsesses over views while pipeline stays empty",
      beforePoints: [
        "Refreshes likes 40 times a day with zero offers made",
        "Tracks nothing in writing so weak weeks repeat",
        "Confuses feeling busy with producing revenue",
      ],
      afterTitle: "Daily Operator KPI Dashboard",
      afterPoints: [
        "Tracks published proof assets every single week",
        "Measures qualified buyer conversations and follow-ups",
        "Reviews conversion ratio every Sunday without ego",
      ],
      steps: [
        { tag: "01 · OUTPUT", title: "Ship Daily Proof", detail: "Non-negotiable cadence beats sporadic sprints." },
        { tag: "02 · PIPELINE", title: "Start Real Dialogues", detail: "Engage qualified prospects with helpful clarity." },
        { tag: "03 · REVIEW", title: "Compound Weekly", detail: "Double down on what directly moves revenue." },
      ],
      quote: "What gets measured with honesty gets mastered with speed.",
    },
    {
      theme: "Live Objection Destruction",
      headline: "Handling Pushback With Ice-Cold Composure",
      subheadline: "Turn 'too expensive' and 'not ready' into calm clarity.",
      beforeTitle: "Gets defensive or caves the moment friction hits",
      beforePoints: [
        "Argues emotionally with skeptical prospects",
        "Apologizes for charging premium prices",
        "Ghosts prospects after a single hesitant reply",
      ],
      afterTitle: "Unflappable High-Status Objection Clinic",
      afterPoints: [
        "Welcomes honest questions as buying signals",
        "Reframes cost against the steeper price of inaction",
        "Leaves every prospect respecting your leadership",
      ],
      steps: [
        { tag: "01 · PAUSE", title: "Never Flinch", detail: "Calm silence signals total belief in the product." },
        { tag: "02 · ISOLATE", title: "Find the Real Doubt", detail: "Separate polite stalls from genuine fit questions." },
        { tag: "03 · REFRAME", title: "Anchor to Outcome", detail: "Compare one-time investment to 12-month upside." },
      ],
      quote: "Objections are rarely rejections — they are requests for stronger certainty.",
    },
    {
      theme: "Daily Self-Mastery Stack",
      headline: "Forging the Person Worthy of Real Wealth",
      subheadline: "Your calendar, body, focus, and follow-through set your income ceiling.",
      beforeTitle: "Lets mood, sleep, and distractions dictate output",
      beforePoints: [
        "Starts the morning reactive on social feeds",
        "Breaks small promises to themselves every afternoon",
        "Wonders why buyers do not sense strong leadership",
      ],
      afterTitle: "Sovereign Morning & Energy Standards",
      afterPoints: [
        "Protects the first 90 minutes for revenue-creating work",
        "Keeps every private commitment to build real self-trust",
        "Brings unmistakable physical energy to every recording",
      ],
      steps: [
        { tag: "01 · ENERGY", title: "Own the First Hour", detail: "Train your body and focus before opening messages." },
        { tag: "02 · DEEP WORK", title: "Create Before Consuming", detail: "Ship your core asset before noon daily." },
        { tag: "03 · INTEGRITY", title: "Keep Every Promise", detail: "Self-respect is the engine of sales conviction." },
      ],
      quote: "You cannot project certainty to a $3,000 buyer if you break promises to yourself at 7 AM.",
    },
    {
      theme: "Consistency Under Pressure",
      headline: "Winning the Quiet Weeks Nobody Applauds",
      subheadline: "Amateurs quit in week three; operators compound through month twelve.",
      beforeTitle: "Abandons the plan during the first slow week",
      beforePoints: [
        "Switches niches every 14 days chasing instant dopamine",
        "Lets anonymous critics shake their public voice",
        "Resets compounding back to zero over and over",
      ],
      afterTitle: "Relentless Compounding Discipline",
      afterPoints: [
        "Stays locked on one clear message for 90+ days",
        "Treats quiet weeks as invisible equity accumulation",
        "Outlasts 99% of loud overnight hype merchants",
      ],
      steps: [
        { tag: "01 · LOCK IN", title: "Commit for 90 Days", detail: "Refuse to pivot before the flywheel spins." },
        { tag: "02 · IGNORE", title: "Mute Cheap Critics", detail: "Never take advice from spectators on the sidelines." },
        { tag: "03 · STACK", title: "Compound Assets", detail: "Every lesson and article sells while you sleep." },
      ],
      quote: "Boring consistency in private produces explosive results in public.",
    },
    {
      theme: "Proof Over Empty Hype",
      headline: "Demonstrating Real Value Beats Loud Promises",
      subheadline: "Show working craft, honest math, and genuine care — watch skepticism melt.",
      beforeTitle: "Makes fake income claims that repel smart buyers",
      beforePoints: [
        "Relies on flashy screenshots with zero substance",
        "Attracts low-trust refund hunters instead of builders",
        "Destroys long-term brand equity for quick clicks",
      ],
      afterTitle: "Transparent Proof-First Authority",
      afterPoints: [
        "Walks buyers through real frameworks step by step",
        "States 75% eligible net terms cleanly and honestly",
        "Builds a reputation buyers gladly refer to peers",
      ],
      steps: [
        { tag: "01 · SHOW", title: "Demo Real Craft", detail: "Let buyers see the quality with their own eyes." },
        { tag: "02 · PROVE", title: "Explain the Why", detail: "Teach the underlying logic behind every move." },
        { tag: "03 · EARN", title: "Compound Referrals", detail: "Integrity turns customers into advocates." },
      ],
      quote: "Hype gets a glance; real proof closes the deal and earns the referral.",
    },
    {
      theme: "Qualified Demand & Distribution",
      headline: "Attracting Decision-Makers Not Passive Scrollers",
      subheadline: "Precision positioning beats viral vanity every single quarter.",
      beforeTitle: "Chases viral trends unrelated to the offer",
      beforePoints: [
        "Gets 50,000 views from people who will never buy",
        "Dilutes brand authority with cheap clickbait",
        "Struggles to convert attention into real income",
      ],
      afterTitle: "High-Intent Demand Matrix",
      afterPoints: [
        "Targets search queries and buyer pain points directly",
        "Builds evergreen SEO + video assets that work 24/7",
        "Converts a lean, loyal audience into high-ticket revenue",
      ],
      steps: [
        { tag: "01 · TARGET", title: "Speak to Buyers", detail: "Write for ambitious builders ready to invest." },
        { tag: "02 · INDEX", title: "Build Evergreen SEO", detail: "Own intent-rich topics across search and video." },
        { tag: "03 · CAPTURE", title: "Own Your Audience", detail: "Move attention into direct owned channels." },
      ],
      quote: "100 qualified decision-makers beat 100,000 distracted spectators every day of the week.",
    },
    {
      theme: "High-Conviction Delivery Standards",
      headline: "Over-Delivering So Buyers Ascend Naturally",
      subheadline: "The easiest high-ticket sale is a delighted customer ready for the next level.",
      beforeTitle: "Disappears the second the checkout clears",
      beforePoints: [
        "Leaves buyers confused about their first win",
        "Never follows up to celebrate real milestones",
        "Misses 80% of natural tier-ascension revenue",
      ],
      afterTitle: "White-Glove Operator Onboarding",
      afterPoints: [
        "Guides every buyer to a fast, tangible 48-hour win",
        "Checks in with clear next-tier strategic roadmaps",
        "Turns satisfied members into lifelong brand evangelists",
      ],
      steps: [
        { tag: "01 · QUICK WIN", title: "48-Hour Momentum", detail: "Give every buyer an immediate visible breakthrough." },
        { tag: "02 · SUPPORT", title: "Lead With Care", detail: "Answer questions clearly and raise their ambition." },
        { tag: "03 · NEXT STEP", title: "Map the Upgrade", detail: "Show clearly when the next Roseram tier makes sense." },
      ],
      quote: "Excellence after the sale is the greatest marketing engine on earth.",
    },
    {
      theme: "Capital & Portfolio Thinking",
      headline: "Reinvesting Commissions Into Long-Term Freedom",
      subheadline: "Think like an owner building durable equity, not a spender chasing status.",
      beforeTitle: "Blows early commissions on hollow flexing",
      beforePoints: [
        "Upgrades lifestyle before stabilizing cashflow",
        "Neglects distribution assets and skill compounding",
        "Stays one slow month away from panic",
      ],
      afterTitle: "Sovereign Capital & Asset Allocation",
      afterPoints: [
        "Reinvests early wins into better media, SEO, and tools",
        "Builds multi-month runway for calm executive decisions",
        "Compounds skills, brand, and audience simultaneously",
      ],
      steps: [
        { tag: "01 · PROTECT", title: "Build Real Runway", detail: "Financial calm sharpens every sales conversation." },
        { tag: "02 · REINVEST", title: "Upgrade Your Stack", detail: "Fund production quality, reach, and mentorship." },
        { tag: "03 · COMPOUND", title: "Own Durable Equity", detail: "Turn commissions into a sovereign life." },
      ],
      quote: "Amateurs spend to look rich; operators reinvest to become untouchable.",
    },
    {
      theme: "Executive Leadership Presence",
      headline: "Speaking With Unapologetic Room-Commanding Authority",
      subheadline: "Tone, pacing, and conviction communicate more than any slide deck.",
      beforeTitle: "Mumbles timidly and hedges every sentence",
      beforePoints: [
        "Uses weak filler like 'maybe', 'just', and 'hopefully'",
        "Sounds bored or monotone on camera and audio",
        "Asks permission instead of leading the room",
      ],
      afterTitle: "Magnetic Executive Vocal Presence",
      afterPoints: [
        "Delivers crisp, energetic, unmistakable vocal punch",
        "States bold truths clearly and owns every pause",
        "Makes listeners feel energized and ready to act",
      ],
      steps: [
        { tag: "01 · ENERGY", title: "Raise Vocal Projection", detail: "Bring 20% more conviction than feels comfortable." },
        { tag: "02 · CLARITY", title: "Cut Weak Qualifiers", detail: "Speak in direct, concrete, active sentences." },
        { tag: "03 · COMMAND", title: "Own the Pause", detail: "Let your strongest points land with weight." },
      ],
      quote: "Your audience will never rise above the conviction in your own voice.",
    },
    {
      theme: "30-Day Operator Audit",
      headline: "Auditing Your Next 30 Days for Real Revenue",
      subheadline: "Replace vague wishes with daily scoreboard execution.",
      beforeTitle: "Sets giant annual goals with zero weekly cadence",
      beforePoints: [
        "Leaves the calendar blank and hopes to 'find time'",
        "Never reviews bottlenecks at the end of the week",
        "Repeats the same stagnant month twelve times",
      ],
      afterTitle: "Locked-In 30-Day Execution Sprint",
      afterPoints: [
        "Blocks daily 90-minute creation & outreach windows",
        "Ships 30 days of proof assets without skipping a beat",
        "Tracks every conversation toward tangible monthly cash",
      ],
      steps: [
        { tag: "WEEK 1", title: "Foundation & Positioning", detail: "Nail your message, assets, and core offer links." },
        { tag: "WEEK 2–3", title: "Daily Proof & Pipeline", detail: "Publish relentlessly and open buyer dialogues." },
        { tag: "WEEK 4", title: "Close & Compound", detail: "Follow up cleanly and scale top-performing angles." },
      ],
      quote: "Thirty days of ruthless execution beats three years of polite planning.",
    },
    {
      theme: "90-Day Revenue Flywheel",
      headline: "Building Unstoppable 90-Day Online Momentum",
      subheadline: "Watch content, authority, and commissions reinforce each other automatically.",
      beforeTitle: "Treats every week like an isolated grind",
      beforePoints: [
        "Creates disposable content that dies in 24 hours",
        "Has no follow-up system for warm interested buyers",
        "Burns energy without building compounding leverage",
      ],
      afterTitle: "Self-Reinforcing Roseram Flywheel",
      afterPoints: [
        "Every lesson feeds SEO, social clips, and buyer trust",
        "Warm prospects return ready to invest at higher tiers",
        "Momentum accelerates quarter after quarter",
      ],
      steps: [
        { tag: "MONTH 1", title: "Ignite the Engine", detail: "Establish voice, cadence, and early wins." },
        { tag: "MONTH 2", title: "Optimize Conversion", detail: "Refine hooks, demos, and objection handling." },
        { tag: "MONTH 3", title: "Scale & Ascend", detail: "Stack higher tiers across Spark through Apex." },
      ],
      quote: "Build assets once with craft — get paid on their authority for years.",
    },
    {
      theme: "Final Sovereign Action Manifesto",
      headline: `Execute ${tier.name} Today — Zero Excuses`,
      subheadline: episode.actionDrill,
      beforeTitle: "Closes the video and changes nothing tonight",
      beforePoints: [
        "Feels inspired for 20 minutes then goes back to old habits",
        "Waits for 'perfect timing' that never arrives",
        "Watches others claim the income they dreamed about",
      ],
      afterTitle: "Immediate 24-Hour Action Taker",
      afterPoints: [
        "Executes the field drill within the next 60 minutes",
        "Publishes proof publicly before going to sleep tonight",
        `Commits fully to mastering ${tier.name} and ascending`,
      ],
      steps: [
        { tag: "NOW", title: "Complete the Field Drill", detail: episode.actionDrill },
        { tag: "TODAY", title: "Run the Studio Prompt", detail: "Deploy your custom messaging asset immediately." },
        { tag: "ALWAYS", title: "Never Lower Standards", detail: "Become the person worthy of the business you want." },
      ],
      quote: "Information without execution is entertainment. Move today.",
    },
  ];

  const macroCount = Math.max(18, Math.min(20, moduleHeads?.length ? moduleHeads.length * 2 : 19));
  const layouts = getUniqueLayoutSequenceForEpisode(episode.number, macroCount);
  const beats: VisualSlideBeat[] = [];
  const totalSubBeats = macroCount * 3;
  const subDur = totalDurationSec / totalSubBeats;

  for (let m = 0; m < macroCount; m++) {
    const layout = layouts[m];
    const deck =
      m === 0
        ? chapterDecks[0]
        : m === macroCount - 1
          ? chapterDecks[chapterDecks.length - 1]
          : chapterDecks[1 + ((m - 1 + episode.number * 3) % (chapterDecks.length - 2))];
    const srcMod = moduleHeads?.[Math.floor((m / macroCount) * moduleHeads.length)];
    const srcScene = baseScenes[m % baseScenes.length];

    const chapTitle = srcMod?.beatLabel || deck.theme;
    const headline =
      m === 0
        ? episode.title
        : m === macroCount - 1
          ? deck.headline
          : (srcMod?.headline && srcMod.headline.length <= 44 ? srcMod.headline : deck.headline);

    const subheadline =
      m === 0
        ? episode.hook
        : srcMod?.subheadline || deck.subheadline;

    const scaleMult = (m % 4) + 1;
    const metrics = [
      {
        label: `${tier.shortName} × ${2 * scaleMult}/mo`,
        value: fmtMoney(tier.commissionUsd * 2 * scaleMult),
        pct: 36 + ((m * 7) % 18),
        note: `Steady baseline at ${fmtMoney(tier.commissionUsd)} per sale`,
      },
      {
        label: `${tier.shortName} × ${5 * scaleMult}/mo`,
        value: fmtMoney(tier.commissionUsd * 5 * scaleMult),
        pct: 66 + ((m * 5) % 16),
        note: "Consistent proof content + clean follow-up",
      },
      {
        label: `${tier.shortName} × ${10 * scaleMult}/mo`,
        value: fmtMoney(tier.commissionUsd * 10 * scaleMult),
        pct: 94,
        note: "Full authority + 5-tier buyer ascension",
      },
      {
        label: "Full 5-Tier LTV",
        value: "$3,468.75",
        pct: 100,
        note: "One buyer ascending Spark → Apex",
      },
    ];

    for (let stage = 0; stage < 3; stage++) {
      const globalIdx = m * 3 + stage;
      const speaker: "Marcus" | "Devon" =
        (globalIdx + episode.number) % 2 === 0 ? "Marcus" : "Devon";
      const snippetSource =
        srcMod?.captionSnippets?.[stage] ||
        (stage === 0
          ? deck.quote
          : stage === 1
            ? deck.afterPoints[0]
            : defaultDialogueLines[(globalIdx + episode.number) % defaultDialogueLines.length] ||
              deck.subheadline);

      beats.push({
        beatIndex: globalIdx,
        totalBeats: totalSubBeats,
        layout,
        stage: stage as 0 | 1 | 2,
        speaker,
        chapterLabel: `${String(m + 1).padStart(2, "0")}/${macroCount} · ${chapTitle}`,
        kicker: `${tier.name} · LESSON ${String(episode.number).padStart(2, "0")} · ${chapTitle}`,
        headline,
        subheadline,
        statValue:
          m === 0
            ? `${fmtMoney(tier.commissionUsd)} NET`
            : srcMod?.statValue || `${fmtMoney(tier.commissionUsd * (m % 3 + 2))} / MO`,
        statLabel:
          m === 0
            ? `${tier.level} · ${tier.subtitle}`
            : srcMod?.statLabel || deck.subheadline,
        quoteText: stage === 0 ? deck.quote : stage === 1 ? episode.coreTruth : deck.afterPoints[0],
        beforeTitle: deck.beforeTitle,
        beforePoints: deck.beforePoints,
        afterTitle: deck.afterTitle,
        afterPoints: deck.afterPoints,
        steps: deck.steps,
        metrics,
        objections: epObjections,
        promptText: srcScene.promptText || episode.prompt,
        outputItems: deck.afterPoints,
        actionDrill: episode.actionDrill,
        captionLine: snippetSource.length > 94 ? `${snippetSource.slice(0, 91).trimEnd()}…` : snippetSource,
        timeSec: Math.round(globalIdx * subDur),
        totalDurationSec,
      });
    }
  }

  return beats;
}
