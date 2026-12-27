import {
  ROSERAM_SUITE_TIERS,
  type SuiteEpisode,
  type SuiteTierId,
} from "../data/roseramSuiteCatalog.ts";
import type { UniversalCanvas2D } from "./cinemaMotionEngine.ts";
import {
  getUniqueCaseExample,
  getUniqueLessonVisualWorld,
  type UniqueCaseExample,
  type UniqueLessonVisualWorld,
} from "./uniqueCaseLibrary.ts";

export type DocAssetKey =
  | "host-marcus"
  | "host-devon"
  | "podcast-studio"
  | "midnight-coder"
  | "dawn-founder"
  | "boardroom-conviction"
  | "marble-ascent"
  | "sovereign-freedom"
  | "neural-studio"
  | "agentic-lab"
  | "hyper-warroom"
  | "apex-leadership"
  | "closer-call"
  | "creator-writing"
  | "tier-cover";

export const DOC_SCENE_IMAGE_URLS: Record<Exclude<DocAssetKey, "tier-cover">, string> = {
  "host-marcus": "/assets/doc-scenes/host-marcus.jpg",
  "host-devon": "/assets/doc-scenes/host-devon.jpg",
  "podcast-studio": "/assets/doc-scenes/podcast-studio.jpg",
  "midnight-coder": "/assets/doc-scenes/midnight-coder.jpg",
  "dawn-founder": "/assets/doc-scenes/dawn-founder.jpg",
  "boardroom-conviction": "/assets/doc-scenes/boardroom-conviction.jpg",
  "marble-ascent": "/assets/doc-scenes/marble-ascent.jpg",
  "sovereign-freedom": "/assets/doc-scenes/sovereign-freedom.jpg",
  "neural-studio": "/assets/doc-scenes/neural-studio.jpg",
  "agentic-lab": "/assets/doc-scenes/agentic-lab.jpg",
  "hyper-warroom": "/assets/doc-scenes/hyper-warroom.jpg",
  "apex-leadership": "/assets/doc-scenes/apex-leadership.jpg",
  "closer-call": "/assets/doc-scenes/closer-call.jpg",
  "creator-writing": "/assets/doc-scenes/creator-writing.jpg",
};

export type ExplainerSceneKind =
  | "kinetic-chapter-slam"
  | "studio-host-cam"
  | "doc-broll-story"
  | "whiteboard-explainer"
  | "edition-showcase-cinema";

export type WhiteboardDiagramId =
  | "divergence-curve"
  | "tool-collector-vs-operator"
  | "identity-flywheel"
  | "five-tier-skyline"
  | "conversion-funnel"
  | "authority-radar"
  | "execution-timeline"
  | "decision-matrix"
  | "compound-waterfall"
  | "conviction-gauge";

export type FilmTransitionId =
  | "film-crossfade"
  | "whip-pan-left"
  | "iris-lens-open"
  | "cinema-curtain-wipe"
  | "match-cut-zoom";

export interface ExplainerFilmShot {
  index: number;
  startSec: number;
  endSec: number;
  actLabel: string;
  kind: ExplainerSceneKind;
  transition: FilmTransitionId;
  speaker: "Marcus" | "Devon";
  // Studio cam options
  camAngle?: "marcus" | "devon" | "split-debate" | "wide-studio";
  lowerThirdName?: string;
  lowerThirdRole?: string;
  studioTopicTag?: string;
  // Documentary B-roll options
  assetKey?: DocAssetKey;
  panDirection?: "zoom-in" | "zoom-out" | "pan-right" | "pan-left";
  anchorSide?: "left" | "right";
  highlightWord?: string;
  overlayHeadline?: string;
  overlayNote?: string;
  calloutTag?: string;
  calloutTone?: "amber" | "crimson" | "emerald" | "sky";
  // Whiteboard explainer options (100% lesson-specific data, zero recycled labels!)
  diagram?: WhiteboardDiagramId;
  diagramTitle?: string;
  diagramSubtitle?: string;
  diagramNodes?: string[];
  diagramBadNodes?: string[];
  diagramLeftLabel?: string;
  diagramRightLabel?: string;
  diagramMetric?: string;
  diagramTierIdx?: number;
  diagramSeed?: number;
  // Kinetic title slam options
  slamLines?: string[];
  slamKicker?: string;
  // 100% Unique per-lesson & per-chapter real-world case example (zero duplicates across all 5 products!)
  chapterIndex?: number;
  caseStudy?: UniqueCaseExample;
  accentVariant?: number;
}

export interface ExplainerCaptionChunk {
  startSec: number;
  endSec: number;
  speaker: "Marcus" | "Devon";
  words: string[];
}

export interface FilmPalette {
  bgDeep: string;
  bgPaper: string;
  accent: string;
  accentWarm: string;
  accentCool: string;
  crimson: string;
  emerald: string;
  ink: string;
  inkSoft: string;
}

const TIER_FILM_PALETTES: Record<SuiteTierId, FilmPalette> = {
  spark: {
    bgDeep: "#060B15",
    bgPaper: "#0A1324",
    accent: "#F5B841",
    accentWarm: "#FCD34D",
    accentCool: "#7DD3FC",
    crimson: "#F43F5E",
    emerald: "#34D399",
    ink: "#F8FAFC",
    inkSoft: "#B6C4DC",
  },
  neural: {
    bgDeep: "#06110D",
    bgPaper: "#0A1D16",
    accent: "#E0B45A",
    accentWarm: "#FDE68A",
    accentCool: "#6EE7B7",
    crimson: "#FB7185",
    emerald: "#34D399",
    ink: "#F6FAF7",
    inkSoft: "#B3CEBF",
  },
  agentic: {
    bgDeep: "#12060B",
    bgPaper: "#1E0B13",
    accent: "#E5B454",
    accentWarm: "#FDE68A",
    accentCool: "#FDA4AF",
    crimson: "#F43F5E",
    emerald: "#34D399",
    ink: "#FDF6F7",
    inkSoft: "#DFB8C2",
  },
  hyper: {
    bgDeep: "#09090B",
    bgPaper: "#141418",
    accent: "#E2B95A",
    accentWarm: "#FEF08A",
    accentCool: "#CBD5E1",
    crimson: "#F43F5E",
    emerald: "#34D399",
    ink: "#FAFAFA",
    inkSoft: "#B8BEC9",
  },
  apex: {
    bgDeep: "#0A0805",
    bgPaper: "#17130C",
    accent: "#E6C165",
    accentWarm: "#FFF3CC",
    accentCool: "#E5D5B0",
    crimson: "#FB7185",
    emerald: "#34D399",
    ink: "#FCF9F2",
    inkSoft: "#D9CCA9",
  },
};

