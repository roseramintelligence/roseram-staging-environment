export type TrainingSceneLayout =
  | "title-kinetic"
  | "before-after"
  | "workspace-prompt"
  | "concept-diagram"
  | "checklist-steps"
  | "practice-challenge"
  | "metric-spotlight"
  | "layer-stack";

export type TrainingVisualThemeId =
  | "volcanic-ember"
  | "editorial-ivory"
  | "emerald-atelier"
  | "blueprint-cobalt"
  | "studio-sand"
  | "midnight-plum"
  | "arctic-slate"
  | "graphite-gold"
  | "spark-navy"
  | "neural-forest"
  | "agentic-burgundy"
  | "hyper-obsidian"
  | "apex-sovereign";

export interface VisualThemePalette {
  id: TrainingVisualThemeId;
  label: string;
  isLight: boolean;
  bgStart: string;
  bgMid: string;
  bgEnd: string;
  surface: string;
  surfaceAlt: string;
  surfaceBorder: string;
  inkPrimary: string;
  inkSecondary: string;
  inkMuted: string;
  accent: string;
  accentAlt: string;
  positive: string;
  negative: string;
  captionBg: string;
  captionInk: string;
  hudRule: string;
  patternStyle:
    | "prism-grid"
    | "swiss-lines"
    | "topo-waves"
    | "circuit-mesh"
    | "terracotta-ribbons"
    | "constellation"
    | "iso-cubes"
    | "gold-beams";
}

export const TRAINING_VISUAL_THEMES: Record<
  TrainingVisualThemeId,
  VisualThemePalette
> = {
  "volcanic-ember": {
    id: "volcanic-ember",
    label: "Volcanic Ember",
    isLight: false,
    bgStart: "#0B0908",
    bgMid: "#19110E",
    bgEnd: "#0E0A09",
    surface: "rgba(28, 20, 17, 0.88)",
    surfaceAlt: "rgba(40, 25, 19, 0.85)",
    surfaceBorder: "rgba(251, 146, 60, 0.32)",
    inkPrimary: "#FFF7ED",
    inkSecondary: "#FED7AA",
    inkMuted: "rgba(253, 186, 116, 0.72)",
    accent: "#F97316",
    accentAlt: "#FACC15",
    positive: "#34D399",
    negative: "#FB7185",
    captionBg: "rgba(12, 9, 8, 0.90)",
    captionInk: "#FFF7ED",
    hudRule: "rgba(251, 146, 60, 0.22)",
    patternStyle: "prism-grid",
  },
  "editorial-ivory": {
    id: "editorial-ivory",
    label: "Editorial Ivory",
    isLight: true,
    bgStart: "#FCFBF7",
    bgMid: "#F5F1E8",
    bgEnd: "#EDE7DB",
    surface: "rgba(255, 255, 255, 0.94)",
    surfaceAlt: "rgba(247, 243, 235, 0.96)",
    surfaceBorder: "rgba(15, 23, 42, 0.14)",
    inkPrimary: "#111827",
    inkSecondary: "#374151",
    inkMuted: "#6B7280",
    accent: "#DC2626",
    accentAlt: "#1D4ED8",
    positive: "#059669",
    negative: "#B91C1C",
    captionBg: "rgba(17, 24, 39, 0.92)",
    captionInk: "#FFFFFF",
    hudRule: "rgba(17, 24, 39, 0.14)",
    patternStyle: "swiss-lines",
  },
  "emerald-atelier": {
    id: "emerald-atelier",
    label: "Emerald Atelier",
    isLight: false,
    bgStart: "#041612",
    bgMid: "#092620",
    bgEnd: "#051914",
    surface: "rgba(9, 34, 28, 0.88)",
    surfaceAlt: "rgba(14, 48, 39, 0.84)",
    surfaceBorder: "rgba(52, 211, 153, 0.34)",
    inkPrimary: "#ECFDF5",
    inkSecondary: "#A7F3D0",
    inkMuted: "rgba(167, 243, 208, 0.72)",
    accent: "#10B981",
    accentAlt: "#FBBF24",
    positive: "#34D399",
    negative: "#F87171",
    captionBg: "rgba(4, 22, 18, 0.92)",
    captionInk: "#ECFDF5",
    hudRule: "rgba(52, 211, 153, 0.22)",
    patternStyle: "topo-waves",
  },
  "blueprint-cobalt": {
    id: "blueprint-cobalt",
    label: "Blueprint Cobalt",
    isLight: false,
    bgStart: "#071630",
    bgMid: "#0B244D",
    bgEnd: "#071834",
    surface: "rgba(11, 31, 66, 0.88)",
    surfaceAlt: "rgba(16, 44, 92, 0.84)",
    surfaceBorder: "rgba(56, 189, 248, 0.36)",
    inkPrimary: "#F0F9FF",
    inkSecondary: "#BAE6FD",
    inkMuted: "rgba(186, 230, 253, 0.74)",
    accent: "#38BDF8",
    accentAlt: "#F59E0B",
    positive: "#34D399",
    negative: "#FB7185",
    captionBg: "rgba(6, 20, 44, 0.92)",
    captionInk: "#F0F9FF",
    hudRule: "rgba(56, 189, 248, 0.25)",
    patternStyle: "circuit-mesh",
  },
  "studio-sand": {
    id: "studio-sand",
    label: "Studio Terracotta",
    isLight: true,
    bgStart: "#F9F2EA",
    bgMid: "#F2E6D8",
    bgEnd: "#EADBC8",
    surface: "rgba(255, 252, 248, 0.95)",
    surfaceAlt: "rgba(247, 237, 225, 0.96)",
    surfaceBorder: "rgba(120, 53, 15, 0.18)",
    inkPrimary: "#1C1917",
    inkSecondary: "#44403C",
    inkMuted: "#78716C",
    accent: "#C2410C",
    accentAlt: "#0F766E",
    positive: "#0F766E",
    negative: "#BE123C",
    captionBg: "rgba(28, 25, 23, 0.92)",
    captionInk: "#FFFBEB",
    hudRule: "rgba(120, 53, 15, 0.16)",
    patternStyle: "terracotta-ribbons",
  },
  "midnight-plum": {
    id: "midnight-plum",
    label: "Midnight Plum",
    isLight: false,
    bgStart: "#120921",
    bgMid: "#1E1038",
    bgEnd: "#130924",
    surface: "rgba(28, 16, 52, 0.88)",
    surfaceAlt: "rgba(42, 23, 76, 0.84)",
    surfaceBorder: "rgba(232, 121, 249, 0.34)",
    inkPrimary: "#FAF5FF",
    inkSecondary: "#E9D5FF",
    inkMuted: "rgba(216, 180, 254, 0.74)",
    accent: "#E879F9",
    accentAlt: "#38BDF8",
    positive: "#34D399",
    negative: "#FB7185",
    captionBg: "rgba(16, 8, 30, 0.92)",
    captionInk: "#FAF5FF",
    hudRule: "rgba(232, 121, 249, 0.22)",
    patternStyle: "constellation",
  },
  "arctic-slate": {
    id: "arctic-slate",
    label: "Arctic Indigo",
    isLight: true,
    bgStart: "#F8FAFC",
    bgMid: "#EEF2FF",
    bgEnd: "#E2E8F0",
    surface: "rgba(255, 255, 255, 0.96)",
    surfaceAlt: "rgba(241, 245, 249, 0.96)",
    surfaceBorder: "rgba(79, 70, 229, 0.18)",
    inkPrimary: "#0F172A",
    inkSecondary: "#334155",
    inkMuted: "#64748B",
    accent: "#4F46E5",
    accentAlt: "#EA580C",
    positive: "#059669",
    negative: "#DC2626",
    captionBg: "rgba(15, 23, 42, 0.92)",
    captionInk: "#F8FAFC",
    hudRule: "rgba(15, 23, 42, 0.13)",
    patternStyle: "iso-cubes",
  },
  "graphite-gold": {
    id: "graphite-gold",
    label: "Graphite & Gold",
    isLight: false,
    bgStart: "#0D0E11",
    bgMid: "#17191E",
    bgEnd: "#0E1014",
    surface: "rgba(24, 26, 32, 0.90)",
    surfaceAlt: "rgba(34, 37, 45, 0.88)",
    surfaceBorder: "rgba(245, 158, 11, 0.36)",
    inkPrimary: "#F8FAFC",
    inkSecondary: "#E2E8F0",
    inkMuted: "rgba(253, 230, 138, 0.75)",
    accent: "#F59E0B",
    accentAlt: "#38BDF8",
    positive: "#10B981",
    negative: "#F43F5E",
    captionBg: "rgba(12, 13, 16, 0.92)",
    captionInk: "#FEF3C7",
    hudRule: "rgba(245, 158, 11, 0.24)",
    patternStyle: "gold-beams",
  },
  "spark-navy": {
    id: "spark-navy",
    label: "Spark · Midnight Navy & Silver",
    isLight: false,
    bgStart: "#081224",
    bgMid: "#0F203D",
    bgEnd: "#071020",
    surface: "rgba(14, 29, 56, 0.90)",
    surfaceAlt: "rgba(21, 41, 78, 0.86)",
    surfaceBorder: "rgba(203, 213, 225, 0.30)",
    inkPrimary: "#F8FAFC",
    inkSecondary: "#CBD5E1",
    inkMuted: "rgba(148, 163, 184, 0.86)",
    accent: "#CBD5E1",
    accentAlt: "#60A5FA",
    positive: "#34D399",
    negative: "#FB7185",
    captionBg: "rgba(6, 14, 28, 0.93)",
    captionInk: "#F8FAFC",
    hudRule: "rgba(203, 213, 225, 0.22)",
    patternStyle: "circuit-mesh",
  },
  "neural-forest": {
    id: "neural-forest",
    label: "Neural · Forest Green & Brass",
    isLight: false,
    bgStart: "#071812",
    bgMid: "#0E2B21",
    bgEnd: "#06150F",
    surface: "rgba(12, 37, 28, 0.90)",
    surfaceAlt: "rgba(18, 52, 40, 0.86)",
    surfaceBorder: "rgba(212, 163, 89, 0.34)",
    inkPrimary: "#FAF8F3",
    inkSecondary: "#E5DEC9",
    inkMuted: "rgba(212, 198, 168, 0.78)",
    accent: "#D4A359",
    accentAlt: "#34D399",
    positive: "#34D399",
    negative: "#F87171",
    captionBg: "rgba(6, 20, 15, 0.93)",
    captionInk: "#FAF8F3",
    hudRule: "rgba(212, 163, 89, 0.24)",
    patternStyle: "topo-waves",
  },
  "agentic-burgundy": {
    id: "agentic-burgundy",
    label: "Agentic · Deep Burgundy & Gold",
    isLight: false,
    bgStart: "#1F0810",
    bgMid: "#360F1C",
    bgEnd: "#1A060D",
    surface: "rgba(46, 13, 24, 0.90)",
    surfaceAlt: "rgba(64, 18, 34, 0.86)",
    surfaceBorder: "rgba(226, 180, 92, 0.34)",
    inkPrimary: "#FDF8F2",
    inkSecondary: "#F3DEC8",
    inkMuted: "rgba(235, 202, 164, 0.78)",
    accent: "#E2B45C",
    accentAlt: "#F59E0B",
    positive: "#34D399",
    negative: "#FB7185",
    captionBg: "rgba(24, 6, 12, 0.93)",
    captionInk: "#FDF8F2",
    hudRule: "rgba(226, 180, 92, 0.24)",
    patternStyle: "prism-grid",
  },
  "hyper-obsidian": {
    id: "hyper-obsidian",
    label: "Hyper · Matte Black & Gold Laurel",
    isLight: false,
    bgStart: "#09090B",
    bgMid: "#141418",
    bgEnd: "#08080A",
    surface: "rgba(20, 20, 24, 0.92)",
    surfaceAlt: "rgba(30, 30, 36, 0.88)",
    surfaceBorder: "rgba(217, 167, 74, 0.36)",
    inkPrimary: "#FAFAFA",
    inkSecondary: "#E4E4E7",
    inkMuted: "rgba(212, 188, 140, 0.78)",
    accent: "#D9A74A",
    accentAlt: "#FDE68A",
    positive: "#34D399",
    negative: "#FB7185",
    captionBg: "rgba(8, 8, 10, 0.94)",
    captionInk: "#FEF3C7",
    hudRule: "rgba(217, 167, 74, 0.24)",
    patternStyle: "gold-beams",
  },
  "apex-sovereign": {
    id: "apex-sovereign",
    label: "Apex · Obsidian, Ivory & Crown Gold",
    isLight: false,
    bgStart: "#100F0D",
    bgMid: "#1D1A16",
    bgEnd: "#0D0C0A",
    surface: "rgba(28, 25, 20, 0.92)",
    surfaceAlt: "rgba(42, 37, 29, 0.88)",
    surfaceBorder: "rgba(229, 193, 105, 0.40)",
    inkPrimary: "#FCF9F2",
    inkSecondary: "#EFE6D4",
    inkMuted: "rgba(225, 204, 158, 0.80)",
    accent: "#E5C169",
    accentAlt: "#F5EFE0",
    positive: "#34D399",
    negative: "#FB7185",
    captionBg: "rgba(12, 11, 9, 0.94)",
    captionInk: "#FCF9F2",
    hudRule: "rgba(229, 193, 105, 0.28)",
    patternStyle: "gold-beams",
  },
};

