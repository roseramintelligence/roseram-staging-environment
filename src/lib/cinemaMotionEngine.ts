import {
  ROSERAM_SUITE_TIERS,
  type SuiteEpisode,
  type SuiteTierId,
} from "../data/roseramSuiteCatalog.ts";

export type CinemaVfxId =
  | "rising-embers-volumetric"
  | "cyber-horizon-grid"
  | "polyhedra-3d-orbit"
  | "aurora-silk-ribbons"
  | "constellation-network"
  | "financial-ticker-rain"
  | "brass-architectural-compass"
  | "isometric-rising-monoliths"
  | "sonic-shockwave-tunnel"
  | "starfield-warp-drift"
  | "prism-shard-kaleidoscope"
  | "sovereign-laurel-spotlights";

export type CinemaTransitionId =
  | "slide-push"
  | "diagonal-blade"
  | "iris-burst"
  | "zoom-punch"
  | "shutter-split"
  | "louver-wipe"
  | "flash-dissolve"
  | "rise-curtain";

export type CinemaSceneLayoutId =
  | "cover-hero-3d"
  | "kinetic-thesis-slam"
  | "versus-slash-split"
  | "rolling-commission-bars"
  | "radial-kpi-gauges"
  | "process-flow-pipeline"
  | "live-typing-terminal"
  | "ascension-staircase-beam"
  | "objection-battle-grid"
  | "closing-manifesto-burst";

export interface CinemaBeat {
  index: number;
  startSec: number;
  endSec: number;
  layout: CinemaSceneLayoutId;
  vfx: CinemaVfxId;
  transition: CinemaTransitionId;
  speaker: "Marcus" | "Devon";
  chapterTag: string;
  headline: string;
  subheadline: string;
  bigNumber?: number;
  bigPrefix?: string;
  bigSuffix?: string;
  bigLabel?: string;
  beforeTitle?: string;
  beforePoints?: string[];
  afterTitle?: string;
  afterPoints?: string[];
  bars?: Array<{ label: string; value: number; prefix?: string; suffix?: string; note: string }>;
  steps?: Array<{ tag: string; title: string; detail: string }>;
  promptText?: string;
  deliverables?: string[];
  objections?: Array<{ pushback: string; reframe: string }>;
  quote?: string;
  actionDrill?: string;
}

export interface CinemaCaptionChunk {
  startSec: number;
  endSec: number;
  speaker: "Marcus" | "Devon";
  words: string[];
}

export interface CinemaPalette {
  bg0: string;
  bg1: string;
  bg2: string;
  surface: string;
  surfaceBorder: string;
  accent: string;
  accentBright: string;
  accentAlt: string;
  positive: string;
  negative: string;
  ink: string;
  inkMuted: string;
}

// Generic Canvas2D-compatible interface so this engine runs identically in both
// browser HTMLCanvasElement and Node @napi-rs/canvas!
export interface UniversalCanvas2D {
  save(): void;
  restore(): void;
  beginPath(): void;
  closePath(): void;
  moveTo(x: number, y: number): void;
  lineTo(x: number, y: number): void;
  arc(x: number, y: number, r: number, s: number, e: number, ccw?: boolean): void;
  arcTo(x1: number, y1: number, x2: number, y2: number, r: number): void;
  quadraticCurveTo(cpx: number, cpy: number, x: number, y: number): void;
  bezierCurveTo(cp1x: number, cp1y: number, cp2x: number, cp2y: number, x: number, y: number): void;
  rect(x: number, y: number, w: number, h: number): void;
  fill(): void;
  stroke(): void;
  clip(): void;
  fillRect(x: number, y: number, w: number, h: number): void;
  strokeRect(x: number, y: number, w: number, h: number): void;
  clearRect(x: number, y: number, w: number, h: number): void;
  translate(x: number, y: number): void;
  rotate(a: number): void;
  scale(x: number, y: number): void;
  fillText(text: string, x: number, y: number, maxWidth?: number): void;
  measureText(text: string): { width: number };
  setLineDash(segments: number[]): void;
  createLinearGradient(x0: number, y0: number, x1: number, y1: number): {
    addColorStop(offset: number, color: string): void;
  };
  createRadialGradient(x0: number, y0: number, r0: number, x1: number, y1: number, r1: number): {
    addColorStop(offset: number, color: string): void;
  };
  drawImage(...args: unknown[]): void;
  fillStyle: unknown;
  strokeStyle: unknown;
  lineWidth: number;
  lineCap: string;
  lineJoin: string;
  lineDashOffset: number;
  globalAlpha: number;
  globalCompositeOperation: string;
  font: string;
  textAlign: string;
  textBaseline: string;
  shadowColor: string;
  shadowBlur: number;
  shadowOffsetX: number;
  shadowOffsetY: number;
}

export const ALL_CINEMA_VFX: CinemaVfxId[] = [
  "rising-embers-volumetric",
  "cyber-horizon-grid",
  "polyhedra-3d-orbit",
  "aurora-silk-ribbons",
  "constellation-network",
  "financial-ticker-rain",
  "brass-architectural-compass",
  "isometric-rising-monoliths",
  "sonic-shockwave-tunnel",
  "starfield-warp-drift",
  "prism-shard-kaleidoscope",
  "sovereign-laurel-spotlights",
];

export const ALL_CINEMA_TRANSITIONS: CinemaTransitionId[] = [
  "slide-push",
  "diagonal-blade",
  "iris-burst",
  "zoom-punch",
  "shutter-split",
  "louver-wipe",
  "flash-dissolve",
  "rise-curtain",
];

export const VFX_HUMAN_LABELS: Record<CinemaVfxId, string> = {
  "rising-embers-volumetric": "Volumetric Embers & Studio Beams",
  "cyber-horizon-grid": "3D Perspective Horizon Grid",
  "polyhedra-3d-orbit": "3D Rotating Wireframe Polyhedra",
  "aurora-silk-ribbons": "Aurora Silk Light Ribbons",
  "constellation-network": "Synaptic 3D Constellation Mesh",
  "financial-ticker-rain": "Kinetic Revenue Stream Matrix",
  "brass-architectural-compass": "Architectural Brass Compass",
  "isometric-rising-monoliths": "Isometric Harmonic Monoliths",
  "sonic-shockwave-tunnel": "Voice-Driven Sonic Shockwaves",
  "starfield-warp-drift": "Deep-Space Starfield Warp",
  "prism-shard-kaleidoscope": "Refracted Prism Light Shards",
  "sovereign-laurel-spotlights": "Dual Sovereign Stage Spotlights",
};

const TIER_CINEMA_PALETTES: Record<SuiteTierId, CinemaPalette> = {
  spark: {
    bg0: "#040B1A",
    bg1: "#0B1B3B",
    bg2: "#0E244D",
    surface: "rgba(13, 30, 62, 0.86)",
    surfaceBorder: "rgba(148, 197, 255, 0.34)",
    accent: "#60A5FA",
    accentBright: "#E2E8F0",
    accentAlt: "#38BDF8",
    positive: "#34D399",
    negative: "#FB7185",
    ink: "#F8FAFC",
    inkMuted: "#A9BEDB",
  },
  neural: {
    bg0: "#04120C",
    bg1: "#0A261B",
    bg2: "#0F3828",
    surface: "rgba(11, 41, 29, 0.86)",
    surfaceBorder: "rgba(212, 163, 89, 0.38)",
    accent: "#D4A359",
    accentBright: "#F5D799",
    accentAlt: "#34D399",
    positive: "#34D399",
    negative: "#F87171",
    ink: "#FAF8F3",
    inkMuted: "#BCD1C2",
  },
  agentic: {
    bg0: "#17040B",
    bg1: "#2F0B17",
    bg2: "#451122",
    surface: "rgba(52, 13, 26, 0.88)",
    surfaceBorder: "rgba(226, 180, 92, 0.42)",
    accent: "#E2B45C",
    accentBright: "#FDE68A",
    accentAlt: "#FB7185",
    positive: "#34D399",
    negative: "#FDA4AF",
    ink: "#FDF8F2",
    inkMuted: "#E8C9CE",
  },
  hyper: {
    bg0: "#060609",
    bg1: "#111117",
    bg2: "#1A1A24",
    surface: "rgba(22, 22, 30, 0.90)",
    surfaceBorder: "rgba(217, 167, 74, 0.44)",
    accent: "#D9A74A",
    accentBright: "#FEF08A",
    accentAlt: "#38BDF8",
    positive: "#34D399",
    negative: "#FB7185",
    ink: "#FAFAFA",
    inkMuted: "#C8C8D4",
  },
  apex: {
    bg0: "#0B0907",
    bg1: "#1A1610",
    bg2: "#262016",
    surface: "rgba(31, 26, 19, 0.90)",
    surfaceBorder: "rgba(229, 193, 105, 0.48)",
    accent: "#E5C169",
    accentBright: "#FFF3CC",
    accentAlt: "#F5EFE0",
    positive: "#34D399",
    negative: "#FB7185",
    ink: "#FCF9F2",
    inkMuted: "#D9CCA9",
  },
};

// Subtle per-lesson accent twist so even lessons in the same tier feel uniquely graded!
const LESSON_ACCENT_TWISTS = [
  "#60A5FA",
  "#34D399",
  "#F59E0B",
  "#38BDF8",
  "#E879F9",
  "#FB923C",
  "#2DD4BF",
  "#A78BFA",
  "#FACC15",
  "#4ADE80",
];

export function getCinemaPaletteForLesson(episode: SuiteEpisode): CinemaPalette {
  const base = TIER_CINEMA_PALETTES[episode.tierId] ?? TIER_CINEMA_PALETTES.spark;
  const altTwist = LESSON_ACCENT_TWISTS[(episode.number * 3) % LESSON_ACCENT_TWISTS.length];
  return {
    ...base,
    accentAlt: episode.number % 2 === 0 ? base.accentAlt : altTwist,
  };
}