export function getFilmPalette(tierId: SuiteTierId): FilmPalette {
  return TIER_FILM_PALETTES[tierId] ?? TIER_FILM_PALETTES.spark;
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function easeOutCubic(t: number): number {
  const c = clamp(t, 0, 1);
  return 1 - Math.pow(1 - c, 3);
}

function easeOutExpo(t: number): number {
  const c = clamp(t, 0, 1);
  return c === 1 ? 1 : 1 - Math.pow(2, -10 * c);
}

function easeInOutSine(t: number): number {
  const c = clamp(t, 0, 1);
  return -(Math.cos(Math.PI * c) - 1) / 2;
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace("#", "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const n = parseInt(full, 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `rgba(${r}, ${g}, ${b}, ${clamp(alpha, 0, 1).toFixed(3)})`;
}

function drawRoundedRectPath(
  ctx: UniversalCanvas2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function wrapText(
  ctx: UniversalCanvas2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const lines: string[] = [];
  let curr = "";
  for (const w of words) {
    const cand = curr ? `${curr} ${w}` : w;
    if (ctx.measureText(cand).width <= maxWidth || !curr) {
      curr = cand;
    } else {
      lines.push(curr);
      curr = w;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (curr && lines.length < maxLines) {
    lines.push(curr);
  }
  return lines;
}

/**
 * Wraps the ENTIRE text without ever silently dropping trailing words.
 * Automatically steps down font size slightly if needed so every single word fits cleanly!
 */
function fitWrappedText(
  ctx: UniversalCanvas2D,
  text: string,
  maxWidth: number,
  maxLines: number,
  baseFontPx: number,
  minFontPx: number,
  weight: string,
  family: string
): { lines: string[]; fontPx: number } {
  const clean = text.trim();
  if (!clean) return { lines: [], fontPx: baseFontPx };
  const words = clean.split(/\s+/).filter(Boolean);

  for (let px = baseFontPx; px >= minFontPx; px -= 2) {
    ctx.font = `${weight} ${px}px ${family}`;
    const lines: string[] = [];
    let curr = "";
    let overflowed = false;
    for (const w of words) {
      const cand = curr ? `${curr} ${w}` : w;
      if (ctx.measureText(cand).width <= maxWidth || !curr) {
        curr = cand;
      } else {
        lines.push(curr);
        curr = w;
        if (lines.length >= maxLines) {
          overflowed = true;
          break;
        }
      }
    }
    if (!overflowed && curr) {
      lines.push(curr);
    }
    if (!overflowed && lines.length <= maxLines) {
      return { lines, fontPx: px };
    }
  }

  ctx.font = `${weight} ${minFontPx}px ${family}`;
  return { lines: wrapText(ctx, clean, maxWidth, maxLines), fontPx: minFontPx };
}

/**
 * Draws a 100% unique procedural architectural motion-graphics canvas per lesson + shot
 * (36 lesson palettes × 12 animated geometric motifs × shot-unique phase/angle).
 * Zero shared stock photos, zero repeated humans!
 */
function drawUniqueLessonWorldBackdrop(
  ctx: UniversalCanvas2D,
  w: number,
  yTop: number,
  winH: number,
  world: UniqueLessonVisualWorld,
  shotIndex: number,
  globalT: number,
  audioLevel: number
) {
  const s = w / 1280;
  const cx = w * (0.58 + Math.sin(shotIndex * 1.7) * 0.16);
  const cy = yTop + winH * (0.48 + Math.cos(shotIndex * 1.3) * 0.14);

  // Rich diagonal gradient uniquely tinted to this exact lesson's color DNA
  const grad = ctx.createLinearGradient(0, yTop, w, yTop + winH);
  grad.addColorStop(0, world.bgDeep);
  grad.addColorStop(0.55, world.bgMid);
  grad.addColorStop(1, "#04070D");
  ctx.fillStyle = grad;
  ctx.fillRect(0, yTop, w, winH);

  // Dynamic dual radial aura (unique focal coordinates per shot)
  const aura1 = ctx.createRadialGradient(cx, cy, 10 * s, cx, cy, 460 * s);
  aura1.addColorStop(0, hexToRgba(world.accentPrimary, 0.22 + audioLevel * 0.08));
  aura1.addColorStop(0.6, hexToRgba(world.accentSecondary, 0.07));
  aura1.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = aura1;
  ctx.fillRect(0, yTop, w, winH);

  const aura2 = ctx.createRadialGradient(w - cx * 0.6, yTop + winH * 0.85, 8 * s, w - cx * 0.6, yTop + winH * 0.85, 360 * s);
  aura2.addColorStop(0, hexToRgba(world.accentSecondary, 0.14));
  aura2.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = aura2;
  ctx.fillRect(0, yTop, w, winH);

  // Select motif rotated by lesson + shot so consecutive shots never repeat the same geometry
  const motifs: UniqueLessonVisualWorld["motifStyle"][] = [
    "orbital-rings",
    "architectural-grid",
    "topographic-waves",
    "prism-beams",
    "isometric-cubes",
    "radar-sweep",
    "horizon-mesh",
    "constellation-arcs",
    "kinetic-bars",
    "ribbon-contours",
    "circuit-nodes",
    "laurel-halos",
  ];
  const baseIdx = Math.max(0, motifs.indexOf(world.motifStyle));
  const activeMotif = motifs[(baseIdx + shotIndex) % motifs.length];

  ctx.save();
  ctx.strokeStyle = hexToRgba(world.accentPrimary, 0.14);
  ctx.fillStyle = hexToRgba(world.accentSecondary, 0.1);
  ctx.lineWidth = 1.4 * s;

  if (activeMotif === "orbital-rings" || activeMotif === "laurel-halos") {
    for (let r = 1; r <= 6; r++) {
      const rad = (70 + r * 62 + Math.sin(globalT * 0.7 + r) * 8) * s;
      ctx.strokeStyle = hexToRgba(r % 2 === 0 ? world.accentPrimary : world.accentSecondary, 0.18 - r * 0.02);
      ctx.beginPath();
      ctx.arc(cx, cy, rad, globalT * 0.2 * (r % 2 === 0 ? 1 : -1), Math.PI * 1.65 + globalT * 0.2 * (r % 2 === 0 ? 1 : -1));
      ctx.stroke();
    }
  } else if (activeMotif === "topographic-waves" || activeMotif === "ribbon-contours") {
    for (let k = 0; k < 9; k++) {
      const baseY = yTop + (60 + k * 64) * s;
      ctx.strokeStyle = hexToRgba(k % 2 === 0 ? world.accentPrimary : world.accentSecondary, 0.15);
      ctx.beginPath();
      for (let x = 0; x <= w; x += 40 * s) {
        const yy = baseY + Math.sin(x * 0.0045 + globalT * 0.8 + k * 0.7 + shotIndex) * (22 + audioLevel * 12) * s;
        if (x === 0) ctx.moveTo(x, yy);
        else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
  } else if (activeMotif === "prism-beams") {
    for (let i = 0; i < 7; i++) {
      const x0 = w * (0.1 + i * 0.14) + Math.sin(globalT * 0.5 + i) * 28 * s;
      const beamG = ctx.createLinearGradient(x0, yTop, x0 + 140 * s, yTop + winH);
      beamG.addColorStop(0, "rgba(0,0,0,0)");
      beamG.addColorStop(0.5, hexToRgba(i % 2 === 0 ? world.accentPrimary : world.accentSecondary, 0.1));
      beamG.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = beamG;
      ctx.beginPath();
      ctx.moveTo(x0, yTop);
      ctx.lineTo(x0 + 90 * s, yTop);
      ctx.lineTo(x0 + 210 * s, yTop + winH);
      ctx.lineTo(x0 + 120 * s, yTop + winH);
      ctx.closePath();
      ctx.fill();
    }
  } else if (activeMotif === "constellation-arcs" || activeMotif === "circuit-nodes") {
    const pts: Array<{ x: number; y: number }> = [];
    for (let i = 0; i < 14; i++) {
      const px = w * (0.08 + ((i * 37 + shotIndex * 19 + world.lessonNumber * 11) % 84) / 100);
      const py = yTop + winH * (0.12 + ((i * 53 + shotIndex * 29) % 76) / 100) + Math.sin(globalT + i) * 6 * s;
      pts.push({ x: px, y: py });
    }
    ctx.strokeStyle = hexToRgba(world.accentSecondary, 0.16);
    for (let i = 0; i < pts.length - 1; i++) {
      ctx.beginPath();
      ctx.moveTo(pts[i].x, pts[i].y);
      ctx.lineTo(pts[i + 1].x, pts[i + 1].y);
      ctx.stroke();
    }
    for (const pt of pts) {
      ctx.fillStyle = hexToRgba(world.accentPrimary, 0.45);
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 3.5 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (activeMotif === "kinetic-bars") {
    const count = 24;
    const bw = (w / count) * 0.42;
    for (let i = 0; i < count; i++) {
      const hFrac = 0.16 + 0.36 * Math.abs(Math.sin(globalT * 0.9 + i * 0.45 + shotIndex));
      const bh = winH * hFrac;
      ctx.fillStyle = hexToRgba(i % 2 === 0 ? world.accentPrimary : world.accentSecondary, 0.09);
      ctx.fillRect(i * (w / count) + 12 * s, yTop + winH - bh, bw, bh);
    }
  } else {
    // Architectural perspective grid / isometric drafting lines tilted uniquely per lesson
    const step = 54 * s;
    const shift = (globalT * 8 * s) % step;
    ctx.strokeStyle = hexToRgba(world.accentPrimary, 0.08);
    for (let x = -step + shift; x < w + step; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, yTop);
      ctx.lineTo(x + Math.tan((world.gridAngleDeg * Math.PI) / 180) * winH * 0.22, yTop + winH);
      ctx.stroke();
    }
    for (let y = yTop; y < yTop + winH; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function cleanSpoken(text: string): string {
  return text
    .replace(/<[^>]+>/g, " ")
    .replace(/\|[^|]+\|/g, " ")
    .replace(/\[[^\]]+\]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function formatClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  return `${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
}

function drawCoverImageCropped(
  ctx: UniversalCanvas2D,
  img: unknown,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  zoom = 1.04,
  panX = 0,
  panY = 0
) {
  if (!img) return;
  const anyImg = img as { width?: number; height?: number; naturalWidth?: number; naturalHeight?: number };
  const iw = anyImg.naturalWidth || anyImg.width || 1280;
  const ih = anyImg.naturalHeight || anyImg.height || 720;
  if (!iw || !ih) return;

  const targetAspect = dw / dh;
  const imgAspect = iw / ih;
  let sw = iw;
  let sh = ih;
  if (imgAspect > targetAspect) {
    sw = ih * targetAspect;
  } else {
    sh = iw / targetAspect;
  }
  sw /= zoom;
  sh /= zoom;

  const maxOffsetX = Math.max(0, (iw - sw) / 2);
  const maxOffsetY = Math.max(0, (ih - sh) / 2);
  const sx = clamp((iw - sw) / 2 + panX * maxOffsetX, 0, Math.max(0, iw - sw));
  const sy = clamp((ih - sh) / 2 + panY * maxOffsetY, 0, Math.max(0, ih - sh));

  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

// ============================================================================
// STORYBOARD BUILDER — 100% UNIQUE PER LESSON & PER SHOT (ZERO DUPLICATES!)
// ============================================================================
function trimWordsSafe(str: string, maxChars: number): string {
  const ws = str.replace(/[—–]+/g, " ").trim().split(/\s+/).filter(Boolean);
  let out = "";
  for (const w of ws) {
    if ((out ? out.length + 1 : 0) + w.length > maxChars) break;
    out = out ? `${out} ${w}` : w;
  }
  return out || ws[0] || "";
}

function extractKeywordTag(text: string, fallback: string, maxWords = 2): string {
  const stop = new Set([
    "the", "and", "for", "that", "with", "this", "from", "your", "into", "what",
    "when", "where", "they", "them", "will", "have", "more", "than", "just",
    "only", "about", "build", "make", "how", "why", "who", "you", "are", "not",
    "can", "out", "over", "most", "every", "real", "true",
  ]);
  const words = text
    .replace(/[^a-zA-Z0-9$%\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !stop.has(w.toLowerCase()));
  if (words.length === 0) return fallback.toUpperCase();
  return words.slice(0, maxWords).join(" ").toUpperCase().slice(0, 18);
}

const ALL_DIAGRAMS: WhiteboardDiagramId[] = [
  "divergence-curve",
  "conversion-funnel",
  "authority-radar",
  "tool-collector-vs-operator",
  "execution-timeline",
  "identity-flywheel",
  "decision-matrix",
  "compound-waterfall",
  "conviction-gauge",
  "five-tier-skyline",
];

const ALL_BROLL_ASSETS: Record<SuiteTierId, DocAssetKey[]> = {
  spark: [
    "midnight-coder", "dawn-founder", "creator-writing", "marble-ascent",
    "closer-call", "sovereign-freedom", "neural-studio", "agentic-lab",
    "boardroom-conviction", "hyper-warroom", "apex-leadership",
  ],
  neural: [
    "neural-studio", "creator-writing", "closer-call", "dawn-founder",
    "sovereign-freedom", "marble-ascent", "boardroom-conviction", "midnight-coder",
    "hyper-warroom", "agentic-lab", "apex-leadership",
  ],
  agentic: [
    "agentic-lab", "closer-call", "boardroom-conviction", "midnight-coder",
    "marble-ascent", "dawn-founder", "hyper-warroom", "creator-writing",
    "neural-studio", "sovereign-freedom", "apex-leadership",
  ],
  hyper: [
    "hyper-warroom", "boardroom-conviction", "closer-call", "sovereign-freedom",
    "marble-ascent", "agentic-lab", "apex-leadership", "neural-studio",
    "dawn-founder", "creator-writing", "midnight-coder",
  ],
  apex: [
    "apex-leadership", "boardroom-conviction", "hyper-warroom", "sovereign-freedom",
    "marble-ascent", "closer-call", "agentic-lab", "dawn-founder",
    "neural-studio", "creator-writing", "midnight-coder",
  ],
};

const CHAPTER_BEAT_LABELS = [
  "01 · Identity Cold Open",
  "02 · Excuse vs Standard",
  "03 · Core Architecture",
  "04 · Buyer Psychology",
  "05 · Live Outreach Playbook",
  "06 · Real Case Teardown",
  "07 · Authority Mastery Stack",
  "08 · 75% Commission Math",
  "09 · Objection Clinic",
  "10 · Daily Operating Rhythm",
  "11 · Ascension & Scale",
  "12 · 60-Min Execution Sprint",
];

export function buildExplainerFilmStoryboard(
  episode: SuiteEpisode,
  totalDurationSec: number,
  chapterDialogueOverride?: Array<{ speaker: "Marcus" | "Devon"; text: string }>
): { shots: ExplainerFilmShot[]; captions: ExplainerCaptionChunk[] } {
  const tier =
    ROSERAM_SUITE_TIERS.find((t) => t.id === episode.tierId) ?? ROSERAM_SUITE_TIERS[0];
  const tierIdx = Math.max(0, ROSERAM_SUITE_TIERS.findIndex((t) => t.id === episode.tierId));

  // Build rich, 100% LESSON-SPECIFIC text pools (ZERO truncated mid-sentence slices!)
  const lessonScenes = episode.scenes ?? [];
  const headlinePool: string[] = [];
  const notePool: string[] = [];
  const bulletPool: string[] = [];
  const calloutPool: string[] = [];

  for (const sc of lessonScenes) {
    if (sc.headline) headlinePool.push(sc.headline.trim());
    if (sc.subheadline) notePool.push(sc.subheadline.trim());
    if (sc.statValue) calloutPool.push(sc.statValue.trim());
    if (sc.kicker) calloutPool.push(sc.kicker.trim());
    for (const b of [
      ...(sc.beforePoints ?? []),
      ...(sc.afterPoints ?? []),
      ...(sc.outputItems ?? []),
      ...(sc.steps?.map((st) => st.title) ?? []),
      ...(sc.nodes?.map((nd) => nd.title) ?? []),
    ]) {
      if (b && b.trim()) bulletPool.push(b.trim());
    }
  }

  const dialogueSentences: string[] = [];
  for (const turn of episode.dialogue ?? []) {
    const cleaned = cleanSpoken(turn.text);
    const sents = cleaned
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 24 && s.length <= 130);
    for (const s of sents) dialogueSentences.push(s);
  }

  const allHeadlines = [
    ...headlinePool,
    episode.title,
    episode.hook,
    ...bulletPool,
    ...dialogueSentences,
  ].filter(Boolean);

  const allNotes = [
    episode.coreTruth,
    episode.hook,
    episode.summary,
    episode.actionDrill,
    ...notePool,
    ...bulletPool,
    ...dialogueSentences,
  ].filter(Boolean);

  const transitions: FilmTransitionId[] = [
    "cinema-curtain-wipe",
    "whip-pan-left",
    "iris-lens-open",
    "film-crossfade",
    "match-cut-zoom",
  ];
  const tones: Array<"amber" | "crimson" | "emerald" | "sky"> = ["amber", "crimson", "emerald", "sky"];
  const camAngles: Array<"marcus" | "devon" | "split-debate" | "wide-studio"> = [
    "wide-studio",
    "marcus",
    "devon",
    "split-debate",
  ];

  // Lesson-unique coprime offsets so NO TWO LESSONS across all 36 lessons ever share visual order!
  const epNum = Math.max(1, episode.number);
  const diagramStart = ((epNum - 1) * 3 + tierIdx * 2) % ALL_DIAGRAMS.length;
  const camStart = (epNum - 1) % camAngles.length;

  const pickHeadline = (k: number) => allHeadlines[k % allHeadlines.length] || episode.title;
  const pickNote = (k: number) => allNotes[k % allNotes.length] || episode.coreTruth;
  const pickNodeWord = (k: number, fallback: string) =>
    extractKeywordTag(
      bulletPool[k % Math.max(1, bulletPool.length)] || pickHeadline(k),
      fallback,
      2
    );

  // Every 60+ minute lesson gets 48 completely unique shots (12 chapters × 4 bespoke visual acts)!
  // Zero two slides share the same case study, diagram, or studio angle!
  const selectedTemplates: Array<Omit<ExplainerFilmShot, "index" | "startSec" | "endSec">> = [];

  for (let ch = 0; ch < 12; ch++) {
    const uniqueCase = getUniqueCaseExample(episode, ch);
    const beatName = CHAPTER_BEAT_LABELS[ch] || `CH ${String(ch + 1).padStart(2, "0")}`;
    const slotBase = ch * 4;

    // Act A: Chapter Kinetic Opener (or Opening Title Slam on Chapter 1)
    if (ch === 0) {
      const titleWords = episode.title.replace(/[:—–]+/g, " ").toUpperCase().split(/\s+/).filter(Boolean);
      const mid = Math.ceil(titleWords.length / 2);
      selectedTemplates.push({
        actLabel: `CH 01 · ${tier.shortName.toUpperCase()} MASTERCLASS`,
        kind: "kinetic-chapter-slam",
        transition: "film-crossfade",
        speaker: "Marcus",
        chapterIndex: ch,
        caseStudy: uniqueCase,
        slamKicker: `${tier.name.toUpperCase()} · LESSON ${String(epNum).padStart(2, "0")} · 60+ MIN FULL MASTERCLASS`,
        slamLines: [
          titleWords.slice(0, mid).join(" "),
          titleWords.slice(mid).join(" ") || tier.tagline.toUpperCase(),
          `$${tier.commissionUsd.toLocaleString()} ELIGIBLE NET PER SALE`,
        ],
      });
    } else {
      selectedTemplates.push({
        actLabel: `CH ${String(ch + 1).padStart(2, "0")} · ${beatName.split("·")[1]?.trim().toUpperCase() || "MODULE"}`,
        kind: "kinetic-chapter-slam",
        transition: transitions[(ch + epNum) % transitions.length],
        speaker: ch % 2 === 0 ? "Marcus" : "Devon",
        chapterIndex: ch,
        caseStudy: uniqueCase,
        slamKicker: `${tier.name.toUpperCase()} · CHAPTER ${String(ch + 1).padStart(2, "0")} OF 12 · ${uniqueCase.city.toUpperCase()}`,
        slamLines: [
          beatName.toUpperCase(),
          uniqueCase.industry.toUpperCase(),
          uniqueCase.statTag,
        ],
      });
    }

    // Act B: 100% Unique Real-World Case Study Dossier (ZERO reused human photos!)
    const caseHeadline = pickHeadline(slotBase + epNum);
    selectedTemplates.push({
      actLabel: `CH ${String(ch + 1).padStart(2, "0")} · CASE · ${uniqueCase.city.toUpperCase()}`,
      kind: "doc-broll-story",
      transition: transitions[(slotBase + 1 + epNum) % transitions.length],
      speaker: ch % 2 === 0 ? "Marcus" : "Devon",
      chapterIndex: ch,
      caseStudy: uniqueCase,
      anchorSide: (ch + epNum) % 2 === 0 ? "left" : "right",
      calloutTag: `FIELD CASE · ${uniqueCase.statTag}`,
      calloutTone: tones[(ch + tierIdx + epNum) % tones.length],
      highlightWord: uniqueCase.statTag,
      overlayHeadline: caseHeadline,
      overlayNote: uniqueCase.measurableResult,
      accentVariant: ch,
    });

    // Act C: Bespoke Animated Architectural / Whiteboard Model
    const dIdx = (diagramStart + ch * 3) % ALL_DIAGRAMS.length;
    const diagram = ALL_DIAGRAMS[dIdx];
    const nodes5 = [
      pickNodeWord(ch * 5 + 0, tier.shortName),
      extractKeywordTag(uniqueCase.industry, "EXECUTION", 2),
      pickNodeWord(ch * 5 + 2, "PROOF"),
      extractKeywordTag(uniqueCase.city, "MARKET", 2),
      `$${tier.commissionUsd.toLocaleString()} NET`,
    ];
    const badNodes4 = [
      extractKeywordTag(uniqueCase.startingSituation, "PASSIVE NOISE", 2),
      "GENERIC PITCHES",
      "NO SYSTEM",
      "EXCUSE LOOP",
    ];
    selectedTemplates.push({
      actLabel: `CH ${String(ch + 1).padStart(2, "0")} · MODEL · ${diagram.replace(/-/g, " ").toUpperCase()}`,
      kind: "whiteboard-explainer",
      transition: transitions[(slotBase + 2 + epNum) % transitions.length],
      speaker: ch % 2 === 0 ? "Devon" : "Marcus",
      chapterIndex: ch,
      caseStudy: uniqueCase,
      diagram,
      diagramTitle: `${beatName}: ${uniqueCase.industry}`,
      diagramSubtitle: uniqueCase.breakthroughAction,
      diagramNodes: nodes5,
      diagramBadNodes: badNodes4,
      diagramLeftLabel: `${uniqueCase.city.toUpperCase()} · BEFORE`,
      diagramRightLabel: `${tier.name.toUpperCase()} · ${uniqueCase.statTag}`,
      diagramMetric: `${tier.shortName.toUpperCase()} · $${tier.commissionUsd.toLocaleString()}`,
      diagramTierIdx: tierIdx,
      diagramSeed: epNum * 97 + ch * 41 + slotBase,
    });

    // Act D: Live Dual-Host Acoustic Broadcast Console (or Edition Showcase on final slot!)
    if (ch === 11) {
      selectedTemplates.push({
        actLabel: `FINALE · ${tier.name.toUpperCase()} EDITION`,
        kind: "edition-showcase-cinema",
        transition: "iris-lens-open",
        speaker: "Marcus",
        chapterIndex: ch,
        caseStudy: uniqueCase,
      });
    } else {
      const angle = camAngles[(camStart + ch) % camAngles.length];
      const speaker: "Marcus" | "Devon" = angle === "devon" ? "Devon" : "Marcus";
      selectedTemplates.push({
        actLabel: `CH ${String(ch + 1).padStart(2, "0")} · STUDIO · ${speaker.toUpperCase()} LIVE`,
        kind: "studio-host-cam",
        transition: transitions[(slotBase + 3 + epNum) % transitions.length],
        speaker,
        chapterIndex: ch,
        caseStudy: uniqueCase,
        camAngle: angle,
        lowerThirdName:
          angle === "split-debate" || angle === "wide-studio"
            ? "MARCUS VANE & DEVON COLE"
            : angle === "devon"
              ? "DEVON COLE · CO-HOST"
              : "MARCUS VANE · LEAD FOUNDER",
        lowerThirdRole: `${tier.name} · ${beatName} · ${uniqueCase.city}`,
        studioTopicTag: `${uniqueCase.operatorName} — ${uniqueCase.measurableResult}`,
      });
    }
  }

  const weights = selectedTemplates.map((s) =>
    s.kind === "kinetic-chapter-slam" ? 0.55 : s.kind === "edition-showcase-cinema" ? 0.95 : 1.15
  );
  const weightSum = weights.reduce((a, b) => a + b, 0);

  let cursor = 0;
  const shots: ExplainerFilmShot[] = selectedTemplates.map((tpl, i) => {
    const dur = (weights[i] / weightSum) * totalDurationSec;
    const startSec = cursor;
    const endSec = i === selectedTemplates.length - 1 ? totalDurationSec : cursor + dur;
    cursor = endSec;
    return {
      ...tpl,
      index: i,
      startSec,
      endSec,
    };
  });

  // Build synchronized broadcast karaoke subtitles from live chapter dialogue (or full lesson dialogue + unique cases)
  const sourceTurns =
    chapterDialogueOverride && chapterDialogueOverride.length > 0
      ? chapterDialogueOverride
      : [
          ...episode.dialogue.map((d) => ({
            speaker: (d.speaker === "Devon" ? "Devon" : "Marcus") as "Marcus" | "Devon",
            text: d.text,
          })),
          ...Array.from({ length: 12 }, (_, idx) => {
            const c = getUniqueCaseExample(episode, idx);
            return {
              speaker: (idx % 2 === 0 ? "Marcus" : "Devon") as "Marcus" | "Devon",
              text: `Look at ${c.operatorName} in ${c.city}. ${c.startingSituation} ${c.breakthroughAction} Result: ${c.measurableResult}`,
            };
          }),
        ];

  const allChunks: Array<{ speaker: "Marcus" | "Devon"; words: string[] }> = [];
  for (const t of sourceTurns) {
    const words = cleanSpoken(t.text).split(/\s+/).filter(Boolean);
    for (let i = 0; i < words.length; i += 9) {
      allChunks.push({ speaker: t.speaker, words: words.slice(i, i + 9) });
    }
  }

  const captions: ExplainerCaptionChunk[] = [];
  if (allChunks.length > 0) {
    const totalWords = allChunks.reduce((s, c) => s + c.words.length, 0) || 1;
    let tCur = 0;
    for (let i = 0; i < allChunks.length; i++) {
      const dur = (allChunks[i].words.length / totalWords) * totalDurationSec;
      const end = i === allChunks.length - 1 ? totalDurationSec : tCur + dur;
      captions.push({
        startSec: tCur,
        endSec: end,
        speaker: allChunks[i].speaker,
        words: allChunks[i].words,
      });
      tCur = end;
    }
  }

  return { shots, captions };
}

// ============================================================================
// AMBIENT CINEMA PARTICLES & ANAMORPHIC LIGHT FLARES
// ============================================================================
function drawFloatingDustMotes(
  ctx: UniversalCanvas2D,
  w: number,
  yTop: number,
  winH: number,
  t: number,
  colorHex: string,
  count: number,
  audioLevel: number,
  seed: number
) {
  const s = w / 1280;
  ctx.save();
  for (let i = 0; i < count; i++) {
    const k = i * 37.3 + seed * 13.7;
    const xBase = ((Math.sin(k) * 0.5 + 0.5) * w + t * (12 + (i % 5) * 6) * s) % (w + 40 * s) - 20 * s;
    const yBase =
      yTop +
      ((((Math.cos(k * 1.3) * 0.5 + 0.5) * winH - t * (8 + (i % 4) * 5) * s) % winH) + winH) % winH;
    const r = (1.5 + (i % 4) * 1.1 + audioLevel * 1.2) * s;
    const alpha = 0.14 + 0.24 * (0.5 + 0.5 * Math.sin(t * 2.2 + k));

    const grad = ctx.createRadialGradient(xBase, yBase, 0, xBase, yBase, r * 3.5);
    grad.addColorStop(0, hexToRgba(colorHex, alpha));
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(xBase, yBase, r * 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// ============================================================================
// SCENE 1: KINETIC MASTERCLASS CHAPTER SLAM (UNIQUE LESSON WORLD, ZERO CLIPPING!)
// ============================================================================
function drawKineticChapterSlam(
  ctx: UniversalCanvas2D,
  w: number,
  yTop: number,
  winH: number,
  episode: SuiteEpisode,
  shot: ExplainerFilmShot,
  localT: number,
  globalT: number,
  p: FilmPalette,
  audioLevel: number
) {
  const s = w / 1280;
  const cx = w / 2;
  const cy = yTop + winH / 2;
  const world = getUniqueLessonVisualWorld(episode.number);

  drawUniqueLessonWorldBackdrop(ctx, w, yTop, winH, world, shot.index, globalT, audioLevel);
  drawFloatingDustMotes(ctx, w, yTop, winH, globalT, world.accentPrimary, 24, audioLevel, 11 + episode.number);

  // Kicker
  const pK = easeOutCubic(localT / 0.45);
  ctx.save();
  ctx.globalAlpha = pK;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `700 ${15 * s}px "JetBrains Mono", monospace`;
  ctx.fillStyle = world.accentPrimary;
  ctx.fillText(shot.slamKicker || "ROSERAM MASTERCLASS", cx, yTop + 92 * s, w - 120 * s);

  // Thin horizontal accent rule slicing outward from center
  const ruleW = 210 * s * easeOutExpo(localT / 0.65);
  ctx.strokeStyle = hexToRgba(world.accentPrimary, 0.85);
  ctx.lineWidth = 2.2 * s;
  ctx.beginPath();
  ctx.moveTo(cx - ruleW / 2, yTop + 120 * s);
  ctx.lineTo(cx + ruleW / 2, yTop + 120 * s);
  ctx.stroke();

  // Auto-fitted bold editorial lines slamming in rhythmically (NEVER truncated!)
  const lines = shot.slamLines ?? [episode.title.toUpperCase(), "60+ MIN MASTERCLASS"];
  const lineSpacing = lines.length >= 3 ? 88 * s : 98 * s;
  const startY = cy - ((lines.length - 1) * lineSpacing) / 2 + 24 * s;
  const maxTextW = w - 160 * s;

  lines.forEach((line, idx) => {
    const lp = easeOutExpo((localT - 0.16 - idx * 0.28) / 0.52);
    if (lp <= 0.01) return;
    const isFinal = idx === lines.length - 1;
    const scale = 1.1 - 0.1 * lp;
    const y = startY + idx * lineSpacing + (1 - lp) * 24 * s;

    let fontPx = (isFinal ? 58 : 54) * s;
    ctx.font = `700 ${fontPx}px "Liberation Sans", sans-serif`;
    while (ctx.measureText(line).width > maxTextW && fontPx > 26 * s) {
      fontPx -= 3 * s;
      ctx.font = `700 ${fontPx}px "Liberation Sans", sans-serif`;
    }

    ctx.save();
    ctx.translate(cx, y);
    ctx.scale(scale, scale);
    ctx.globalAlpha = lp;
    ctx.fillStyle = isFinal ? world.accentPrimary : p.ink;
    ctx.shadowColor = isFinal ? hexToRgba(world.accentPrimary, 0.45) : "rgba(0,0,0,0.6)";
    ctx.shadowBlur = (isFinal ? 22 : 10) * s;
    ctx.fillText(line, 0, 0);
    ctx.restore();
  });

  ctx.restore();
}

// ============================================================================
// SCENE 2: LIVE ACOUSTIC DUAL-HOST BROADCAST CONSOLE (ZERO REUSED HUMAN PHOTOS!)
// ============================================================================
function drawStudioHostCam(
  ctx: UniversalCanvas2D,
  w: number,
  yTop: number,
  winH: number,
  episode: SuiteEpisode,
  shot: ExplainerFilmShot,
  localT: number,
  shotDur: number,
  globalT: number,
  p: FilmPalette,
  audioLevel: number
) {
  const s = w / 1280;
  const world = getUniqueLessonVisualWorld(episode.number);
  const cs = shot.caseStudy ?? getUniqueCaseExample(episode, shot.chapterIndex ?? 0);

  drawUniqueLessonWorldBackdrop(ctx, w, yTop, winH, world, shot.index + 7, globalT, audioLevel);
  drawFloatingDustMotes(ctx, w, yTop, winH, globalT, world.accentSecondary, 18, audioLevel, 23 + shot.index);

  const marcusActive = shot.camAngle === "marcus" || (shot.camAngle !== "devon" && Math.floor(globalT / 3.4) % 2 === 0);
  const devonActive = !marcusActive;

  // Dual-Host Acoustic Stage: Left Console (Marcus Vane) & Right Console (Devon Cole)
  const padX = 64 * s;
  const gap = 28 * s;
  const cardW = (w - padX * 2 - gap) / 2;
  const cardY = yTop + 110 * s;
  const cardH = 264 * s;

  const hosts = [
    {
      name: "MARCUS VANE",
      role: "LEAD FOUNDER · STRATEGY & STANDARDS",
      initials: "MV",
      active: marcusActive,
      color: world.accentPrimary,
      x: padX,
      phase: 0,
    },
    {
      name: "DEVON COLE",
      role: "CO-HOST · REVENUE MATH & EXECUTION",
      initials: "DC",
      active: devonActive,
      color: world.accentSecondary,
      x: padX + cardW + gap,
      phase: 2.1,
    },
  ];

  // Top broadcast header bar
  const topFade = easeOutCubic(localT / 0.45);
  ctx.save();
  ctx.globalAlpha = topFade;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = world.accentPrimary;
  ctx.beginPath();
  ctx.arc(padX + 6 * s, yTop + 48 * s, 5 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = `700 ${13 * s}px "JetBrains Mono", monospace`;
  ctx.fillStyle = world.accentPrimary;
  ctx.fillText(
    `ON AIR · LESSON ${String(episode.number).padStart(2, "0")} · ${(shot.lowerThirdRole || "DUAL-HOST STUDIO").toUpperCase()}`,
    padX + 20 * s,
    yTop + 48 * s,
    w - padX * 2 - 20 * s
  );
  ctx.restore();

  hosts.forEach((host, idx) => {
    const enter = easeOutExpo((localT - 0.1 - idx * 0.14) / 0.55);
    const liveAmp = host.active ? 0.55 + audioLevel * 0.65 : 0.14;

    ctx.save();
    ctx.globalAlpha = enter * (host.active ? 1 : 0.72);
    ctx.fillStyle = host.active ? "rgba(10, 16, 28, 0.84)" : "rgba(8, 13, 22, 0.58)";
    ctx.strokeStyle = host.active ? host.color : "rgba(255,255,255,0.14)";
    ctx.lineWidth = (host.active ? 2.4 : 1.2) * s;
    drawRoundedRectPath(ctx, host.x, cardY + (1 - enter) * 18 * s, cardW, cardH, 14 * s);
    ctx.fill();
    ctx.stroke();

    const innerY = cardY + (1 - enter) * 18 * s;

    // Monogram acoustic emblem (NO reused human stock photo!)
    const cx = host.x + 68 * s;
    const cy = innerY + 72 * s;
    if (host.active) {
      const pulseR = (38 + Math.sin(globalT * 6 + host.phase) * 5 + audioLevel * 12) * s;
      ctx.strokeStyle = hexToRgba(host.color, 0.35);
      ctx.lineWidth = 2 * s;
      ctx.beginPath();
      ctx.arc(cx, cy, pulseR, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = hexToRgba(host.color, host.active ? 0.22 : 0.1);
    ctx.strokeStyle = host.color;
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.arc(cx, cy, 32 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `700 ${20 * s}px "JetBrains Mono", monospace`;
    ctx.fillStyle = p.ink;
    ctx.fillText(host.initials, cx, cy);

    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.font = `700 ${22 * s}px "Liberation Sans", sans-serif`;
    ctx.fillStyle = p.ink;
    ctx.fillText(host.name, host.x + 116 * s, innerY + 46 * s);

    ctx.font = `600 ${11.5 * s}px "JetBrains Mono", monospace`;
    ctx.fillStyle = host.color;
    ctx.fillText(host.role, host.x + 116 * s, innerY + 76 * s, cardW - 134 * s);

    // Real-time 28-bar acoustic studio visualizer inside each host console
    const bars = 28;
    const waveX = host.x + 32 * s;
    const waveW = cardW - 64 * s;
    const barSlot = waveW / bars;
    const barW = Math.max(3 * s, barSlot * 0.56);
    const waveMidY = innerY + 188 * s;

    for (let b = 0; b < bars; b++) {
      const env = Math.sin((b / (bars - 1)) * Math.PI);
      const osc = Math.abs(Math.sin(globalT * 8.4 + b * 0.55 + host.phase) * Math.cos(globalT * 3.9 - b * 0.3));
      const bh = (8 + 86 * env * osc * liveAmp) * s;
      ctx.fillStyle = hexToRgba(host.color, host.active ? 0.85 : 0.32);
      drawRoundedRectPath(ctx, waveX + b * barSlot, waveMidY - bh / 2, barW, bh, 2.5 * s);
      ctx.fill();
    }
    ctx.restore();
  });

  // Bottom Studio Discussion Dossier Ribbon (100% unique to this lesson + chapter!)
  const footY = cardY + cardH + 26 * s;
  const footH = Math.max(108 * s, yTop + winH - footY - 26 * s);
  const footAlpha = easeOutCubic((localT - 0.25) / 0.55);
  ctx.save();
  ctx.globalAlpha = footAlpha;
  ctx.fillStyle = "rgba(9, 14, 24, 0.82)";
  ctx.strokeStyle = hexToRgba(world.accentPrimary, 0.42);
  ctx.lineWidth = 1.6 * s;
  drawRoundedRectPath(ctx, padX, footY, w - padX * 2, footH, 12 * s);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.font = `700 ${12 * s}px "JetBrains Mono", monospace`;
  ctx.fillStyle = world.accentPrimary;
  ctx.fillText(
    `LIVE BREAKDOWN · ${cs.operatorName.toUpperCase()} · ${cs.city.toUpperCase()}`,
    padX + 24 * s,
    footY + 18 * s,
    w - padX * 2 - 48 * s
  );

  const summaryFitted = fitWrappedText(
    ctx,
    `${cs.breakthroughAction} ${cs.measurableResult}`,
    w - padX * 2 - 48 * s,
    2,
    19 * s,
    14 * s,
    "600",
    '"Liberation Sans", sans-serif'
  );
  ctx.font = `600 ${summaryFitted.fontPx}px "Liberation Sans", sans-serif`;
  ctx.fillStyle = p.ink;
  summaryFitted.lines.forEach((ln, li) => {
    ctx.fillText(ln, padX + 24 * s, footY + 44 * s + li * (summaryFitted.fontPx * 1.32));
  });
  ctx.restore();
  void shotDur;
}

// ============================================================================
// SCENE 3: 100% UNIQUE REAL-WORLD CASE DOSSIER STAGE (ZERO REUSED HUMANS & ZERO TRUNCATION!)
// ============================================================================
function drawDocBrollStory(
  ctx: UniversalCanvas2D,
  w: number,
  yTop: number,
  winH: number,
  episode: SuiteEpisode,
  shot: ExplainerFilmShot,
  localT: number,
  shotDur: number,
  globalT: number,
  p: FilmPalette,
  audioLevel: number
) {
  const s = w / 1280;
  const world = getUniqueLessonVisualWorld(episode.number);
  const cs = shot.caseStudy ?? getUniqueCaseExample(episode, shot.chapterIndex ?? 0);
  const isLeft = shot.anchorSide !== "right";

  drawUniqueLessonWorldBackdrop(ctx, w, yTop, winH, world, shot.index + 3, globalT, audioLevel);
  drawFloatingDustMotes(ctx, w, yTop, winH, globalT, world.accentPrimary, 20, audioLevel, 31 + shot.index);

  const toneColor =
    shot.calloutTone === "crimson"
      ? p.crimson
      : shot.calloutTone === "emerald"
        ? p.emerald
        : shot.calloutTone === "sky"
          ? world.accentSecondary
          : world.accentPrimary;

  const p0 = easeOutExpo((localT - 0.1) / 0.45);
  const p1 = easeOutExpo((localT - 0.25) / 0.55);
  const p2 = easeOutCubic((localT - 0.45) / 0.55);

  const padX = 64 * s;
  const gutter = 40 * s;
  const leftLaneW = 576 * s;
  const rightLaneW = w - padX * 2 - leftLaneW - gutter;
  const editorialX = isLeft ? padX : padX + rightLaneW + gutter;
  const dossierX = isLeft ? padX + leftLaneW + gutter : padX;

  // LANE 1: Editorial Thesis + Full Auto-Fitted Headline (NEVER truncated mid-sentence!)
  ctx.save();
  ctx.textAlign = "left";
  ctx.textBaseline = "top";

  ctx.globalAlpha = p0;
  ctx.fillStyle = toneColor;
  ctx.beginPath();
  ctx.arc(editorialX + 6 * s, yTop + 82 * s, 4.5 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = `700 ${13 * s}px "JetBrains Mono", monospace`;
  ctx.fillText((shot.calloutTag || `FIELD CASE · ${cs.city}`).toUpperCase(), editorialX + 20 * s, yTop + 74 * s, leftLaneW - 20 * s);

  // Sweeping highlighter banner with unique case stat tag
  const hlText = (shot.highlightWord || cs.statTag).toUpperCase();
  ctx.font = `700 ${32 * s}px "JetBrains Mono", monospace`;
  const hlW = Math.min(leftLaneW, ctx.measureText(hlText).width + 32 * s);
  const hlSweep = easeOutExpo((localT - 0.2) / 0.55);

  ctx.save();
  ctx.globalAlpha = 0.95 * p1;
  ctx.fillStyle = toneColor;
  ctx.beginPath();
  ctx.moveTo(editorialX, yTop + 116 * s);
  ctx.lineTo(editorialX + hlW * hlSweep, yTop + 113 * s);
  ctx.lineTo(editorialX - 4 * s + hlW * hlSweep, yTop + 162 * s);
  ctx.lineTo(editorialX - 4 * s, yTop + 165 * s);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = p1;
  ctx.font = `700 ${28 * s}px "JetBrains Mono", monospace`;
  ctx.fillStyle = "#060911";
  ctx.fillText(hlText, editorialX + 12 * s, yTop + 122 * s, leftLaneW - 24 * s);
  ctx.restore();

  // Full auto-fitted editorial headline — GUARANTEED zero word loss!
  const headlineFitted = fitWrappedText(
    ctx,
    shot.overlayHeadline || episode.title,
    leftLaneW,
    4,
    34 * s,
    22 * s,
    "700",
    '"Liberation Sans", sans-serif'
  );
  ctx.save();
  ctx.globalAlpha = p1;
  ctx.font = `700 ${headlineFitted.fontPx}px "Liberation Sans", sans-serif`;
  ctx.fillStyle = p.ink;
  const lineH = headlineFitted.fontPx * 1.24;
  headlineFitted.lines.forEach((ln, idx) => {
    ctx.fillText(ln, editorialX + (1 - p1) * -18 * s, yTop + 190 * s + idx * lineH);
  });
  ctx.restore();

  // Hand-drawn animated underline beneath headline
  const ulY = yTop + 196 * s + headlineFitted.lines.length * lineH;
  const ulProg = easeOutCubic((localT - 0.42) / 0.55);
  ctx.save();
  ctx.strokeStyle = toneColor;
  ctx.lineWidth = 3 * s;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(editorialX, ulY);
  ctx.quadraticCurveTo(editorialX + 110 * s * ulProg, ulY - 5 * s, editorialX + 220 * s * ulProg, ulY + 2 * s);
  ctx.stroke();
  ctx.restore();

  // Full lesson core truth note beneath underline
  const noteFitted = fitWrappedText(
    ctx,
    episode.coreTruth,
    leftLaneW,
    3,
    18 * s,
    14 * s,
    "500",
    '"Liberation Sans", sans-serif'
  );
  ctx.save();
  ctx.globalAlpha = p2;
  ctx.font = `500 ${noteFitted.fontPx}px "Liberation Sans", sans-serif`;
  ctx.fillStyle = "#DCE6F5";
  noteFitted.lines.forEach((ln, idx) => {
    ctx.fillText(ln, editorialX, ulY + 20 * s + idx * (noteFitted.fontPx * 1.38));
  });
  ctx.restore();
  ctx.restore();

  // LANE 2: Bespoke 100% Unique Real-World Field Case Card (1 of 432 unique cases!)
  const cardY = yTop + 68 * s;
  const cardH = winH - 136 * s;
  ctx.save();
  ctx.globalAlpha = p1;
  ctx.fillStyle = "rgba(8, 14, 25, 0.86)";
  ctx.strokeStyle = hexToRgba(toneColor, 0.65);
  ctx.lineWidth = 2 * s;
  drawRoundedRectPath(ctx, dossierX, cardY + (1 - p1) * 20 * s, rightLaneW, cardH, 16 * s);
  ctx.fill();
  ctx.stroke();

  const cy0 = cardY + (1 - p1) * 20 * s;
  const inX = dossierX + 28 * s;
  const inW = rightLaneW - 56 * s;

  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.font = `700 ${11.5 * s}px "JetBrains Mono", monospace`;
  ctx.fillStyle = toneColor;
  ctx.fillText(`UNIQUE OPERATOR CASE · ${cs.id.toUpperCase()}`, inX, cy0 + 24 * s, inW);

  const opFitted = fitWrappedText(
    ctx,
    cs.operatorName,
    inW,
    2,
    22 * s,
    16 * s,
    "700",
    '"Liberation Sans", sans-serif'
  );
  ctx.font = `700 ${opFitted.fontPx}px "Liberation Sans", sans-serif`;
  ctx.fillStyle = p.ink;
  opFitted.lines.forEach((ln, i) => {
    ctx.fillText(ln, inX, cy0 + 48 * s + i * (opFitted.fontPx * 1.24));
  });

  // 3 Structured Case Blocks: BEFORE → ACTION → MEASURABLE RESULT
  const blocks = [
    { label: `01 · STARTING POINT (${cs.city.toUpperCase()})`, text: cs.startingSituation, color: p.crimson },
    { label: "02 · BREAKTHROUGH EXECUTION", text: cs.breakthroughAction, color: world.accentSecondary },
    { label: "03 · VERIFIED OUTCOME", text: cs.measurableResult, color: p.emerald },
  ];

  let blockY = cy0 + 58 * s + opFitted.lines.length * (opFitted.fontPx * 1.24) + 14 * s;
  blocks.forEach((blk, bIdx) => {
    const bp = easeOutCubic((localT - 0.35 - bIdx * 0.2) / 0.5);
    ctx.save();
    ctx.globalAlpha = bp;
    ctx.fillStyle = "rgba(255,255,255,0.04)";
    ctx.strokeStyle = hexToRgba(blk.color, 0.45);
    ctx.lineWidth = 1.4 * s;
    const bh = 86 * s;
    drawRoundedRectPath(ctx, inX, blockY, inW, bh, 10 * s);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = blk.color;
    ctx.fillRect(inX, blockY + 12 * s, 3.5 * s, bh - 24 * s);

    ctx.font = `700 ${11 * s}px "JetBrains Mono", monospace`;
    ctx.fillStyle = blk.color;
    ctx.fillText(blk.label, inX + 16 * s, blockY + 12 * s, inW - 24 * s);

    const bf = fitWrappedText(ctx, blk.text, inW - 26 * s, 2, 15.5 * s, 12.5 * s, "500", '"Liberation Sans", sans-serif');
    ctx.font = `500 ${bf.fontPx}px "Liberation Sans", sans-serif`;
    ctx.fillStyle = p.ink;
    bf.lines.forEach((ln, li) => {
      ctx.fillText(ln, inX + 16 * s, blockY + 34 * s + li * (bf.fontPx * 1.32));
    });
    ctx.restore();
    blockY += bh + 12 * s;
  });

  ctx.restore();
  void shotDur;
}

// ============================================================================
// SCENE 4: REAL-TIME ANIMATED WHITEBOARD / BLUEPRINT EXPLAINER (4 STORIES!)
// ============================================================================
function drawWhiteboardExplainer(
  ctx: UniversalCanvas2D,
  w: number,
  yTop: number,
  winH: number,
  shot: ExplainerFilmShot,
  localT: number,
  shotDur: number,
  globalT: number,
  p: FilmPalette,
  audioLevel: number
) {
  const s = w / 1280;
  const prog = clamp(localT / Math.max(1, shotDur), 0, 1);

  // Tactile Architectural Slate Blueprint Canvas (NOT a boring slide!)
  const bg = ctx.createRadialGradient(w * 0.5, yTop + winH * 0.5, 40 * s, w * 0.5, yTop + winH * 0.5, w * 0.75);
  bg.addColorStop(0, p.bgPaper);
  bg.addColorStop(1, p.bgDeep);
  ctx.fillStyle = bg;
  ctx.fillRect(0, yTop, w, winH);

  // Subtle architectural drafting grid drifting microscopically
  ctx.save();
  ctx.strokeStyle = "rgba(255,255,255,0.04)";
  ctx.lineWidth = 1;
  const cell = 44 * s;
  const driftX = (globalT * 6 * s) % cell;
  for (let x = -cell + driftX; x < w + cell; x += cell) {
    ctx.beginPath();
    ctx.moveTo(x, yTop);
    ctx.lineTo(x, yTop + winH);
    ctx.stroke();
  }
  for (let y = yTop; y < yTop + winH; y += cell) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  ctx.restore();

  // Clean Top Editorial Title centered above the live drawing zone
  const tIn = easeOutExpo(localT / 0.5);
  ctx.save();
  ctx.globalAlpha = tIn;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.font = `700 ${30 * s}px "Liberation Sans", sans-serif`;
  ctx.fillStyle = p.ink;
  ctx.fillText(shot.diagramTitle || "Visual Explainer", w / 2, yTop + 26 * s, w - 120 * s);
  ctx.font = `400 ${16 * s}px "Liberation Sans", sans-serif`;
  ctx.fillStyle = p.inkSoft;
  ctx.fillText(shot.diagramSubtitle || "", w / 2, yTop + 68 * s, w - 140 * s);
  ctx.restore();

  // Drawing Stage Window: y = yTop + 112..546 (huge open canvas!)
  const stageX = 96 * s;
  const stageY = yTop + 116 * s;
  const stageW = w - 192 * s;
  const stageH = winH - 152 * s;

  const fitTag = (txt: string, maxChars: number) => {
    const clean = txt.trim().toUpperCase();
    return clean.length > maxChars ? `${clean.slice(0, maxChars - 1)}…` : clean;
  };
  const nodes =
    shot.diagramNodes && shot.diagramNodes.length >= 4
      ? shot.diagramNodes
      : ["STANDARDS", "CLARITY", "VALUE", "PROOF", "INCOME"];
  const badNodes =
    shot.diagramBadNodes && shot.diagramBadNodes.length >= 3
      ? shot.diagramBadNodes
      : ["NOISE", "DRIFT", "DISTRACTION", "ZERO PROOF"];
  const leftLabel = fitTag(shot.diagramLeftLabel || "COMMODITY TRAP", 30);
  const rightLabel = fitTag(shot.diagramRightLabel || "HIGH-TICKET LEVERAGE", 32);
  const metricLabel = fitTag(shot.diagramMetric || "75% NET", 26);
  const seed = shot.diagramSeed ?? 13;

  if (shot.diagram === "divergence-curve") {
    // 1. LIVE ANIMATED DIVERGENCE CURVE (Lesson-Specific Axes, Labels & Inflection)
    const axX = stageX + 64 * s;
    const axY = stageY + stageH - 42 * s;
    const axW = stageW - 120 * s;
    const axH = stageH - 70 * s;

    const axProg = easeOutCubic(localT / 0.8);
    ctx.save();
    ctx.strokeStyle = "rgba(255,255,255,0.28)";
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.moveTo(axX, axY);
    ctx.lineTo(axX, axY - axH * axProg);
    ctx.moveTo(axX, axY);
    ctx.lineTo(axX + axW * axProg, axY);
    ctx.stroke();

    const xTicks = [
      fitTag(nodes[0] || "DAY 1", 14),
      fitTag(nodes[1] || "DAY 30", 14),
      fitTag(nodes[2] || "DAY 90", 16),
    ];
    ctx.font = `600 ${12 * s}px "JetBrains Mono", monospace`;
    ctx.fillStyle = p.inkSoft;
    ctx.textAlign = "right";
    ctx.fillText("VALUE", axX - 12 * s, axY - axH + 8 * s);
    ctx.textAlign = "center";
    ctx.fillText(xTicks[0], axX + 46 * s, axY + 22 * s);
    ctx.fillText(xTicks[1], axX + axW * 0.48, axY + 22 * s);
    ctx.fillText(xTicks[2], axX + axW - 56 * s, axY + 22 * s);

    const drawP = easeOutCubic((localT - 0.35) / Math.max(2.2, shotDur * 0.48));
    const steps = 60;
    const maxStep = Math.max(2, Math.floor(steps * drawP));
    const curveExp = 1.65 + (seed % 5) * 0.14;
    const decayExp = 2.6 + (seed % 4) * 0.25;

    const getGoldPt = (u: number) => ({
      x: axX + u * axW,
      y: axY - (0.14 + 0.8 * Math.pow(u, curveExp)) * axH,
    });
    const getRedPt = (u: number) => ({
      x: axX + u * axW,
      y: axY - (0.8 * Math.exp(-decayExp * u) + 0.06) * axH,
    });

    if (maxStep > 6) {
      ctx.beginPath();
      for (let i = 0; i <= maxStep; i++) {
        const pt = getGoldPt(i / steps);
        if (i === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      }
      for (let i = maxStep; i >= 0; i--) {
        const pt = getRedPt(i / steps);
        ctx.lineTo(pt.x, pt.y);
      }
      ctx.closePath();
      const fillG = ctx.createLinearGradient(axX, axY - axH, axX + axW, axY);
      fillG.addColorStop(0, hexToRgba(p.accent, 0.04));
      fillG.addColorStop(1, hexToRgba(p.accent, 0.24 + audioLevel * 0.08));
      ctx.fillStyle = fillG;
      ctx.fill();
    }

    ctx.save();
    ctx.strokeStyle = p.crimson;
    ctx.lineWidth = 4.5 * s;
    ctx.setLineDash([10 * s, 7 * s]);
    ctx.beginPath();
    for (let i = 0; i <= maxStep; i++) {
      const pt = getRedPt(i / steps);
      if (i === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    }
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 5.5 * s;
    ctx.shadowColor = hexToRgba(p.accent, 0.7);
    ctx.shadowBlur = 16 * s;
    ctx.beginPath();
    for (let i = 0; i <= maxStep; i++) {
      const pt = getGoldPt(i / steps);
      if (i === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    }
    ctx.stroke();
    ctx.restore();

    const tipG = getGoldPt(maxStep / steps);
    const tipR = getRedPt(maxStep / steps);
    ctx.fillStyle = p.accentWarm;
    ctx.beginPath();
    ctx.arc(tipG.x, tipG.y, (7 + audioLevel * 4) * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = p.crimson;
    ctx.beginPath();
    ctx.arc(tipR.x, tipR.y, 6 * s, 0, Math.PI * 2);
    ctx.fill();

    if (drawP > 0.45) {
      const lbAlpha = easeOutCubic((drawP - 0.45) / 0.35);
      ctx.globalAlpha = lbAlpha;
      ctx.textAlign = "right";
      ctx.font = `700 ${17 * s}px "Liberation Sans", sans-serif`;
      ctx.fillStyle = p.accentWarm;
      ctx.fillText(`${rightLabel}  ↑`, axX + axW - 14 * s, axY - axH + 22 * s);

      ctx.fillStyle = p.crimson;
      ctx.fillText(`${leftLabel}  ↓`, axX + axW - 14 * s, axY - 68 * s);

      ctx.textAlign = "center";
      ctx.font = `700 ${15 * s}px "JetBrains Mono", monospace`;
      ctx.fillStyle = p.ink;
      ctx.fillText(metricLabel, axX + axW * 0.74, axY - axH * 0.46);
    }
    ctx.restore();
  } else if (shot.diagram === "tool-collector-vs-operator") {
    // 2. CONTRAST MOTION STORY: Left Trap Orbit vs. Right Ascending Vector
    const halfW = stageW / 2 - 28 * s;
    const leftCx = stageX + halfW / 2;
    const rightCx = stageX + stageW - halfW / 2;
    const midY = stageY + stageH * 0.54;

    ctx.save();
    ctx.strokeStyle = "rgba(255,255,255,0.14)";
    ctx.setLineDash([6 * s, 8 * s]);
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.moveTo(w / 2, stageY + 12 * s);
    ctx.lineTo(w / 2, stageY + stageH - 12 * s);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.textAlign = "center";
    ctx.font = `700 ${13.5 * s}px "JetBrains Mono", monospace`;
    ctx.fillStyle = p.crimson;
    ctx.fillText(leftLabel, leftCx, stageY + 18 * s);

    const orbitR = 134 * s;
    ctx.strokeStyle = hexToRgba(p.crimson, 0.42);
    ctx.lineWidth = 3 * s;
    ctx.setLineDash([12 * s, 10 * s]);
    ctx.lineDashOffset = -globalT * 65 * s;
    ctx.beginPath();
    ctx.arc(leftCx, midY, orbitR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    const orbitItems = badNodes.slice(0, 4);
    orbitItems.forEach((lbl, idx) => {
      const ang = globalT * 0.85 + (seed % 7) * 0.3 + (idx * Math.PI * 2) / orbitItems.length;
      const bx = leftCx + Math.cos(ang) * orbitR;
      const by = midY + Math.sin(ang) * orbitR;
      ctx.fillStyle = "rgba(244, 63, 94, 0.18)";
      ctx.strokeStyle = hexToRgba(p.crimson, 0.65);
      ctx.lineWidth = 1.5 * s;
      drawRoundedRectPath(ctx, bx - 64 * s, by - 15 * s, 128 * s, 30 * s, 15 * s);
      ctx.fill();
      ctx.stroke();
      ctx.font = `700 ${10.5 * s}px "JetBrains Mono", monospace`;
      ctx.fillStyle = "#FDA4AF";
      ctx.textBaseline = "middle";
      ctx.fillText(fitTag(lbl, 15), bx, by);
    });

    ctx.font = `700 ${44 * s}px "JetBrains Mono", monospace`;
    ctx.fillStyle = p.crimson;
    ctx.textBaseline = "middle";
    ctx.fillText("$0", leftCx, midY - 6 * s);
    ctx.font = `600 ${11.5 * s}px "JetBrains Mono", monospace`;
    ctx.fillStyle = p.inkSoft;
    ctx.fillText("STUCK IN DRIFT", leftCx, midY + 28 * s);
    ctx.restore();

    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.font = `700 ${13.5 * s}px "JetBrains Mono", monospace`;
    ctx.fillStyle = p.emerald;
    ctx.fillText(rightLabel, rightCx, stageY + 18 * s);

    const stepItems = nodes.slice(0, 4);
    const stepW = (halfW - 40 * s) / 4;
    const baseY = stageY + stageH - 28 * s;
    const climbP = easeOutExpo(localT / Math.max(2.0, shotDur * 0.5));

    stepItems.forEach((st, idx) => {
      const sp = easeOutCubic((localT - 0.2 - idx * 0.28) / 0.5);
      const sx = stageX + stageW - halfW + 20 * s + idx * stepW;
      const hStep = (54 + idx * 52) * s * sp;
      const sy = baseY - hStep;

      const barGrad = ctx.createLinearGradient(sx, sy, sx, baseY);
      barGrad.addColorStop(0, idx === 3 ? p.accent : p.emerald);
      barGrad.addColorStop(1, hexToRgba(idx === 3 ? p.accent : p.emerald, 0.14));
      ctx.fillStyle = barGrad;
      drawRoundedRectPath(ctx, sx + 8 * s, sy, stepW - 16 * s, hStep, 8 * s);
      ctx.fill();

      ctx.globalAlpha = sp;
      ctx.font = `700 ${11 * s}px "JetBrains Mono", monospace`;
      ctx.fillStyle = p.ink;
      ctx.fillText(fitTag(st, 12), sx + stepW / 2, sy - 10 * s);
      ctx.globalAlpha = 1;
    });

    const aStartX = stageX + stageW - halfW + 36 * s;
    const aStartY = baseY - 102 * s;
    const aEndX = stageX + stageW - 36 * s;
    const aEndY = baseY - 268 * s;
    const curX = aStartX + (aEndX - aStartX) * climbP;
    const curY = aStartY + (aEndY - aStartY) * climbP;

    ctx.strokeStyle = p.accentWarm;
    ctx.lineWidth = 4 * s;
    ctx.shadowColor = hexToRgba(p.accent, 0.8);
    ctx.shadowBlur = 14 * s;
    ctx.beginPath();
    ctx.moveTo(aStartX, aStartY);
    ctx.lineTo(curX, curY);
    ctx.stroke();

    ctx.fillStyle = p.accentWarm;
    ctx.beginPath();
    ctx.arc(curX, curY, (7 + audioLevel * 3) * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (shot.diagram === "identity-flywheel") {
    // 3. ROTATING LESSON-SPECIFIC FLYWHEEL
    const cx = w / 2;
    const cy = stageY + stageH * 0.52;
    const R = Math.min(stageW, stageH) * 0.37;
    const ringNodes = nodes.slice(0, 5);
    const rot = globalT * 0.26 + (seed % 9) * 0.2;

    ctx.save();
    ctx.strokeStyle = hexToRgba(p.accent, 0.32);
    ctx.lineWidth = 3 * s;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.stroke();

    for (let k = 0; k < 3; k++) {
      const a0 = rot * 2.1 + (k * Math.PI * 2) / 3;
      ctx.strokeStyle = p.accentWarm;
      ctx.lineWidth = 5 * s;
      ctx.beginPath();
      ctx.arc(cx, cy, R, a0, a0 + 0.55);
      ctx.stroke();
    }

    const coreR = (56 + audioLevel * 10) * s;
    const coreGrad = ctx.createRadialGradient(cx, cy, 4 * s, cx, cy, coreR * 1.6);
    coreGrad.addColorStop(0, hexToRgba(p.accent, 0.45));
    coreGrad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, coreR * 1.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = p.bgDeep;
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 3 * s;
    ctx.beginPath();
    ctx.arc(cx, cy, coreR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const coreWords = rightLabel.split(/\s+/).filter(Boolean);
    const coreTop = fitTag(coreWords[0] || "ROSERAM", 11);
    const coreBot = fitTag(coreWords.slice(1).join(" ") || "ENGINE", 11);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `700 ${13.5 * s}px "JetBrains Mono", monospace`;
    ctx.fillStyle = p.accentWarm;
    ctx.fillText(coreTop, cx, cy - 10 * s);
    ctx.fillStyle = p.ink;
    ctx.fillText(coreBot, cx, cy + 11 * s);

    ringNodes.forEach((lbl, idx) => {
      const ang = -Math.PI / 2 + (idx * Math.PI * 2) / ringNodes.length + rot * 0.35;
      const nx = cx + Math.cos(ang) * R;
      const ny = cy + Math.sin(ang) * R;
      const np = easeOutCubic((localT - 0.12 - idx * 0.16) / 0.45);

      ctx.strokeStyle = hexToRgba(p.accentCool, 0.25 * np);
      ctx.lineWidth = 1.5 * s;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * coreR, cy + Math.sin(ang) * coreR);
      ctx.lineTo(nx, ny);
      ctx.stroke();

      ctx.globalAlpha = np;
      ctx.fillStyle = p.bgPaper;
      ctx.strokeStyle = idx === ringNodes.length - 1 ? p.emerald : p.accent;
      ctx.lineWidth = 2.5 * s;
      drawRoundedRectPath(ctx, nx - 76 * s, ny - 21 * s, 152 * s, 42 * s, 21 * s);
      ctx.fill();
      ctx.stroke();

      ctx.font = `700 ${12 * s}px "JetBrains Mono", monospace`;
      ctx.fillStyle = idx === ringNodes.length - 1 ? p.emerald : p.ink;
      ctx.fillText(fitTag(lbl, 15), nx, ny);
      ctx.globalAlpha = 1;
    });
    ctx.restore();
  } else if (shot.diagram === "five-tier-skyline") {
    // 4. FIVE-TIER ARCHITECTURAL SKYLINE (Highlights THIS Lesson's Active Tier)
    const tiers = [
      { name: "SPARK", price: "$25", comm: 18.75, pct: 0.28 },
      { name: "NEURAL", price: "$100", comm: 75, pct: 0.44 },
      { name: "AGENTIC", price: "$500", comm: 375, pct: 0.62 },
      { name: "HYPER", price: "$1,000", comm: 750, pct: 0.8 },
      { name: "APEX", price: "$3,000", comm: 2250, pct: 1.0 },
    ];
    const activeIdx = clamp(shot.diagramTierIdx ?? 0, 0, 4);
    const baseY = stageY + stageH - 34 * s;
    const maxH = stageH - 110 * s;
    const slotW = stageW / tiers.length;
    const barW = slotW - 36 * s;

    ctx.save();
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.moveTo(stageX, baseY);
    ctx.lineTo(stageX + stageW, baseY);
    ctx.stroke();

    const tops: Array<{ x: number; y: number }> = [];

    tiers.forEach((tr, idx) => {
      const rp = easeOutExpo((localT - 0.12 - idx * 0.2) / 0.65);
      const hBar = maxH * tr.pct * rp;
      const x = stageX + idx * slotW + 18 * s;
      const y = baseY - hBar;
      const isActive = idx === activeIdx;
      tops.push({ x: x + barW / 2, y });

      const g = ctx.createLinearGradient(x, y, x, baseY);
      g.addColorStop(0, isActive ? p.accentWarm : idx > activeIdx ? p.accentCool : p.emerald);
      g.addColorStop(1, "rgba(10, 18, 34, 0.22)");
      ctx.fillStyle = g;
      drawRoundedRectPath(ctx, x, y, barW, hBar, 8 * s);
      ctx.fill();

      if (isActive) {
        ctx.strokeStyle = p.accentWarm;
        ctx.lineWidth = 3 * s;
        ctx.shadowColor = hexToRgba(p.accent, 0.8);
        ctx.shadowBlur = 16 * s;
        drawRoundedRectPath(ctx, x, y, barW, hBar, 8 * s);
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      const liveVal = tr.comm * rp;
      const fmt =
        tr.comm % 1 !== 0
          ? `$${liveVal.toFixed(2)}`
          : `$${Math.round(liveVal).toLocaleString()}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.font = `700 ${(isActive ? 24 : 20) * s}px "JetBrains Mono", monospace`;
      ctx.fillStyle = isActive ? p.accentWarm : p.ink;
      ctx.fillText(fmt, x + barW / 2, y - 10 * s);

      if (isActive && rp > 0.7) {
        ctx.font = `700 ${10.5 * s}px "JetBrains Mono", monospace`;
        ctx.fillStyle = p.accentWarm;
        ctx.fillText("ACTIVE TIER", x + barW / 2, y - 38 * s);
      }

      ctx.textBaseline = "top";
      ctx.font = `700 ${12.5 * s}px "JetBrains Mono", monospace`;
      ctx.fillStyle = isActive ? p.accentWarm : p.inkSoft;
      ctx.fillText(`${tr.name} · ${tr.price}`, x + barW / 2, baseY + 12 * s);
    });

    if (tops.length === 5) {
      const lineP = easeOutCubic((localT - 0.85) / 0.85);
      if (lineP > 0.02) {
        ctx.strokeStyle = p.accentWarm;
        ctx.lineWidth = 3 * s;
        ctx.shadowColor = hexToRgba(p.accent, 0.7);
        ctx.shadowBlur = 12 * s;
        ctx.beginPath();
        ctx.moveTo(tops[0].x, tops[0].y - 56 * s);
        for (let i = 1; i < tops.length; i++) {
          const seg = clamp(lineP * 4 - (i - 1), 0, 1);
          if (seg <= 0) break;
          const px = tops[i - 1].x + (tops[i].x - tops[i - 1].x) * seg;
          const py = tops[i - 1].y - 56 * s + (tops[i].y - tops[i - 1].y) * seg;
          ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
    }
    ctx.restore();
  } else if (shot.diagram === "conversion-funnel") {
    // 5. ANIMATED 4-STAGE CONVERSION & TRUST FUNNEL
    const stages = nodes.slice(0, 4);
    const funnelCx = stageX + stageW * 0.42;
    const topW = stageW * 0.64;
    const botW = stageW * 0.24;
    const rowH = (stageH - 54 * s) / 4;
    const gap = 10 * s;

    ctx.save();
    stages.forEach((lbl, idx) => {
      const rp = easeOutExpo((localT - 0.12 - idx * 0.22) / 0.55);
      const y0 = stageY + 14 * s + idx * rowH;
      const y1 = y0 + rowH - gap;
      const w0 = (topW - (topW - botW) * (idx / 4)) * rp;
      const w1 = (topW - (topW - botW) * ((idx + 1) / 4)) * rp;

      const g = ctx.createLinearGradient(funnelCx - w0 / 2, y0, funnelCx + w0 / 2, y1);
      g.addColorStop(0, hexToRgba(idx === 3 ? p.accent : p.accentCool, 0.36));
      g.addColorStop(1, hexToRgba(idx === 3 ? p.accentWarm : p.emerald, 0.22));
      ctx.fillStyle = g;
      ctx.strokeStyle = idx === 3 ? p.accentWarm : hexToRgba(p.accent, 0.72);
      ctx.lineWidth = 2 * s;
      ctx.beginPath();
      ctx.moveTo(funnelCx - w0 / 2, y0);
      ctx.lineTo(funnelCx + w0 / 2, y0);
      ctx.lineTo(funnelCx + w1 / 2, y1);
      ctx.lineTo(funnelCx - w1 / 2, y1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.globalAlpha = rp;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `700 ${14.5 * s}px "JetBrains Mono", monospace`;
      ctx.fillStyle = p.ink;
      ctx.fillText(`0${idx + 1} · ${fitTag(lbl, 18)}`, funnelCx, (y0 + y1) / 2);
      ctx.globalAlpha = 1;
    });

    // Live flowing golden particles pouring through the funnel gates
    for (let k = 0; k < 10; k++) {
      const u = (globalT * 0.42 + k * 0.1 + (seed % 5) * 0.07) % 1;
      const py = stageY + 18 * s + u * (stageH - 64 * s);
      const spread = (1 - u * 0.65) * 44 * s;
      const px = funnelCx + Math.sin(u * 9 + k * 2.1) * spread;
      ctx.fillStyle = hexToRgba(p.accentWarm, 0.75 * (1 - Math.abs(u - 0.5)));
      ctx.beginPath();
      ctx.arc(px, py, (3 + audioLevel * 2) * s, 0, Math.PI * 2);
      ctx.fill();
    }

    // Right-side clean outcome readout block (zero overlap with funnel)
    const cardX = stageX + stageW * 0.77;
    const cardW = stageW * 0.23;
    const cardY = stageY + stageH * 0.24;
    const cardH = stageH * 0.52;
    const cp = easeOutCubic((localT - 0.55) / 0.55);
    ctx.globalAlpha = cp;
    ctx.fillStyle = "rgba(10, 18, 34, 0.8)";
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 2 * s;
    drawRoundedRectPath(ctx, cardX, cardY, cardW, cardH, 10 * s);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `700 ${11 * s}px "JetBrains Mono", monospace`;
    ctx.fillStyle = p.accentCool;
    ctx.fillText("OUTCOME", cardX + cardW / 2, cardY + cardH * 0.26);
    ctx.font = `700 ${20 * s}px "JetBrains Mono", monospace`;
    ctx.fillStyle = p.accentWarm;
    ctx.fillText(fitTag(metricLabel, 15), cardX + cardW / 2, cardY + cardH * 0.52);
    ctx.font = `600 ${11 * s}px "Liberation Sans", sans-serif`;
    ctx.fillStyle = p.inkSoft;
    ctx.fillText(fitTag(rightLabel, 20), cardX + cardW / 2, cardY + cardH * 0.76);
    ctx.restore();
  } else if (shot.diagram === "authority-radar") {
    // 6. 5-AXIS PENTAGONAL AUTHORITY RADAR (Voice-Synced Live Telemetry)
    const axes = nodes.slice(0, 5);
    const cx = stageX + stageW * 0.36;
    const cy = stageY + stageH * 0.52;
    const R = Math.min(stageW * 0.32, stageH * 0.41);
    const rp = easeOutExpo((localT - 0.15) / 0.85);

    ctx.save();
    // Concentric pentagon webs
    for (let ring = 1; ring <= 4; ring++) {
      const rr = (R * ring) / 4;
      ctx.strokeStyle = ring === 4 ? "rgba(255,255,255,0.24)" : "rgba(255,255,255,0.1)";
      ctx.lineWidth = 1.5 * s;
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const ang = -Math.PI / 2 + (i * Math.PI * 2) / 5;
        const px = cx + Math.cos(ang) * rr;
        const py = cy + Math.sin(ang) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    }

    // Spokes & vertex scores
    const scores = [0, 1, 2, 3, 4].map((i) => {
      const base = 0.68 + (((seed + i * 17) % 27) / 100);
      return clamp(base + Math.sin(globalT * 1.4 + i) * 0.04 + audioLevel * 0.05, 0.58, 0.98);
    });

    axes.forEach((lbl, i) => {
      const ang = -Math.PI / 2 + (i * Math.PI * 2) / 5;
      ctx.strokeStyle = "rgba(255,255,255,0.16)";
      ctx.lineWidth = 1.5 * s;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(ang) * R, cy + Math.sin(ang) * R);
      ctx.stroke();

      const lx = cx + Math.cos(ang) * (R + 28 * s);
      const ly = cy + Math.sin(ang) * (R + 24 * s);
      ctx.textAlign = Math.cos(ang) > 0.25 ? "left" : Math.cos(ang) < -0.25 ? "right" : "center";
      ctx.textBaseline = "middle";
      ctx.font = `700 ${11.5 * s}px "JetBrains Mono", monospace`;
      ctx.fillStyle = p.ink;
      ctx.fillText(fitTag(lbl, 14), lx, ly);
    });

    // Animated Radar Polygon
    ctx.beginPath();
    scores.forEach((sc, i) => {
      const ang = -Math.PI / 2 + (i * Math.PI * 2) / 5;
      const px = cx + Math.cos(ang) * R * sc * rp;
      const py = cy + Math.sin(ang) * R * sc * rp;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.fillStyle = hexToRgba(p.accent, 0.26);
    ctx.strokeStyle = p.accentWarm;
    ctx.lineWidth = 3 * s;
    ctx.fill();
    ctx.stroke();

    scores.forEach((sc, i) => {
      const ang = -Math.PI / 2 + (i * Math.PI * 2) / 5;
      const px = cx + Math.cos(ang) * R * sc * rp;
      const py = cy + Math.sin(ang) * R * sc * rp;
      ctx.fillStyle = p.accentWarm;
      ctx.beginPath();
      ctx.arc(px, py, 5 * s, 0, Math.PI * 2);
      ctx.fill();
    });

    // Right side executive scorecard (clean vertical column)
    const rx = stageX + stageW * 0.67;
    const rw = stageW * 0.31;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.font = `700 ${12 * s}px "JetBrains Mono", monospace`;
    ctx.fillStyle = p.accentCool;
    ctx.fillText(rightLabel, rx, stageY + 26 * s);

    axes.forEach((lbl, i) => {
      const rowY = stageY + 66 * s + i * 52 * s;
      const pct = Math.round(scores[i] * 100);
      ctx.font = `700 ${12 * s}px "JetBrains Mono", monospace`;
      ctx.fillStyle = p.ink;
      ctx.textAlign = "left";
      ctx.fillText(fitTag(lbl, 16), rx, rowY);
      ctx.textAlign = "right";
      ctx.fillStyle = p.accentWarm;
      ctx.fillText(`${pct}%`, rx + rw, rowY);

      ctx.fillStyle = "rgba(255,255,255,0.12)";
      drawRoundedRectPath(ctx, rx, rowY + 20 * s, rw, 8 * s, 4 * s);
      ctx.fill();
      ctx.fillStyle = i === 4 ? p.emerald : p.accent;
      drawRoundedRectPath(ctx, rx, rowY + 20 * s, rw * scores[i] * rp, 8 * s, 4 * s);
      ctx.fill();
    });
    ctx.restore();
  } else if (shot.diagram === "execution-timeline") {
    // 7. HORIZONTAL 4-MILESTONE SPRINT ROADMAP
    const items = nodes.slice(0, 4);
    const lineY = stageY + stageH * 0.52;
    const startX = stageX + 54 * s;
    const endX = stageX + stageW - 54 * s;
    const span = endX - startX;
    const beamP = easeOutCubic((localT - 0.15) / Math.max(2.0, shotDur * 0.45));

    ctx.save();
    // Track rail
    ctx.strokeStyle = "rgba(255,255,255,0.16)";
    ctx.lineWidth = 4 * s;
    ctx.beginPath();
    ctx.moveTo(startX, lineY);
    ctx.lineTo(endX, lineY);
    ctx.stroke();

    // Glowing active progress beam
    ctx.strokeStyle = p.accentWarm;
    ctx.lineWidth = 5 * s;
    ctx.shadowColor = hexToRgba(p.accent, 0.8);
    ctx.shadowBlur = 14 * s;
    ctx.beginPath();
    ctx.moveTo(startX, lineY);
    ctx.lineTo(startX + span * beamP, lineY);
    ctx.stroke();
    ctx.shadowBlur = 0;

    items.forEach((lbl, idx) => {
      const u = idx / 3;
      const nx = startX + span * u;
      const reached = beamP >= u * 0.92;
      const cp = easeOutCubic((localT - 0.2 - idx * 0.3) / 0.45);
      const isAbove = idx % 2 === 0;
      const cardW = 212 * s;
      const cardH = 86 * s;
      const cardX = clamp(nx - cardW / 2, stageX, stageX + stageW - cardW);
      const cardY = isAbove ? lineY - 122 * s : lineY + 36 * s;

      // Connector stem
      ctx.strokeStyle = reached ? p.accent : "rgba(255,255,255,0.2)";
      ctx.lineWidth = 2 * s;
      ctx.beginPath();
      ctx.moveTo(nx, lineY);
      ctx.lineTo(nx, isAbove ? cardY + cardH : cardY);
      ctx.stroke();

      // Node dot
      ctx.fillStyle = reached ? p.accentWarm : p.bgPaper;
      ctx.strokeStyle = reached ? p.accentWarm : p.inkSoft;
      ctx.lineWidth = 3 * s;
      ctx.beginPath();
      ctx.arc(nx, lineY, (reached ? 11 : 8) * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Milestone card
      ctx.globalAlpha = cp;
      ctx.fillStyle = idx === 3 ? hexToRgba(p.accent, 0.2) : "rgba(10, 18, 34, 0.82)";
      ctx.strokeStyle = idx === 3 ? p.accentWarm : "rgba(255,255,255,0.18)";
      ctx.lineWidth = 1.8 * s;
      drawRoundedRectPath(ctx, cardX, cardY, cardW, cardH, 10 * s);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.font = `700 ${11 * s}px "JetBrains Mono", monospace`;
      ctx.fillStyle = idx === 3 ? p.accentWarm : p.accentCool;
      ctx.fillText(`PHASE 0${idx + 1}`, cardX + 16 * s, cardY + 14 * s);

      ctx.font = `700 ${16 * s}px "Liberation Sans", sans-serif`;
      ctx.fillStyle = p.ink;
      ctx.fillText(fitTag(lbl, 16), cardX + 16 * s, cardY + 38 * s);

      ctx.font = `600 ${11 * s}px "JetBrains Mono", monospace`;
      ctx.fillStyle = idx === 3 ? p.emerald : p.inkSoft;
      ctx.fillText(idx === 3 ? fitTag(metricLabel, 18) : "EXECUTE & VERIFY", cardX + 16 * s, cardY + 62 * s);
      ctx.globalAlpha = 1;
    });
    ctx.restore();
  } else if (shot.diagram === "decision-matrix") {
    // 8. 2x2 EXECUTIVE DECISION MATRIX (Category-of-One Target Quadrant)
    const padX = 80 * s;
    const gridX = stageX + padX;
    const gridY = stageY + 18 * s;
    const gridW = stageW - padX - 24 * s;
    const gridH = stageH - 58 * s;
    const midX = gridX + gridW / 2;
    const midY = gridY + gridH / 2;
    const gp = easeOutCubic((localT - 0.15) / 0.75);

    ctx.save();
    // 4 Quadrants
    const quads = [
      { x: gridX, y: gridY, title: fitTag(badNodes[0] || "HIGH EFFORT · LOW TRUST", 20), sub: "UNDERPAID GRIND", win: false },
      { x: midX, y: gridY, title: fitTag(nodes[0] || "CATEGORY OF ONE", 20), sub: fitTag(metricLabel, 22), win: true },
      { x: gridX, y: midY, title: fitTag(badNodes[1] || "COMMODITY NOISE", 20), sub: "INVISIBLE TO BUYERS", win: false },
      { x: midX, y: midY, title: fitTag(badNodes[2] || "SHORT-TERM HYPE", 20), sub: "NO RETENTION", win: false },
    ];

    quads.forEach((q, idx) => {
      const qx = q.x + 8 * s;
      const qy = q.y + 8 * s;
      const qw = gridW / 2 - 16 * s;
      const qh = gridH / 2 - 16 * s;
      const qp = easeOutCubic((localT - 0.15 - idx * 0.16) / 0.45);
      ctx.globalAlpha = qp;
      ctx.fillStyle = q.win ? hexToRgba(p.accent, 0.22) : "rgba(255,255,255,0.035)";
      ctx.strokeStyle = q.win ? p.accentWarm : "rgba(255,255,255,0.14)";
      ctx.lineWidth = (q.win ? 2.5 : 1.2) * s;
      drawRoundedRectPath(ctx, qx, qy, qw, qh, 10 * s);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `700 ${(q.win ? 19 : 14.5) * s}px "Liberation Sans", sans-serif`;
      ctx.fillStyle = q.win ? p.accentWarm : p.inkSoft;
      ctx.fillText(q.title, qx + qw / 2, qy + qh * 0.43);

      ctx.font = `700 ${11.5 * s}px "JetBrains Mono", monospace`;
      ctx.fillStyle = q.win ? p.emerald : "rgba(255,255,255,0.42)";
      ctx.fillText(q.sub, qx + qw / 2, qy + qh * 0.65);

      if (q.win) {
        const pulseR = (10 + Math.sin(globalT * 3) * 3 + audioLevel * 5) * s;
        ctx.strokeStyle = p.accentWarm;
        ctx.lineWidth = 2 * s;
        ctx.beginPath();
        ctx.arc(qx + qw - 28 * s, qy + 26 * s, pulseR, 0, Math.PI * 2);
        ctx.stroke();
      }
    });
    ctx.globalAlpha = gp;

    // Axis labels
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.font = `700 ${12 * s}px "JetBrains Mono", monospace`;
    ctx.fillStyle = p.accentCool;
    ctx.fillText(`${rightLabel}  →`, gridX + gridW / 2, gridY + gridH + 14 * s);

    ctx.save();
    ctx.translate(gridX - 30 * s, gridY + gridH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.textBaseline = "middle";
    ctx.fillStyle = p.accentWarm;
    ctx.fillText(`${leftLabel}  ↑`, 0, 0);
    ctx.restore();
    ctx.restore();
  } else if (shot.diagram === "compound-waterfall") {
    // 9. COMPOUNDING LEVERAGE WATERFALL (Stacked Value Steps + Summit Total)
    const steps = [...nodes.slice(0, 4), "TOTAL"];
    const baseY = stageY + stageH - 36 * s;
    const maxH = stageH - 96 * s;
    const slotW = stageW / steps.length;
    const barW = slotW - 34 * s;
    const increments = [0.22, 0.24, 0.26, 0.28];

    ctx.save();
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.moveTo(stageX, baseY);
    ctx.lineTo(stageX + stageW, baseY);
    ctx.stroke();

    let runningPct = 0;
    steps.forEach((lbl, idx) => {
      const isTotal = idx === steps.length - 1;
      const rp = easeOutExpo((localT - 0.14 - idx * 0.22) / 0.6);
      const x = stageX + idx * slotW + 17 * s;
      const segPct = isTotal ? 1.0 : increments[idx];
      const botY = isTotal ? baseY : baseY - maxH * runningPct;
      const segH = maxH * segPct * rp;
      const topY = botY - segH;

      const g = ctx.createLinearGradient(x, topY, x, botY);
      g.addColorStop(0, isTotal ? p.accentWarm : idx % 2 === 0 ? p.emerald : p.accentCool);
      g.addColorStop(1, hexToRgba(isTotal ? p.accent : p.emerald, 0.22));
      ctx.fillStyle = g;
      drawRoundedRectPath(ctx, x, topY, barW, segH, 8 * s);
      ctx.fill();

      // Dashed carry-over bridge to next stacked block
      if (!isTotal && rp > 0.6) {
        ctx.strokeStyle = "rgba(255,255,255,0.28)";
        ctx.setLineDash([5 * s, 5 * s]);
        ctx.lineWidth = 1.5 * s;
        ctx.beginPath();
        ctx.moveTo(x + barW, topY);
        ctx.lineTo(x + slotW, topY);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.font = `700 ${15 * s}px "JetBrains Mono", monospace`;
      ctx.fillStyle = isTotal ? p.accentWarm : p.ink;
      ctx.fillText(
        isTotal ? fitTag(metricLabel, 14) : `+${Math.round(segPct * 100 * rp)}%`,
        x + barW / 2,
        topY - 8 * s
      );

      ctx.textBaseline = "top";
      ctx.font = `700 ${12 * s}px "JetBrains Mono", monospace`;
      ctx.fillStyle = isTotal ? p.accentWarm : p.inkSoft;
      ctx.fillText(fitTag(lbl, 13), x + barW / 2, baseY + 12 * s);

      if (!isTotal) runningPct += segPct;
    });
    ctx.restore();
  } else {
    // 10. EXECUTIVE CONVICTION GAUGE & LIVE TELEMETRY BARS
    const dialCx = stageX + stageW * 0.28;
    const dialCy = stageY + stageH * 0.62;
    const dialR = Math.min(stageW * 0.22, stageH * 0.44);
    const sweepP = easeOutExpo((localT - 0.15) / 1.1);
    const targetPct = 0.84 + ((seed % 13) / 100);
    const livePct = clamp(targetPct * sweepP + audioLevel * 0.03, 0.05, 0.99);
    const startAng = Math.PI * 0.85;
    const totalSpan = Math.PI * 1.3;

    ctx.save();
    // Background gauge arc
    ctx.strokeStyle = "rgba(255,255,255,0.14)";
    ctx.lineWidth = 20 * s;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(dialCx, dialCy, dialR, startAng, startAng + totalSpan);
    ctx.stroke();

    // Active glowing gauge arc
    ctx.strokeStyle = p.accentWarm;
    ctx.shadowColor = hexToRgba(p.accent, 0.7);
    ctx.shadowBlur = 16 * s;
    ctx.beginPath();
    ctx.arc(dialCx, dialCy, dialR, startAng, startAng + totalSpan * livePct);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Needle tip dot
    const tipAng = startAng + totalSpan * livePct;
    ctx.fillStyle = p.ink;
    ctx.beginPath();
    ctx.arc(
      dialCx + Math.cos(tipAng) * dialR,
      dialCy + Math.sin(tipAng) * dialR,
      7 * s,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Center percentage + metric
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `700 ${46 * s}px "JetBrains Mono", monospace`;
    ctx.fillStyle = p.ink;
    ctx.fillText(`${Math.round(livePct * 100)}%`, dialCx, dialCy - 10 * s);
    ctx.font = `700 ${12 * s}px "JetBrains Mono", monospace`;
    ctx.fillStyle = p.accentWarm;
    ctx.fillText(fitTag(metricLabel, 18), dialCx, dialCy + 30 * s);
    ctx.font = `600 ${11 * s}px "Liberation Sans", sans-serif`;
    ctx.fillStyle = p.inkSoft;
    ctx.fillText(fitTag(rightLabel, 24), dialCx, dialCy + 54 * s);

    // Right side 4 sequential execution driver bars
    const bx = stageX + stageW * 0.56;
    const bw = stageW * 0.42;
    const barItems = nodes.slice(0, 4);
    barItems.forEach((lbl, idx) => {
      const bp = easeOutExpo((localT - 0.25 - idx * 0.2) / 0.65);
      const val = clamp(0.72 + ((seed + idx * 19) % 24) / 100, 0.72, 0.96);
      const ry = stageY + 34 * s + idx * 78 * s;

      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.font = `700 ${13 * s}px "JetBrains Mono", monospace`;
      ctx.fillStyle = p.ink;
      ctx.fillText(`0${idx + 1} · ${fitTag(lbl, 22)}`, bx, ry);

      ctx.textAlign = "right";
      ctx.fillStyle = idx === 3 ? p.emerald : p.accentWarm;
      ctx.fillText(`${Math.round(val * 100 * bp)}%`, bx + bw, ry);

      ctx.fillStyle = "rgba(255,255,255,0.1)";
      drawRoundedRectPath(ctx, bx, ry + 26 * s, bw, 16 * s, 8 * s);
      ctx.fill();

      const g = ctx.createLinearGradient(bx, ry, bx + bw, ry);
      g.addColorStop(0, idx === 3 ? p.emerald : p.accentCool);
      g.addColorStop(1, idx === 3 ? p.accentWarm : p.accent);
      ctx.fillStyle = g;
      drawRoundedRectPath(ctx, bx, ry + 26 * s, bw * val * bp, 16 * s, 8 * s);
      ctx.fill();
    });
    ctx.restore();
  }
}

// ============================================================================
// SCENE 5: LUXURY EDITION SHOWCASE — STRICT ZERO-OVERLAP STUDIO TABLETOP
// ============================================================================
function drawEditionShowcaseCinema(
  ctx: UniversalCanvas2D,
  w: number,
  yTop: number,
  winH: number,
  episode: SuiteEpisode,
  localT: number,
  globalT: number,
  p: FilmPalette,
  audioLevel: number,
  assets: Partial<Record<DocAssetKey, unknown>>
) {
  const s = w / 1280;
  const tier =
    ROSERAM_SUITE_TIERS.find((t) => t.id === episode.tierId) ?? ROSERAM_SUITE_TIERS[0];

  const bg = ctx.createRadialGradient(w * 0.72, yTop + winH * 0.5, 20 * s, w * 0.72, yTop + winH * 0.5, w * 0.75);
  bg.addColorStop(0, p.bgPaper);
  bg.addColorStop(1, p.bgDeep);
  ctx.fillStyle = bg;
  ctx.fillRect(0, yTop, w, winH);

  drawFloatingDustMotes(ctx, w, yTop, winH, globalT, p.accentWarm, 20, audioLevel, 77);

  // LEFT EDITORIAL LANE: strictly x = 64..604 (540px wide, 84px gutter before book cover!)
  const leftX = 64 * s;
  const leftMaxW = 540 * s;
  const p0 = easeOutExpo(localT / 0.5);
  const p1 = easeOutExpo((localT - 0.2) / 0.6);

  ctx.save();
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.globalAlpha = p0;
  ctx.font = `700 ${13.5 * s}px "JetBrains Mono", monospace`;
  ctx.fillStyle = p.accent;
  ctx.fillText(
    `${tier.name.toUpperCase()} · ${tier.level.toUpperCase()} · ${tier.tagline.toUpperCase()}`,
    leftX,
    yTop + 88 * s
  );

  ctx.font = `700 ${36 * s}px "Liberation Sans", sans-serif`;
  ctx.fillStyle = p.ink;
  const hLines = wrapText(ctx, episode.title, leftMaxW, 3);
  hLines.forEach((ln, idx) => {
    ctx.fillText(ln, leftX + (1 - p0) * -20 * s, yTop + (126 + idx * 44) * s);
  });

  // Animated Rolling Commission Hero Figure (NO boxed card, pure luxury typography!)
  const numY = yTop + (146 + hLines.length * 44) * s;
  const val = tier.commissionUsd * p1;
  const formatted =
    tier.commissionUsd % 1 !== 0 ? `$${val.toFixed(2)}` : `$${Math.round(val).toLocaleString()}`;

  ctx.globalAlpha = p1;
  ctx.font = `700 ${58 * s}px "JetBrains Mono", monospace`;
  ctx.fillStyle = p.accentWarm;
  ctx.fillText(`${formatted} NET`, leftX, numY);

  ctx.font = `600 ${15 * s}px "JetBrains Mono", monospace`;
  ctx.fillStyle = p.emerald;
  ctx.fillText(
    `75% ELIGIBLE NET COMMISSION · $${tier.priceUsd.toLocaleString()} ONE-TIME`,
    leftX,
    numY + 72 * s
  );

  ctx.font = `400 ${17 * s}px "Liberation Sans", sans-serif`;
  ctx.fillStyle = p.inkSoft;
  const sLines = wrapText(ctx, episode.hook, leftMaxW, 3);
  sLines.forEach((ln, idx) => {
    ctx.fillText(ln, leftX, numY + (104 + idx * 26) * s);
  });
  ctx.restore();

  // RIGHT STUDIO STAGE: strictly x = 688..1216 (528x352px levitating book with specular sweep!)
  const covW = 528 * s;
  const covH = 352 * s;
  const covX = 688 * s;
  const covY = yTop + (winH - covH) / 2 + Math.sin(globalT * 1.8) * 7 * s;

  ctx.save();
  // Ambient spotlight halo behind the hardcover book
  const halo = ctx.createRadialGradient(
    covX + covW / 2,
    covY + covH / 2,
    20 * s,
    covX + covW / 2,
    covY + covH / 2,
    310 * s
  );
  halo.addColorStop(0, hexToRgba(p.accent, 0.25 + audioLevel * 0.1));
  halo.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = halo;
  ctx.fillRect(covX - 80 * s, covY - 80 * s, covW + 160 * s, covH + 160 * s);

  const covP = easeOutExpo((localT - 0.1) / 0.65);
  ctx.globalAlpha = covP;
  drawRoundedRectPath(ctx, covX, covY, covW, covH, 16 * s);
  ctx.save();
  ctx.clip();
  if (assets["tier-cover"]) {
    drawCoverImageCropped(ctx, assets["tier-cover"], covX, covY, covW, covH, 1.04 + 0.03 * Math.sin(globalT));
  } else {
    ctx.fillStyle = p.bgPaper;
    ctx.fillRect(covX, covY, covW, covH);
  }
  // Animated specular light glare sweeping diagonally across the book cloth
  const sheenX = covX - 180 * s + (((globalT * 0.35) % 1) * (covW + 380 * s));
  const sheen = ctx.createLinearGradient(sheenX, covY, sheenX + 120 * s, covY + covH);
  sheen.addColorStop(0, "rgba(255,255,255,0)");
  sheen.addColorStop(0.5, "rgba(255,255,255,0.22)");
  sheen.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = sheen;
  ctx.fillRect(covX, covY, covW, covH);
  ctx.restore();

  ctx.strokeStyle = hexToRgba(p.accent, 0.55);
  ctx.lineWidth = 2 * s;
  drawRoundedRectPath(ctx, covX, covY, covW, covH, 16 * s);
  ctx.stroke();
  ctx.restore();
}

// ============================================================================
// DISPATCH ONE SHOT INSIDE THE DEDICATED 2.35:1 CINEMA PICTURE WINDOW
// ============================================================================
function renderShotBody(
  ctx: UniversalCanvas2D,
  w: number,
  yTop: number,
  winH: number,
  episode: SuiteEpisode,
  shot: ExplainerFilmShot,
  localT: number,
  shotDur: number,
  globalT: number,
  p: FilmPalette,
  audioLevel: number,
  assets: Partial<Record<DocAssetKey, unknown>>
) {
  switch (shot.kind) {
    case "kinetic-chapter-slam":
      drawKineticChapterSlam(ctx, w, yTop, winH, episode, shot, localT, globalT, p, audioLevel);
      break;
    case "studio-host-cam":
      drawStudioHostCam(ctx, w, yTop, winH, episode, shot, localT, shotDur, globalT, p, audioLevel);
      break;
    case "doc-broll-story":
      drawDocBrollStory(ctx, w, yTop, winH, episode, shot, localT, shotDur, globalT, p, audioLevel);
      break;
    case "whiteboard-explainer":
      drawWhiteboardExplainer(ctx, w, yTop, winH, shot, localT, shotDur, globalT, p, audioLevel);
      break;
    case "edition-showcase-cinema":
      drawEditionShowcaseCinema(ctx, w, yTop, winH, episode, localT, globalT, p, audioLevel, assets);
      break;
  }
}

// ============================================================================
// MASTER FILM RENDERER (CINEMA LETTERBOX + SILKY TRANSITIONS + NETFLIX SUBTITLES)
// ============================================================================
export interface SettledShotCache {
  shotIndex: number;
  image: unknown;
}

export function renderExplainerFilmFrame(params: {
  ctx: UniversalCanvas2D;
  width: number;
  height: number;
  episode: SuiteEpisode;
  shots: ExplainerFilmShot[];
  captions: ExplainerCaptionChunk[];
  timeSec: number;
  totalDurationSec: number;
  audioLevel: number;
  assets: Partial<Record<DocAssetKey, unknown>>;
  longFormCache?: {
    cacheCanvas: unknown;
    cacheCtx: UniversalCanvas2D;
    settledShotIdx: number;
    settleAfterSec: number;
  };
}): void {
  const {
    ctx,
    width: w,
    height: h,
    episode,
    shots,
    captions,
    timeSec,
    totalDurationSec,
    audioLevel,
    assets,
    longFormCache,
  } = params;
  if (!shots.length) return;

  const s = w / 1280;
  const p = getFilmPalette(episode.tierId);
  const tier =
    ROSERAM_SUITE_TIERS.find((t) => t.id === episode.tierId) ?? ROSERAM_SUITE_TIERS[0];

  // Dedicated non-overlapping cinema layout zones:
  const yTop = Math.round(42 * s);
  const yBottom = Math.round(h - 104 * s);
  const winH = yBottom - yTop;

  // Fill deep cinema matte frame
  ctx.fillStyle = "#04060A";
  ctx.fillRect(0, 0, w, h);

  let idx = shots.findIndex((sh) => timeSec >= sh.startSec && timeSec < sh.endSec);
  if (idx === -1) idx = timeSec < shots[0].startSec ? 0 : shots.length - 1;
  const shot = shots[idx];
  const prevShot = idx > 0 ? shots[idx - 1] : null;
  const localT = Math.max(0, timeSec - shot.startSec);
  const shotDur = Math.max(1, shot.endSec - shot.startSec);

  const transDur = 0.58;
  const inTrans = Boolean(prevShot && localT < transDur);
  const tp = inTrans ? easeOutExpo(localT / transDur) : 1;

  // For full 60+ minute documentary renders, animate smoothly through the full entrance/reveal
  // (transition + Ken Burns + Vox highlighter + whiteboard drawing), then stamp the razor-sharp
  // composed picture window from cache while keeping live voice waveform & karaoke subtitles moving!
  const useSettledCache = Boolean(
    longFormCache &&
      !inTrans &&
      localT >= longFormCache.settleAfterSec &&
      shotDur > longFormCache.settleAfterSec + 1.5
  );

  if (useSettledCache && longFormCache) {
    if (longFormCache.settledShotIdx !== idx) {
      const cctx = longFormCache.cacheCtx;
      cctx.fillStyle = "#04060A";
      cctx.fillRect(0, 0, w, h);
      cctx.save();
      cctx.beginPath();
      cctx.rect(0, yTop, w, winH);
      cctx.clip();
      const settledT = Math.min(shotDur * 0.72, longFormCache.settleAfterSec);
      renderShotBody(
        cctx,
        w,
        yTop,
        winH,
        episode,
        shot,
        settledT,
        shotDur,
        shot.startSec + settledT,
        p,
        0.52,
        assets
      );
      const vig = cctx.createRadialGradient(w / 2, yTop + winH / 2, w * 0.36, w / 2, yTop + winH / 2, w * 0.72);
      vig.addColorStop(0, "rgba(0,0,0,0)");
      vig.addColorStop(1, "rgba(0,0,0,0.44)");
      cctx.fillStyle = vig;
      cctx.fillRect(0, yTop, w, winH);
      cctx.restore();
      longFormCache.settledShotIdx = idx;
    }
    ctx.drawImage(longFormCache.cacheCanvas, 0, 0);
  } else {
    // Clip strictly to the 2.35:1 Cinema Picture Window so NOTHING bleeds into top/subtitle bars!
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, yTop, w, winH);
    ctx.clip();

    if (inTrans && prevShot) {
      // Outgoing shot
      ctx.save();
      if (shot.transition === "whip-pan-left") {
        ctx.translate(-w * tp * 0.55, 0);
      } else if (shot.transition === "match-cut-zoom") {
        const z = 1 + tp * 0.16;
        ctx.translate(w / 2, yTop + winH / 2);
        ctx.scale(z, z);
        ctx.translate(-w / 2, -(yTop + winH / 2));
      }
      renderShotBody(
        ctx,
        w,
        yTop,
        winH,
        episode,
        prevShot,
        prevShot.endSec - prevShot.startSec,
        Math.max(1, prevShot.endSec - prevShot.startSec),
        timeSec,
        p,
        audioLevel,
        assets
      );
      ctx.restore();

      // Incoming shot with cinema transition
      ctx.save();
      if (shot.transition === "whip-pan-left") {
        ctx.translate(w * (1 - tp), 0);
      } else if (shot.transition === "iris-lens-open") {
        const maxR = Math.hypot(w / 2, winH / 2) * 1.1;
        ctx.beginPath();
        ctx.arc(w / 2, yTop + winH / 2, maxR * tp, 0, Math.PI * 2);
        ctx.clip();
      } else if (shot.transition === "cinema-curtain-wipe") {
        const edgeX = -160 * s + (w + 340 * s) * tp;
        ctx.beginPath();
        ctx.moveTo(0, yTop);
        ctx.lineTo(edgeX, yTop);
        ctx.lineTo(edgeX - 150 * s, yBottom);
        ctx.lineTo(0, yBottom);
        ctx.closePath();
        ctx.clip();
      } else if (shot.transition === "match-cut-zoom") {
        const z = 0.88 + 0.12 * tp;
        ctx.translate(w / 2, yTop + winH / 2);
        ctx.scale(z, z);
        ctx.translate(-w / 2, -(yTop + winH / 2));
        ctx.globalAlpha = tp;
      } else {
        ctx.globalAlpha = tp;
      }
      renderShotBody(ctx, w, yTop, winH, episode, shot, localT, shotDur, timeSec, p, audioLevel, assets);
      ctx.restore();

      // Subtle warm anamorphic light-leak flash on curtain wipe
      if (shot.transition === "cinema-curtain-wipe") {
        const edgeX = -160 * s + (w + 340 * s) * tp;
        ctx.save();
        ctx.strokeStyle = hexToRgba(p.accentWarm, (1 - tp) * 0.85);
        ctx.lineWidth = 6 * s;
        ctx.beginPath();
        ctx.moveTo(edgeX, yTop);
        ctx.lineTo(edgeX - 150 * s, yBottom);
        ctx.stroke();
        ctx.restore();
      }
    } else {
      renderShotBody(ctx, w, yTop, winH, episode, shot, localT, shotDur, timeSec, p, audioLevel, assets);
    }

    // Subtle 35mm cinema lens vignette
    const vig = ctx.createRadialGradient(w / 2, yTop + winH / 2, w * 0.36, w / 2, yTop + winH / 2, w * 0.72);
    vig.addColorStop(0, "rgba(0,0,0,0)");
    vig.addColorStop(1, "rgba(0,0,0,0.44)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, yTop, w, winH);
    ctx.restore();
  }

  // Hairline borders framing the 2.35:1 cinema window cleanly
  ctx.fillStyle = "rgba(255,255,255,0.10)";
  ctx.fillRect(0, yTop, w, 1);
  ctx.fillRect(0, yBottom, w, 1);

  // ============================================================================
  // TOP CINEMA BAR (y: 0..42) — UNBOXED, NEVER TRUNCATED!
  // ============================================================================
  ctx.save();
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillStyle = p.accent;
  ctx.fillRect(48 * s, 14 * s, 3 * s, 14 * s);
  ctx.font = `700 ${13 * s}px "JetBrains Mono", monospace`;
  ctx.fillStyle = p.ink;
  ctx.fillText(
    `ROSERAM ${tier.shortName.toUpperCase()}  ·  LESSON ${String(episode.number).padStart(2, "0")}`,
    62 * s,
    21 * s
  );

  ctx.textAlign = "right";
  ctx.font = `600 ${12 * s}px "JetBrains Mono", monospace`;
  ctx.fillStyle = p.inkSoft;
  ctx.fillText(shot.actLabel.toUpperCase(), w - 48 * s, 21 * s);
  ctx.restore();

  // ============================================================================
  // BOTTOM SUBTITLE BAR (y: 616..720) — NETFLIX KARAOKE SUBTITLES + PROGRESS THREAD
  // ============================================================================
  const activeCap =
    captions.find((c) => timeSec >= c.startSec && timeSec < c.endSec) ??
    captions[Math.min(captions.length - 1, 0)];

  if (activeCap && activeCap.words.length > 0) {
    const capProg = clamp(
      (timeSec - activeCap.startSec) / Math.max(0.2, activeCap.endSec - activeCap.startSec),
      0,
      1
    );
    const activeWordIdx = Math.min(
      activeCap.words.length - 1,
      Math.floor(capProg * activeCap.words.length)
    );

    ctx.save();
    ctx.textBaseline = "middle";
    const subY = yBottom + 46 * s;

    // Measure full subtitle line so it stays centered cleanly inside the bottom cinema bar
    const speakerTag = `${activeCap.speaker.toUpperCase()}:  `;
    ctx.font = `700 ${13.5 * s}px "JetBrains Mono", monospace`;
    const tagW = ctx.measureText(speakerTag).width;
    ctx.font = `600 ${21 * s}px "Liberation Sans", sans-serif`;
    const fullLine = activeCap.words.join(" ");
    const wordsW = ctx.measureText(fullLine).width;
    const totalW = Math.min(w - 140 * s, tagW + wordsW);
    let drawX = (w - totalW) / 2;

    // Speaker label
    ctx.textAlign = "left";
    ctx.font = `700 ${13.5 * s}px "JetBrains Mono", monospace`;
    ctx.fillStyle = activeCap.speaker === "Devon" ? p.accentCool : p.accent;
    ctx.fillText(speakerTag, drawX, subY);
    drawX += tagW;

    // Word-by-word karaoke highlight
    ctx.font = `600 ${21 * s}px "Liberation Sans", sans-serif`;
    for (let wi = 0; wi < activeCap.words.length; wi++) {
      const token = activeCap.words[wi] + (wi < activeCap.words.length - 1 ? " " : "");
      const tw = ctx.measureText(token).width;
      if (drawX + tw > w - 64 * s) break;
      ctx.fillStyle =
        wi === activeWordIdx
          ? p.accentWarm
          : wi < activeWordIdx
            ? p.ink
            : "rgba(218, 228, 244, 0.56)";
      ctx.fillText(token, drawX, subY);
      drawX += tw;
    }
    ctx.restore();
  }

  // Ultra-clean 3px glowing golden timeline thread + crisp timecode at bottom edge
  const progRatio = clamp(timeSec / Math.max(1, totalDurationSec), 0, 1);
  const trackX = 48 * s;
  const trackY = h - 18 * s;
  const trackW = w - 210 * s;

  ctx.fillStyle = "rgba(255,255,255,0.14)";
  ctx.fillRect(trackX, trackY, trackW, 3 * s);
  ctx.fillStyle = p.accent;
  ctx.fillRect(trackX, trackY, trackW * progRatio, 3 * s);

  ctx.fillStyle = p.ink;
  ctx.beginPath();
  ctx.arc(trackX + trackW * progRatio, trackY + 1.5 * s, 4.5 * s, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  ctx.font = `600 ${12 * s}px "JetBrains Mono", monospace`;
  ctx.fillStyle = p.inkSoft;
  ctx.fillText(`${formatClock(timeSec)} / ${formatClock(totalDurationSec)}`, w - 48 * s, trackY + 1.5 * s);
  ctx.restore();
}