export interface TrainingScene {
  id: string;
  startSec: number;
  endSec: number;
  beatLabel: string;
  layout: TrainingSceneLayout;
  kicker: string;
  headline: string;
  subheadline: string;
  accentColor?: string;
  beforeLabel?: string;
  beforeTitle?: string;
  beforePoints?: string[];
  afterLabel?: string;
  afterTitle?: string;
  afterPoints?: string[];
  workspaceMode?: "Chat" | "Plan" | "Build";
  promptText?: string;
  outputTitle?: string;
  outputItems?: string[];
  nodes?: Array<{
    tag: string;
    title: string;
    detail: string;
    tone?: "ember" | "emerald" | "sky" | "amber";
  }>;
  steps?: Array<{
    step: string;
    title: string;
    detail: string;
  }>;
  metrics?: Array<{
    label: string;
    value: string;
    barPct: number;
    note: string;
  }>;
  layers?: Array<{
    badge: string;
    title: string;
    role: string;
    example: string;
  }>;
  templateText?: string;
  challengePrompt?: string;
  statValue?: string;
  statLabel?: string;
}

export interface TrainingCaption {
  startSec: number;
  endSec: number;
  text: string;
}

export interface RenderTrainingFrameOptions {
  width: number;
  height: number;
  timeSec: number;
  totalDurationSec: number;
  episodeNumber: number;
  chapterTitle: string;
  lessonTitle: string;
  themeId?: TrainingVisualThemeId;
  scenes: TrainingScene[];
  captions: TrainingCaption[];
  showCaptions: boolean;
  showHud: boolean;
  audioLevel: number;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function easeOutCubic(t: number): number {
  const c = clamp(t, 0, 1);
  return 1 - Math.pow(1 - c, 3);
}

function easeOutBack(t: number): number {
  const c = clamp(t, 0, 1);
  const c1 = 1.3;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(c - 1, 3) + c1 * Math.pow(c - 1, 2);
}

function formatClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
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

function truncateToWidth(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string {
  const clean = text.trim();
  if (!clean || ctx.measureText(clean).width <= maxWidth) return clean;
  const ellipsis = "…";
  let low = 0;
  let high = clean.length;
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    const candidate = `${clean.slice(0, mid).trimEnd()}${ellipsis}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      low = mid;
    } else {
      high = mid - 1;
    }
  }
  return low > 0 ? `${clean.slice(0, low).trimEnd()}${ellipsis}` : ellipsis;
}

function fitSingleLineText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  baseSize: number,
  minSize: number,
  weight: number | string,
  family: string
): { text: string; fontSize: number; width: number } {
  const clean = text.trim();
  const safeMaxW = Math.max(24, maxWidth);
  let size = baseSize;
  ctx.font = `${weight} ${size}px ${family}`;
  let width = ctx.measureText(clean).width;
  if (width > safeMaxW && size > minSize) {
    const ratio = (safeMaxW / Math.max(1, width)) * 0.99;
    size = Math.max(minSize, Math.floor(size * ratio * 10) / 10);
    ctx.font = `${weight} ${size}px ${family}`;
    width = ctx.measureText(clean).width;
    while (width > safeMaxW && size > minSize) {
      size = Math.max(minSize, Number((size - 0.5).toFixed(1)));
      ctx.font = `${weight} ${size}px ${family}`;
      width = ctx.measureText(clean).width;
    }
  }
  const fittedText = width > safeMaxW ? truncateToWidth(ctx, clean, safeMaxW) : clean;
  return {
    text: fittedText,
    fontSize: size,
    width: ctx.measureText(fittedText).width,
  };
}

function drawFittedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  baseSize: number,
  minSize: number,
  weight: number | string,
  family: string
): { text: string; fontSize: number; width: number } {
  const fitted = fitSingleLineText(ctx, text, maxWidth, baseSize, minSize, weight, family);
  ctx.font = `${weight} ${fitted.fontSize}px ${family}`;
  ctx.fillText(fitted.text, x, y);
  return fitted;
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 4
): string[] {
  const safeMaxW = Math.max(40, maxWidth);
  const rawWords = text.trim().split(/\s+/).filter(Boolean);
  if (rawWords.length === 0) return [];

  // Split any single unspaced token wider than safeMaxW so no word ever spills past maxWidth
  const words: string[] = [];
  for (const w of rawWords) {
    if (ctx.measureText(w).width <= safeMaxW) {
      words.push(w);
    } else {
      let chunk = "";
      for (const ch of w) {
        const next = chunk + ch;
        if (chunk && ctx.measureText(next).width > safeMaxW) {
          words.push(chunk);
          chunk = ch;
        } else {
          chunk = next;
        }
      }
      if (chunk) words.push(chunk);
    }
  }

  const lines: string[] = [];
  let current = "";
  let i = 0;
  for (; i < words.length; i++) {
    const word = words[i];
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= safeMaxW) {
      current = test;
    } else {
      if (lines.length === maxLines - 1) {
        const remainder = current ? `${current} ${words.slice(i).join(" ")}` : words.slice(i).join(" ");
        lines.push(truncateToWidth(ctx, remainder, safeMaxW));
        return lines;
      }
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(
      ctx.measureText(current).width <= safeMaxW
        ? current
        : truncateToWidth(ctx, current, safeMaxW)
    );
  }
  return lines;
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return `rgba(234, 88, 12, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * Renders 8 totally distinct animated procedural studio backgrounds so every
 * episode has its own memorable visual world instead of one repetitive dark slide.
 */
function drawThemedAnimatedBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  theme: VisualThemePalette,
  accent: string
) {
  const s = w / 1920;
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, theme.bgStart);
  bg.addColorStop(0.55, theme.bgMid);
  bg.addColorStop(1, theme.bgEnd);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Soft drifting ambient light washes tailored to light vs dark canvas
  const alphaPrimary = theme.isLight ? 0.11 : 0.18;
  const alphaAlt = theme.isLight ? 0.08 : 0.12;

  const ox1 = w * (0.16 + Math.sin(t * 0.32) * 0.06);
  const oy1 = h * (0.24 + Math.cos(t * 0.25) * 0.05);
  const r1 = ctx.createRadialGradient(ox1, oy1, 0, ox1, oy1, w * 0.44);
  r1.addColorStop(0, hexToRgba(accent, alphaPrimary));
  r1.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = r1;
  ctx.fillRect(0, 0, w, h);

  const ox2 = w * (0.84 + Math.cos(t * 0.28) * 0.05);
  const oy2 = h * (0.76 + Math.sin(t * 0.24) * 0.06);
  const r2 = ctx.createRadialGradient(ox2, oy2, 0, ox2, oy2, w * 0.4);
  r2.addColorStop(0, hexToRgba(theme.accentAlt, alphaAlt));
  r2.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = r2;
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  switch (theme.patternStyle) {
    case "prism-grid": {
      // Sweeping diagonal kinetic light beams + floating ember polygons
      ctx.strokeStyle = hexToRgba(accent, 0.12);
      ctx.lineWidth = 1.5 * s;
      const shift = (t * 42 * s) % (180 * s);
      for (let x = -h; x < w + h; x += 180 * s) {
        ctx.beginPath();
        ctx.moveTo(x + shift, 0);
        ctx.lineTo(x + shift - h * 0.55, h);
        ctx.stroke();
      }
      // Subtle floating ember sparks
      for (let i = 0; i < 12; i++) {
        const px = ((i * 211 + t * (28 + (i % 4) * 10)) % (w + 80)) - 40;
        const py =
          h - (((i * 137 + t * (35 + (i % 3) * 14)) % (h + 80)) - 40);
        ctx.beginPath();
        ctx.arc(px, py, (2.5 + (i % 3) * 1.5) * s, 0, Math.PI * 2);
        ctx.fillStyle = hexToRgba(i % 2 === 0 ? accent : theme.accentAlt, 0.45);
        ctx.fill();
      }
      break;
    }
    case "swiss-lines": {
      // Crisp Swiss editorial hairline grid + animated architectural drafting band
      ctx.strokeStyle = "rgba(17, 24, 39, 0.06)";
      ctx.lineWidth = 1 * s;
      for (let x = 96 * s; x < w; x += 216 * s) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      // Animated bold vermilion editorial accent rule sliding gently along right margin
      const barY = h * (0.2 + 0.55 * (0.5 + 0.5 * Math.sin(t * 0.45)));
      ctx.fillStyle = hexToRgba(accent, 0.85);
      ctx.fillRect(w - 14 * s, barY, 14 * s, 140 * s);
      // Giant ultra-subtle watermark circle
      ctx.beginPath();
      ctx.arc(w * 0.86, h * 0.28, (220 + Math.sin(t * 0.5) * 16) * s, 0, Math.PI * 2);
      ctx.strokeStyle = hexToRgba(accent, 0.14);
      ctx.lineWidth = 2 * s;
      ctx.stroke();
      break;
    }
    case "topo-waves": {
      // Flowing emerald topographic wave curves
      for (let k = 0; k < 6; k++) {
        ctx.beginPath();
        const baseY = h * (0.18 + k * 0.14);
        for (let x = 0; x <= w; x += 48 * s) {
          const y =
            baseY +
            Math.sin(x * 0.0028 + t * (0.55 + k * 0.08) + k) * (36 * s) +
            Math.cos(x * 0.0014 - t * 0.35) * (18 * s);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = hexToRgba(
          k % 2 === 0 ? accent : theme.accentAlt,
          0.14 + (k % 3) * 0.03
        );
        ctx.lineWidth = 2 * s;
        ctx.stroke();
      }
      break;
    }
    case "circuit-mesh": {
      // Blueprint grid + traveling cyan data-bus pulse lines
      ctx.strokeStyle = "rgba(56, 189, 248, 0.08)";
      ctx.lineWidth = 1 * s;
      const step = 96 * s;
      for (let x = 0; x < w; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      // Animated data pulses zipping across horizontal rails
      for (let r = 0; r < 4; r++) {
        const ry = (192 + r * 240) * s;
        const rx = ((t * (220 + r * 45) + r * 410) % (w + 260)) - 130;
        const grad = ctx.createLinearGradient(rx - 120 * s, ry, rx, ry);
        grad.addColorStop(0, "rgba(56, 189, 248, 0)");
        grad.addColorStop(1, "rgba(56, 189, 248, 0.65)");
        ctx.strokeStyle = grad;
        ctx.lineWidth = 3 * s;
        ctx.beginPath();
        ctx.moveTo(rx - 120 * s, ry);
        ctx.lineTo(rx, ry);
        ctx.stroke();
      }
      break;
    }
    case "terracotta-ribbons": {
      // Warm tactile studio arcs & sun-baked terracotta shapes
      ctx.beginPath();
      ctx.arc(w * 0.92, h * 0.14, (280 + Math.sin(t * 0.5) * 14) * s, 0, Math.PI * 2);
      ctx.fillStyle = hexToRgba(accent, 0.08);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(w * 0.08, h * 0.88, (260 + Math.cos(t * 0.4) * 16) * s, 0, Math.PI * 2);
      ctx.fillStyle = hexToRgba(theme.accentAlt, 0.08);
      ctx.fill();

      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        const y0 = h * (0.76 + i * 0.07);
        ctx.moveTo(0, y0);
        ctx.bezierCurveTo(
          w * 0.33,
          y0 + Math.sin(t * 0.6 + i) * 60 * s,
          w * 0.66,
          y0 - Math.cos(t * 0.5 + i) * 60 * s,
          w,
          y0 - 20 * s
        );
        ctx.strokeStyle = hexToRgba(accent, 0.16 - i * 0.03);
        ctx.lineWidth = 3 * s;
        ctx.stroke();
      }
      break;
    }
    case "constellation": {
      // Animated constellation graph linking drifting glowing star nodes
      const pts: Array<{ x: number; y: number }> = [];
      for (let i = 0; i < 14; i++) {
        const px =
          w * (0.08 + ((i * 0.173) % 0.86)) + Math.sin(t * 0.45 + i * 1.3) * 42 * s;
        const py =
          h * (0.14 + ((i * 0.291) % 0.72)) + Math.cos(t * 0.38 + i * 1.7) * 34 * s;
        pts.push({ x: px, y: py });
      }
      ctx.lineWidth = 1.4 * s;
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const dx = pts[i].x - pts[j].x;
          const dy = pts[i].y - pts[j].y;
          const dist = Math.hypot(dx, dy);
          if (dist < 360 * s) {
            ctx.strokeStyle = hexToRgba(
              accent,
              0.24 * (1 - dist / (360 * s))
            );
            ctx.beginPath();
            ctx.moveTo(pts[i].x, pts[i].y);
            ctx.lineTo(pts[j].x, pts[j].y);
            ctx.stroke();
          }
        }
      }
      pts.forEach((p, idx) => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, (3.5 + (idx % 3)) * s, 0, Math.PI * 2);
        ctx.fillStyle = idx % 2 === 0 ? accent : theme.accentAlt;
        ctx.fill();
      });
      break;
    }
    case "iso-cubes": {
      // Clean light geometric diamond lattice + animated floating indigo rings
      ctx.strokeStyle = "rgba(79, 70, 229, 0.075)";
      ctx.lineWidth = 1.4 * s;
      const size = 160 * s;
      const dx = (t * 20 * s) % size;
      for (let x = -size; x < w + size; x += size) {
        for (let y = 0; y < h + size; y += size) {
          ctx.beginPath();
          ctx.moveTo(x + dx, y - size * 0.35);
          ctx.lineTo(x + dx + size * 0.35, y);
          ctx.lineTo(x + dx, y + size * 0.35);
          ctx.lineTo(x + dx - size * 0.35, y);
          ctx.closePath();
          ctx.stroke();
        }
      }
      break;
    }
    case "gold-beams": {
      // Luxury diagonal champagne-gold studio spotlights
      for (let b = 0; b < 3; b++) {
        const bx = w * (0.22 + b * 0.3 + Math.sin(t * 0.32 + b) * 0.05);
        const grad = ctx.createLinearGradient(bx, 0, bx + 220 * s, h);
        grad.addColorStop(0, hexToRgba(accent, 0.14));
        grad.addColorStop(0.6, hexToRgba(accent, 0.04));
        grad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(bx - 60 * s, 0);
        ctx.lineTo(bx + 120 * s, 0);
        ctx.lineTo(bx + 360 * s, h);
        ctx.lineTo(bx + 80 * s, h);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }
  }
  ctx.restore();
}