export function getPrimaryVfxForLesson(lessonNumber: number): CinemaVfxId {
  return ALL_CINEMA_VFX[(lessonNumber * 5 + 2) % ALL_CINEMA_VFX.length];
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

function easeOutBack(t: number): number {
  const c = clamp(t, 0, 1);
  const c1 = 1.5;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(c - 1, 3) + c1 * Math.pow(c - 1, 2);
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return `rgba(217, 167, 74, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function formatMoney(n: number): string {
  if (n % 1 === 0) return `$${Math.round(n).toLocaleString("en-US")}`;
  return `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function formatClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

function roundRect(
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

function wrapLines(
  ctx: UniversalCanvas2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const lines: string[] = [];
  let cur = "";
  for (let i = 0; i < words.length; i++) {
    const cand = cur ? `${cur} ${words[i]}` : words[i];
    if (ctx.measureText(cand).width <= maxWidth) {
      cur = cand;
    } else {
      if (lines.length === maxLines - 1) {
        let trim = cur || words[i];
        while (trim.length > 4 && ctx.measureText(`${trim}…`).width > maxWidth) {
          trim = trim.slice(0, -1).trimEnd();
        }
        lines.push(`${trim}…`);
        return lines;
      }
      if (cur) lines.push(cur);
      cur = words[i];
    }
  }
  if (cur && lines.length < maxLines) lines.push(cur);
  return lines;
}

/**
 * Builds a fast-paced, zero-duplicate Cinema Storyboard for ANY lesson duration:
 * - Short showcase (~75s): 9 rapid-fire scenes (~8s each!), cycling unique VFX worlds & transitions
 * - 60+ min master: 36 distinct scenes (~100s each) rotating across ALL 12 VFX worlds, 10 layouts, and 8 transitions!
 */
export function buildCinemaStoryboard(
  episode: SuiteEpisode,
  totalDurationSec: number
): { beats: CinemaBeat[]; captions: CinemaCaptionChunk[] } {
  const tier =
    ROSERAM_SUITE_TIERS.find((t) => t.id === episode.tierId) ?? ROSERAM_SUITE_TIERS[0];

  const isShortShowcase = totalDurationSec <= 240;
  const sceneCount = isShortShowcase ? 9 : Math.min(36, Math.max(24, Math.round(totalDurationSec / 110)));

  const layoutsOrder: CinemaSceneLayoutId[] = [
    "cover-hero-3d",
    "kinetic-thesis-slam",
    "versus-slash-split",
    "rolling-commission-bars",
    "process-flow-pipeline",
    "live-typing-terminal",
    "radial-kpi-gauges",
    "ascension-staircase-beam",
    "objection-battle-grid",
    "closing-manifesto-burst",
  ];

  // Uniquely permute middle layouts per lessonNumber so no two lessons ever follow the same visual arc
  const middleLayouts = layoutsOrder.slice(1, -1);
  const seedStep = 1 + ((episode.number * 3) % (middleLayouts.length - 1));
  const permutedMid: CinemaSceneLayoutId[] = [];
  for (let i = 0; i < middleLayouts.length; i++) {
    permutedMid.push(middleLayouts[(episode.number + i * seedStep) % middleLayouts.length]);
  }
  // Ensure every unique layout appears without duplicates in the base cycle
  const uniqueMid = Array.from(new Set([...permutedMid, ...middleLayouts]));

  // Unique VFX rotation starting at this lesson's bespoke VFX signature (changes every scene!)
  const vfxStart = (episode.number * 5 + 2) % ALL_CINEMA_VFX.length;
  const vfxStep = episode.number % 2 === 0 ? 5 : 7; // coprime with 12 -> visits ALL 12 VFX worlds!

  const transStart = (episode.number * 3) % ALL_CINEMA_TRANSITIONS.length;

  const baseScenes = episode.scenes;
  const segDur = totalDurationSec / sceneCount;

  const headlineDeck = [
    episode.title,
    episode.coreTruth.length <= 54 ? episode.coreTruth : `Why ${tier.shortName} Proof Beats Empty Hype`,
    `Amateur Excuses vs ${tier.shortName} Execution`,
    `The ${formatMoney(tier.commissionUsd)} Commission Engine`,
    `3-Step ${tier.shortName} Revenue Architecture`,
    `Live Workspace Playbook & Scripts`,
    `Monthly ${tier.shortName} Income Velocity`,
    `Spark $25 to Apex $3,000 Ascension`,
    `Crushing Buyer Hesitation Cleanly`,
    `Execute Lesson ${String(episode.number).padStart(2, "0")} Today`,
    `Building the Person Worthy of Wealth`,
    `100 Qualified Buyers Beat 100k Views`,
  ];

  const beats: CinemaBeat[] = [];
  for (let i = 0; i < sceneCount; i++) {
    const layout: CinemaSceneLayoutId =
      i === 0
        ? "cover-hero-3d"
        : i === sceneCount - 1
          ? "closing-manifesto-burst"
          : uniqueMid[(i - 1) % uniqueMid.length];

    const vfx = ALL_CINEMA_VFX[(vfxStart + i * vfxStep) % ALL_CINEMA_VFX.length];
    const transition = ALL_CINEMA_TRANSITIONS[(transStart + i) % ALL_CINEMA_TRANSITIONS.length];
    const src = baseScenes[i % baseScenes.length];
    const speaker: "Marcus" | "Devon" = (i + episode.number) % 2 === 0 ? "Marcus" : "Devon";

    const mult = (i % 3) + 1;
    beats.push({
      index: i,
      startSec: i * segDur,
      endSec: (i + 1) * segDur,
      layout,
      vfx,
      transition,
      speaker,
      chapterTag: `SCENE ${String(i + 1).padStart(2, "0")}/${String(sceneCount).padStart(2, "0")} · ${VFX_HUMAN_LABELS[vfx].toUpperCase()}`,
      headline:
        i === 0
          ? episode.title
          : i === sceneCount - 1
            ? `Deploy Lesson ${String(episode.number).padStart(2, "0")} Today`
            : src?.headline && src.headline.length <= 48 && i > 1
              ? src.headline
              : headlineDeck[i % headlineDeck.length],
      subheadline:
        i === 0
          ? episode.hook
          : src?.subheadline || episode.summary,
      bigNumber: i % 2 === 0 ? tier.commissionUsd * (mult * 5) : tier.commissionUsd,
      bigPrefix: "$",
      bigSuffix: i % 2 === 0 ? "/MO" : " NET",
      bigLabel:
        i % 2 === 0
          ? `${mult * 5} Monthly ${tier.shortName} Conversions (75% Eligible Net)`
          : `${tier.name} · 75% Net Commission on $${tier.priceUsd.toLocaleString()}`,
      beforeTitle: src?.beforeTitle || "Chases shiny AI tricks without building conviction",
      beforePoints: src?.beforePoints || [
        "Confuses generating code with owning a real business",
        "Freezes up when stating price or asking for the sale",
        "Quits during quiet weeks before compounding kicks in",
      ],
      afterTitle: src?.afterTitle || `${tier.name} High-Conviction Operator`,
      afterPoints: src?.afterPoints || [
        episode.coreTruth,
        `Collects ${formatMoney(tier.commissionUsd)} eligible net per ${tier.shortName} sale`,
        "Turns daily proof into an unstoppable buyer flywheel",
      ],
      bars: [
        { label: `2 Sales/mo`, value: tier.commissionUsd * 2, prefix: "$", note: "First undeniable proof" },
        { label: `5 Sales/mo`, value: tier.commissionUsd * 5, prefix: "$", note: "Consistent weekly cadence" },
        { label: `12 Sales/mo`, value: tier.commissionUsd * 12, prefix: "$", note: "Authority flywheel running" },
        { label: `25 Sales/mo`, value: tier.commissionUsd * 25, prefix: "$", note: "Full tier mastery + referrals" },
      ],
      steps: src?.nodes?.map((n) => ({ tag: n.tag, title: n.title, detail: n.detail })) ??
        src?.steps?.map((s) => ({ tag: `STEP ${s.step}`, title: s.title, detail: s.detail })) ?? [
          { tag: "01 · PROOF", title: "Document Real Value", detail: "Show the mechanism cleanly — zero hype." },
          { tag: "02 · VOICE", title: "Lead With Conviction", detail: "Speak directly to serious decision-makers." },
          { tag: "03 · CLOSE", title: `Earn ${formatMoney(tier.commissionUsd)} Net`, detail: "75% eligible net commission per sale." },
        ],
      promptText: src?.promptText || episode.prompt,
      deliverables: src?.outputItems || [
        episode.coreTruth,
        `Clear ${formatMoney(tier.priceUsd)} value narrative that converts`,
        episode.actionDrill,
      ],
      objections: [
        {
          pushback: `"$${tier.priceUsd.toLocaleString()} feels like a lot right now."`,
          reframe: `One ${tier.shortName} skill asset costs $${tier.priceUsd.toLocaleString()} once — staying stuck costs another 12 months.`,
        },
        {
          pushback: `"Anyone can build apps with AI today."`,
          reframe: `Exactly. Tools got cheap — becoming the disciplined leader who sells real value is priceless.`,
        },
        {
          pushback: `"I don't have a giant following yet."`,
          reframe: `Your first commission comes from clear helpful proof, not 100,000 passive scrollers.`,
        },
        {
          pushback: `"Let me think about it for a few weeks."`,
          reframe: `Isolate the real question calmly — clarity beats pressure every single time.`,
        },
      ],
      quote: i % 2 === 0 ? episode.coreTruth : episode.hook,
      actionDrill: episode.actionDrill,
    });
  }

  // Build word-by-word timed broadcast captions directly from the lesson's dialogue!
  const cleanTurns = episode.dialogue
    .map((d) => ({
      speaker: (d.speaker === "Devon" ? "Devon" : "Marcus") as "Marcus" | "Devon",
      words: d.text
        .replace(/<[^>]+>/g, " ")
        .replace(/\|[^|]+\|/g, " ")
        .replace(/\[[^\]]+\]/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .split(" ")
        .filter(Boolean),
    }))
    .filter((t) => t.words.length > 0);

  const chunks: Array<{ speaker: "Marcus" | "Devon"; words: string[] }> = [];
  for (const t of cleanTurns) {
    for (let i = 0; i < t.words.length; i += 9) {
      chunks.push({ speaker: t.speaker, words: t.words.slice(i, i + 9) });
    }
  }

  const totalWords = chunks.reduce((s, c) => s + c.words.length, 0) || 1;
  let curT = 0.2;
  const usable = Math.max(1, totalDurationSec - 0.5);
  const captions: CinemaCaptionChunk[] = chunks.map((ch) => {
    const dur = (ch.words.length / totalWords) * usable;
    const startSec = curT;
    curT += dur;
    return {
      startSec,
      endSec: Math.min(totalDurationSec, curT),
      speaker: ch.speaker,
      words: ch.words,
    };
  });

  return { beats, captions };
}

// ============================================================================
// 12 BESPOKE FRAME-BY-FRAME VFX ENGINES (Every pixel animated at 24–60 FPS!)
// ============================================================================
function drawCinemaVfxBackdrop(
  ctx: UniversalCanvas2D,
  w: number,
  h: number,
  t: number,
  vfx: CinemaVfxId,
  p: CinemaPalette,
  audioLevel: number,
  seed: number
) {
  const s = w / 1280;
  const pulse = clamp(audioLevel, 0, 1);

  // Deep animated diagonal cinema studio gradient
  const bg = ctx.createLinearGradient(
    Math.sin(t * 0.25) * 80 * s,
    0,
    w,
    h + Math.cos(t * 0.2) * 60 * s
  );
  bg.addColorStop(0, p.bg0);
  bg.addColorStop(0.52, p.bg1);
  bg.addColorStop(1, p.bg2);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Voice-reactive breathing studio spotlight aura
  const gx = w * (0.24 + 0.14 * Math.sin(t * 0.42 + seed));
  const gy = h * (0.34 + 0.12 * Math.cos(t * 0.35 + seed));
  const rad1 = ctx.createRadialGradient(gx, gy, 0, gx, gy, (430 + pulse * 140) * s);
  rad1.addColorStop(0, hexToRgba(p.accent, 0.22 + pulse * 0.14));
  rad1.addColorStop(0.55, hexToRgba(p.accentAlt, 0.08));
  rad1.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = rad1;
  ctx.fillRect(0, 0, w, h);

  const gx2 = w * (0.78 + 0.12 * Math.cos(t * 0.31 + seed));
  const gy2 = h * (0.68 + 0.12 * Math.sin(t * 0.29 + seed));
  const rad2 = ctx.createRadialGradient(gx2, gy2, 0, gx2, gy2, (380 + pulse * 110) * s);
  rad2.addColorStop(0, hexToRgba(p.accentAlt, 0.18 + pulse * 0.1));
  rad2.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = rad2;
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  switch (vfx) {
    case "rising-embers-volumetric": {
      // Sweeping diagonal volumetric light shafts
      for (let b = 0; b < 4; b++) {
        const bx = w * (0.1 + b * 0.26 + Math.sin(t * 0.38 + b * 1.4) * 0.06);
        const beam = ctx.createLinearGradient(bx, 0, bx + 180 * s, h);
        beam.addColorStop(0, hexToRgba(p.accentBright, 0.14 + pulse * 0.06));
        beam.addColorStop(0.7, hexToRgba(p.accent, 0.03));
        beam.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = beam;
        ctx.beginPath();
        ctx.moveTo(bx - 40 * s, 0);
        ctx.lineTo(bx + 90 * s, 0);
        ctx.lineTo(bx + 290 * s, h);
        ctx.lineTo(bx + 60 * s, h);
        ctx.closePath();
        ctx.fill();
      }
      // 42 glowing rising ember particles with sinusoidal wind sway
      for (let i = 0; i < 42; i++) {
        const speed = 38 + (i % 5) * 24;
        const depth = 0.4 + (i % 4) * 0.2;
        const py = h + 30 * s - (((i * 97 + t * speed) % (h + 60 * s)));
        const px =
          ((i * 173 + seed * 41) % w) +
          Math.sin(t * (1.2 + (i % 3) * 0.4) + i) * 32 * s * depth;
        const r = (1.6 + (i % 4) * 1.3 + pulse * 1.5) * s * depth;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fillStyle = hexToRgba(i % 3 === 0 ? p.accentBright : i % 2 === 0 ? p.accent : p.accentAlt, 0.35 + depth * 0.5);
        ctx.fill();
      }
      break;
    }

    case "cyber-horizon-grid": {
      // True 3D perspective receding cyber floor rushing smoothly toward viewer
      const horizonY = h * 0.52;
      const vanishX = w * 0.5 + Math.sin(t * 0.45) * 40 * s;
      ctx.strokeStyle = hexToRgba(p.accent, 0.22 + pulse * 0.12);
      ctx.lineWidth = 1.2 * s;
      // Perspective rays
      for (let i = -10; i <= 10; i++) {
        ctx.beginPath();
        ctx.moveTo(vanishX + i * 24 * s, horizonY);
        ctx.lineTo(vanishX + i * 195 * s, h + 40 * s);
        ctx.stroke();
      }
      // Advancing horizontal depth slices
      for (let k = 0; k < 14; k++) {
        const z = ((k / 14 + t * 0.28) % 1);
        const y = horizonY + Math.pow(z, 2.2) * (h - horizonY + 30 * s);
        ctx.strokeStyle = hexToRgba(p.accentAlt, 0.08 + z * (0.28 + pulse * 0.15));
        ctx.lineWidth = (0.8 + z * 2.0) * s;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      // Glowing horizon sun arc
      const sun = ctx.createRadialGradient(vanishX, horizonY, 0, vanishX, horizonY, 260 * s);
      sun.addColorStop(0, hexToRgba(p.accentBright, 0.3 + pulse * 0.15));
      sun.addColorStop(0.5, hexToRgba(p.accent, 0.08));
      sun.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = sun;
      ctx.fillRect(0, horizonY - 260 * s, w, 260 * s);
      break;
    }

    case "polyhedra-3d-orbit": {
      // True 3D mathematically projected rotating nested wireframe octahedron + icosahedron ring
      const cx = w * 0.78;
      const cy = h * 0.46;
      const scale3d = (185 + pulse * 36) * s;
      const ax = t * 0.55 + seed;
      const ay = t * 0.78 + seed * 0.5;
      const az = t * 0.32;

      const phi = (1 + Math.sqrt(5)) / 2;
      const rawVerts: Array<[number, number, number]> = [
        [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
        [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
        [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1],
      ];
      const proj = rawVerts.map(([x0, y0, z0]) => {
        const y1 = y0 * Math.cos(ax) - z0 * Math.sin(ax);
        const z1 = y0 * Math.sin(ax) + z0 * Math.cos(ax);
        const x2 = x0 * Math.cos(ay) + z1 * Math.sin(ay);
        const z2 = -x0 * Math.sin(ay) + z1 * Math.cos(ay);
        const x3 = x2 * Math.cos(az) - y1 * Math.sin(az);
        const y3 = x2 * Math.sin(az) + y1 * Math.cos(az);
        const persp = 4.2 / (4.2 - z2 * 0.42);
        return { x: cx + x3 * scale3d * 0.52 * persp, y: cy + y3 * scale3d * 0.52 * persp, z: z2 };
      });
      // Connect edges whose 3D distance equals ~2
      for (let i = 0; i < proj.length; i++) {
        for (let j = i + 1; j < proj.length; j++) {
          const dx = rawVerts[i][0] - rawVerts[j][0];
          const dy = rawVerts[i][1] - rawVerts[j][1];
          const dz = rawVerts[i][2] - rawVerts[j][2];
          if (Math.hypot(dx, dy, dz) < 2.15) {
            const depthAlpha = clamp(0.18 + (proj[i].z + proj[j].z + 3.5) * 0.08 + pulse * 0.12, 0.1, 0.65);
            ctx.strokeStyle = hexToRgba(p.accent, depthAlpha);
            ctx.lineWidth = 1.6 * s;
            ctx.beginPath();
            ctx.moveTo(proj[i].x, proj[i].y);
            ctx.lineTo(proj[j].x, proj[j].y);
            ctx.stroke();
          }
        }
      }
      // Glowing 3D vertices
      for (const pt of proj) {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, (3.2 + pulse * 2.2) * s, 0, Math.PI * 2);
        ctx.fillStyle = hexToRgba(p.accentBright, 0.72);
        ctx.fill();
      }
      break;
    }

    case "aurora-silk-ribbons": {
      // Multi-layered flowing liquid-silk Bezier ribbons
      for (let r = 0; r < 6; r++) {
        ctx.beginPath();
        const baseY = h * (0.18 + r * 0.12);
        ctx.moveTo(0, baseY);
        for (let x = 0; x <= w; x += 32 * s) {
          const wave =
            Math.sin(x * 0.0038 + t * (1.1 + r * 0.16) + r) * (46 + pulse * 28) * s +
            Math.cos(x * 0.0019 - t * 0.7 + r * 1.3) * 24 * s;
          ctx.lineTo(x, baseY + wave);
        }
        ctx.strokeStyle = hexToRgba(r % 2 === 0 ? p.accent : p.accentAlt, 0.16 + (r % 3) * 0.06 + pulse * 0.08);
        ctx.lineWidth = (2.4 + (r % 3) * 1.4) * s;
        ctx.stroke();
      }
      break;
    }

    case "constellation-network": {
      // 30 drifting luminous nodes connected by dynamic proximity edges + traveling data pulses
      const pts: Array<{ x: number; y: number }> = [];
      for (let i = 0; i < 30; i++) {
        const px = w * (0.04 + ((i * 0.197 + seed * 0.07) % 0.92)) + Math.sin(t * 0.7 + i * 1.3) * 44 * s;
        const py = h * (0.08 + ((i * 0.283 + seed * 0.11) % 0.84)) + Math.cos(t * 0.62 + i * 1.7) * 34 * s;
        pts.push({ x: px, y: py });
      }
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
          if (d < 220 * s) {
            ctx.strokeStyle = hexToRgba(p.accent, (1 - d / (220 * s)) * (0.28 + pulse * 0.15));
            ctx.lineWidth = 1.2 * s;
            ctx.beginPath();
            ctx.moveTo(pts[i].x, pts[i].y);
            ctx.lineTo(pts[j].x, pts[j].y);
            ctx.stroke();
          }
        }
      }
      pts.forEach((pt, idx) => {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, (2.4 + (idx % 3) + pulse * 1.5) * s, 0, Math.PI * 2);
        ctx.fillStyle = hexToRgba(idx % 2 === 0 ? p.accentBright : p.accentAlt, 0.68);
        ctx.fill();
      });
      break;
    }

    case "financial-ticker-rain": {
      // Kinetic vertical columns of glowing high-ticket revenue tokens drifting downward
      const tokens = ["$18.75", "$75", "$375", "$750", "$2,250", "75%", "ROI", "APEX", "SPARK", "SCALE"];
      ctx.font = `700 ${13 * s}px "JetBrains Mono", monospace`;
      ctx.textAlign = "center";
      for (let col = 0; col < 14; col++) {
        const cx = (col + 0.5) * (w / 14);
        const spd = 48 + (col % 4) * 28;
        for (let row = 0; row < 5; row++) {
          const y = ((row * 165 + col * 53 + t * spd) % (h + 120 * s)) - 60 * s;
          const alpha = 0.08 + ((row + col) % 3) * 0.045 + pulse * 0.05;
          ctx.fillStyle = hexToRgba(col % 2 === 0 ? p.accent : p.positive, alpha);
          ctx.fillText(tokens[(col + row) % tokens.length], cx, y);
        }
      }
      ctx.textAlign = "left";
      break;
    }

    case "brass-architectural-compass": {
      // Precision rotating concentric compass rings, degree ticks & sweeping architectural rays
      const cx = w * 0.82;
      const cy = h * 0.44;
      for (let rIdx = 0; rIdx < 4; rIdx++) {
        const rad = (115 + rIdx * 82 + pulse * 14) * s;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(t * (rIdx % 2 === 0 ? 0.22 : -0.16) + rIdx);
        ctx.strokeStyle = hexToRgba(p.accent, 0.26 - rIdx * 0.045);
        ctx.lineWidth = (rIdx === 0 ? 2.2 : 1.3) * s;
        ctx.setLineDash(rIdx % 2 === 0 ? [12 * s, 8 * s] : []);
        ctx.beginPath();
        ctx.arc(0, 0, rad, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        // Compass tick notches
        for (let k = 0; k < 24; k++) {
          const ang = (k / 24) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ang) * (rad - 6 * s), Math.sin(ang) * (rad - 6 * s));
          ctx.lineTo(Math.cos(ang) * (rad + 6 * s), Math.sin(ang) * (rad + 6 * s));
          ctx.stroke();
        }
        ctx.restore();
      }
      break;
    }

    case "isometric-rising-monoliths": {
      // Harmonic field of animated 3D isometric blocks oscillating smoothly across right & bottom edges
      const cols = 10;
      const dx = 92 * s;
      const dy = 48 * s;
      for (let ix = 0; ix < cols; ix++) {
        for (let iy = 0; iy < 4; iy++) {
          const bx = w * 0.46 + (ix - iy) * dx * 0.72;
          const by = h * 0.62 + (ix + iy) * dy * 0.52;
          const lift = (24 + Math.sin(t * 2.1 + ix * 0.65 + iy * 0.9) * 26 + pulse * 24) * s;
          const topY = by - lift;
          // Top diamond face
          ctx.beginPath();
          ctx.moveTo(bx, topY - 18 * s);
          ctx.lineTo(bx + 32 * s, topY);
          ctx.lineTo(bx, topY + 18 * s);
          ctx.lineTo(bx - 32 * s, topY);
          ctx.closePath();
          ctx.fillStyle = hexToRgba(p.accent, 0.14 + pulse * 0.08);
          ctx.fill();
          ctx.strokeStyle = hexToRgba(p.accentBright, 0.25);
          ctx.lineWidth = 1.1 * s;
          ctx.stroke();
          // Vertical stem edge
          ctx.beginPath();
          ctx.moveTo(bx, topY + 18 * s);
          ctx.lineTo(bx, by + 60 * s);
          ctx.strokeStyle = hexToRgba(p.accentAlt, 0.12);
          ctx.stroke();
        }
      }
      break;
    }

    case "sonic-shockwave-tunnel": {
      // Concentric glowing sonic rings pulsing outward in sync with voice energy
      const cx = w * 0.5;
      const cy = h * 0.48;
      for (let k = 0; k < 9; k++) {
        const prog = (k / 9 + t * 0.34) % 1;
        const rx = (90 + prog * 680 + pulse * 48) * s;
        const ry = rx * 0.56;
        ctx.strokeStyle = hexToRgba(k % 2 === 0 ? p.accent : p.accentAlt, (1 - prog) * (0.34 + pulse * 0.24));
        ctx.lineWidth = (1.2 + (1 - prog) * 3.0) * s;
        ctx.beginPath();
        for (let a = 0; a <= 48; a++) {
          const ang = (a / 48) * Math.PI * 2;
          const wobble = Math.sin(ang * 6 + t * 4 + k) * (8 + pulse * 18) * s * prog;
          const x = cx + Math.cos(ang) * (rx + wobble);
          const y = cy + Math.sin(ang) * (ry + wobble * 0.6);
          if (a === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();
      }
      break;
    }

    case "starfield-warp-drift": {
      // High-velocity starfield streaks radiating outward from focal center
      const cx = w * 0.5;
      const cy = h * 0.46;
      for (let i = 0; i < 64; i++) {
        const ang = (i * 2.39996 + seed) % (Math.PI * 2);
        const prog = ((i * 0.073 + t * (0.42 + pulse * 0.18)) % 1);
        const r0 = Math.pow(prog, 2.0) * 680 * s;
        const r1 = Math.pow(Math.min(1, prog + 0.07 + pulse * 0.04), 2.0) * 680 * s;
        ctx.strokeStyle = hexToRgba(i % 3 === 0 ? p.accentBright : p.accent, prog * 0.62);
        ctx.lineWidth = (1 + prog * 2.2) * s;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0 * 0.64);
        ctx.lineTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1 * 0.64);
        ctx.stroke();
      }
      break;
    }

    case "prism-shard-kaleidoscope": {
      // Slow-tumbling faceted translucent glass shards with specular rims
      for (let i = 0; i < 14; i++) {
        const px = ((i * 191 + t * (22 + (i % 4) * 12)) % (w + 220 * s)) - 110 * s;
        const py = ((i * 127 + seed * 37) % h) + Math.sin(t * 0.9 + i) * 36 * s;
        const sz = (36 + (i % 4) * 24) * s;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(t * (0.35 + (i % 3) * 0.18) * (i % 2 === 0 ? 1 : -1) + i);
        ctx.beginPath();
        ctx.moveTo(0, -sz);
        ctx.lineTo(sz * 0.72, 0);
        ctx.lineTo(0, sz * 0.85);
        ctx.lineTo(-sz * 0.58, sz * 0.15);
        ctx.closePath();
        ctx.fillStyle = hexToRgba(i % 2 === 0 ? p.accent : p.accentAlt, 0.09 + pulse * 0.05);
        ctx.fill();
        ctx.strokeStyle = hexToRgba(p.accentBright, 0.24);
        ctx.lineWidth = 1.2 * s;
        ctx.stroke();
        ctx.restore();
      }
      break;
    }

    case "sovereign-laurel-spotlights":
    default: {
      // Dual crossing stage spotlights + floating golden dust motes
      for (let side = 0; side < 2; side++) {
        const ox = side === 0 ? w * 0.08 : w * 0.92;
        const targetX = w * (0.5 + Math.sin(t * 0.65 + side * 2.2) * 0.28);
        const cone = ctx.createLinearGradient(ox, 0, targetX, h);
        cone.addColorStop(0, hexToRgba(p.accentBright, 0.22 + pulse * 0.09));
        cone.addColorStop(0.65, hexToRgba(p.accent, 0.05));
        cone.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = cone;
        ctx.beginPath();
        ctx.moveTo(ox - 24 * s, 0);
        ctx.lineTo(ox + 24 * s, 0);
        ctx.lineTo(targetX + 240 * s, h);
        ctx.lineTo(targetX - 240 * s, h);
        ctx.closePath();
        ctx.fill();
      }
      for (let i = 0; i < 36; i++) {
        const px = ((i * 149 + Math.sin(t * 0.5 + i) * 50) % w + w) % w;
        const py = ((i * 91 + t * 18) % h);
        ctx.beginPath();
        ctx.arc(px, py, (1.4 + (i % 3) + pulse) * s, 0, Math.PI * 2);
        ctx.fillStyle = hexToRgba(p.accentBright, 0.38);
        ctx.fill();
      }
      break;
    }
  }
  ctx.restore();
}

// ============================================================================
// 10 HIGH-ENGAGEMENT KINETIC MOTION SCENE RENDERERS (Every element animated!)
// ============================================================================
function drawCinemaSceneBody(
  ctx: UniversalCanvas2D,
  w: number,
  h: number,
  episode: SuiteEpisode,
  beat: CinemaBeat,
  localT: number,
  beatDur: number,
  globalT: number,
  p: CinemaPalette,
  audioLevel: number,
  coverImage?: unknown
) {
  const s = w / 1280;
  const tier =
    ROSERAM_SUITE_TIERS.find((t) => t.id === episode.tierId) ?? ROSERAM_SUITE_TIERS[0];
  const p0 = easeOutExpo(localT / 0.45);
  const p1 = easeOutCubic((localT - 0.14) / 0.55);
  const p2 = easeOutBack((localT - 0.32) / 0.55);
  const p3 = easeOutCubic((localT - 0.55) / 0.7);
  const breath = Math.sin(globalT * 2.1) * 4 * s;

  // Subtle camera micro-drift so the whole frame feels like a real cinema lens
  ctx.save();
  ctx.translate(Math.sin(globalT * 0.42) * 3.5 * s, Math.cos(globalT * 0.35) * 2.5 * s);

  switch (beat.layout) {
    case "cover-hero-3d": {
      // Kicker + Kinetic Multi-Line Display Title + Floating 3D-Tilted Book-Cloth Cover with Light Glare Sweep!
      ctx.globalAlpha = p0;
      ctx.fillStyle = p.accentBright;
      ctx.font = `700 ${14.5 * s}px "JetBrains Mono", monospace`;
      ctx.fillText(
        `${tier.name.toUpperCase()} · LESSON ${String(episode.number).padStart(2, "0")} · ${tier.level.toUpperCase()}`,
        56 * s,
        118 * s
      );

      // Headline slides in line by line strictly bounded left of the floating book cover (x=678)
      ctx.font = `700 ${37 * s}px "Liberation Sans", sans-serif`;
      const hLines = wrapLines(ctx, beat.headline, 588 * s, 3);
      hLines.forEach((ln, idx) => {
        const lp = easeOutExpo((localT - 0.08 - idx * 0.12) / 0.5);
        ctx.save();
        ctx.globalAlpha = lp;
        ctx.fillStyle = idx === hLines.length - 1 ? p.accentBright : p.ink;
        ctx.fillText(ln, 56 * s + (1 - lp) * -32 * s, (166 + idx * 45) * s);
        ctx.restore();
      });

      // Subheadline strictly bounded left of cover
      ctx.globalAlpha = p1;
      ctx.font = `400 ${18.5 * s}px "Liberation Sans", sans-serif`;
      ctx.fillStyle = p.inkMuted;
      const subY = (182 + hLines.length * 45) * s;
      const sLines = wrapLines(ctx, beat.subheadline, 588 * s, 2);
      sLines.forEach((ln, i) => ctx.fillText(ln, 56 * s, subY + i * 26 * s));

      // Animated Rolling Revenue Counter Card (bottom-left, fits cleanly below subheadline)
      const cardY = Math.max(396 * s, subY + sLines.length * 26 * s + 22 * s) + (1 - p2) * 24 * s;
      ctx.save();
      ctx.globalAlpha = clamp(p2, 0, 1);
      roundRect(ctx, 56 * s, cardY, 584 * s, 164 * s, 16 * s);
      ctx.fillStyle = p.surface;
      ctx.fill();
      ctx.strokeStyle = p.surfaceBorder;
      ctx.lineWidth = 1.6 * s;
      ctx.stroke();

      const rollVal = tier.commissionUsd * easeOutExpo(localT / 1.4);
      ctx.fillStyle = p.accent;
      ctx.font = `700 ${13 * s}px "JetBrains Mono", monospace`;
      ctx.fillText(`75% ELIGIBLE NET COMMISSION · ${tier.shortName.toUpperCase()}`, 84 * s, cardY + 36 * s);
      ctx.fillStyle = p.ink;
      ctx.font = `700 ${44 * s}px "JetBrains Mono", monospace`;
      ctx.fillText(`${formatMoney(rollVal)} NET`, 84 * s, cardY + 94 * s);
      ctx.fillStyle = p.positive;
      ctx.font = `600 ${15.5 * s}px "Liberation Sans", sans-serif`;
      ctx.fillText(`$${tier.priceUsd.toLocaleString()} one-time · ${tier.subtitle}`, 84 * s, cardY + 136 * s);
      ctx.restore();

      // Right floating luxury book-cloth edition cover with gentle levitation & animated specular sheen!
      const cx = 678 * s;
      const cy = 198 * s + breath + (1 - p1) * 32 * s;
      const cw = 540 * s;
      const ch = 368 * s;
      ctx.save();
      ctx.globalAlpha = p1;
      // Glowing halo behind cover reacting to voice amplitude
      const halo = ctx.createRadialGradient(
        cx + cw / 2,
        cy + ch / 2,
        40 * s,
        cx + cw / 2,
        cy + ch / 2,
        (290 + audioLevel * 55) * s
      );
      halo.addColorStop(0, hexToRgba(p.accent, 0.34 + audioLevel * 0.16));
      halo.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = halo;
      ctx.fillRect(cx - 80 * s, cy - 80 * s, cw + 160 * s, ch + 160 * s);

      roundRect(ctx, cx, cy, cw, ch, 18 * s);
      ctx.save();
      ctx.clip();
      if (coverImage) {
        ctx.drawImage(coverImage, cx, cy, cw, ch);
      } else {
        ctx.fillStyle = p.surface;
        ctx.fillRect(cx, cy, cw, ch);
      }
      // Animated diagonal specular light reflection sweeping across the book cover!
      const sheenX = cx - 220 * s + (((globalT * 180) % (cw + 540)) * s);
      const sheen = ctx.createLinearGradient(sheenX, cy, sheenX + 160 * s, cy + ch);
      sheen.addColorStop(0, "rgba(255,255,255,0)");
      sheen.addColorStop(0.5, "rgba(255,255,255,0.22)");
      sheen.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = sheen;
      ctx.fillRect(cx, cy, cw, ch);
      ctx.restore();

      roundRect(ctx, cx, cy, cw, ch, 18 * s);
      ctx.strokeStyle = hexToRgba(p.accentBright, 0.55);
      ctx.lineWidth = 2 * s;
      ctx.stroke();
      ctx.restore();
      break;
    }

    case "kinetic-thesis-slam": {
      // Dramatic full-stage kinetic typography slam with spring-scaled giant quote & pulsing audio halo
      const slamScale = 0.86 + 0.14 * clamp(p1, 0, 1);
      ctx.save();
      ctx.translate(w / 2, h * 0.44);
      ctx.scale(slamScale, slamScale);
      ctx.globalAlpha = p0;

      // Framing editorial corner brackets expanding outward
      const bw = 556 * s;
      const bh = 200 * s;
      ctx.strokeStyle = hexToRgba(p.accent, 0.72);
      ctx.lineWidth = 2.6 * s;
      const cLen = 36 * s;
      const drawCorner = (x: number, y: number, dx: number, dy: number) => {
        ctx.beginPath();
        ctx.moveTo(x + dx * cLen, y);
        ctx.lineTo(x, y);
        ctx.lineTo(x, y + dy * cLen);
        ctx.stroke();
      };
      drawCorner(-bw, -bh, 1, 1);
      drawCorner(bw, -bh, -1, 1);
      drawCorner(-bw, bh, 1, -1);
      drawCorner(bw, bh, -1, -1);

      ctx.fillStyle = p.surface;
      roundRect(ctx, -bw + 16 * s, -bh + 16 * s, (bw - 16 * s) * 2, (bh - 16 * s) * 2, 20 * s);
      ctx.fill();

      ctx.textAlign = "center";
      ctx.fillStyle = p.accent;
      ctx.font = `700 ${14.5 * s}px "JetBrains Mono", monospace`;
      ctx.fillText(`CORE CONVICTION · LESSON ${String(episode.number).padStart(2, "0")}`, 0, -126 * s);

      ctx.font = `700 ${42 * s}px "Liberation Serif", serif`;
      const qLines = wrapLines(ctx, `“${beat.quote || beat.headline}”`, 980 * s, 4);
      const startY = -((qLines.length - 1) * 28) * s;
      qLines.forEach((ln, idx) => {
        const lp = easeOutExpo((localT - 0.12 - idx * 0.14) / 0.55);
        ctx.globalAlpha = lp;
        ctx.fillStyle = idx === qLines.length - 1 ? p.accentBright : p.ink;
        ctx.fillText(ln, 0, startY + idx * 56 * s + (1 - lp) * 20 * s);
      });

      ctx.globalAlpha = p3;
      ctx.font = `600 ${16 * s}px "JetBrains Mono", monospace`;
      ctx.fillStyle = p.positive;
      ctx.fillText(`— ${beat.speaker.toUpperCase()} · ROSERAM ACADEMY`, 0, 146 * s);
      ctx.restore();
      ctx.textAlign = "left";
      break;
    }

    case "versus-slash-split": {
      // Dramatic Red Trap (with animated animated diagonal slash!) VS Illuminating Emerald Operator Card!
      ctx.globalAlpha = p0;
      ctx.fillStyle = p.accent;
      ctx.font = `700 ${13.5 * s}px "JetBrains Mono", monospace`;
      ctx.fillText(beat.chapterTag, 56 * s, 114 * s);
      ctx.fillStyle = p.ink;
      ctx.font = `700 ${36 * s}px "Liberation Sans", sans-serif`;
      ctx.fillText(wrapLines(ctx, beat.headline, 1140 * s, 1)[0] || beat.headline, 56 * s, 158 * s);

      // Left Card: Amateur Trap
      const lx = 56 * s - (1 - clamp(p1, 0, 1)) * 60 * s;
      ctx.save();
      ctx.globalAlpha = clamp(p1, 0, 1);
      roundRect(ctx, lx, 188 * s, 548 * s, 388 * s, 16 * s);
      ctx.fillStyle = "rgba(38, 12, 20, 0.90)";
      ctx.fill();
      ctx.strokeStyle = hexToRgba(p.negative, 0.55);
      ctx.lineWidth = 2 * s;
      ctx.stroke();

      ctx.fillStyle = p.negative;
      ctx.font = `700 ${13 * s}px "JetBrains Mono", monospace`;
      ctx.fillText("AMATEUR TRAP", lx + 28 * s, 224 * s);
      ctx.fillStyle = "#FFE4E6";
      ctx.font = `700 ${24 * s}px "Liberation Sans", sans-serif`;
      const bTitle = wrapLines(ctx, beat.beforeTitle || "", 490 * s, 2);
      bTitle.forEach((ln, i) => ctx.fillText(ln, lx + 28 * s, (268 + i * 32) * s));

      // Animated red slash crossing out the amateur trap title!
      const slashP = easeOutExpo((localT - 1.1) / 0.45);
      if (slashP > 0.01) {
        ctx.strokeStyle = p.negative;
        ctx.lineWidth = 4 * s;
        ctx.beginPath();
        ctx.moveTo(lx + 24 * s, 258 * s);
        ctx.lineTo(lx + 24 * s + 470 * s * slashP, 258 * s);
        ctx.stroke();
      }

      (beat.beforePoints || []).slice(0, 3).forEach((pt, idx) => {
        const py = (356 + idx * 68) * s;
        ctx.fillStyle = p.negative;
        ctx.font = `700 ${18 * s}px "JetBrains Mono", monospace`;
        ctx.fillText("×", lx + 28 * s, py);
        ctx.fillStyle = "#FDA4AF";
        ctx.font = `400 ${16.5 * s}px "Liberation Sans", sans-serif`;
        wrapLines(ctx, pt, 460 * s, 2).forEach((ln, j) => ctx.fillText(ln, lx + 54 * s, py + j * 22 * s));
      });
      ctx.restore();

      // Right Card: Roseram Standard (flies in with spring bounce + glowing sheen)
      const rx = 676 * s + (1 - clamp(p2, 0, 1)) * 60 * s;
      ctx.save();
      ctx.globalAlpha = clamp(p2, 0, 1);
      roundRect(ctx, rx, 188 * s, 548 * s, 388 * s, 16 * s);
      ctx.fillStyle = p.surface;
      ctx.fill();
      ctx.strokeStyle = hexToRgba(p.positive, 0.72 + audioLevel * 0.25);
      ctx.lineWidth = 2.4 * s;
      ctx.stroke();

      ctx.fillStyle = p.positive;
      ctx.font = `700 ${13 * s}px "JetBrains Mono", monospace`;
      ctx.fillText(`${tier.name.toUpperCase()} OPERATOR`, rx + 28 * s, 224 * s);
      ctx.fillStyle = p.ink;
      ctx.font = `700 ${24 * s}px "Liberation Sans", sans-serif`;
      wrapLines(ctx, beat.afterTitle || "", 490 * s, 2).forEach((ln, i) =>
        ctx.fillText(ln, rx + 28 * s, (268 + i * 32) * s)
      );

      (beat.afterPoints || []).slice(0, 3).forEach((pt, idx) => {
        const ip = easeOutExpo((localT - 0.65 - idx * 0.28) / 0.45);
        ctx.save();
        ctx.globalAlpha = ip;
        const py = (356 + idx * 68) * s;
        ctx.fillStyle = p.positive;
        ctx.font = `700 ${18 * s}px "JetBrains Mono", monospace`;
        ctx.fillText("✓", rx + 28 * s, py);
        ctx.fillStyle = p.ink;
        ctx.font = `600 ${16.5 * s}px "Liberation Sans", sans-serif`;
        wrapLines(ctx, pt, 460 * s, 2).forEach((ln, j) => ctx.fillText(ln, rx + 56 * s, py + j * 22 * s));
        ctx.restore();
      });
      ctx.restore();

      // Rotating Center VS Medallion
      ctx.save();
      ctx.translate(640 * s, 382 * s);
      ctx.scale(clamp(p2, 0, 1), clamp(p2, 0, 1));
      ctx.beginPath();
      ctx.arc(0, 0, (32 + audioLevel * 5) * s, 0, Math.PI * 2);
      ctx.fillStyle = p.bg0;
      ctx.fill();
      ctx.strokeStyle = p.accentBright;
      ctx.lineWidth = 2.6 * s;
      ctx.stroke();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = p.accentBright;
      ctx.font = `700 ${18 * s}px "JetBrains Mono", monospace`;
      ctx.fillText("VS", 0, 1 * s);
      ctx.restore();
      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";
      break;
    }

    case "rolling-commission-bars": {
      // Animated spring-rising vertical revenue bars with rolling dollar counters!
      ctx.globalAlpha = p0;
      ctx.fillStyle = p.accent;
      ctx.font = `700 ${13.5 * s}px "JetBrains Mono", monospace`;
      ctx.fillText(beat.chapterTag, 56 * s, 114 * s);
      ctx.fillStyle = p.ink;
      ctx.font = `700 ${36 * s}px "Liberation Sans", sans-serif`;
      ctx.fillText(wrapLines(ctx, beat.headline, 1140 * s, 1)[0] || beat.headline, 56 * s, 158 * s);

      // Chart container
      roundRect(ctx, 56 * s, 186 * s, 772 * s, 392 * s, 16 * s);
      ctx.fillStyle = p.surface;
      ctx.fill();
      ctx.strokeStyle = p.surfaceBorder;
      ctx.lineWidth = 1.5 * s;
      ctx.stroke();

      const bars = beat.bars || [];
      const maxVal = Math.max(...bars.map((b) => b.value), 1);
      const baseY = 524 * s;
      const maxH = 264 * s;

      // Dashed horizontal gridlines
      ctx.strokeStyle = hexToRgba(p.inkMuted, 0.16);
      ctx.setLineDash([5 * s, 6 * s]);
      for (let g = 0; g < 4; g++) {
        const gy = baseY - g * 80 * s;
        ctx.beginPath();
        ctx.moveTo(88 * s, gy);
        ctx.lineTo(796 * s, gy);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      bars.forEach((bar, idx) => {
        const bp = easeOutBack((localT - 0.25 - idx * 0.18) / 0.72);
        const bw = 114 * s;
        const gap = (680 * s - bars.length * bw) / Math.max(1, bars.length + 1);
        const bx = 88 * s + gap + idx * (bw + gap);
        const bh = Math.max(20 * s, (bar.value / maxVal) * maxH * clamp(bp, 0, 1.04));
        const by = baseY - bh;

        const barGrad = ctx.createLinearGradient(bx, by, bx, baseY);
        const col = idx === bars.length - 1 ? p.positive : idx % 2 === 0 ? p.accent : p.accentAlt;
        barGrad.addColorStop(0, col);
        barGrad.addColorStop(1, hexToRgba(col, 0.32));
        roundRect(ctx, bx, by, bw, bh, 10 * s);
        ctx.fillStyle = barGrad;
        ctx.fill();

        // Animated rolling value on top of bar
        const liveVal = bar.value * easeOutExpo((localT - 0.2 - idx * 0.16) / 0.9);
        ctx.textAlign = "center";
        ctx.fillStyle = p.ink;
        ctx.font = `700 ${17.5 * s}px "JetBrains Mono", monospace`;
        ctx.fillText(formatMoney(liveVal), bx + bw / 2, by - 12 * s);
        ctx.fillStyle = p.inkMuted;
        ctx.font = `600 ${13.5 * s}px "Liberation Sans", sans-serif`;
        ctx.fillText(bar.label, bx + bw / 2, baseY + 26 * s);
      });
      ctx.textAlign = "left";

      // Right 75% Net Economics Callout Card
      roundRect(ctx, 852 * s, 186 * s, 372 * s, 392 * s, 16 * s);
      ctx.fillStyle = p.surface;
      ctx.fill();
      ctx.strokeStyle = hexToRgba(p.accent, 0.65);
      ctx.lineWidth = 1.8 * s;
      ctx.stroke();

      ctx.fillStyle = p.accent;
      ctx.font = `700 ${13 * s}px "JetBrains Mono", monospace`;
      ctx.fillText("75% NET UNIT MATH", 880 * s, 228 * s);
      const heroVal = tier.commissionUsd * easeOutExpo(localT / 1.0);
      ctx.fillStyle = p.ink;
      ctx.font = `700 ${42 * s}px "JetBrains Mono", monospace`;
      ctx.fillText(formatMoney(heroVal), 880 * s, 282 * s);
      ctx.fillStyle = p.inkMuted;
      ctx.font = `400 ${15.5 * s}px "Liberation Sans", sans-serif`;
      ctx.fillText(`Per $${tier.priceUsd.toLocaleString()} ${tier.shortName} sale`, 880 * s, 312 * s);

      bars.slice(0, 3).forEach((b, idx) => {
        const y = (368 + idx * 66) * s;
        ctx.fillStyle = p.ink;
        ctx.font = `700 ${15.5 * s}px "Liberation Sans", sans-serif`;
        ctx.fillText(`${b.label} → ${formatMoney(b.value)}`, 880 * s, y);
        ctx.fillStyle = p.inkMuted;
        ctx.font = `400 ${13.5 * s}px "Liberation Sans", sans-serif`;
        ctx.fillText(b.note, 880 * s, y + 22 * s);
      });
      break;
    }

    case "radial-kpi-gauges": {
      // 3 Animated Sweeping Circular Gauges with Glowing Tip Sparks & Rolling Counters!
      ctx.globalAlpha = p0;
      ctx.fillStyle = p.accent;
      ctx.font = `700 ${13.5 * s}px "JetBrains Mono", monospace`;
      ctx.fillText(beat.chapterTag, 56 * s, 114 * s);
      ctx.fillStyle = p.ink;
      ctx.font = `700 ${36 * s}px "Liberation Sans", sans-serif`;
      ctx.fillText(wrapLines(ctx, beat.headline, 1140 * s, 1)[0] || beat.headline, 56 * s, 158 * s);

      const kpis = (beat.bars || []).slice(0, 3);
      kpis.forEach((k, idx) => {
        const kp = easeOutExpo((localT - 0.18 - idx * 0.2) / 0.9);
        const cx = (56 + idx * 398) * s;
        const cy = 194 * s + (1 - kp) * 28 * s;
        ctx.save();
        ctx.globalAlpha = kp;
        roundRect(ctx, cx, cy, 372 * s, 378 * s, 18 * s);
        ctx.fillStyle = p.surface;
        ctx.fill();
        ctx.strokeStyle = idx === 2 ? hexToRgba(p.positive, 0.72) : p.surfaceBorder;
        ctx.lineWidth = (idx === 2 ? 2.4 : 1.5) * s;
        ctx.stroke();

        const gx = cx + 186 * s;
        const gy = cy + 106 * s;
        const r = 60 * s;
        const pct = (0.42 + idx * 0.26) * kp;
        ctx.beginPath();
        ctx.arc(gx, gy, r, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(255,255,255,0.1)";
        ctx.lineWidth = 11 * s;
        ctx.stroke();

        const startAng = -Math.PI / 2;
        const endAng = startAng + Math.PI * 2 * pct;
        ctx.beginPath();
        ctx.arc(gx, gy, r, startAng, endAng);
        ctx.strokeStyle = idx === 2 ? p.positive : idx === 1 ? p.accentAlt : p.accent;
        ctx.lineCap = "round";
        ctx.lineWidth = 11 * s;
        ctx.stroke();

        // Glowing spark tip at end of arc!
        const tx = gx + Math.cos(endAng) * r;
        const ty = gy + Math.sin(endAng) * r;
        ctx.beginPath();
        ctx.arc(tx, ty, (5 + audioLevel * 3) * s, 0, Math.PI * 2);
        ctx.fillStyle = p.accentBright;
        ctx.fill();

        ctx.textAlign = "center";
        ctx.fillStyle = p.ink;
        ctx.font = `700 ${21 * s}px "JetBrains Mono", monospace`;
        ctx.fillText(formatMoney(k.value * kp), gx, gy + 7 * s);

        ctx.font = `700 ${20 * s}px "Liberation Sans", sans-serif`;
        ctx.fillText(`${tier.shortName} · ${k.label}`, gx, cy + 216 * s);

        ctx.fillStyle = p.inkMuted;
        ctx.font = `400 ${15.5 * s}px "Liberation Sans", sans-serif`;
        wrapLines(ctx, k.note, 310 * s, 3).forEach((ln, li) => ctx.fillText(ln, gx, cy + (254 + li * 25) * s));
        ctx.restore();
      });
      ctx.textAlign = "left";
      break;
    }

    case "process-flow-pipeline": {
      // 3 Connected Architectural Nodes with Animated Glowing Energy Packets Flowing Along the Connectors!
      ctx.globalAlpha = p0;
      ctx.fillStyle = p.accent;
      ctx.font = `700 ${13.5 * s}px "JetBrains Mono", monospace`;
      ctx.fillText(beat.chapterTag, 56 * s, 114 * s);
      ctx.fillStyle = p.ink;
      ctx.font = `700 ${36 * s}px "Liberation Sans", sans-serif`;
      ctx.fillText(wrapLines(ctx, beat.headline, 1140 * s, 1)[0] || beat.headline, 56 * s, 158 * s);

      // Animated dashed pipeline arrows with traveling glowing pulse beads
      for (let a = 0; a < 2; a++) {
        const ax0 = (412 + a * 408) * s;
        const ax1 = ax0 + 52 * s;
        const ay = 378 * s;
        ctx.strokeStyle = p.accent;
        ctx.lineWidth = 3 * s;
        ctx.setLineDash([8 * s, 6 * s]);
        ctx.lineDashOffset = -globalT * 60 * s;
        ctx.beginPath();
        ctx.moveTo(ax0, ay);
        ctx.lineTo(ax1, ay);
        ctx.stroke();
        ctx.setLineDash([]);
        // Traveling bright energy bead
        const beadX = ax0 + ((globalT * 75 + a * 26) % 52) * s;
        ctx.beginPath();
        ctx.arc(beadX, ay, 5.5 * s, 0, Math.PI * 2);
        ctx.fillStyle = p.accentBright;
        ctx.fill();
      }

      const steps = (beat.steps || []).slice(0, 3);
      const hotIdx = Math.min(2, Math.floor((localT / Math.max(2, beatDur)) * 3));
      steps.forEach((st, idx) => {
        const sp = easeOutBack((localT - 0.16 - idx * 0.22) / 0.55);
        const nx = (56 + idx * 408) * s;
        const ny = 202 * s + (1 - clamp(sp, 0, 1)) * 34 * s;
        const isHot = idx === hotIdx;
        ctx.save();
        ctx.globalAlpha = clamp(sp, 0, 1);
        roundRect(ctx, nx, ny, 356 * s, 362 * s, 18 * s);
        ctx.fillStyle = p.surface;
        ctx.fill();
        ctx.strokeStyle = isHot ? p.accentBright : p.surfaceBorder;
        ctx.lineWidth = (isHot ? 2.6 : 1.4) * s;
        ctx.stroke();

        ctx.fillStyle = p.accent;
        ctx.font = `700 ${13 * s}px "JetBrains Mono", monospace`;
        ctx.fillText(st.tag, nx + 26 * s, ny + 42 * s);
        ctx.fillStyle = hexToRgba(p.accent, 0.35);
        ctx.font = `700 ${30 * s}px "JetBrains Mono", monospace`;
        ctx.fillText(`0${idx + 1}`, nx + 294 * s, ny + 46 * s);

        ctx.fillStyle = p.ink;
        ctx.font = `700 ${25 * s}px "Liberation Sans", sans-serif`;
        wrapLines(ctx, st.title, 304 * s, 2).forEach((ln, li) =>
          ctx.fillText(ln, nx + 26 * s, ny + (104 + li * 34) * s)
        );

        ctx.fillStyle = p.inkMuted;
        ctx.font = `400 ${17.5 * s}px "Liberation Sans", sans-serif`;
        wrapLines(ctx, st.detail, 304 * s, 4).forEach((ln, li) =>
          ctx.fillText(ln, nx + 26 * s, ny + (198 + li * 28) * s)
        );
        ctx.restore();
      });
      break;
    }

    case "live-typing-terminal": {
      // Live character-by-character typing prompt terminal + sliding verified deliverables!
      ctx.globalAlpha = p0;
      ctx.fillStyle = p.accent;
      ctx.font = `700 ${13.5 * s}px "JetBrains Mono", monospace`;
      ctx.fillText(beat.chapterTag, 56 * s, 114 * s);
      ctx.fillStyle = p.ink;
      ctx.font = `700 ${36 * s}px "Liberation Sans", sans-serif`;
      ctx.fillText(wrapLines(ctx, beat.headline, 1140 * s, 1)[0] || beat.headline, 56 * s, 158 * s);

      // Left Terminal Window
      roundRect(ctx, 56 * s, 190 * s, 676 * s, 386 * s, 14 * s);
      ctx.fillStyle = "rgba(7, 11, 20, 0.94)";
      ctx.fill();
      ctx.strokeStyle = p.surfaceBorder;
      ctx.lineWidth = 1.8 * s;
      ctx.stroke();

      // Titlebar dots
      ["#FB7185", "#FBBF24", "#34D399"].forEach((col, i) => {
        ctx.beginPath();
        ctx.arc((82 + i * 18) * s, 212 * s, 5.5 * s, 0, Math.PI * 2);
        ctx.fillStyle = col;
        ctx.fill();
      });
      ctx.fillStyle = "#94A3B8";
      ctx.font = `600 ${12.5 * s}px "JetBrains Mono", monospace`;
      ctx.fillText(`roseram.studio / ${tier.shortName.toLowerCase()}-playbook.prompt`, 144 * s, 216 * s);

      // Live character-by-character typing animation!
      const fullPrompt = beat.promptText || episode.prompt;
      const charsTyped = Math.floor(clamp((localT - 0.3) * 44, 0, fullPrompt.length));
      const typedStr = fullPrompt.slice(0, charsTyped);
      ctx.fillStyle = p.accent;
      ctx.font = `700 ${13.5 * s}px "JetBrains Mono", monospace`;
      ctx.fillText("EXECUTE PLAYBOOK PROMPT", 82 * s, 260 * s);

      ctx.fillStyle = "#E2E8F0";
      ctx.font = `500 ${16.5 * s}px "JetBrains Mono", monospace`;
      const pLines = wrapLines(ctx, typedStr, 620 * s, 8);
      pLines.forEach((ln, i) => ctx.fillText(ln, 82 * s, (296 + i * 30) * s));

      // Blinking cursor right at the end of the last typed line!
      if (Math.floor(globalT * 2.5) % 2 === 0) {
        const lastIdx = Math.max(0, pLines.length - 1);
        const lastW = pLines[lastIdx] ? ctx.measureText(pLines[lastIdx]).width : 0;
        ctx.fillStyle = p.accentBright;
        ctx.fillRect(84 * s + lastW, (280 + lastIdx * 30) * s, 10 * s, 20 * s);
      }

      // Right Verified Deliverables Panel
      roundRect(ctx, 756 * s, 190 * s, 468 * s, 386 * s, 14 * s);
      ctx.fillStyle = p.surface;
      ctx.fill();
      ctx.strokeStyle = hexToRgba(p.positive, 0.55);
      ctx.lineWidth = 1.6 * s;
      ctx.stroke();

      ctx.fillStyle = p.positive;
      ctx.font = `700 ${13 * s}px "JetBrains Mono", monospace`;
      ctx.fillText("LIVE PLAYBOOK DELIVERABLES", 784 * s, 228 * s);

      (beat.deliverables || []).slice(0, 3).forEach((item, idx) => {
        const dp = easeOutBack((localT - 0.7 - idx * 0.45) / 0.5);
        const dy = (254 + idx * 102) * s + (1 - clamp(dp, 0, 1)) * 24 * s;
        ctx.save();
        ctx.globalAlpha = clamp(dp, 0, 1);
        roundRect(ctx, 782 * s, dy, 416 * s, 86 * s, 10 * s);
        ctx.fillStyle = "rgba(0,0,0,0.28)";
        ctx.fill();
        ctx.strokeStyle = p.surfaceBorder;
        ctx.lineWidth = 1.2 * s;
        ctx.stroke();
        ctx.fillStyle = p.accentBright;
        ctx.font = `700 ${13.5 * s}px "JetBrains Mono", monospace`;
        ctx.fillText(`0${idx + 1}`, 800 * s, dy + 32 * s);
        ctx.fillStyle = p.ink;
        ctx.font = `600 ${15.5 * s}px "Liberation Sans", sans-serif`;
        wrapLines(ctx, item, 344 * s, 3).forEach((ln, li) => ctx.fillText(ln, 834 * s, dy + (30 + li * 22) * s));
        ctx.restore();
      });
      break;
    }

    case "ascension-staircase-beam": {
      // 5-Tier Ascending Staircase with Animated Rising Steps + Glowing Energy Beam Climbing Spark -> Apex!
      ctx.globalAlpha = p0;
      ctx.fillStyle = p.accent;
      ctx.font = `700 ${13.5 * s}px "JetBrains Mono", monospace`;
      ctx.fillText(beat.chapterTag, 56 * s, 114 * s);
      ctx.fillStyle = p.ink;
      ctx.font = `700 ${36 * s}px "Liberation Sans", sans-serif`;
      ctx.fillText(wrapLines(ctx, beat.headline, 1140 * s, 1)[0] || beat.headline, 56 * s, 158 * s);

      // Glowing laser beam sweeping smoothly along the tops of the staircase!
      const beamProg = easeOutExpo((localT - 0.35) / 1.4);
      ctx.strokeStyle = p.accentBright;
      ctx.lineWidth = 3 * s;
      ctx.beginPath();
      ROSERAM_SUITE_TIERS.forEach((_, idx) => {
        const sx = (64 + idx * 230 + 106) * s;
        const sy = (572 - (132 + idx * 54) - 18) * s;
        if (idx === 0) ctx.moveTo(sx, sy);
        else if (idx / 4 <= beamProg + 0.05) ctx.lineTo(sx, sy);
      });
      ctx.stroke();

      ROSERAM_SUITE_TIERS.forEach((t, idx) => {
        const sp = easeOutBack((localT - 0.12 - idx * 0.16) / 0.58);
        const isCur = t.id === episode.tierId;
        const stepW = 212 * s;
        const sx = (64 + idx * 230) * s;
        const fullH = (132 + idx * 54) * s;
        const sh = Math.max(40 * s, fullH * clamp(sp, 0, 1.03));
        const sy = 576 * s - sh;

        ctx.save();
        ctx.globalAlpha = clamp(sp, 0, 1);
        roundRect(ctx, sx, sy, stepW, sh, 12 * s);
        ctx.fillStyle = isCur ? hexToRgba(p.accent, 0.22) : p.surface;
        ctx.fill();
        ctx.strokeStyle = isCur ? p.accentBright : p.surfaceBorder;
        ctx.lineWidth = (isCur ? 2.8 : 1.4) * s;
        ctx.stroke();

        ctx.fillStyle = isCur ? p.accentBright : p.inkMuted;
        ctx.font = `700 ${11.5 * s}px "JetBrains Mono", monospace`;
        ctx.fillText(`${t.index} · ${t.level.toUpperCase()}`, sx + 18 * s, sy + 30 * s);
        ctx.fillStyle = p.ink;
        ctx.font = `700 ${22 * s}px "Liberation Sans", sans-serif`;
        ctx.fillText(t.shortName, sx + 18 * s, sy + 62 * s);
        ctx.fillStyle = p.accent;
        ctx.font = `700 ${22 * s}px "JetBrains Mono", monospace`;
        ctx.fillText(`$${t.priceUsd.toLocaleString()}`, sx + 18 * s, sy + 94 * s);
        ctx.fillStyle = p.positive;
        ctx.font = `700 ${13.5 * s}px "JetBrains Mono", monospace`;
        ctx.fillText(`${formatMoney(t.commissionUsd)} (75%)`, sx + 18 * s, sy + 118 * s);
        ctx.restore();
      });
      break;
    }

    case "objection-battle-grid": {
      // 4-Quadrant Live Objection Reframe Cards snapping in rhythmically
      ctx.globalAlpha = p0;
      ctx.fillStyle = p.accent;
      ctx.font = `700 ${13.5 * s}px "JetBrains Mono", monospace`;
      ctx.fillText(beat.chapterTag, 56 * s, 114 * s);
      ctx.fillStyle = p.ink;
      ctx.font = `700 ${36 * s}px "Liberation Sans", sans-serif`;
      ctx.fillText(wrapLines(ctx, beat.headline, 1140 * s, 1)[0] || beat.headline, 56 * s, 158 * s);

      (beat.objections || []).slice(0, 4).forEach((ob, idx) => {
        const op = easeOutBack((localT - 0.14 - idx * 0.22) / 0.55);
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const x = (56 + col * 598) * s;
        const y = (190 + row * 198) * s + (1 - clamp(op, 0, 1)) * 28 * s;

        ctx.save();
        ctx.globalAlpha = clamp(op, 0, 1);
        roundRect(ctx, x, y, 572 * s, 178 * s, 14 * s);
        ctx.fillStyle = p.surface;
        ctx.fill();
        ctx.strokeStyle = p.surfaceBorder;
        ctx.lineWidth = 1.6 * s;
        ctx.stroke();

        ctx.fillStyle = p.negative;
        ctx.font = `700 ${13 * s}px "JetBrains Mono", monospace`;
        ctx.fillText(`PUSHBACK: ${ob.pushback.slice(0, 44)}`, x + 24 * s, y + 34 * s);

        ctx.fillStyle = p.positive;
        ctx.font = `700 ${12 * s}px "JetBrains Mono", monospace`;
        ctx.fillText("EXECUTIVE REFRAME →", x + 24 * s, y + 72 * s);

        ctx.fillStyle = p.ink;
        ctx.font = `600 ${16.5 * s}px "Liberation Sans", sans-serif`;
        wrapLines(ctx, ob.reframe, 524 * s, 3).forEach((ln, li) =>
          ctx.fillText(ln, x + 24 * s, y + (102 + li * 24) * s)
        );
        ctx.restore();
      });
      break;
    }

    case "closing-manifesto-burst":
    default: {
      // High-Impact Action Manifesto with pulsing radiant border & clear product URL
      ctx.save();
      ctx.globalAlpha = p0;
      ctx.textAlign = "center";
      ctx.fillStyle = p.accentBright;
      ctx.font = `700 ${14.5 * s}px "JetBrains Mono", monospace`;
      ctx.fillText(
        `NON-NEGOTIABLE FIELD DRILL · LESSON ${String(episode.number).padStart(2, "0")} · ${tier.name.toUpperCase()}`,
        w / 2,
        156 * s
      );

      ctx.fillStyle = p.ink;
      ctx.font = `700 ${42 * s}px "Liberation Sans", sans-serif`;
      const hl = wrapLines(ctx, beat.headline, 1020 * s, 2);
      hl.forEach((ln, i) => ctx.fillText(ln, w / 2, (216 + i * 52) * s));

      const boxScale = 0.92 + 0.08 * clamp(p2, 0, 1);
      ctx.save();
      ctx.translate(w / 2, 396 * s);
      ctx.scale(boxScale, boxScale);
      roundRect(ctx, -504 * s, -82 * s, 1008 * s, 164 * s, 18 * s);
      ctx.fillStyle = p.surface;
      ctx.fill();
      ctx.strokeStyle = hexToRgba(p.accentBright, 0.55 + audioLevel * 0.4);
      ctx.lineWidth = (2.2 + audioLevel * 1.4) * s;
      ctx.stroke();

      ctx.fillStyle = p.ink;
      ctx.font = `600 ${22 * s}px "Liberation Sans", sans-serif`;
      const dl = wrapLines(ctx, beat.actionDrill || episode.actionDrill, 920 * s, 3);
      const dy0 = -((dl.length - 1) * 16) * s;
      dl.forEach((ln, i) => ctx.fillText(ln, 0, dy0 + i * 32 * s));
      ctx.restore();

      ctx.fillStyle = p.positive;
      ctx.font = `700 ${16 * s}px "JetBrains Mono", monospace`;
      ctx.fillText(
        `${tier.productUrl.replace("https://", "")}  ·  $${tier.priceUsd.toLocaleString()} ONE-TIME  ·  75% ELIGIBLE NET COMMISSION`,
        w / 2,
        536 * s
      );
      ctx.restore();
      ctx.textAlign = "left";
      break;
    }
  }

  ctx.restore();
}

// ============================================================================
// BROADCAST HUD: LESSON NUMBER, VOICE-REACTIVE 32-BAR SPECTRUM & KARAOKE CAPTIONS
// ============================================================================
function drawCinemaHudAndCaptions(
  ctx: UniversalCanvas2D,
  w: number,
  h: number,
  episode: SuiteEpisode,
  beat: CinemaBeat,
  timeSec: number,
  totalDurationSec: number,
  p: CinemaPalette,
  audioLevel: number,
  captions: CinemaCaptionChunk[]
) {
  const s = w / 1280;
  const tier =
    ROSERAM_SUITE_TIERS.find((t) => t.id === episode.tierId) ?? ROSERAM_SUITE_TIERS[0];

  // Top Header Left: Clean Editorial Lesson Tag (NO "EP" — strictly "LESSON 03"!)
  ctx.save();
  ctx.fillStyle = p.accentBright;
  ctx.fillRect(56 * s, 30 * s, 4 * s, 26 * s);
  ctx.font = `700 ${14.5 * s}px "JetBrains Mono", monospace`;
  ctx.fillStyle = p.ink;
  ctx.fillText(
    `${tier.name.toUpperCase()}  ·  LESSON ${String(episode.number).padStart(2, "0")}`,
    72 * s,
    48 * s
  );

  // Center subtle VFX scene tag
  ctx.font = `600 ${12 * s}px "JetBrains Mono", monospace`;
  ctx.fillStyle = p.inkMuted;
  ctx.fillText(beat.chapterTag, 388 * s, 48 * s);

  // Top Right: Active Speaker (synced to live spoken caption!) + LIVE 22-Bar Audio-Reactive Spectrum!
  const activeCap = captions.find((c) => timeSec >= c.startSec && timeSec <= c.endSec);
  const liveSpeaker = activeCap?.speaker ?? beat.speaker;

  const specX = 948 * s;
  roundRect(ctx, specX, 24 * s, 276 * s, 38 * s, 10 * s);
  ctx.fillStyle = "rgba(0,0,0,0.36)";
  ctx.fill();
  ctx.strokeStyle = p.surfaceBorder;
  ctx.lineWidth = 1.1 * s;
  ctx.stroke();

  const speakerCol = liveSpeaker === "Marcus" ? p.accentBright : p.accentAlt;
  ctx.fillStyle = speakerCol;
  ctx.font = `700 ${12.5 * s}px "JetBrains Mono", monospace`;
  ctx.fillText(liveSpeaker.toUpperCase(), specX + 16 * s, 47 * s);

  // 22 animated real audio-reactive waveform bars!
  for (let i = 0; i < 22; i++) {
    const harmonic = Math.abs(
      Math.sin(timeSec * 11.5 + i * 0.62) * 0.55 + Math.cos(timeSec * 6.8 - i * 0.41) * 0.45
    );
    const barH = Math.max(4 * s, (4 + 24 * (0.25 + audioLevel * 0.95) * harmonic) * s);
    const bx = specX + (96 + i * 7.6) * s;
    roundRect(ctx, bx, 43 * s - barH / 2, 4 * s, barH, 2 * s);
    ctx.fillStyle = i % 3 === 0 ? speakerCol : hexToRgba(p.ink, 0.55);
    ctx.fill();
  }

  // Bottom Word-by-Word Kinetic Broadcast Caption Bar
  if (activeCap && activeCap.words.length > 0) {
    const frac = clamp(
      (timeSec - activeCap.startSec) / Math.max(0.15, activeCap.endSec - activeCap.startSec),
      0,
      1
    );
    const activeWordIdx = Math.min(
      activeCap.words.length - 1,
      Math.floor(frac * activeCap.words.length)
    );

    const barY = h - 102 * s;
    roundRect(ctx, 56 * s, barY, w - 112 * s, 46 * s, 10 * s);
    ctx.fillStyle = "rgba(4, 8, 16, 0.86)";
    ctx.fill();
    ctx.strokeStyle = p.surfaceBorder;
    ctx.lineWidth = 1.1 * s;
    ctx.stroke();

    ctx.font = `700 ${13 * s}px "JetBrains Mono", monospace`;
    ctx.fillStyle = activeCap.speaker === "Marcus" ? p.accentBright : p.accentAlt;
    ctx.fillText(`${activeCap.speaker.toUpperCase()}:`, 78 * s, barY + 28 * s);

    // Draw words individually with active word highlighted in vibrant accent!
    let wx = 166 * s;
    const maxWx = w - 84 * s;
    ctx.font = `700 ${17.5 * s}px "Liberation Sans", sans-serif`;
    for (let wi = 0; wi < activeCap.words.length; wi++) {
      const word = activeCap.words[wi];
      const ww = ctx.measureText(`${word} `).width;
      if (wx + ww > maxWx) break;
      const isActive = wi === activeWordIdx;
      const isSpoken = wi < activeWordIdx;
      ctx.fillStyle = isActive
        ? p.accentBright
        : isSpoken
          ? p.ink
          : hexToRgba(p.inkMuted, 0.72);
      ctx.fillText(word, wx, barY + (isActive ? 27 : 28) * s);
      wx += ww;
    }
  }

  // Bottom Timeline Scrub Bar + Clock
  const prog = clamp(timeSec / Math.max(1, totalDurationSec), 0, 1);
  const trackY = h - 30 * s;
  const trackW = w - 240 * s;
  roundRect(ctx, 56 * s, trackY, trackW, 5 * s, 2.5 * s);
  ctx.fillStyle = "rgba(255,255,255,0.14)";
  ctx.fill();

  const fillW = Math.max(8 * s, trackW * prog);
  const progGrad = ctx.createLinearGradient(56 * s, 0, 56 * s + fillW, 0);
  progGrad.addColorStop(0, p.accent);
  progGrad.addColorStop(1, p.accentBright);
  roundRect(ctx, 56 * s, trackY, fillW, 5 * s, 2.5 * s);
  ctx.fillStyle = progGrad;
  ctx.fill();

  // Glowing playhead dot
  ctx.beginPath();
  ctx.arc(56 * s + fillW, trackY + 2.5 * s, (5.5 + audioLevel * 2) * s, 0, Math.PI * 2);
  ctx.fillStyle = p.accentBright;
  ctx.fill();

  ctx.textAlign = "right";
  ctx.fillStyle = p.inkMuted;
  ctx.font = `600 ${13 * s}px "JetBrains Mono", monospace`;
  ctx.fillText(`${formatClock(timeSec)} / ${formatClock(totalDurationSec)}`, w - 56 * s, trackY + 6 * s);
  ctx.textAlign = "left";
  ctx.restore();
}

// ============================================================================
// MASTER FRAME RENDERER WITH 8 CINEMA TRANSITIONS & SUBTLE VIGNETTE
// ============================================================================
export function renderCinemaFrame(params: {
  ctx: UniversalCanvas2D;
  width: number;
  height: number;
  episode: SuiteEpisode;
  beats: CinemaBeat[];
  captions: CinemaCaptionChunk[];
  timeSec: number;
  totalDurationSec: number;
  audioLevel: number;
  coverImage?: unknown;
}): void {
  const { ctx, width: w, height: h, episode, beats, captions, timeSec, totalDurationSec, audioLevel, coverImage } =
    params;
  if (!beats.length) return;

  let idx = beats.findIndex((b) => timeSec >= b.startSec && timeSec < b.endSec);
  if (idx === -1) idx = timeSec < beats[0].startSec ? 0 : beats.length - 1;

  const beat = beats[idx];
  const prevBeat = idx > 0 ? beats[idx - 1] : null;
  const localT = Math.max(0, timeSec - beat.startSec);
  const beatDur = Math.max(1, beat.endSec - beat.startSec);
  const p = getCinemaPaletteForLesson(episode);

  const transDur = 0.65;
  const inTransition = Boolean(prevBeat && localT < transDur);
  const tp = inTransition ? easeOutExpo(localT / transDur) : 1;

  // 1. Render Incoming (or Active) Scene with Cinema Transition Geometry!
  if (inTransition && prevBeat) {
    // Draw outgoing scene underneath first
    drawCinemaVfxBackdrop(ctx, w, h, timeSec, prevBeat.vfx, p, audioLevel, episode.number + prevBeat.index);
    ctx.save();
    if (beat.transition === "slide-push") {
      ctx.translate(-w * tp * 0.45, 0);
      ctx.globalAlpha = 1 - tp * 0.7;
    } else if (beat.transition === "zoom-punch") {
      const zs = 1 + tp * 0.14;
      ctx.translate(w / 2, h / 2);
      ctx.scale(zs, zs);
      ctx.translate(-w / 2, -h / 2);
      ctx.globalAlpha = 1 - tp;
    } else {
      ctx.globalAlpha = 1 - tp * 0.85;
    }
    drawCinemaSceneBody(ctx, w, h, episode, prevBeat, prevBeat.endSec - prevBeat.startSec, beatDur, timeSec, p, audioLevel, coverImage);
    ctx.restore();

    // Clip & reveal incoming scene with one of 8 bespoke cinema transitions!
    ctx.save();
    switch (beat.transition) {
      case "diagonal-blade": {
        const edgeX = -240 + (w + 480) * tp;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(edgeX, 0);
        ctx.lineTo(edgeX - 180, h);
        ctx.lineTo(0, h);
        ctx.closePath();
        ctx.clip();
        break;
      }
      case "iris-burst": {
        const maxR = Math.hypot(w / 2, h / 2) * 1.08;
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, maxR * tp, 0, Math.PI * 2);
        ctx.clip();
        break;
      }
      case "shutter-split": {
        const halfH = (h / 2) * tp;
        ctx.beginPath();
        ctx.rect(0, h / 2 - halfH, w, halfH * 2);
        ctx.clip();
        break;
      }
      case "louver-wipe": {
        const strips = 6;
        const sw = w / strips;
        ctx.beginPath();
        for (let st = 0; st < strips; st++) {
          ctx.rect(st * sw, 0, sw * tp, h);
        }
        ctx.clip();
        break;
      }
      case "slide-push": {
        ctx.translate(w * (1 - tp), 0);
        break;
      }
      case "rise-curtain": {
        ctx.translate(0, h * 0.25 * (1 - tp));
        ctx.globalAlpha = tp;
        break;
      }
      case "zoom-punch": {
        const sc = 0.88 + 0.12 * tp;
        ctx.translate(w / 2, h / 2);
        ctx.scale(sc, sc);
        ctx.translate(-w / 2, -h / 2);
        ctx.globalAlpha = tp;
        break;
      }
      case "flash-dissolve":
      default: {
        ctx.globalAlpha = tp;
        break;
      }
    }

    drawCinemaVfxBackdrop(ctx, w, h, timeSec, beat.vfx, p, audioLevel, episode.number + beat.index);
    drawCinemaSceneBody(ctx, w, h, episode, beat, localT, beatDur, timeSec, p, audioLevel, coverImage);
    ctx.restore();

    // Accent Light Flash Edge right on the transition seam!
    if (beat.transition === "diagonal-blade") {
      const edgeX = -240 + (w + 480) * tp;
      ctx.save();
      ctx.strokeStyle = hexToRgba(p.accentBright, (1 - tp) * 0.9);
      ctx.lineWidth = 6 * (w / 1280);
      ctx.beginPath();
      ctx.moveTo(edgeX, 0);
      ctx.lineTo(edgeX - 180, h);
      ctx.stroke();
      ctx.restore();
    } else if (beat.transition === "flash-dissolve") {
      const flash = Math.sin(tp * Math.PI) * 0.28;
      ctx.fillStyle = hexToRgba(p.accentBright, flash);
      ctx.fillRect(0, 0, w, h);
    }
  } else {
    drawCinemaVfxBackdrop(ctx, w, h, timeSec, beat.vfx, p, audioLevel, episode.number + beat.index);
    drawCinemaSceneBody(ctx, w, h, episode, beat, localT, beatDur, timeSec, p, audioLevel, coverImage);
  }

  // Subtle Cinema Lens Vignette around edges for broadcast polish
  const vig = ctx.createRadialGradient(w / 2, h / 2, w * 0.36, w / 2, h / 2, w * 0.72);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(0,0,0,0.42)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);

  // Top Lesson HUD + Live 22-Bar Audio Spectrum + Karaoke Captions + Scrub Track
  drawCinemaHudAndCaptions(ctx, w, h, episode, beat, timeSec, totalDurationSec, p, audioLevel, captions);
}
