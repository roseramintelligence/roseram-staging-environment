import {
  ROSERAM_SUITE_TIERS,
  type SuiteEpisode,
  type SuiteTierId,
} from "../data/roseramSuiteCatalog";
import type { UniversalCanvas2D } from "./cinemaMotionEngine";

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
  | "five-tier-skyline";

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
  camAngle?: "marcus" | "devon" | "split-debate";
  lowerThirdName?: string;
  lowerThirdRole?: string;
  // Documentary B-roll options
  assetKey?: DocAssetKey;
  panDirection?: "zoom-in" | "zoom-out" | "pan-right" | "pan-left";
  anchorSide?: "left" | "right";
  highlightWord?: string;
  overlayHeadline?: string;
  overlayNote?: string;
  calloutTag?: string;
  calloutTone?: "amber" | "crimson" | "emerald" | "sky";
  // Whiteboard explainer options
  diagram?: WhiteboardDiagramId;
  diagramTitle?: string;
  diagramSubtitle?: string;
  // Kinetic title slam options
  slamLines?: string[];
  slamKicker?: string;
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
// STORYBOARD BUILDER — ZERO SLIDES! TRUE DOCUMENTARY + EXPLAINER PACING
// ============================================================================
export function buildExplainerFilmStoryboard(
  episode: SuiteEpisode,
  totalDurationSec: number
): { shots: ExplainerFilmShot[]; captions: ExplainerCaptionChunk[] } {
  const tier =
    ROSERAM_SUITE_TIERS.find((t) => t.id === episode.tierId) ?? ROSERAM_SUITE_TIERS[0];

  const isShort = totalDurationSec <= 240;
  const targetShotCount = isShort ? 12 : clamp(Math.round(totalDurationSec / 52), 48, 76);

  // Tier-tailored primary 35mm documentary B-roll so Spark, Neural, Agentic, Hyper, and Apex
  // each feel like their own bespoke real-life documentary production!
  const tierLeadAssets: Record<SuiteTierId, [DocAssetKey, DocAssetKey, DocAssetKey, DocAssetKey]> = {
    spark: ["midnight-coder", "dawn-founder", "creator-writing", "marble-ascent"],
    neural: ["neural-studio", "creator-writing", "closer-call", "sovereign-freedom"],
    agentic: ["agentic-lab", "boardroom-conviction", "closer-call", "marble-ascent"],
    hyper: ["hyper-warroom", "boardroom-conviction", "closer-call", "sovereign-freedom"],
    apex: ["apex-leadership", "hyper-warroom", "boardroom-conviction", "sovereign-freedom"],
  };
  const [broll1, broll2, broll3, broll4] = tierLeadAssets[episode.tierId] ?? tierLeadAssets.spark;
  const sceneHeadlines = episode.scenes.map((sc) => sc.headline).filter(Boolean);
  const hPick = (idx: number, fallback: string) =>
    sceneHeadlines.length > 0 ? sceneHeadlines[idx % sceneHeadlines.length] : fallback;

  const templateCycle: Array<Omit<ExplainerFilmShot, "index" | "startSec" | "endSec">> = [
    {
      actLabel: "ACT I · THE ILLUSION",
      kind: "kinetic-chapter-slam",
      transition: "film-crossfade",
      speaker: "Marcus",
      slamKicker: `${tier.name.toUpperCase()} · LESSON ${String(episode.number).padStart(2, "0")}`,
      slamLines:
        episode.number === 1
          ? ["ANYONE CAN", "BUILD AN APP.", "ALMOST NOBODY", "LEADS."]
          : (() => {
              const trimWords = (str: string, max: number) => {
                const ws = str.trim().split(/\s+/);
                let out = "";
                for (const w of ws) {
                  if ((out ? out.length + 1 : 0) + w.length > max) break;
                  out = out ? `${out} ${w}` : w;
                }
                return (out || ws[0] || "").toUpperCase();
              };
              const mainPart = episode.title.split(":")[0].trim();
              return [
                trimWords(mainPart, 26),
                `${tier.name.toUpperCase()} STANDARD`,
                `$${tier.commissionUsd.toLocaleString()} NET PER SALE`,
              ];
            })(),
    },
    {
      actLabel: "STUDIO · MARCUS ON AIR",
      kind: "studio-host-cam",
      transition: "whip-pan-left",
      speaker: "Marcus",
      camAngle: "marcus",
      lowerThirdName: "MARCUS VANE",
      lowerThirdRole: "Lead Founder · Roseram Academy",
    },
    {
      actLabel: `DOCUMENTARY · ${tier.shortName.toUpperCase()} REALITY`,
      kind: "doc-broll-story",
      transition: "cinema-curtain-wipe",
      speaker: "Marcus",
      assetKey: broll1,
      panDirection: "zoom-in",
      anchorSide: "right",
      calloutTag: "THE HARD TRUTH",
      calloutTone: "crimson",
      highlightWord: episode.tierId === "spark" ? "ZERO INCOME" : "REAL LEVERAGE",
      overlayHeadline: hPick(0, "14 unfinished apps. Zero real customers."),
      overlayNote: episode.coreTruth,
    },
    {
      actLabel: "EXPLAINER · THE GREAT DIVERGENCE",
      kind: "whiteboard-explainer",
      transition: "iris-lens-open",
      speaker: "Devon",
      diagram: "divergence-curve",
      diagramTitle: "Why Code Crashes While Character Compounds",
      diagramSubtitle: "When everyone has the same AI tools, the operator becomes the entire moat.",
    },
    {
      actLabel: "STUDIO · DEVON BREAKS IT DOWN",
      kind: "studio-host-cam",
      transition: "whip-pan-left",
      speaker: "Devon",
      camAngle: "devon",
      lowerThirdName: "DEVON COLE",
      lowerThirdRole: "Growth & High-Ticket Strategist",
    },
    {
      actLabel: "DOCUMENTARY · THE OPERATOR STANDARD",
      kind: "doc-broll-story",
      transition: "film-crossfade",
      speaker: "Devon",
      assetKey: broll2,
      panDirection: "pan-right",
      anchorSide: "left",
      calloutTag: `${tier.name.toUpperCase()} CRAFT`,
      calloutTone: "amber",
      highlightWord: "STANDARDS FIRST",
      overlayHeadline: hPick(1, "Build the person worthy of the business."),
      overlayNote: episode.hook,
    },
    {
      actLabel: "EXPLAINER · TWO PATHS",
      kind: "whiteboard-explainer",
      transition: "cinema-curtain-wipe",
      speaker: "Marcus",
      diagram: "tool-collector-vs-operator",
      diagramTitle: "Tool Collector vs. High-Ticket Operator",
      diagramSubtitle: "Same internet. Same AI models. Completely different daily identity.",
    },
    {
      actLabel: "STUDIO · LIVE DEBATE",
      kind: "studio-host-cam",
      transition: "match-cut-zoom",
      speaker: "Marcus",
      camAngle: "split-debate",
      lowerThirdName: "MARCUS & DEVON",
      lowerThirdRole: "Unfiltered Operator Roundtable",
    },
    {
      actLabel: "DOCUMENTARY · CONVICTION CLOSES",
      kind: "doc-broll-story",
      transition: "film-crossfade",
      speaker: "Devon",
      assetKey: broll3,
      panDirection: "zoom-in",
      anchorSide: "left",
      calloutTag: "HIGH-TICKET AUTHORITY",
      calloutTone: "emerald",
      highlightWord: "PURE CONVICTION",
      overlayHeadline: hPick(2, "Buyers invest in certainty, never hesitation."),
      overlayNote: `Command $${tier.priceUsd.toLocaleString()} offers and keep 75% ($${tier.commissionUsd.toLocaleString()} net).`,
    },
    {
      actLabel: "EXPLAINER · THE FLYWHEEL",
      kind: "whiteboard-explainer",
      transition: "iris-lens-open",
      speaker: "Marcus",
      diagram: "identity-flywheel",
      diagramTitle: "The Identity-to-Income Flywheel",
      diagramSubtitle: "Upgrade who you are, and your online income has no choice but to catch up.",
    },
    {
      actLabel: "DOCUMENTARY · CLOSING STANDARD",
      kind: "doc-broll-story",
      transition: "whip-pan-left",
      speaker: "Marcus",
      assetKey: "closer-call",
      panDirection: "pan-left",
      anchorSide: "right",
      calloutTag: "75% COMMISSION MATH",
      calloutTone: "sky",
      highlightWord: `$${tier.commissionUsd.toLocaleString()} NET`,
      overlayHeadline: hPick(3, "Speak clearly. Lead calmly. Close cleanly."),
      overlayNote: episode.summary,
    },
    {
      actLabel: "EXPLAINER · 5-TIER ASCENSION",
      kind: "whiteboard-explainer",
      transition: "whip-pan-left",
      speaker: "Devon",
      diagram: "five-tier-skyline",
      diagramTitle: "The 5-Tier Roseram 75% Commission Skyline",
      diagramSubtitle: "From $18.75 first proof in Spark to $2,250 executive decisions in Apex.",
    },
    {
      actLabel: "DOCUMENTARY · STEP ABOVE THE CROWD",
      kind: "doc-broll-story",
      transition: "film-crossfade",
      speaker: "Marcus",
      assetKey: broll4,
      panDirection: "zoom-out",
      anchorSide: "left",
      calloutTag: `${tier.name.toUpperCase()} EDITION`,
      calloutTone: "amber",
      highlightWord: "BUILD A REAL LIFE",
      overlayHeadline: hPick(4, "Step out of the crowd. Own your future."),
      overlayNote: episode.coreTruth,
    },
    {
      actLabel: "EDITION · PHYSICAL CRAFT",
      kind: "edition-showcase-cinema",
      transition: "cinema-curtain-wipe",
      speaker: "Marcus",
      assetKey: "tier-cover",
      overlayHeadline: episode.title,
      overlayNote: episode.hook,
    },
    {
      actLabel: "DOCUMENTARY · SOVEREIGN LIFE",
      kind: "doc-broll-story",
      transition: "film-crossfade",
      speaker: "Devon",
      assetKey: "sovereign-freedom",
      panDirection: "pan-left",
      anchorSide: "right",
      calloutTag: "THE DESTINATION",
      calloutTone: "amber",
      highlightWord: "ON YOUR TERMS",
      overlayHeadline: "A real business. A real life.",
      overlayNote: episode.actionDrill,
    },
  ];

  const selectedTemplates: Array<Omit<ExplainerFilmShot, "index" | "startSec" | "endSec">> = [];
  const lessonOffset = episode.number === 1 ? 0 : (episode.number * 2 - 1) % 7;
  const middlePool = templateCycle.slice(1, templateCycle.length - 2);

  for (let i = 0; i < targetShotCount; i++) {
    if (i === 0) {
      selectedTemplates.push(templateCycle[0]);
    } else if (i === targetShotCount - 1) {
      selectedTemplates.push(templateCycle[templateCycle.length - 2]); // Edition Showcase Finale
    } else if (i === targetShotCount - 2) {
      selectedTemplates.push(templateCycle[templateCycle.length - 1]); // Sovereign Freedom B-Roll
    } else if (!isShort && i % 10 === 0) {
      // Periodic MasterClass Chapter Slam every ~8.5 minutes across 60-min films!
      const actNum = Math.floor(i / 10) + 1;
      const chapHeadline = hPick(actNum, episode.title);
      const words = chapHeadline.toUpperCase().split(/\s+/).filter(Boolean);
      const trimLine = (ws: string[], max: number) => {
        let out = "";
        for (const w of ws) {
          if ((out ? out.length + 1 : 0) + w.length > max) break;
          out = out ? `${out} ${w}` : w;
        }
        return out || ws[0] || "";
      };
      const mid = Math.ceil(words.length / 2);
      selectedTemplates.push({
        actLabel: `ACT ${actNum} · CHAPTER RESET`,
        kind: "kinetic-chapter-slam",
        transition: "film-crossfade",
        speaker: actNum % 2 === 0 ? "Devon" : "Marcus",
        slamKicker: `${tier.name.toUpperCase()} · LESSON ${String(episode.number).padStart(2, "0")} · PART ${actNum}`,
        slamLines: [
          trimLine(words.slice(0, mid), 24),
          trimLine(words.slice(mid), 24) || `${tier.name.toUpperCase()} STANDARD`,
        ],
      });
    } else {
      const idx = (i - 1 + lessonOffset) % middlePool.length;
      const base = middlePool[idx];
      // Add act variation label on long 60-min films so each return feels fresh
      const passNum = Math.floor((i - 1) / middlePool.length) + 1;
      selectedTemplates.push({
        ...base,
        actLabel:
          !isShort && passNum > 1
            ? `${base.actLabel} · PT ${passNum}`
            : base.actLabel,
      });
    }
  }

  // Give slightly punchier timing to kinetic title slams (6.5s) & balanced 10-12s to story shots
  const weights = selectedTemplates.map((s) =>
    s.kind === "kinetic-chapter-slam" ? 0.65 : s.kind === "edition-showcase-cinema" ? 0.95 : 1.05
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

  // Build clean word-by-word karaoke broadcast subtitles from the lesson's dialogue
  const rawTurns = episode.dialogue.map((d) => ({
    speaker: (d.speaker === "Devon" ? "Devon" : "Marcus") as "Marcus" | "Devon",
    words: cleanSpoken(d.text).split(/\s+/).filter(Boolean),
  }));
  const allChunks: Array<{ speaker: "Marcus" | "Devon"; words: string[] }> = [];
  for (const t of rawTurns) {
    for (let i = 0; i < t.words.length; i += 9) {
      allChunks.push({ speaker: t.speaker, words: t.words.slice(i, i + 9) });
    }
  }
  const captions: ExplainerCaptionChunk[] = [];
  if (allChunks.length > 0) {
    const repeats = totalDurationSec > 260 ? Math.max(1, Math.round(totalDurationSec / 85)) : 1;
    const expanded: Array<{ speaker: "Marcus" | "Devon"; words: string[] }> = [];
    for (let r = 0; r < repeats; r++) {
      for (const c of allChunks) expanded.push(c);
    }
    const totalWords = expanded.reduce((s, c) => s + c.words.length, 0) || 1;
    let tCur = 0;
    for (let i = 0; i < expanded.length; i++) {
      const dur = (expanded[i].words.length / totalWords) * totalDurationSec;
      const end = i === expanded.length - 1 ? totalDurationSec : tCur + dur;
      captions.push({
        startSec: tCur,
        endSec: end,
        speaker: expanded[i].speaker,
        words: expanded[i].words,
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
// SCENE 1: KINETIC NETFLIX / MASTERCLASS CHAPTER SLAM (ZERO BOXES)
// ============================================================================
function drawKineticChapterSlam(
  ctx: UniversalCanvas2D,
  w: number,
  yTop: number,
  winH: number,
  shot: ExplainerFilmShot,
  localT: number,
  globalT: number,
  p: FilmPalette,
  audioLevel: number
) {
  const s = w / 1280;
  const cx = w / 2;
  const cy = yTop + winH / 2;

  // Deep atmospheric slate-navy studio void + sweeping volumetric light beam
  const bg = ctx.createLinearGradient(0, yTop, w, yTop + winH);
  bg.addColorStop(0, p.bgDeep);
  bg.addColorStop(0.5, p.bgPaper);
  bg.addColorStop(1, "#04070D");
  ctx.fillStyle = bg;
  ctx.fillRect(0, yTop, w, winH);

  // Sweeping cinema projector light cone
  const beamX = cx + Math.sin(globalT * 0.7) * 240 * s;
  const beam = ctx.createRadialGradient(beamX, yTop - 40 * s, 20 * s, beamX, cy, 560 * s);
  beam.addColorStop(0, hexToRgba(p.accent, 0.24 + audioLevel * 0.1));
  beam.addColorStop(0.55, hexToRgba(p.accentCool, 0.08));
  beam.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = beam;
  ctx.fillRect(0, yTop, w, winH);

  drawFloatingDustMotes(ctx, w, yTop, winH, globalT, p.accentWarm, 26, audioLevel, 11);

  // Kicker
  const pK = easeOutCubic(localT / 0.45);
  ctx.save();
  ctx.globalAlpha = pK;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `700 ${15 * s}px "JetBrains Mono", monospace`;
  ctx.fillStyle = p.accent;
  ctx.fillText(shot.slamKicker || "ROSERAM MASTERCLASS", cx, yTop + 104 * s);

  // Thin horizontal gold rule slicing outward from center
  const ruleW = 190 * s * easeOutExpo(localT / 0.65);
  ctx.strokeStyle = hexToRgba(p.accent, 0.85);
  ctx.lineWidth = 2 * s;
  ctx.beginPath();
  ctx.moveTo(cx - ruleW / 2, yTop + 132 * s);
  ctx.lineTo(cx + ruleW / 2, yTop + 132 * s);
  ctx.stroke();

  // Big editorial lines slamming in rhythmically!
  const lines = shot.slamLines ?? ["ANYONE CAN", "BUILD AN APP.", "ALMOST NOBODY", "LEADS."];
  const lineSpacing = lines.length >= 4 ? 86 * s : 96 * s;
  const startY = cy - ((lines.length - 1) * lineSpacing) / 2 + 24 * s;
  lines.forEach((line, idx) => {
    const lp = easeOutExpo((localT - 0.18 - idx * 0.34) / 0.55);
    if (lp <= 0.01) return;
    const isFinal = idx === lines.length - 1;
    const scale = 1.14 - 0.14 * lp;
    const y = startY + idx * lineSpacing + (1 - lp) * 28 * s;

    ctx.save();
    ctx.translate(cx, y);
    ctx.scale(scale, scale);
    ctx.globalAlpha = lp;
    ctx.font = `700 ${(isFinal ? 74 : 64) * s}px "Liberation Sans", sans-serif`;
    ctx.fillStyle = isFinal ? p.accentWarm : p.ink;
    ctx.shadowColor = isFinal ? hexToRgba(p.accent, 0.5) : "rgba(0,0,0,0.6)";
    ctx.shadowBlur = (isFinal ? 26 : 12) * s;
    ctx.fillText(line, 0, 0);
    ctx.restore();
  });

  ctx.restore();
}

// ============================================================================
// SCENE 2: REAL-LIFE MULTI-CAM BROADCAST STUDIO (MARCUS & DEVON ON AIR!)
// ============================================================================
function drawStudioHostCam(
  ctx: UniversalCanvas2D,
  w: number,
  yTop: number,
  winH: number,
  shot: ExplainerFilmShot,
  localT: number,
  shotDur: number,
  globalT: number,
  p: FilmPalette,
  audioLevel: number,
  assets: Partial<Record<DocAssetKey, unknown>>
) {
  const s = w / 1280;
  const prog = clamp(localT / Math.max(1, shotDur), 0, 1);

  if (shot.camAngle === "split-debate") {
    // Dynamic Split-Screen Two-Shot Debate: Marcus Left | Devon Right
    const halfW = w / 2;
    const gap = 4 * s;
    const activeLeft = Math.floor(globalT / 3.5) % 2 === 0;

    // Left Half: Marcus
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, yTop, halfW - gap / 2, winH);
    ctx.clip();
    const zoomL = 1.05 + 0.06 * prog + (activeLeft ? audioLevel * 0.014 : 0);
    drawCoverImageCropped(ctx, assets["host-marcus"], 0, yTop, halfW, winH, zoomL, -0.15 + 0.1 * prog, 0);
    if (!activeLeft) {
      ctx.fillStyle = "rgba(4, 7, 13, 0.34)";
      ctx.fillRect(0, yTop, halfW, winH);
    }
    ctx.restore();

    // Right Half: Devon
    ctx.save();
    ctx.beginPath();
    ctx.rect(halfW + gap / 2, yTop, halfW - gap / 2, winH);
    ctx.clip();
    const zoomR = 1.05 + 0.06 * (1 - prog) + (!activeLeft ? audioLevel * 0.014 : 0);
    drawCoverImageCropped(ctx, assets["host-devon"], halfW, yTop, halfW, winH, zoomR, 0.15 - 0.1 * prog, 0);
    if (activeLeft) {
      ctx.fillStyle = "rgba(4, 7, 13, 0.34)";
      ctx.fillRect(halfW, yTop, halfW, winH);
    }
    ctx.restore();

    // Clean vertical gold divider beam
    const divGrad = ctx.createLinearGradient(0, yTop, 0, yTop + winH);
    divGrad.addColorStop(0, "rgba(0,0,0,0)");
    divGrad.addColorStop(0.5, hexToRgba(p.accent, 0.9));
    divGrad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = divGrad;
    ctx.fillRect(halfW - 1.5 * s, yTop, 3 * s, winH);
  } else {
    // Full-Frame Single-Camera Broadcast Close-Up (Marcus or Devon)
    const imgKey: DocAssetKey = shot.camAngle === "devon" ? "host-devon" : "host-marcus";
    const zoom = 1.03 + 0.08 * easeInOutSine(prog) + audioLevel * 0.008;
    const panX = (shot.camAngle === "devon" ? 0.25 : -0.25) * (prog - 0.5) + Math.sin(globalT * 0.75) * 0.04;
    const panY = Math.cos(globalT * 0.55) * 0.04;
    drawCoverImageCropped(ctx, assets[imgKey], 0, yTop, w, winH, zoom, panX, panY);

    // Subtle warm vocal key-light bloom pulsing smoothly near the microphone
    const micX = shot.camAngle === "devon" ? w * 0.42 : w * 0.62;
    const micY = yTop + winH * 0.62;
    const glow = ctx.createRadialGradient(micX, micY, 10 * s, micX, micY, 340 * s);
    glow.addColorStop(0, hexToRgba(p.accent, 0.06 + audioLevel * 0.14));
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, yTop, w, winH);
  }

  // Bottom directional dark cinema gradient so lower-third nameplate reads like Netflix
  const scrim = ctx.createLinearGradient(0, yTop + winH - 180 * s, 0, yTop + winH);
  scrim.addColorStop(0, "rgba(5, 8, 14, 0)");
  scrim.addColorStop(1, "rgba(5, 8, 14, 0.78)");
  ctx.fillStyle = scrim;
  ctx.fillRect(0, yTop + winH - 180 * s, w, 180 * s);

  drawFloatingDustMotes(ctx, w, yTop, winH, globalT, p.accentWarm, 14, audioLevel, 23);

  // Clean Editorial Documentary Lower-Third Nameplate (slides in smoothly, ZERO boxy pill!)
  const ltIn = easeOutExpo(localT / 0.65);
  const ltOut = localT > shotDur - 1.0 ? 1 - easeOutCubic((localT - (shotDur - 1.0)) / 0.8) : 1;
  const ltAlpha = clamp(ltIn * ltOut, 0, 1);

  if (ltAlpha > 0.02 && shot.lowerThirdName) {
    const bx = 56 * s;
    const by = yTop + winH - 76 * s;
    ctx.save();
    ctx.globalAlpha = ltAlpha;
    // Vertical gold accent bar
    ctx.fillStyle = p.accent;
    ctx.fillRect(bx, by, 4 * s, 48 * s * ltIn);

    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.font = `700 ${22 * s}px "Liberation Sans", sans-serif`;
    ctx.fillStyle = p.ink;
    ctx.fillText(shot.lowerThirdName, bx + 16 * s + (1 - ltIn) * -16 * s, by + 1 * s);

    ctx.font = `600 ${13 * s}px "JetBrains Mono", monospace`;
    ctx.fillStyle = p.accentWarm;
    ctx.fillText(
      (shot.lowerThirdRole || "Roseram Broadcast Studio").toUpperCase(),
      bx + 16 * s + (1 - ltIn) * -10 * s,
      by + 29 * s
    );
    ctx.restore();
  }

  // Subtle Live Acoustic Waveform Ribbon in Bottom-Right of Picture Window (never over face!)
  const barCount = 18;
  const barW = 3.5 * s;
  const barGap = 4 * s;
  const ribbonW = barCount * (barW + barGap);
  const rx = w - 56 * s - ribbonW;
  const ry = yTop + winH - 42 * s;
  ctx.save();
  for (let i = 0; i < barCount; i++) {
    const wave = 0.25 + 0.75 * Math.abs(Math.sin(globalT * 9.2 + i * 0.62) * Math.cos(globalT * 4.1 - i * 0.35));
    const hBar = (6 + 34 * wave * audioLevel) * s;
    ctx.fillStyle = hexToRgba(i % 2 === 0 ? p.accent : p.accentWarm, 0.75);
    drawRoundedRectPath(ctx, rx + i * (barW + barGap), ry - hBar / 2, barW, hBar, 2 * s);
    ctx.fill();
  }
  ctx.restore();
}

// ============================================================================
// SCENE 3: REAL-LIFE 35MM DOCUMENTARY B-ROLL + VOX HAND-DRAWN OVERLAYS
// ============================================================================
function drawDocBrollStory(
  ctx: UniversalCanvas2D,
  w: number,
  yTop: number,
  winH: number,
  shot: ExplainerFilmShot,
  localT: number,
  shotDur: number,
  globalT: number,
  p: FilmPalette,
  audioLevel: number,
  assets: Partial<Record<DocAssetKey, unknown>>
) {
  const s = w / 1280;
  const prog = clamp(localT / Math.max(1, shotDur), 0, 1);
  const smooth = easeInOutSine(prog);

  // Smooth Ken Burns Camera Choreography
  let zoom = 1.06;
  let panX = 0;
  let panY = 0;
  if (shot.panDirection === "zoom-in") {
    zoom = 1.03 + 0.14 * smooth;
    panX = (shot.anchorSide === "left" ? 0.16 : -0.16) * smooth;
  } else if (shot.panDirection === "zoom-out") {
    zoom = 1.18 - 0.13 * smooth;
    panY = -0.1 * (1 - smooth);
  } else if (shot.panDirection === "pan-right") {
    zoom = 1.12;
    panX = -0.45 + 0.9 * smooth;
  } else {
    zoom = 1.12;
    panX = 0.45 - 0.9 * smooth;
  }

  const img = shot.assetKey ? assets[shot.assetKey] : assets["dawn-founder"];
  drawCoverImageCropped(ctx, img, 0, yTop, w, winH, zoom, panX, panY);

  // Side-weighted cinema gradient so typography floats effortlessly over photography (ZERO boxes!)
  const isLeft = shot.anchorSide !== "right";
  const sideGrad = ctx.createLinearGradient(isLeft ? 0 : w, 0, isLeft ? w * 0.72 : w * 0.28, 0);
  sideGrad.addColorStop(0, "rgba(5, 8, 15, 0.86)");
  sideGrad.addColorStop(0.55, "rgba(5, 8, 15, 0.48)");
  sideGrad.addColorStop(1, "rgba(5, 8, 15, 0.06)");
  ctx.fillStyle = sideGrad;
  ctx.fillRect(0, yTop, w, winH);

  // Warm Anamorphic Horizontal Lens Flare sweeping softly across upper third
  const flareX = w * (0.2 + 0.65 * prog);
  const flareY = yTop + winH * 0.22;
  const flare = ctx.createRadialGradient(flareX, flareY, 0, flareX, flareY, 260 * s);
  flare.addColorStop(0, hexToRgba(p.accentWarm, 0.14 + audioLevel * 0.06));
  flare.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = flare;
  ctx.fillRect(0, yTop, w, winH);

  drawFloatingDustMotes(ctx, w, yTop, winH, globalT, p.accentWarm, 20, audioLevel, 31 + shot.index);

  // Vox / MagnatesMedia Animated Highlighter + Editorial Callout (Strictly inside 500px side lane!)
  const colX = isLeft ? 64 * s : w - 556 * s;
  const colW = 492 * s;
  const toneColor =
    shot.calloutTone === "crimson"
      ? p.crimson
      : shot.calloutTone === "emerald"
        ? p.emerald
        : shot.calloutTone === "sky"
          ? p.accentCool
          : p.accent;

  const p0 = easeOutExpo((localT - 0.12) / 0.5);
  const p1 = easeOutExpo((localT - 0.34) / 0.55);
  const p2 = easeOutCubic((localT - 0.58) / 0.55);

  ctx.save();
  ctx.textAlign = "left";
  ctx.textBaseline = "top";

  // Small editorial tag with live dot
  ctx.globalAlpha = p0;
  ctx.fillStyle = toneColor;
  ctx.beginPath();
  ctx.arc(colX + 6 * s, yTop + 146 * s, 4.5 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = `700 ${13.5 * s}px "JetBrains Mono", monospace`;
  ctx.fillText((shot.calloutTag || "DOCUMENTARY").toUpperCase(), colX + 20 * s, yTop + 138 * s);

  // Hand-drawn animated Highlighter Brush Stroke sweeping behind the big key phrase!
  const hlText = (shot.highlightWord || "STANDARDS FIRST").toUpperCase();
  ctx.font = `700 ${46 * s}px "Liberation Sans", sans-serif`;
  const hlW = Math.min(colW, ctx.measureText(hlText).width + 26 * s);
  const hlSweep = easeOutExpo((localT - 0.28) / 0.65);

  ctx.save();
  ctx.globalAlpha = 0.92 * p1;
  ctx.fillStyle = hexToRgba(toneColor, 0.9);
  ctx.beginPath();
  ctx.moveTo(colX - 4 * s, yTop + 186 * s);
  ctx.lineTo(colX - 4 * s + hlW * hlSweep, yTop + 182 * s);
  ctx.lineTo(colX - 8 * s + hlW * hlSweep, yTop + 236 * s);
  ctx.lineTo(colX - 8 * s, yTop + 239 * s);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Bold dark-ink text stamped cleanly INSIDE the glowing highlighter stroke
  ctx.save();
  ctx.globalAlpha = p1;
  ctx.font = `700 ${42 * s}px "Liberation Sans", sans-serif`;
  ctx.fillStyle = "#060911";
  ctx.fillText(hlText, colX + 8 * s, yTop + 188 * s, colW - 14 * s);
  ctx.restore();

  // Crisp editorial documentary headline underneath
  ctx.save();
  ctx.globalAlpha = p1;
  ctx.font = `700 ${32 * s}px "Liberation Sans", sans-serif`;
  ctx.fillStyle = p.ink;
  ctx.shadowColor = "rgba(0,0,0,0.65)";
  ctx.shadowBlur = 10 * s;
  const hLines = wrapText(ctx, shot.overlayHeadline || "", colW, 3);
  hLines.forEach((ln, idx) => {
    ctx.fillText(ln, colX + (1 - p1) * -22 * s, yTop + (264 + idx * 40) * s);
  });
  ctx.restore();

  // Animated Hand-Drawn Sketch Underline beneath headline
  const ulY = yTop + (264 + hLines.length * 40 + 8) * s;
  const ulProg = easeOutCubic((localT - 0.55) / 0.6);
  ctx.save();
  ctx.strokeStyle = toneColor;
  ctx.lineWidth = 3 * s;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(colX, ulY);
  ctx.quadraticCurveTo(colX + 95 * s * ulProg, ulY - 5 * s, colX + 190 * s * ulProg, ulY + 2 * s);
  ctx.stroke();
  ctx.restore();

  // Clean concise documentary sub-note with subtle cinema drop-shadow
  ctx.save();
  ctx.globalAlpha = p2;
  ctx.font = `500 ${19 * s}px "Liberation Sans", sans-serif`;
  ctx.fillStyle = "#E2EAF6";
  ctx.shadowColor = "rgba(0,0,0,0.85)";
  ctx.shadowBlur = 8 * s;
  const nLines = wrapText(ctx, shot.overlayNote || "", colW, 3);
  nLines.forEach((ln, idx) => {
    ctx.fillText(ln, colX, ulY + (22 + idx * 28) * s);
  });
  ctx.restore();

  ctx.restore();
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
  ctx.font = `700 ${32 * s}px "Liberation Sans", sans-serif`;
  ctx.fillStyle = p.ink;
  ctx.fillText(shot.diagramTitle || "Visual Explainer", w / 2, yTop + 26 * s);
  ctx.font = `400 ${16.5 * s}px "Liberation Sans", sans-serif`;
  ctx.fillStyle = p.inkSoft;
  ctx.fillText(shot.diagramSubtitle || "", w / 2, yTop + 68 * s);
  ctx.restore();

  // Drawing Stage Window: y = yTop + 112..546 (huge open canvas!)
  const stageX = 96 * s;
  const stageY = yTop + 116 * s;
  const stageW = w - 192 * s;
  const stageH = winH - 152 * s;

  if (shot.diagram === "divergence-curve") {
    // 1. LIVE ANIMATED CURVE: Software Cost Crashing -> $0 vs. Character Value Skyrocketing!
    const axX = stageX + 64 * s;
    const axY = stageY + stageH - 42 * s;
    const axW = stageW - 120 * s;
    const axH = stageH - 70 * s;

    // Draw Axes progressively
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

    ctx.font = `600 ${12 * s}px "JetBrains Mono", monospace`;
    ctx.fillStyle = p.inkSoft;
    ctx.textAlign = "right";
    ctx.fillText("VALUE", axX - 12 * s, axY - axH + 8 * s);
    ctx.textAlign = "center";
    ctx.fillText("2020", axX + 30 * s, axY + 22 * s);
    ctx.fillText("2023", axX + axW * 0.45, axY + 22 * s);
    ctx.fillText("TODAY (AI ERA)", axX + axW - 44 * s, axY + 22 * s);

    // Compute curve points progressively drawn left-to-right!
    const drawP = easeOutCubic((localT - 0.5) / Math.max(2.6, shotDur * 0.55));
    const steps = 60;
    const maxStep = Math.max(2, Math.floor(steps * drawP));

    const getGoldPt = (u: number) => ({
      x: axX + u * axW,
      y: axY - (0.14 + 0.8 * Math.pow(u, 1.85)) * axH,
    });
    const getRedPt = (u: number) => ({
      x: axX + u * axW,
      y: axY - (0.82 * Math.exp(-3.1 * u) + 0.05) * axH,
    });

    // Shaded Opportunity Gap Fill between curves!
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
      fillG.addColorStop(1, hexToRgba(p.accent, 0.22 + audioLevel * 0.08));
      ctx.fillStyle = fillG;
      ctx.fill();
    }

    // Crashing Red Curve (Cost of Writing Code)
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

    // Skyrocketing Gold Curve (Character, Trust & Leadership)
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

    // Live Glowing Drafting Pen Nib at the leading tips!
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

    // Clean curve labels floating cleanly at the right edge when drawn
    if (drawP > 0.55) {
      const lbAlpha = easeOutCubic((drawP - 0.55) / 0.35);
      ctx.globalAlpha = lbAlpha;
      ctx.textAlign = "right";
      ctx.font = `700 ${18 * s}px "Liberation Sans", sans-serif`;
      ctx.fillStyle = p.accentWarm;
      ctx.fillText("CHARACTER, CONVICTION & LEADERSHIP  ↑", axX + axW - 14 * s, axY - axH + 22 * s);

      ctx.fillStyle = p.crimson;
      ctx.fillText("COST OF CODING AN APP  →  $0", axX + axW - 14 * s, axY - 68 * s);

      ctx.textAlign = "center";
      ctx.font = `700 ${15 * s}px "JetBrains Mono", monospace`;
      ctx.fillStyle = p.ink;
      ctx.fillText("THE REAL INCOME MOAT", axX + axW * 0.74, axY - axH * 0.48);
    }
    ctx.restore();
  } else if (shot.diagram === "tool-collector-vs-operator") {
    // 2. ANIMATED CHARACTER MOTION STORY: Dizzy Tool Collector vs. Ascending Operator!
    const halfW = stageW / 2 - 28 * s;
    const leftCx = stageX + halfW / 2;
    const rightCx = stageX + stageW - halfW / 2;
    const midY = stageY + stageH * 0.54;

    // Subtle Center Divider
    ctx.save();
    ctx.strokeStyle = "rgba(255,255,255,0.14)";
    ctx.setLineDash([6 * s, 8 * s]);
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.moveTo(w / 2, stageY + 12 * s);
    ctx.lineTo(w / 2, stageY + stageH - 12 * s);
    ctx.stroke();
    ctx.restore();

    // LEFT: THE TOOL COLLECTOR (Running in Circles -> $0)
    ctx.save();
    ctx.textAlign = "center";
    ctx.font = `700 ${14 * s}px "JetBrains Mono", monospace`;
    ctx.fillStyle = p.crimson;
    ctx.fillText("THE TOOL COLLECTOR", leftCx, stageY + 18 * s);

    // Spinning circular treadmill orbit (generous radius so bubbles never graze center text!)
    const orbitR = 138 * s;
    ctx.strokeStyle = hexToRgba(p.crimson, 0.42);
    ctx.lineWidth = 3 * s;
    ctx.setLineDash([12 * s, 10 * s]);
    ctx.lineDashOffset = -globalT * 65 * s;
    ctx.beginPath();
    ctx.arc(leftCx, midY, orbitR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Distraction bubbles orbiting endlessly
    const distractions = ["NEW AI APP", "PROMPT HACK", "NO OFFER", "DISTRACTION"];
    distractions.forEach((lbl, idx) => {
      const ang = globalT * 0.9 + (idx * Math.PI) / 2;
      const bx = leftCx + Math.cos(ang) * orbitR;
      const by = midY + Math.sin(ang) * orbitR;
      ctx.fillStyle = "rgba(244, 63, 94, 0.18)";
      ctx.strokeStyle = hexToRgba(p.crimson, 0.65);
      ctx.lineWidth = 1.5 * s;
      drawRoundedRectPath(ctx, bx - 60 * s, by - 15 * s, 120 * s, 30 * s, 15 * s);
      ctx.fill();
      ctx.stroke();
      ctx.font = `700 ${11 * s}px "JetBrains Mono", monospace`;
      ctx.fillStyle = "#FDA4AF";
      ctx.textBaseline = "middle";
      ctx.fillText(lbl, bx, by);
    });

    // Center stuck "$0" loop readout
    ctx.font = `700 ${46 * s}px "JetBrains Mono", monospace`;
    ctx.fillStyle = p.crimson;
    ctx.textBaseline = "middle";
    ctx.fillText("$0", leftCx, midY - 6 * s);
    ctx.font = `600 ${12 * s}px "JetBrains Mono", monospace`;
    ctx.fillStyle = p.inkSoft;
    ctx.fillText("BUSY · ZERO PROOF", leftCx, midY + 30 * s);
    ctx.restore();

    // RIGHT: THE HIGH-TICKET OPERATOR (Ascending Vector Path -> Real Income!)
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.font = `700 ${14 * s}px "JetBrains Mono", monospace`;
    ctx.fillStyle = p.emerald;
    ctx.fillText("THE ROSERAM OPERATOR", rightCx, stageY + 18 * s);

    const steps = ["STANDARDS", "CLARITY", "VALUE", "75% NET"];
    const stepW = (halfW - 40 * s) / 4;
    const baseY = stageY + stageH - 28 * s;
    const climbP = easeOutExpo(localT / Math.max(2.2, shotDur * 0.55));

    steps.forEach((st, idx) => {
      const sp = easeOutCubic((localT - 0.25 - idx * 0.32) / 0.55);
      const sx = stageX + stageW - halfW + 20 * s + idx * stepW;
      const hStep = (54 + idx * 54) * s * sp;
      const sy = baseY - hStep;

      const barGrad = ctx.createLinearGradient(sx, sy, sx, baseY);
      barGrad.addColorStop(0, idx === 3 ? p.accent : p.emerald);
      barGrad.addColorStop(1, hexToRgba(idx === 3 ? p.accent : p.emerald, 0.14));
      ctx.fillStyle = barGrad;
      drawRoundedRectPath(ctx, sx + 8 * s, sy, stepW - 16 * s, hStep, 8 * s);
      ctx.fill();

      ctx.globalAlpha = sp;
      ctx.font = `700 ${11.5 * s}px "JetBrains Mono", monospace`;
      ctx.fillStyle = p.ink;
      ctx.fillText(st, sx + stepW / 2, sy - 10 * s);
      ctx.globalAlpha = 1;
    });

    // Glowing ascending trajectory arrow floating cleanly ABOVE every bar label!
    const aStartX = stageX + stageW - halfW + 36 * s;
    const aStartY = baseY - 102 * s;
    const aEndX = stageX + stageW - 36 * s;
    const aEndY = baseY - 274 * s;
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
    // 3. REAL-TIME ROTATING IDENTITY-TO-INCOME FLYWHEEL
    const cx = w / 2;
    const cy = stageY + stageH * 0.52;
    const R = Math.min(stageW, stageH) * 0.37;
    const nodes = ["CHARACTER", "DISCIPLINE", "CONVICTION", "VALUE", "INCOME"];
    const rot = globalT * 0.28;

    ctx.save();
    // Glowing outer orbital track
    ctx.strokeStyle = hexToRgba(p.accent, 0.32);
    ctx.lineWidth = 3 * s;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.stroke();

    // Animated traveling golden pulse arcs along the ring
    for (let k = 0; k < 3; k++) {
      const a0 = rot * 2.2 + (k * Math.PI * 2) / 3;
      ctx.strokeStyle = p.accentWarm;
      ctx.lineWidth = 5 * s;
      ctx.beginPath();
      ctx.arc(cx, cy, R, a0, a0 + 0.55);
      ctx.stroke();
    }

    // Central pulsing Identity Core synced with voice!
    const coreR = (54 + audioLevel * 12) * s;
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

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `700 ${15 * s}px "JetBrains Mono", monospace`;
    ctx.fillStyle = p.accentWarm;
    ctx.fillText("WHO YOU", cx, cy - 10 * s);
    ctx.fillStyle = p.ink;
    ctx.fillText("BECOME", cx, cy + 12 * s);

    // 5 Orbiting Connected Nodes
    nodes.forEach((lbl, idx) => {
      const ang = -Math.PI / 2 + (idx * Math.PI * 2) / nodes.length + rot * 0.4;
      const nx = cx + Math.cos(ang) * R;
      const ny = cy + Math.sin(ang) * R;
      const np = easeOutCubic((localT - 0.15 - idx * 0.18) / 0.5);

      // Spoke to center
      ctx.strokeStyle = hexToRgba(p.accentCool, 0.25 * np);
      ctx.lineWidth = 1.5 * s;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * coreR, cy + Math.sin(ang) * coreR);
      ctx.lineTo(nx, ny);
      ctx.stroke();

      // Node capsule
      ctx.globalAlpha = np;
      ctx.fillStyle = p.bgPaper;
      ctx.strokeStyle = idx === 4 ? p.emerald : p.accent;
      ctx.lineWidth = 2.5 * s;
      drawRoundedRectPath(ctx, nx - 72 * s, ny - 22 * s, 144 * s, 44 * s, 22 * s);
      ctx.fill();
      ctx.stroke();

      ctx.font = `700 ${13 * s}px "JetBrains Mono", monospace`;
      ctx.fillStyle = idx === 4 ? p.emerald : p.ink;
      ctx.fillText(lbl, nx, ny);
      ctx.globalAlpha = 1;
    });
    ctx.restore();
  } else {
    // 4. FIVE-TIER ARCHITECTURAL SKYLINE RISING LIVE
    const tiers = [
      { name: "SPARK", price: "$25", comm: 18.75, pct: 0.28 },
      { name: "NEURAL", price: "$100", comm: 75, pct: 0.44 },
      { name: "AGENTIC", price: "$500", comm: 375, pct: 0.62 },
      { name: "HYPER", price: "$1,000", comm: 750, pct: 0.8 },
      { name: "APEX", price: "$3,000", comm: 2250, pct: 1.0 },
    ];
    const baseY = stageY + stageH - 34 * s;
    const maxH = stageH - 104 * s;
    const slotW = stageW / tiers.length;
    const barW = slotW - 36 * s;

    ctx.save();
    // Horizon ground line
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.moveTo(stageX, baseY);
    ctx.lineTo(stageX + stageW, baseY);
    ctx.stroke();

    const tops: Array<{ x: number; y: number }> = [];

    tiers.forEach((tr, idx) => {
      const rp = easeOutExpo((localT - 0.15 - idx * 0.22) / 0.7);
      const hBar = maxH * tr.pct * rp;
      const x = stageX + idx * slotW + 18 * s;
      const y = baseY - hBar;
      tops.push({ x: x + barW / 2, y });

      const g = ctx.createLinearGradient(x, y, x, baseY);
      g.addColorStop(0, idx === 4 ? p.accent : idx === 0 ? p.accentCool : p.emerald);
      g.addColorStop(1, "rgba(10, 18, 34, 0.25)");
      ctx.fillStyle = g;
      drawRoundedRectPath(ctx, x, y, barW, hBar, 8 * s);
      ctx.fill();

      // Animated rolling commission counter above each spire!
      const liveVal = tr.comm * rp;
      const fmt =
        tr.comm % 1 !== 0
          ? `$${liveVal.toFixed(2)}`
          : `$${Math.round(liveVal).toLocaleString()}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.font = `700 ${22 * s}px "JetBrains Mono", monospace`;
      ctx.fillStyle = idx === 4 ? p.accentWarm : p.ink;
      ctx.fillText(fmt, x + barW / 2, y - 10 * s);

      ctx.textBaseline = "top";
      ctx.font = `700 ${13 * s}px "JetBrains Mono", monospace`;
      ctx.fillStyle = p.ink;
      ctx.fillText(`${tr.name} · ${tr.price}`, x + barW / 2, baseY + 12 * s);
    });

    // Glowing golden ascension arc cleanly floating above rooftops & dollar figures
    if (tops.length === 5) {
      const lineP = easeOutCubic((localT - 0.9) / 0.9);
      if (lineP > 0.02) {
        ctx.strokeStyle = p.accentWarm;
        ctx.lineWidth = 3 * s;
        ctx.shadowColor = hexToRgba(p.accent, 0.7);
        ctx.shadowBlur = 12 * s;
        ctx.beginPath();
        ctx.moveTo(tops[0].x, tops[0].y - 54 * s);
        for (let i = 1; i < tops.length; i++) {
          const seg = clamp(lineP * 4 - (i - 1), 0, 1);
          if (seg <= 0) break;
          const px = tops[i - 1].x + (tops[i].x - tops[i - 1].x) * seg;
          const py = tops[i - 1].y - 54 * s + (tops[i].y - tops[i - 1].y) * seg;
          ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
    }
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
      drawKineticChapterSlam(ctx, w, yTop, winH, shot, localT, globalT, p, audioLevel);
      break;
    case "studio-host-cam":
      drawStudioHostCam(ctx, w, yTop, winH, shot, localT, shotDur, globalT, p, audioLevel, assets);
      break;
    case "doc-broll-story":
      drawDocBrollStory(ctx, w, yTop, winH, shot, localT, shotDur, globalT, p, audioLevel, assets);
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