function drawTopHud(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  opts: RenderTrainingFrameOptions,
  activeIdx: number,
  theme: VisualThemePalette,
  accent: string
) {
  const s = w / 1920;
  const padX = 88 * s;
  const topY = 50 * s;

  ctx.save();
  ctx.fillStyle = accent;
  ctx.fillRect(padX, topY + 2 * s, 5 * s, 26 * s);

  ctx.font = `700 ${17 * s}px "JetBrains Mono", monospace`;
  ctx.fillStyle = theme.inkPrimary;
  ctx.textBaseline = "middle";
  const epTag = `ROSERAM TRAINING  ·  LESSON ${String(opts.episodeNumber).padStart(2, "0")}`;
  ctx.fillText(epTag, padX + 18 * s, topY + 15 * s);
  const tagW = ctx.measureText(epTag).width;

  // Segmented chapter bar + clock (measured first so chapterTitle never collides)
  const totalScenes = Math.max(1, opts.scenes.length);
  const segW = 28 * s;
  const segGap = 6 * s;
  const totalSegW = totalScenes * segW + (totalScenes - 1) * segGap;
  const clockStr = `${formatClock(opts.timeSec)} / ${formatClock(opts.totalDurationSec)}`;
  ctx.font = `600 ${16 * s}px "JetBrains Mono", monospace`;
  const clockW = ctx.measureText(clockStr).width;

  const rightEdge = w - padX;
  ctx.fillStyle = theme.inkSecondary;
  ctx.fillText(clockStr, rightEdge - clockW, topY + 15 * s);

  const segStartX = rightEdge - clockW - 28 * s - totalSegW;

  const chapterX = padX + 18 * s + tagW + 14 * s;
  const maxChapterW = Math.max(120 * s, segStartX - 28 * s - chapterX);
  ctx.fillStyle = theme.inkMuted;
  drawFittedText(
    ctx,
    `/  ${opts.chapterTitle}`,
    chapterX,
    topY + 15 * s,
    maxChapterW,
    16 * s,
    13 * s,
    500,
    '"Plus Jakarta Sans", "DM Sans", sans-serif'
  );

  for (let i = 0; i < totalScenes; i++) {
    const sx = segStartX + i * (segW + segGap);
    const sy = topY + 12 * s;
    const sh = 6 * s;
    roundRectPath(ctx, sx, sy, segW, sh, 3 * s);
    if (i < activeIdx) {
      ctx.fillStyle = theme.isLight
        ? "rgba(15, 23, 42, 0.55)"
        : "rgba(248, 250, 252, 0.72)";
      ctx.fill();
    } else if (i === activeIdx) {
      ctx.fillStyle = theme.isLight
        ? "rgba(15, 23, 42, 0.12)"
        : "rgba(255, 255, 255, 0.16)";
      ctx.fill();
      const sc = opts.scenes[i];
      const frac = clamp(
        (opts.timeSec - sc.startSec) / Math.max(0.5, sc.endSec - sc.startSec),
        0,
        1
      );
      roundRectPath(ctx, sx, sy, Math.max(4 * s, segW * frac), sh, 3 * s);
      ctx.fillStyle = accent;
      ctx.fill();
    } else {
      ctx.fillStyle = theme.isLight
        ? "rgba(15, 23, 42, 0.14)"
        : "rgba(148, 163, 184, 0.22)";
      ctx.fill();
    }
  }

  ctx.strokeStyle = theme.hudRule;
  ctx.lineWidth = 1.2 * s;
  ctx.beginPath();
  ctx.moveTo(padX, topY + 46 * s);
  ctx.lineTo(w - padX, topY + 46 * s);
  ctx.stroke();
  ctx.restore();
}

function drawAudioWaveformStrip(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  audioLevel: number,
  theme: VisualThemePalette,
  accent: string
) {
  const s = w / 1920;
  const bars = 32;
  const barW = 4 * s;
  const gap = 5 * s;
  const totalW = bars * barW + (bars - 1) * gap;
  const startX = w - 88 * s - totalW;
  const baseY = h - 40 * s;

  ctx.save();
  for (let i = 0; i < bars; i++) {
    const wave =
      0.35 +
      0.65 *
        Math.abs(
          Math.sin(t * 6.4 + i * 0.48) * 0.6 + Math.cos(t * 4.1 - i * 0.31) * 0.4
        );
    const barH = Math.max(4 * s, (6 + 24 * audioLevel * wave) * s);
    const x = startX + i * (barW + gap);
    roundRectPath(ctx, x, baseY - barH / 2, barW, barH, 2 * s);
    ctx.fillStyle =
      i % 3 === 0
        ? hexToRgba(accent, 0.9)
        : theme.isLight
          ? "rgba(15, 23, 42, 0.28)"
          : "rgba(148, 163, 184, 0.42)";
    ctx.fill();
  }

  ctx.font = `600 ${15 * s}px "JetBrains Mono", monospace`;
  ctx.fillStyle = theme.inkMuted;
  ctx.textBaseline = "middle";
  ctx.fillText(`ROSERAM.COM/TRAINING  ·  ${theme.label.toUpperCase()}`, 88 * s, baseY);
  ctx.restore();
}

function drawBroadcastCaption(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  captions: TrainingCaption[],
  theme: VisualThemePalette
) {
  const active = captions.find(
    (c) => timeSec >= c.startSec && timeSec <= c.endSec
  );
  if (!active || !active.text.trim()) return;

  const s = w / 1920;
  const fadeIn = clamp((timeSec - active.startSec) / 0.16, 0, 1);
  const fadeOut = clamp((active.endSec - timeSec) / 0.16, 0, 1);
  const alpha = Math.min(fadeIn, fadeOut);

  ctx.save();
  ctx.globalAlpha = alpha;
  const maxLineW = w * 0.72;
  ctx.font = `600 ${28 * s}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
  const lines = wrapTextLines(ctx, active.text, maxLineW, 2);
  const lineH = 37 * s;
  const padX = 30 * s;
  const padY = 14 * s;
  const widest = Math.min(
    maxLineW,
    Math.max(...lines.map((l) => ctx.measureText(l).width), 200 * s)
  );
  const boxW = Math.min(w - 160 * s, widest + padX * 2);
  const boxH = lines.length * lineH + padY * 2 - 6 * s;
  const boxX = (w - boxW) / 2;
  const boxY = h - 84 * s - boxH;

  roundRectPath(ctx, boxX, boxY, boxW, boxH, 12 * s);
  ctx.fillStyle = theme.captionBg;
  ctx.fill();
  ctx.strokeStyle = theme.isLight
    ? "rgba(15, 23, 42, 0.18)"
    : "rgba(255, 255, 255, 0.14)";
  ctx.lineWidth = 1.2 * s;
  ctx.stroke();

  ctx.fillStyle = theme.captionInk;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  lines.forEach((line, idx) => {
    ctx.fillText(
      line,
      w / 2,
      boxY + padY + lineH * idx + lineH * 0.44,
      boxW - padX * 2
    );
  });
  ctx.restore();
}

function drawTitleKineticScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  scene: TrainingScene,
  localT: number,
  globalT: number,
  theme: VisualThemePalette,
  accent: string,
  episodeNumber: number
) {
  const s = w / 1920;
  const padX = 110 * s;
  const p0 = easeOutCubic(localT / 0.5);
  const p1 = easeOutCubic((localT - 0.14) / 0.6);
  const p2 = easeOutCubic((localT - 0.34) / 0.6);

  // Right-side kinetic geometric sculpture (varies shape by episodeNumber % 4!)
  ctx.save();
  const cx = w * 0.78;
  const cy = h * 0.47;
  const shapeVariant = episodeNumber % 4;

  if (shapeVariant === 1) {
    // Rotating nested hexagonal crest
    for (let ring = 0; ring < 3; ring++) {
      const r = (130 + ring * 64) * s * (0.85 + 0.15 * p0);
      const rot = globalT * (ring % 2 === 0 ? 0.32 : -0.22) + ring * 0.5;
      ctx.beginPath();
      for (let v = 0; v < 6; v++) {
        const ang = rot + (v * Math.PI) / 3;
        const px = cx + Math.cos(ang) * r;
        const py = cy + Math.sin(ang) * r;
        if (v === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.strokeStyle =
        ring === 0
          ? hexToRgba(accent, 0.85)
          : hexToRgba(theme.accentAlt, 0.42 - ring * 0.1);
      ctx.lineWidth = (ring === 0 ? 3.5 : 2) * s;
      ctx.stroke();
    }
  } else if (shapeVariant === 2) {
    // Bold Swiss stacked square frames with sweeping corner marker
    for (let ring = 0; ring < 3; ring++) {
      const sz = (230 + ring * 95) * s * (0.86 + 0.14 * p0);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(Math.sin(globalT * 0.45 + ring) * 0.12 + ring * 0.22);
      roundRectPath(ctx, -sz / 2, -sz / 2, sz, sz, 24 * s);
      ctx.strokeStyle =
        ring === 0
          ? hexToRgba(accent, 0.88)
          : hexToRgba(theme.accentAlt, 0.38 - ring * 0.08);
      ctx.lineWidth = (ring === 0 ? 3.5 : 1.8) * s;
      ctx.stroke();
      ctx.restore();
    }
  } else {
    // Orbital arcs + glowing satellite beads
    for (let ring = 0; ring < 3; ring++) {
      const r = (135 + ring * 66) * s * (0.85 + 0.15 * p0);
      const speed = ring % 2 === 0 ? 0.42 : -0.28;
      const startAngle = globalT * speed + ring * 1.2;
      ctx.beginPath();
      ctx.arc(cx, cy, r, startAngle, startAngle + Math.PI * (1.3 - ring * 0.16));
      ctx.strokeStyle =
        ring === 0
          ? hexToRgba(accent, 0.82)
          : hexToRgba(theme.accentAlt, 0.45 - ring * 0.1);
      ctx.lineWidth = (ring === 0 ? 4 : 2) * s;
      ctx.stroke();

      const dotX = cx + Math.cos(startAngle) * r;
      const dotY = cy + Math.sin(startAngle) * r;
      ctx.beginPath();
      ctx.arc(dotX, dotY, (ring === 0 ? 7 : 4.5) * s, 0, Math.PI * 2);
      ctx.fillStyle = ring === 0 ? accent : theme.accentAlt;
      ctx.fill();
    }
  }

  // Center Episode Number Monogram
  ctx.globalAlpha = p1;
  ctx.font = `800 ${100 * s}px "JetBrains Mono", monospace`;
  ctx.fillStyle = theme.inkPrimary;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(String(episodeNumber).padStart(2, "0"), cx, cy - 8 * s);
  ctx.font = `700 ${17 * s}px "JetBrains Mono", monospace`;
  ctx.fillStyle = accent;
  ctx.fillText("STUDIO EDITION", cx, cy + 58 * s);
  ctx.restore();

  // Left-side kinetic typography (strictly bounded left of the right crest at cx = w * 0.78)
  ctx.save();
  const textMaxW = w * 0.56;
  const baseTop = 216 * s;

  ctx.globalAlpha = p0;
  ctx.fillStyle = accent;
  ctx.fillRect(padX, baseTop - 8 * s, 52 * s * p0, 5 * s);
  ctx.fillStyle = accent;
  ctx.textBaseline = "alphabetic";
  drawFittedText(
    ctx,
    scene.kicker.toUpperCase(),
    padX + 68 * s,
    baseTop,
    textMaxW - 68 * s,
    20 * s,
    15 * s,
    700,
    '"JetBrains Mono", monospace'
  );

  // Pick a crisp headline font size so long headlines stay within 3 lines cleanly
  let headFontPx = 72 * s;
  ctx.font = `800 ${headFontPx}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
  let lines = wrapTextLines(ctx, scene.headline, textMaxW, 3);
  if (lines.length === 3 && lines[2].endsWith("…")) {
    headFontPx = 62 * s;
    ctx.font = `800 ${headFontPx}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
    lines = wrapTextLines(ctx, scene.headline, textMaxW, 3);
  }
  const headLineH = headFontPx * 1.16;

  lines.forEach((line, idx) => {
    const lp = easeOutCubic((localT - 0.1 - idx * 0.11) / 0.5);
    ctx.save();
    ctx.globalAlpha = lp;
    const y = baseTop + 88 * s + idx * headLineH + (1 - lp) * 26 * s;
    ctx.font = `800 ${headFontPx}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
    ctx.fillStyle = theme.inkPrimary;
    ctx.fillText(line, padX, y);
    ctx.restore();
  });

  ctx.globalAlpha = p2;
  ctx.font = `500 ${27 * s}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
  const subLines = wrapTextLines(ctx, scene.subheadline, textMaxW, 3);
  const subLineH = 39 * s;
  const subBaseY = baseTop + 108 * s + lines.length * headLineH;
  ctx.fillStyle = theme.inkSecondary;
  subLines.forEach((sl, idx) => {
    ctx.fillText(sl, padX, subBaseY + idx * subLineH + (1 - p2) * 14 * s);
  });

  if (scene.statValue) {
    const p3 = easeOutCubic((localT - 0.48) / 0.48);
    ctx.globalAlpha = p3;
    const statLabelClean = (scene.statLabel ?? "").trim();
    const innerPadX = 26 * s;
    const maxPillW = textMaxW;
    const maxInnerW = maxPillW - innerPadX * 2;
    const maxBottomY = h - 192 * s; // Stay strictly clear of bottom broadcast captions

    const valFit = fitSingleLineText(
      ctx,
      scene.statValue,
      maxInnerW,
      24 * s,
      18 * s,
      700,
      '"JetBrains Mono", monospace'
    );

    const sepStr = statLabelClean ? "  ·  " : "";
    ctx.font = `500 ${20 * s}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
    const sepW = sepStr ? ctx.measureText(sepStr).width : 0;
    const baseLabelW = statLabelClean ? ctx.measureText(statLabelClean).width : 0;
    const singleLineNeedW = valFit.width + sepW + baseLabelW;

    let useSingleLine = false;
    let labelFontPx = 20 * s;
    let fittedSingleLabel = statLabelClean;
    let fittedSingleLabelW = baseLabelW;

    if (!statLabelClean || singleLineNeedW <= maxInnerW) {
      useSingleLine = true;
    } else {
      // Check if slightly tighter label font fits comfortably on one clean line
      const availForLabel = maxInnerW - valFit.width - sepW;
      if (availForLabel >= 240 * s) {
        const shrunk = fitSingleLineText(
          ctx,
          statLabelClean,
          availForLabel,
          20 * s,
          17 * s,
          500,
          '"Plus Jakarta Sans", "DM Sans", sans-serif'
        );
        if (!shrunk.text.endsWith("…")) {
          useSingleLine = true;
          labelFontPx = shrunk.fontSize;
          fittedSingleLabel = shrunk.text;
          fittedSingleLabelW = shrunk.width;
        }
      }
    }

    const desiredTopY = subBaseY + subLines.length * subLineH + 22 * s;

    if (useSingleLine) {
      const boxH = 66 * s;
      const boxY = Math.min(desiredTopY, maxBottomY - boxH);
      const contentW = valFit.width + (statLabelClean ? sepW + fittedSingleLabelW : 0);
      const boxW = Math.min(maxPillW, Math.ceil(contentW + innerPadX * 2));

      roundRectPath(ctx, padX, boxY, boxW, boxH, 12 * s);
      ctx.fillStyle = theme.surface;
      ctx.fill();
      ctx.strokeStyle = hexToRgba(accent, 0.55);
      ctx.lineWidth = 2 * s;
      ctx.stroke();

      const midY = boxY + boxH / 2;
      ctx.textBaseline = "middle";
      ctx.font = `700 ${valFit.fontSize}px "JetBrains Mono", monospace`;
      ctx.fillStyle = accent;
      ctx.fillText(valFit.text, padX + innerPadX, midY);

      if (statLabelClean) {
        ctx.font = `500 ${labelFontPx}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
        ctx.fillStyle = theme.inkSecondary;
        ctx.fillText(
          `${sepStr}${fittedSingleLabel}`,
          padX + innerPadX + valFit.width,
          midY
        );
      }
    } else {
      // Two-row stat card when statValue + statLabel is rich & detailed (zero overflow!)
      ctx.font = `500 ${19 * s}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
      const labelLines = wrapTextLines(ctx, statLabelClean, maxInnerW, 2);
      const widestLabelW = Math.max(
        ...labelLines.map((l) => ctx.measureText(l).width),
        0
      );
      const boxW = Math.min(
        maxPillW,
        Math.ceil(Math.max(valFit.width, widestLabelW) + innerPadX * 2)
      );
      const boxH = (58 + labelLines.length * 26) * s;
      const boxY = Math.min(desiredTopY, maxBottomY - boxH);

      roundRectPath(ctx, padX, boxY, boxW, boxH, 14 * s);
      ctx.fillStyle = theme.surface;
      ctx.fill();
      ctx.strokeStyle = hexToRgba(accent, 0.55);
      ctx.lineWidth = 2 * s;
      ctx.stroke();

      ctx.textBaseline = "middle";
      ctx.font = `700 ${valFit.fontSize}px "JetBrains Mono", monospace`;
      ctx.fillStyle = accent;
      ctx.fillText(valFit.text, padX + innerPadX, boxY + 28 * s);

      ctx.font = `500 ${19 * s}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
      ctx.fillStyle = theme.inkSecondary;
      labelLines.forEach((ll, li) => {
        ctx.fillText(ll, padX + innerPadX, boxY + 58 * s + li * 25 * s);
      });
    }
  }
  ctx.restore();
}

function drawBeforeAfterScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  scene: TrainingScene,
  localT: number,
  globalT: number,
  theme: VisualThemePalette,
  accent: string
) {
  const s = w / 1920;
  const padX = 96 * s;
  const headP = easeOutCubic(localT / 0.45);
  const leftP = easeOutBack((localT - 0.16) / 0.55);
  const rightP = easeOutBack((localT - 0.45) / 0.55);
  const strikeP = easeOutCubic((localT - 0.72) / 0.42);

  const maxHeaderW = w - padX * 2;
  ctx.save();
  ctx.globalAlpha = headP;
  ctx.fillStyle = accent;
  drawFittedText(
    ctx,
    scene.kicker.toUpperCase(),
    padX,
    156 * s,
    maxHeaderW,
    19 * s,
    14 * s,
    700,
    '"JetBrains Mono", monospace'
  );
  ctx.fillStyle = theme.inkPrimary;
  drawFittedText(
    ctx,
    scene.headline,
    padX,
    218 * s,
    maxHeaderW,
    50 * s,
    34 * s,
    800,
    '"Plus Jakarta Sans", "DM Sans", sans-serif'
  );
  ctx.fillStyle = theme.inkMuted;
  drawFittedText(
    ctx,
    scene.subheadline,
    padX,
    260 * s,
    maxHeaderW,
    23 * s,
    17 * s,
    500,
    '"Plus Jakarta Sans", "DM Sans", sans-serif'
  );
  ctx.restore();

  const cardY = 300 * s;
  const cardH = 524 * s;
  const gap = 104 * s;
  const cardW = (w - padX * 2 - gap) / 2;

  // Left card (Trap / Old Way)
  ctx.save();
  const lx = padX - (1 - clamp(leftP, 0, 1)) * 38 * s;
  ctx.globalAlpha = clamp(leftP, 0, 1);
  roundRectPath(ctx, lx, cardY, cardW, cardH, 20 * s);
  ctx.fillStyle = theme.isLight ? "rgba(255, 241, 242, 0.94)" : "rgba(38, 17, 24, 0.86)";
  ctx.fill();
  ctx.strokeStyle = hexToRgba(theme.negative, 0.48);
  ctx.lineWidth = 2.2 * s;
  ctx.stroke();

  ctx.fillStyle = theme.negative;
  drawFittedText(
    ctx,
    (scene.beforeLabel ?? "COMMON TRAP").toUpperCase(),
    lx + 38 * s,
    cardY + 50 * s,
    cardW - 76 * s,
    18 * s,
    14 * s,
    700,
    '"JetBrains Mono", monospace'
  );

  ctx.font = `700 ${31 * s}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
  ctx.fillStyle = theme.inkPrimary;
  const bTitleLines = wrapTextLines(ctx, scene.beforeTitle ?? "", cardW - 76 * s, 2);
  bTitleLines.forEach((l, i) => {
    const ty = cardY + 106 * s + i * 40 * s;
    ctx.fillText(l, lx + 38 * s, ty);
    if (i === 0 && strikeP > 0.02) {
      const lw = ctx.measureText(l).width;
      ctx.strokeStyle = hexToRgba(theme.negative, 0.85);
      ctx.lineWidth = 3.5 * s;
      ctx.beginPath();
      ctx.moveTo(lx + 36 * s, ty - 10 * s);
      ctx.lineTo(lx + 36 * s + lw * strikeP, ty - 10 * s);
      ctx.stroke();
    }
  });

  const bPoints = scene.beforePoints ?? [];
  const bStepY = Math.min(82 * s, (cardH - 230 * s) / Math.max(1, bPoints.length));
  bPoints.forEach((pt, idx) => {
    const py = cardY + 216 * s + idx * bStepY;
    ctx.fillStyle = theme.negative;
    ctx.font = `700 ${21 * s}px "JetBrains Mono", monospace`;
    ctx.fillText("×", lx + 38 * s, py);
    ctx.fillStyle = theme.inkSecondary;
    ctx.font = `400 ${21.5 * s}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
    wrapTextLines(ctx, pt, cardW - 116 * s, 2).forEach((pl, j) =>
      ctx.fillText(pl, lx + 74 * s, py + j * 29 * s)
    );
  });
  ctx.restore();

  // Flowing directional beam
  ctx.save();
  const arrowStartX = padX + cardW + 12 * s;
  const arrowEndX = padX + cardW + gap - 12 * s;
  const arrowY = cardY + cardH / 2;
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4 * s;
  ctx.setLineDash([10 * s, 8 * s]);
  ctx.lineDashOffset = -globalT * 65 * s;
  ctx.beginPath();
  ctx.moveTo(arrowStartX, arrowY);
  ctx.lineTo(arrowEndX - 12 * s, arrowY);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.moveTo(arrowEndX, arrowY);
  ctx.lineTo(arrowEndX - 20 * s, arrowY - 12 * s);
  ctx.lineTo(arrowEndX - 20 * s, arrowY + 12 * s);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Right card (Upgraded Move)
  ctx.save();
  const rx = padX + cardW + gap + (1 - clamp(rightP, 0, 1)) * 38 * s;
  ctx.globalAlpha = clamp(rightP, 0, 1);
  roundRectPath(ctx, rx, cardY, cardW, cardH, 20 * s);
  ctx.fillStyle = theme.isLight ? "rgba(236, 253, 245, 0.96)" : "rgba(10, 32, 28, 0.90)";
  ctx.fill();
  ctx.strokeStyle = hexToRgba(theme.positive, 0.65);
  ctx.lineWidth = 2.6 * s;
  ctx.stroke();

  ctx.fillStyle = theme.positive;
  drawFittedText(
    ctx,
    (scene.afterLabel ?? "THE ROSERAM MOVE").toUpperCase(),
    rx + 38 * s,
    cardY + 50 * s,
    cardW - 76 * s,
    18 * s,
    14 * s,
    700,
    '"JetBrains Mono", monospace'
  );

  ctx.font = `700 ${31 * s}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
  ctx.fillStyle = theme.inkPrimary;
  wrapTextLines(ctx, scene.afterTitle ?? "", cardW - 76 * s, 2).forEach((l, i) => {
    ctx.fillText(l, rx + 38 * s, cardY + 106 * s + i * 40 * s);
  });

  const aPoints = scene.afterPoints ?? [];
  const aStepY = Math.min(82 * s, (cardH - 230 * s) / Math.max(1, aPoints.length));
  aPoints.forEach((pt, idx) => {
    const itemP = easeOutCubic((localT - 0.68 - idx * 0.22) / 0.42);
    ctx.save();
    ctx.globalAlpha = itemP;
    const py = cardY + 216 * s + idx * aStepY;
    ctx.fillStyle = theme.positive;
    ctx.font = `700 ${21 * s}px "JetBrains Mono", monospace`;
    ctx.fillText("✓", rx + 38 * s, py);
    ctx.fillStyle = theme.inkPrimary;
    ctx.font = `500 ${21.5 * s}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
    wrapTextLines(ctx, pt, cardW - 116 * s, 2).forEach((pl, j) =>
      ctx.fillText(pl, rx + 74 * s, py + j * 29 * s)
    );
    ctx.restore();
  });
  ctx.restore();
}

function drawWorkspacePromptScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  scene: TrainingScene,
  localT: number,
  globalT: number,
  theme: VisualThemePalette,
  accent: string
) {
  const s = w / 1920;
  const padX = 96 * s;
  const headP = easeOutCubic(localT / 0.42);
  const winP = easeOutCubic((localT - 0.12) / 0.5);

  const maxHeaderW = w - padX * 2;
  ctx.save();
  ctx.globalAlpha = headP;
  ctx.fillStyle = accent;
  drawFittedText(
    ctx,
    scene.kicker.toUpperCase(),
    padX,
    152 * s,
    maxHeaderW,
    19 * s,
    14 * s,
    700,
    '"JetBrains Mono", monospace'
  );
  ctx.fillStyle = theme.inkPrimary;
  drawFittedText(
    ctx,
    scene.headline,
    padX,
    212 * s,
    maxHeaderW,
    48 * s,
    32 * s,
    800,
    '"Plus Jakarta Sans", "DM Sans", sans-serif'
  );
  ctx.restore();

  const winX = padX;
  const winY = 246 * s + (1 - winP) * 24 * s;
  const winW = w - padX * 2;
  const winH = 586 * s;

  ctx.save();
  ctx.globalAlpha = winP;
  roundRectPath(ctx, winX, winY, winW, winH, 20 * s);
  ctx.fillStyle = theme.isLight ? "#0F172A" : theme.surface;
  ctx.fill();
  ctx.strokeStyle = hexToRgba(accent, 0.45);
  ctx.lineWidth = 2.2 * s;
  ctx.stroke();

  // Browser chrome
  const barH = 56 * s;
  ctx.fillStyle = theme.isLight ? "#1E293B" : "rgba(15, 23, 42, 0.95)";
  roundRectPath(ctx, winX, winY, winW, barH, 20 * s);
  ctx.fill();
  ctx.fillRect(winX, winY + barH - 20 * s, winW, 20 * s);

  ["#EF4444", "#F59E0B", "#10B981"].forEach((col, i) => {
    ctx.beginPath();
    ctx.arc(winX + (30 + i * 24) * s, winY + barH / 2, 6 * s, 0, Math.PI * 2);
    ctx.fillStyle = col;
    ctx.fill();
  });

  ctx.font = `600 ${17 * s}px "JetBrains Mono", monospace`;
  ctx.fillStyle = "#CBD5E1";
  ctx.textBaseline = "middle";
  ctx.fillText("roseram.com/workspace", winX + 124 * s, winY + barH / 2);

  const modes: Array<"Chat" | "Plan" | "Build"> = ["Chat", "Plan", "Build"];
  const activeMode = scene.workspaceMode ?? "Plan";
  const tabW = 104 * s;
  const tabsStartX = winX + winW - 32 * s - modes.length * tabW;
  modes.forEach((m, idx) => {
    const tx = tabsStartX + idx * tabW;
    const isAct = m === activeMode;
    if (isAct) {
      roundRectPath(ctx, tx, winY + 10 * s, tabW - 8 * s, 36 * s, 8 * s);
      ctx.fillStyle = accent;
      ctx.fill();
    }
    ctx.font = `700 ${17 * s}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
    ctx.fillStyle = isAct ? "#FFFFFF" : "rgba(148, 163, 184, 0.78)";
    ctx.textAlign = "center";
    ctx.fillText(m, tx + (tabW - 8 * s) / 2, winY + barH / 2);
  });
  ctx.textAlign = "left";

  const innerY = winY + barH + 28 * s;
  const innerH = winH - barH - 56 * s;
  const leftX = winX + 28 * s;
  const leftBoxW = winW * 0.46;
  const rightX = leftX + leftBoxW + 32 * s;
  const rightW = winX + winW - 28 * s - rightX;

  roundRectPath(ctx, leftX, innerY, leftBoxW, innerH, 14 * s);
  ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
  ctx.fill();
  ctx.strokeStyle = hexToRgba(accent, 0.55);
  ctx.lineWidth = 1.8 * s;
  ctx.stroke();

  ctx.fillStyle = accent;
  ctx.textBaseline = "middle";
  drawFittedText(
    ctx,
    `PROMPT · ${activeMode.toUpperCase()} MODE`,
    leftX + 24 * s,
    innerY + 34 * s,
    leftBoxW - 48 * s,
    16 * s,
    13 * s,
    700,
    '"JetBrains Mono", monospace'
  );

  const fullPrompt = scene.promptText ?? scene.subheadline;
  const charsVisible = Math.min(
    fullPrompt.length,
    Math.floor(Math.max(0, localT - 0.35) * 40)
  );
  const typedText = fullPrompt.slice(0, charsVisible);
  const blink = Math.floor(globalT * 2.5) % 2 === 0;
  const displayPrompt =
    charsVisible < fullPrompt.length || blink ? `${typedText}▌` : typedText;

  ctx.font = `500 ${21 * s}px "JetBrains Mono", monospace`;
  ctx.fillStyle = "#F8FAFC";
  ctx.textBaseline = "alphabetic";
  const promptLineH = 34 * s;
  const maxPromptLines = Math.max(4, Math.floor((innerH - 96 * s) / promptLineH));
  wrapTextLines(ctx, displayPrompt, leftBoxW - 48 * s, maxPromptLines).forEach(
    (line, idx) => {
      ctx.fillText(line, leftX + 24 * s, innerY + 86 * s + idx * promptLineH);
    }
  );

  if (localT > 1.0) {
    const pulseX = leftX + leftBoxW + 6 * s + (((globalT * 1.5) % 1) * 20) * s;
    ctx.beginPath();
    ctx.arc(pulseX, innerY + innerH / 2, 5.5 * s, 0, Math.PI * 2);
    ctx.fillStyle = "#38BDF8";
    ctx.fill();
  }

  roundRectPath(ctx, rightX, innerY, rightW, innerH, 14 * s);
  ctx.fillStyle = "rgba(17, 29, 46, 0.86)";
  ctx.fill();
  ctx.strokeStyle = "rgba(56, 189, 248, 0.42)";
  ctx.lineWidth = 1.8 * s;
  ctx.stroke();

  ctx.fillStyle = "#38BDF8";
  ctx.textBaseline = "middle";
  drawFittedText(
    ctx,
    (scene.outputTitle ?? "VERIFIED WORKSPACE OUTPUT").toUpperCase(),
    rightX + 24 * s,
    innerY + 34 * s,
    rightW - 48 * s,
    16 * s,
    13 * s,
    700,
    '"JetBrains Mono", monospace'
  );

  const outItems = scene.outputItems ?? [];
  const itemGap = 14 * s;
  const availOutH = innerH - 86 * s;
  const itemBoxH = Math.min(
    78 * s,
    (availOutH - itemGap * Math.max(0, outItems.length - 1)) /
      Math.max(1, outItems.length)
  );

  outItems.forEach((item, idx) => {
    const itemP = easeOutCubic((localT - 1.15 - idx * 0.4) / 0.42);
    if (itemP <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = itemP;
    const iy = innerY + 68 * s + idx * (itemBoxH + itemGap) + (1 - itemP) * 14 * s;
    roundRectPath(ctx, rightX + 20 * s, iy, rightW - 40 * s, itemBoxH, 10 * s);
    ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
    ctx.fill();
    ctx.strokeStyle = "rgba(52, 211, 153, 0.38)";
    ctx.lineWidth = 1.4 * s;
    ctx.stroke();

    ctx.fillStyle = "#34D399";
    ctx.font = `700 ${19 * s}px "JetBrains Mono", monospace`;
    ctx.textBaseline = "middle";
    ctx.fillText(
      String(idx + 1).padStart(2, "0"),
      rightX + 38 * s,
      iy + itemBoxH / 2
    );

    ctx.fillStyle = "#F1F5F9";
    ctx.font = `500 ${20.5 * s}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
    const oLines = wrapTextLines(ctx, item, rightW - 114 * s, 2);
    const oLineH = 26 * s;
    const oStartY =
      iy + itemBoxH / 2 - ((oLines.length - 1) * oLineH) / 2;
    oLines.forEach((ol, j) => {
      ctx.fillText(ol, rightX + 78 * s, oStartY + j * oLineH);
    });
    ctx.restore();
  });
  ctx.restore();
}

function drawConceptDiagramScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  scene: TrainingScene,
  localT: number,
  globalT: number,
  theme: VisualThemePalette,
  accent: string
) {
  const s = w / 1920;
  const padX = 96 * s;
  const headP = easeOutCubic(localT / 0.42);

  const maxHeaderW = w - padX * 2;
  ctx.save();
  ctx.globalAlpha = headP;
  ctx.fillStyle = accent;
  drawFittedText(
    ctx,
    scene.kicker.toUpperCase(),
    padX,
    158 * s,
    maxHeaderW,
    19 * s,
    14 * s,
    700,
    '"JetBrains Mono", monospace'
  );
  ctx.fillStyle = theme.inkPrimary;
  drawFittedText(
    ctx,
    scene.headline,
    padX,
    220 * s,
    maxHeaderW,
    50 * s,
    34 * s,
    800,
    '"Plus Jakarta Sans", "DM Sans", sans-serif'
  );
  ctx.fillStyle = theme.inkMuted;
  drawFittedText(
    ctx,
    scene.subheadline,
    padX,
    264 * s,
    maxHeaderW,
    23 * s,
    17 * s,
    500,
    '"Plus Jakarta Sans", "DM Sans", sans-serif'
  );
  ctx.restore();

  const nodes = scene.nodes ?? [];
  const count = Math.max(1, nodes.length);
  const gap = 46 * s;
  const cardW = (w - padX * 2 - gap * (count - 1)) / count;
  const cardH = 456 * s;
  const cardY = 330 * s;

  const toneColors: Record<string, string> = {
    ember: accent,
    emerald: theme.positive,
    sky: theme.accentAlt,
    amber: "#D97706",
  };

  for (let i = 0; i < count - 1; i++) {
    const connP = easeOutCubic((localT - 0.5 - i * 0.22) / 0.42);
    if (connP <= 0.01) continue;
    const x1 = padX + i * (cardW + gap) + cardW;
    const cy = cardY + cardH / 2;

    ctx.save();
    ctx.strokeStyle = hexToRgba(accent, 0.78 * connP);
    ctx.lineWidth = 3.5 * s;
    ctx.setLineDash([8 * s, 6 * s]);
    ctx.lineDashOffset = -globalT * 52 * s;
    ctx.beginPath();
    ctx.moveTo(x1 + 4 * s, cy);
    ctx.lineTo(x1 + 4 * s + (gap - 8 * s) * connP, cy);
    ctx.stroke();
    ctx.setLineDash([]);

    const dotPos = x1 + ((globalT * 0.95 + i * 0.35) % 1) * gap;
    ctx.beginPath();
    ctx.arc(dotPos, cy, 6 * s, 0, Math.PI * 2);
    ctx.fillStyle = accent;
    ctx.fill();
    ctx.restore();
  }

  nodes.forEach((node, idx) => {
    const np = easeOutBack((localT - 0.14 - idx * 0.2) / 0.52);
    const col = toneColors[node.tone ?? "ember"] ?? accent;
    const nx = padX + idx * (cardW + gap);
    const lift = (1 - clamp(np, 0, 1)) * 34 * s;
    const innerPad = 26 * s;
    const innerW = cardW - innerPad * 2;

    ctx.save();
    ctx.globalAlpha = clamp(np, 0, 1);
    roundRectPath(ctx, nx, cardY + lift, cardW, cardH, 20 * s);
    ctx.fillStyle = theme.surface;
    ctx.fill();
    ctx.strokeStyle = hexToRgba(col, 0.55);
    ctx.lineWidth = 2.4 * s;
    ctx.stroke();

    roundRectPath(ctx, nx + innerPad, cardY + lift + 26 * s, 56 * s, 6 * s, 3 * s);
    ctx.fillStyle = col;
    ctx.fill();

    ctx.fillStyle = col;
    drawFittedText(
      ctx,
      node.tag.toUpperCase(),
      nx + innerPad,
      cardY + lift + 64 * s,
      innerW,
      16.5 * s,
      13 * s,
      700,
      '"JetBrains Mono", monospace'
    );

    ctx.font = `700 ${29 * s}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
    ctx.fillStyle = theme.inkPrimary;
    const tLines = wrapTextLines(ctx, node.title, innerW, 2);
    tLines.forEach((l, li) => {
      ctx.fillText(l, nx + innerPad, cardY + lift + 118 * s + li * 39 * s);
    });

    ctx.font = `400 ${21.5 * s}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
    ctx.fillStyle = theme.inkSecondary;
    const detailY = cardY + lift + (146 + tLines.length * 39) * s;
    const detailLineH = 31 * s;
    const maxDetailLines = Math.max(
      2,
      Math.floor((cardY + lift + cardH - 24 * s - detailY) / detailLineH) + 1
    );
    const dLines = wrapTextLines(ctx, node.detail, innerW, Math.min(6, maxDetailLines));
    dLines.forEach((dl, di) => {
      ctx.fillText(dl, nx + innerPad, detailY + di * detailLineH);
    });
    ctx.restore();
  });
}

function drawChecklistStepsScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  scene: TrainingScene,
  localT: number,
  theme: VisualThemePalette,
  accent: string
) {
  const s = w / 1920;
  const padX = 96 * s;
  const headP = easeOutCubic(localT / 0.42);
  const maxHeaderW = w - padX * 2;

  ctx.save();
  ctx.globalAlpha = headP;
  ctx.fillStyle = accent;
  drawFittedText(
    ctx,
    scene.kicker.toUpperCase(),
    padX,
    156 * s,
    maxHeaderW,
    19 * s,
    14 * s,
    700,
    '"JetBrains Mono", monospace'
  );
  ctx.fillStyle = theme.inkPrimary;
  drawFittedText(
    ctx,
    scene.headline,
    padX,
    218 * s,
    maxHeaderW,
    50 * s,
    34 * s,
    800,
    '"Plus Jakarta Sans", "DM Sans", sans-serif'
  );
  ctx.fillStyle = theme.inkMuted;
  drawFittedText(
    ctx,
    scene.subheadline,
    padX,
    260 * s,
    maxHeaderW,
    23 * s,
    17 * s,
    500,
    '"Plus Jakarta Sans", "DM Sans", sans-serif'
  );
  ctx.restore();

  const steps = scene.steps ?? [];
  const startY = 300 * s;
  const gapY = 14 * s;
  const availH = 544 * s;
  const rowH = Math.min(
    132 * s,
    (availH - gapY * Math.max(0, steps.length - 1)) / Math.max(1, steps.length)
  );
  const rowW = w - padX * 2;
  const textXOffset = 94 * s;
  const textMaxW = rowW - textXOffset - 28 * s;

  steps.forEach((st, idx) => {
    const rp = easeOutCubic((localT - 0.16 - idx * 0.25) / 0.45);
    const checkP = easeOutCubic((localT - 0.52 - idx * 0.32) / 0.32);
    const ry = startY + idx * (rowH + gapY);
    const slideX = (1 - rp) * 44 * s;

    ctx.save();
    ctx.globalAlpha = rp;
    roundRectPath(ctx, padX + slideX, ry, rowW, rowH, 16 * s);
    ctx.fillStyle = theme.surface;
    ctx.fill();
    ctx.strokeStyle =
      checkP > 0.5 ? hexToRgba(theme.positive, 0.55) : theme.surfaceBorder;
    ctx.lineWidth = 2 * s;
    ctx.stroke();

    const cx = padX + slideX + 48 * s;
    const cy = ry + rowH / 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 24 * s, 0, Math.PI * 2);
    ctx.fillStyle =
      checkP > 0.5
        ? hexToRgba(theme.positive, 0.18)
        : hexToRgba(accent, 0.16);
    ctx.fill();
    ctx.strokeStyle = checkP > 0.5 ? theme.positive : accent;
    ctx.lineWidth = 2.4 * s;
    ctx.stroke();

    ctx.font = `700 ${20 * s}px "JetBrains Mono", monospace`;
    ctx.fillStyle = checkP > 0.5 ? theme.positive : accent;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(checkP > 0.5 ? "✓" : st.step, cx, cy + 1 * s);
    ctx.textAlign = "left";

    ctx.font = `400 ${20.5 * s}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
    const detailLines = wrapTextLines(ctx, st.detail, textMaxW, 2);
    const titleY = detailLines.length > 1 ? ry + rowH * 0.27 : ry + rowH * 0.34;
    const detailBaseY = detailLines.length > 1 ? ry + rowH * 0.56 : ry + rowH * 0.68;

    ctx.fillStyle = theme.inkPrimary;
    drawFittedText(
      ctx,
      st.title,
      padX + slideX + textXOffset,
      titleY,
      textMaxW,
      26 * s,
      20 * s,
      700,
      '"Plus Jakarta Sans", "DM Sans", sans-serif'
    );

    ctx.font = `400 ${20.5 * s}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
    ctx.fillStyle = theme.inkSecondary;
    detailLines.forEach((dl, di) => {
      ctx.fillText(dl, padX + slideX + textXOffset, detailBaseY + di * 25 * s);
    });
    ctx.restore();
  });
}

function drawMetricSpotlightScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  scene: TrainingScene,
  localT: number,
  theme: VisualThemePalette,
  accent: string
) {
  const s = w / 1920;
  const padX = 96 * s;
  const headP = easeOutCubic(localT / 0.42);
  const maxHeaderW = w - padX * 2;

  ctx.save();
  ctx.globalAlpha = headP;
  ctx.fillStyle = accent;
  drawFittedText(
    ctx,
    scene.kicker.toUpperCase(),
    padX,
    156 * s,
    maxHeaderW,
    19 * s,
    14 * s,
    700,
    '"JetBrains Mono", monospace'
  );
  ctx.fillStyle = theme.inkPrimary;
  drawFittedText(
    ctx,
    scene.headline,
    padX,
    218 * s,
    maxHeaderW,
    50 * s,
    34 * s,
    800,
    '"Plus Jakarta Sans", "DM Sans", sans-serif'
  );
  ctx.fillStyle = theme.inkMuted;
  drawFittedText(
    ctx,
    scene.subheadline,
    padX,
    262 * s,
    maxHeaderW,
    23 * s,
    17 * s,
    500,
    '"Plus Jakarta Sans", "DM Sans", sans-serif'
  );
  ctx.restore();

  const metrics = scene.metrics ?? [];
  const startY = 304 * s;
  const barAreaW = w - padX * 2;
  const gapY = 16 * s;
  const availH = 540 * s;
  const rowH = Math.min(
    122 * s,
    (availH - gapY * Math.max(0, metrics.length - 1)) / Math.max(1, metrics.length)
  );

  metrics.forEach((m, idx) => {
    const mp = easeOutCubic((localT - 0.18 - idx * 0.22) / 0.55);
    const ry = startY + idx * (rowH + gapY);
    ctx.save();
    ctx.globalAlpha = clamp(mp * 1.4, 0, 1);
    roundRectPath(ctx, padX, ry, barAreaW, rowH, 16 * s);
    ctx.fillStyle = theme.surface;
    ctx.fill();
    ctx.strokeStyle = theme.surfaceBorder;
    ctx.lineWidth = 1.8 * s;
    ctx.stroke();

    // Animated fill progress bar inside card
    const fillW = Math.max(12 * s, (barAreaW - 40 * s) * (m.barPct / 100) * mp);
    roundRectPath(ctx, padX + 20 * s, ry + rowH - 20 * s, barAreaW - 40 * s, 9 * s, 5 * s);
    ctx.fillStyle = theme.isLight
      ? "rgba(15, 23, 42, 0.08)"
      : "rgba(255, 255, 255, 0.08)";
    ctx.fill();

    roundRectPath(ctx, padX + 20 * s, ry + rowH - 20 * s, fillW, 9 * s, 5 * s);
    ctx.fillStyle = idx % 2 === 0 ? accent : theme.accentAlt;
    ctx.fill();

    // Measure right-hand value first so left label/note NEVER collide with it
    const maxValW = Math.min(420 * s, barAreaW * 0.34);
    const valFit = fitSingleLineText(
      ctx,
      m.value,
      maxValW,
      32 * s,
      20 * s,
      800,
      '"JetBrains Mono", monospace'
    );
    const leftMaxW = barAreaW - 56 * s - valFit.width - 36 * s;

    ctx.textBaseline = "middle";
    ctx.fillStyle = theme.inkPrimary;
    drawFittedText(
      ctx,
      m.label,
      padX + 26 * s,
      ry + rowH * 0.3,
      leftMaxW,
      25 * s,
      19 * s,
      700,
      '"Plus Jakarta Sans", "DM Sans", sans-serif'
    );

    ctx.fillStyle = theme.inkMuted;
    drawFittedText(
      ctx,
      m.note,
      padX + 26 * s,
      ry + rowH * 0.6,
      leftMaxW,
      19.5 * s,
      15.5 * s,
      500,
      '"Plus Jakarta Sans", "DM Sans", sans-serif'
    );

    ctx.font = `800 ${valFit.fontSize}px "JetBrains Mono", monospace`;
    ctx.fillStyle = idx % 2 === 0 ? accent : theme.accentAlt;
    ctx.textAlign = "right";
    ctx.fillText(valFit.text, padX + barAreaW - 28 * s, ry + rowH * 0.44);
    ctx.textAlign = "left";
    ctx.restore();
  });
}

function drawLayerStackScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  scene: TrainingScene,
  localT: number,
  globalT: number,
  theme: VisualThemePalette,
  accent: string
) {
  const s = w / 1920;
  const padX = 96 * s;
  const headP = easeOutCubic(localT / 0.42);
  const maxHeaderW = w - padX * 2;

  ctx.save();
  ctx.globalAlpha = headP;
  ctx.fillStyle = accent;
  drawFittedText(
    ctx,
    scene.kicker.toUpperCase(),
    padX,
    156 * s,
    maxHeaderW,
    19 * s,
    14 * s,
    700,
    '"JetBrains Mono", monospace'
  );
  ctx.fillStyle = theme.inkPrimary;
  drawFittedText(
    ctx,
    scene.headline,
    padX,
    218 * s,
    maxHeaderW,
    50 * s,
    34 * s,
    800,
    '"Plus Jakarta Sans", "DM Sans", sans-serif'
  );
  ctx.fillStyle = theme.inkMuted;
  drawFittedText(
    ctx,
    scene.subheadline,
    padX,
    262 * s,
    maxHeaderW,
    23 * s,
    17 * s,
    500,
    '"Plus Jakarta Sans", "DM Sans", sans-serif'
  );
  ctx.restore();

  const layers = scene.layers ?? [];
  const startY = 304 * s;
  const gapY = 16 * s;
  const availH = 540 * s;
  const layerH = Math.min(
    148 * s,
    (availH - gapY * Math.max(0, layers.length - 1)) / Math.max(1, layers.length)
  );
  const fullW = w - padX * 2;
  const colors = [accent, theme.accentAlt, theme.positive, "#F59E0B"];

  layers.forEach((layer, idx) => {
    const lp = easeOutBack((localT - 0.16 - idx * 0.24) / 0.5);
    const col = colors[idx % colors.length];
    const inset = idx * 20 * s;
    const lx = padX + inset;
    const lw = fullW - inset * 2;
    const ly = startY + idx * (layerH + gapY) + (1 - clamp(lp, 0, 1)) * 26 * s;

    ctx.save();
    ctx.globalAlpha = clamp(lp, 0, 1);
    roundRectPath(ctx, lx, ly, lw, layerH, 18 * s);
    ctx.fillStyle = theme.surface;
    ctx.fill();
    ctx.strokeStyle = hexToRgba(col, 0.65);
    ctx.lineWidth = 2.4 * s;
    ctx.stroke();

    // Left colored badge box (generous 196px width + strictly fitted mono text)
    const badgeW = 196 * s;
    const badgePadY = Math.min(20 * s, layerH * 0.16);
    roundRectPath(
      ctx,
      lx + 20 * s,
      ly + badgePadY,
      badgeW,
      layerH - badgePadY * 2,
      12 * s
    );
    ctx.fillStyle = hexToRgba(col, theme.isLight ? 0.14 : 0.2);
    ctx.fill();

    const badgeFit = fitSingleLineText(
      ctx,
      layer.badge,
      badgeW - 24 * s,
      21 * s,
      14 * s,
      800,
      '"JetBrains Mono", monospace'
    );
    ctx.font = `800 ${badgeFit.fontSize}px "JetBrains Mono", monospace`;
    ctx.fillStyle = col;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(badgeFit.text, lx + 20 * s + badgeW / 2, ly + layerH / 2);
    ctx.textAlign = "left";

    // Strict two-column layout inside the card so left text & right example NEVER collide
    const contentX = lx + 20 * s + badgeW + 24 * s;
    const availW = lw - (20 * s + badgeW + 24 * s) - 24 * s;
    const gutter = 26 * s;
    const rightColW = Math.min(availW * 0.42, 520 * s);
    const leftColW = availW - rightColW - gutter;

    // Left column: Title + wrapped Role
    ctx.font = `500 ${19.5 * s}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
    const roleLines = wrapTextLines(ctx, layer.role, leftColW, 2);
    const titleY = roleLines.length > 1 ? ly + layerH * 0.27 : ly + layerH * 0.34;
    const roleBaseY = roleLines.length > 1 ? ly + layerH * 0.56 : ly + layerH * 0.68;

    ctx.fillStyle = theme.inkPrimary;
    drawFittedText(
      ctx,
      layer.title,
      contentX,
      titleY,
      leftColW,
      27 * s,
      20 * s,
      700,
      '"Plus Jakarta Sans", "DM Sans", sans-serif'
    );

    ctx.font = `500 ${19.5 * s}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
    ctx.fillStyle = theme.inkSecondary;
    roleLines.forEach((rl, ri) => {
      ctx.fillText(rl, contentX, roleBaseY + ri * 24 * s);
    });

    // Right column: Clean tinted example box with fitted / wrapped mono text
    const exBoxX = contentX + leftColW + gutter;
    const exPadX = 16 * s;
    const exInnerW = rightColW - exPadX * 2;
    ctx.font = `600 ${16.5 * s}px "JetBrains Mono", monospace`;
    const exLines = wrapTextLines(ctx, layer.example, exInnerW, 2);
    const exLineH = 23 * s;
    const exBoxH = Math.min(layerH - 28 * s, (exLines.length * 24 + 26) * s);
    const exBoxY = ly + (layerH - exBoxH) / 2;

    roundRectPath(ctx, exBoxX, exBoxY, rightColW, exBoxH, 10 * s);
    ctx.fillStyle = hexToRgba(col, theme.isLight ? 0.08 : 0.12);
    ctx.fill();
    ctx.strokeStyle = hexToRgba(col, 0.3);
    ctx.lineWidth = 1.2 * s;
    ctx.stroke();

    ctx.fillStyle = col;
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    const exStartY = exBoxY + exBoxH / 2 - ((exLines.length - 1) * exLineH) / 2;
    exLines.forEach((el, ei) => {
      ctx.fillText(el, exBoxX + rightColW - exPadX, exStartY + ei * exLineH);
    });
    ctx.textAlign = "left";

    // Animated signal dot on border
    const pulseX = contentX + (((globalT * 0.4 + idx * 0.3) % 1) * (availW - 20 * s));
    ctx.beginPath();
    ctx.arc(pulseX, ly + layerH, 4 * s, 0, Math.PI * 2);
    ctx.fillStyle = col;
    ctx.fill();
    ctx.restore();
  });
}

function drawPracticeChallengeScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  scene: TrainingScene,
  localT: number,
  globalT: number,
  theme: VisualThemePalette,
  accent: string
) {
  const s = w / 1920;
  const padX = 110 * s;
  const p0 = easeOutCubic(localT / 0.42);
  const p1 = easeOutBack((localT - 0.16) / 0.52);
  const p2 = easeOutCubic((localT - 0.48) / 0.48);
  const maxHeaderW = w - padX * 2;

  ctx.save();
  ctx.globalAlpha = p0;
  ctx.fillStyle = accent;
  drawFittedText(
    ctx,
    scene.kicker.toUpperCase(),
    padX,
    162 * s,
    maxHeaderW,
    20 * s,
    14 * s,
    700,
    '"JetBrains Mono", monospace'
  );
  ctx.fillStyle = theme.inkPrimary;
  drawFittedText(
    ctx,
    scene.headline,
    padX,
    230 * s,
    maxHeaderW,
    54 * s,
    36 * s,
    800,
    '"Plus Jakarta Sans", "DM Sans", sans-serif'
  );
  ctx.restore();

  const cardW = w - padX * 2;
  const cardY = 274 * s + (1 - clamp(p1, 0, 1)) * 24 * s;
  const cardH = 224 * s;
  ctx.save();
  ctx.globalAlpha = clamp(p1, 0, 1);
  roundRectPath(ctx, padX, cardY, cardW, cardH, 22 * s);
  ctx.fillStyle = theme.surface;
  ctx.fill();
  const pulseAlpha = 0.5 + Math.sin(globalT * 3.2) * 0.22;
  ctx.strokeStyle = hexToRgba(accent, pulseAlpha);
  ctx.lineWidth = 2.8 * s;
  ctx.stroke();

  ctx.fillStyle = accent;
  drawFittedText(
    ctx,
    "YOUR 5-MINUTE ACTION STEP",
    padX + 42 * s,
    cardY + 46 * s,
    cardW - 84 * s,
    17 * s,
    14 * s,
    700,
    '"JetBrains Mono", monospace'
  );

  ctx.font = `700 ${30 * s}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
  ctx.fillStyle = theme.inkPrimary;
  wrapTextLines(
    ctx,
    scene.templateText ?? scene.subheadline,
    cardW - 84 * s,
    3
  ).forEach((l, idx) => {
    ctx.fillText(l, padX + 42 * s, cardY + 102 * s + idx * 42 * s);
  });
  ctx.restore();

  if (scene.challengePrompt) {
    ctx.save();
    ctx.globalAlpha = p2;
    const py = cardY + cardH + 26 * s;
    const ph = 248 * s;
    roundRectPath(ctx, padX, py, cardW, ph, 18 * s);
    ctx.fillStyle = theme.surfaceAlt;
    ctx.fill();
    ctx.strokeStyle = hexToRgba(theme.accentAlt, 0.45);
    ctx.lineWidth = 2 * s;
    ctx.stroke();

    ctx.fillStyle = theme.accentAlt;
    drawFittedText(
      ctx,
      "TRY THIS PROMPT AT ROSERAM.COM/FREE",
      padX + 42 * s,
      py + 44 * s,
      cardW - 84 * s,
      16 * s,
      13 * s,
      700,
      '"JetBrains Mono", monospace'
    );

    ctx.font = `500 ${21 * s}px "JetBrains Mono", monospace`;
    ctx.fillStyle = theme.inkPrimary;
    wrapTextLines(ctx, scene.challengePrompt, cardW - 84 * s, 5).forEach(
      (pl, idx) => {
        ctx.fillText(pl, padX + 42 * s, py + 88 * s + idx * 33 * s);
      }
    );
    ctx.restore();
  }
}

export function renderTrainingFrame(
  ctx: CanvasRenderingContext2D,
  opts: RenderTrainingFrameOptions
): void {
  const { width: w, height: h, timeSec, scenes } = opts;
  if (!scenes.length) return;

  let activeIdx = scenes.findIndex(
    (s) => timeSec >= s.startSec && timeSec < s.endSec
  );
  if (activeIdx === -1) {
    activeIdx = timeSec < scenes[0].startSec ? 0 : scenes.length - 1;
  }
  const scene = scenes[activeIdx];
  const localT = Math.max(0, timeSec - scene.startSec);

  const themeOrder: TrainingVisualThemeId[] = [
    "volcanic-ember",
    "editorial-ivory",
    "emerald-atelier",
    "blueprint-cobalt",
    "studio-sand",
    "midnight-plum",
    "arctic-slate",
    "graphite-gold",
  ];
  const fallbackTheme =
    themeOrder[(Math.max(1, opts.episodeNumber) - 1) % themeOrder.length];
  const theme = TRAINING_VISUAL_THEMES[opts.themeId ?? fallbackTheme];
  const accent = scene.accentColor || theme.accent;

  // 1. Distinct Per-Episode & Per-Scene Animated Backdrop (rotates geometry across scenes!)
  const dynamicPatterns: VisualThemePalette["patternStyle"][] = [
    "gold-beams",
    "circuit-mesh",
    "topo-waves",
    "constellation",
    "prism-grid",
    "iso-cubes",
    "terracotta-ribbons",
    "swiss-lines",
  ];
  const rotatedPattern =
    activeIdx === 0
      ? theme.patternStyle
      : dynamicPatterns[(opts.episodeNumber * 3 + activeIdx) % dynamicPatterns.length];
  const dynamicTheme: VisualThemePalette = {
    ...theme,
    patternStyle: rotatedPattern,
  };
  drawThemedAnimatedBackdrop(ctx, w, h, timeSec, dynamicTheme, accent);

  // 2. Active Motion Scene Layout with silky 0.42s entrance fade & subtle kinetic lift
  const enterT = easeOutCubic(localT / 0.42);
  const sceneRemaining = Math.max(0, scene.endSec - timeSec);
  const exitAlpha = sceneRemaining < 0.25 ? clamp(sceneRemaining / 0.25, 0.15, 1) : 1;
  ctx.save();
  ctx.globalAlpha = enterT * exitAlpha;
  ctx.translate(0, (1 - enterT) * (18 * (h / 1080)));

  switch (scene.layout) {
    case "title-kinetic":
      drawTitleKineticScene(
        ctx,
        w,
        h,
        scene,
        localT,
        timeSec,
        dynamicTheme,
        accent,
        opts.episodeNumber
      );
      break;
    case "before-after":
      drawBeforeAfterScene(ctx, w, h, scene, localT, timeSec, dynamicTheme, accent);
      break;
    case "workspace-prompt":
      drawWorkspacePromptScene(ctx, w, h, scene, localT, timeSec, dynamicTheme, accent);
      break;
    case "concept-diagram":
      drawConceptDiagramScene(ctx, w, h, scene, localT, timeSec, dynamicTheme, accent);
      break;
    case "checklist-steps":
      drawChecklistStepsScene(ctx, w, h, scene, localT, dynamicTheme, accent);
      break;
    case "metric-spotlight":
      drawMetricSpotlightScene(ctx, w, h, scene, localT, dynamicTheme, accent);
      break;
    case "layer-stack":
      drawLayerStackScene(ctx, w, h, scene, localT, timeSec, dynamicTheme, accent);
      break;
    case "practice-challenge":
      drawPracticeChallengeScene(
        ctx,
        w,
        h,
        scene,
        localT,
        timeSec,
        dynamicTheme,
        accent
      );
      break;
  }
  ctx.restore();

  // 2b. Subtle horizontal accent wipe pulse on scene transitions (first 0.5s of each beat)
  if (localT < 0.5) {
    const wipeP = easeOutCubic(localT / 0.5);
    ctx.save();
    ctx.globalAlpha = (1 - wipeP) * 0.55;
    const grad = ctx.createLinearGradient(0, 0, w * wipeP, 0);
    grad.addColorStop(0, "rgba(255,255,255,0)");
    grad.addColorStop(1, accent);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w * wipeP, 5 * (h / 1080));
    ctx.restore();
  }

  // 3. Broadcast HUD + Audio-Reactive Waveform
  if (opts.showHud) {
    drawTopHud(ctx, w, h, opts, activeIdx, dynamicTheme, accent);
    drawAudioWaveformStrip(ctx, w, h, timeSec, opts.audioLevel, dynamicTheme, accent);
  }

  // 4. Synced Captions
  if (opts.showCaptions && opts.captions.length > 0) {
    drawBroadcastCaption(ctx, w, h, timeSec, opts.captions, dynamicTheme);
  }
}

export function buildTrainingCaptionsFromScript(
  script: string,
  totalDurationSec: number
): TrainingCaption[] {
  const sentences = script
    .replace(/\s+/g, " ")
    .trim()
    .split(/(?<=[.!?])\s+/)
    .filter(Boolean);

  if (sentences.length === 0) return [];

  const chunks: string[] = [];
  for (const s of sentences) {
    const words = s.split(/\s+/);
    if (words.length <= 14) {
      chunks.push(s);
    } else {
      const mid = Math.ceil(words.length / 2);
      chunks.push(words.slice(0, mid).join(" "));
      chunks.push(words.slice(mid).join(" "));
    }
  }

  const weights = chunks.map((c) => Math.max(4, c.split(/\s+/).length));
  const totalWeight = weights.reduce((a, b) => a + b, 0);
  const usable = Math.max(1, totalDurationSec - 0.4);
  let cursor = 0.2;

  return chunks.map((text, idx) => {
    const dur = (weights[idx] / totalWeight) * usable;
    const startSec = Number(cursor.toFixed(2));
    cursor += dur;
    const endSec = Number(Math.min(totalDurationSec, cursor - 0.05).toFixed(2));
    return { startSec, endSec, text };
  });
}

export function scaleTrainingScenesToDuration(
  scenes: TrainingScene[],
  targetDurationSec: number
): TrainingScene[] {
  if (scenes.length === 0) return [];
  const origMax = scenes[scenes.length - 1].endSec || 90;
  const ratio = targetDurationSec / origMax;
  return scenes.map((sc, idx) => ({
    ...sc,
    startSec: Number((sc.startSec * ratio).toFixed(2)),
    endSec:
      idx === scenes.length - 1
        ? Number(targetDurationSec.toFixed(2))
        : Number((sc.endSec * ratio).toFixed(2)),
  }));
}
