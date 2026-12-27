import type {
  TrainingScene,
  TrainingVisualThemeId,
} from "./trainingVideoRenderer.ts";

interface SvgThemePalette {
  bg1: string;
  bg2: string;
  cardBg: string;
  cardBorder: string;
  accent: string;
  accentSoft: string;
  textPrimary: string;
  textMuted: string;
  badgeBg: string;
}

const SVG_THEMES: Record<TrainingVisualThemeId, SvgThemePalette> = {
  "volcanic-ember": {
    bg1: "#0B101B",
    bg2: "#161B2E",
    cardBg: "#121A2C",
    cardBorder: "#293548",
    accent: "#F97316",
    accentSoft: "#FDBA74",
    textPrimary: "#F8FAFC",
    textMuted: "#94A3B8",
    badgeBg: "#2C1810",
  },
  "editorial-ivory": {
    bg1: "#F8F6F1",
    bg2: "#EFECE4",
    cardBg: "#FFFFFF",
    cardBorder: "#DDD6C7",
    accent: "#C2410C",
    accentSoft: "#9A3412",
    textPrimary: "#111827",
    textMuted: "#4B5563",
    badgeBg: "#FDECE3",
  },
  "emerald-atelier": {
    bg1: "#071614",
    bg2: "#0E2924",
    cardBg: "#0D201D",
    cardBorder: "#1E453E",
    accent: "#10B981",
    accentSoft: "#6EE7B7",
    textPrimary: "#F0FDF4",
    textMuted: "#9CA3AF",
    badgeBg: "#0A2E25",
  },
  "blueprint-cobalt": {
    bg1: "#091326",
    bg2: "#102242",
    cardBg: "#111E38",
    cardBorder: "#253D6B",
    accent: "#38BDF8",
    accentSoft: "#7DD3FC",
    textPrimary: "#F8FAFC",
    textMuted: "#94A3B8",
    badgeBg: "#0C2947",
  },
  "studio-sand": {
    bg1: "#F5F1E8",
    bg2: "#E9E2D2",
    cardBg: "#FFFDF9",
    cardBorder: "#D8CEBC",
    accent: "#B45309",
    accentSoft: "#92400E",
    textPrimary: "#1C1917",
    textMuted: "#57534E",
    badgeBg: "#FEF3C7",
  },
  "midnight-plum": {
    bg1: "#140D24",
    bg2: "#22153B",
    cardBg: "#1C1230",
    cardBorder: "#3B2863",
    accent: "#C084FC",
    accentSoft: "#E9D5FF",
    textPrimary: "#FAF5FF",
    textMuted: "#A78BFA",
    badgeBg: "#2E1A52",
  },
  "arctic-slate": {
    bg1: "#F1F5F9",
    bg2: "#E2E8F0",
    cardBg: "#FFFFFF",
    cardBorder: "#CBD5E1",
    accent: "#0284C7",
    accentSoft: "#0369A1",
    textPrimary: "#0F172A",
    textMuted: "#475569",
    badgeBg: "#E0F2FE",
  },
  "graphite-gold": {
    bg1: "#111214",
    bg2: "#1C1E22",
    cardBg: "#181A1F",
    cardBorder: "#32363F",
    accent: "#EAB308",
    accentSoft: "#FDE047",
    textPrimary: "#FAFAFA",
    textMuted: "#A1A1AA",
    badgeBg: "#2B240E",
  },
  "spark-navy": {
    bg1: "#081224",
    bg2: "#132647",
    cardBg: "#0F1E3A",
    cardBorder: "#29426B",
    accent: "#CBD5E1",
    accentSoft: "#93C5FD",
    textPrimary: "#F8FAFC",
    textMuted: "#94A3B8",
    badgeBg: "#13284A",
  },
  "neural-forest": {
    bg1: "#071812",
    bg2: "#103125",
    cardBg: "#0C251C",
    cardBorder: "#265241",
    accent: "#D4A359",
    accentSoft: "#E9C486",
    textPrimary: "#FAF8F3",
    textMuted: "#B7C4BC",
    badgeBg: "#193528",
  },
  "agentic-burgundy": {
    bg1: "#1F0810",
    bg2: "#3B111F",
    cardBg: "#2D0C17",
    cardBorder: "#632237",
    accent: "#E2B45C",
    accentSoft: "#F5D58E",
    textPrimary: "#FDF8F2",
    textMuted: "#D7B4BD",
    badgeBg: "#421423",
  },
  "hyper-obsidian": {
    bg1: "#09090B",
    bg2: "#18181D",
    cardBg: "#141418",
    cardBorder: "#32323A",
    accent: "#D9A74A",
    accentSoft: "#F2CE7E",
    textPrimary: "#FAFAFA",
    textMuted: "#A1A1AA",
    badgeBg: "#261E0F",
  },
  "apex-sovereign": {
    bg1: "#100F0D",
    bg2: "#211D17",
    cardBg: "#1A1713",
    cardBorder: "#453B2B",
    accent: "#E5C169",
    accentSoft: "#F3E5C2",
    textPrimary: "#FCF9F2",
    textMuted: "#C5B9A3",
    badgeBg: "#2B2416",
  },
};

function escXml(str: string): string {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function wrapLines(text: string, maxCharsPerLine: number, maxLines: number): string[] {
  const words = String(text || "").trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (next.length <= maxCharsPerLine) {
      cur = next;
    } else {
      if (cur) lines.push(cur);
      cur = w;
      if (lines.length >= maxLines) break;
    }
  }
  if (cur && lines.length < maxLines) lines.push(cur);
  if (lines.length === maxLines && words.join(" ").length > lines.join(" ").length + 3) {
    const last = lines[maxLines - 1];
    lines[maxLines - 1] =
      last.length > maxCharsPerLine - 3
        ? `${last.slice(0, maxCharsPerLine - 3)}…`
        : `${last}…`;
  }
  return lines;
}

function formatClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  }
  return `${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
}

export function renderTrainingSlideSvg(opts: {
  width?: number;
  height?: number;
  episodeNumber: number;
  chapterTitle: string;
  lessonTitle: string;
  themeId?: TrainingVisualThemeId;
  scene: TrainingScene;
  timeSec: number;
  totalDurationSec: number;
  captionText?: string;
  showHud?: boolean;
  brandLabel?: string;
}): string {
  const W = opts.width ?? 1920;
  const H = opts.height ?? 1080;
  const theme = SVG_THEMES[opts.themeId ?? "volcanic-ember"] ?? SVG_THEMES["volcanic-ember"];
  const scene = opts.scene;
  const progressRatio = Math.max(0, Math.min(1, opts.timeSec / Math.max(1, opts.totalDurationSec)));

  const headlineLines = wrapLines(scene.headline || opts.lessonTitle, 32, 2);
  const subLines = wrapLines(scene.subheadline || opts.chapterTitle, 64, 2);

  const rawPoints: string[] = [];
  if (scene.afterPoints?.length) rawPoints.push(...scene.afterPoints);
  else if (scene.outputItems?.length) rawPoints.push(...scene.outputItems);
  else if (scene.steps?.length) rawPoints.push(...scene.steps.map((s) => `${s.title}: ${s.detail}`));
  else if (scene.nodes?.length) rawPoints.push(...scene.nodes.map((n) => `${n.title}: ${n.detail}`));
  else if (scene.layers?.length) rawPoints.push(...scene.layers.map((l) => `${l.title} — ${l.role}`));
  else if (scene.metrics?.length) rawPoints.push(...scene.metrics.map((m) => `${m.label} (${m.value}) — ${m.note}`));
  const cards = rawPoints.slice(0, 3);

  const captionLines = opts.captionText ? wrapLines(opts.captionText, 78, 2) : [];

  const cardsSvg = cards
    .map((pt, idx) => {
      const y = 510 + idx * 124;
      const ptLines = wrapLines(pt, 62, 2);
      const textEls = ptLines
        .map(
          (ln, li) =>
            `<text x="196" y="${y + 44 + li * 32}" fill="${theme.textPrimary}" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="26" font-weight="600">${escXml(ln)}</text>`
        )
        .join("");
      return `
        <rect x="110" y="${y}" width="1140" height="104" rx="18" fill="${theme.cardBg}" stroke="${theme.cardBorder}" stroke-width="2"/>
        <rect x="134" y="${y + 24}" width="44" height="44" rx="10" fill="${theme.badgeBg}" stroke="${theme.accent}" stroke-width="1.5"/>
        <text x="156" y="${y + 55}" text-anchor="middle" fill="${theme.accent}" font-family="DejaVu Sans Mono, monospace" font-size="22" font-weight="700">0${idx + 1}</text>
        ${textEls}
      `;
    })
    .join("");

  const statValue = escXml((scene.statValue || `EP ${String(opts.episodeNumber).padStart(2, "0")}`).slice(0, 22));
  const statLabelLines = wrapLines(scene.statLabel || opts.lessonTitle, 24, 3);
  const statLabelSvg = statLabelLines
    .map(
      (ln, li) =>
        `<text x="1330" y="${645 + li * 34}" fill="${theme.textMuted}" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="24" font-weight="500">${escXml(ln)}</text>`
    )
    .join("");

  const promptLines = wrapLines(scene.promptText || scene.challengePrompt || scene.templateText || "", 32, 4);
  const promptSvg = promptLines
    .map(
      (ln, li) =>
        `<text x="1330" y="${772 + li * 28}" fill="${theme.textPrimary}" font-family="DejaVu Sans Mono, monospace" font-size="19">${escXml(ln)}</text>`
    )
    .join("");

  const hudSvg =
    opts.showHud === false
      ? ""
      : `
        <rect x="0" y="${H - 72}" width="${W}" height="72" fill="${theme.bg1}" opacity="0.94"/>
        <rect x="110" y="${H - 46}" width="${W - 420}" height="8" rx="4" fill="${theme.cardBorder}"/>
        <rect x="110" y="${H - 46}" width="${Math.max(12, Math.round((W - 420) * progressRatio))}" height="8" rx="4" fill="${theme.accent}"/>
        <text x="${W - 110}" y="${H - 34}" text-anchor="end" fill="${theme.textMuted}" font-family="DejaVu Sans Mono, monospace" font-size="20" font-weight="600">${formatClock(opts.timeSec)} / ${formatClock(opts.totalDurationSec)}</text>
      `;

  const captionSvg =
    captionLines.length > 0
      ? `
        <rect x="260" y="${H - 168}" width="${W - 520}" height="82" rx="14" fill="#050810" opacity="0.88" stroke="${theme.cardBorder}" stroke-width="1.5"/>
        ${captionLines
          .map(
            (ln, li) =>
              `<text x="${W / 2}" y="${H - 134 + li * 30}" text-anchor="middle" fill="#FFFFFF" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="23" font-weight="600">${escXml(ln)}</text>`
          )
          .join("")}
      `
      : "";

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${theme.bg1}"/>
      <stop offset="100%" stop-color="${theme.bg2}"/>
    </linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <circle cx="1760" cy="140" r="320" fill="${theme.accent}" opacity="0.08"/>
  <rect x="110" y="72" width="460" height="44" rx="10" fill="${theme.badgeBg}" stroke="${theme.accent}" stroke-width="1.5"/>
  <text x="132" y="101" fill="${theme.accent}" font-family="DejaVu Sans Mono, monospace" font-size="20" font-weight="700">${escXml(opts.brandLabel || `ROSERAM TRAINING · EP ${String(opts.episodeNumber).padStart(2, "0")}`)}</text>
  <text x="${W - 110}" y="101" text-anchor="end" fill="${theme.textMuted}" font-family="DejaVu Sans Mono, monospace" font-size="20" font-weight="600">${escXml((scene.beatLabel || opts.chapterTitle).toUpperCase().slice(0, 42))}</text>
  <text x="110" y="182" fill="${theme.accentSoft}" font-family="DejaVu Sans Mono, monospace" font-size="22" font-weight="700">${escXml((scene.kicker || opts.chapterTitle).toUpperCase().slice(0, 62))}</text>
  ${headlineLines
    .map(
      (ln, li) =>
        `<text x="110" y="${262 + li * 78}" fill="${theme.textPrimary}" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="64" font-weight="700">${escXml(ln)}</text>`
    )
    .join("")}
  ${subLines
    .map(
      (ln, li) =>
        `<text x="110" y="${418 + li * 38}" fill="${theme.textMuted}" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="29" font-weight="400">${escXml(ln)}</text>`
    )
    .join("")}
  ${cardsSvg}
  <rect x="1290" y="510" width="520" height="352" rx="22" fill="${theme.cardBg}" stroke="${theme.cardBorder}" stroke-width="2"/>
  <text x="1330" y="566" fill="${theme.accent}" font-family="DejaVu Sans Mono, monospace" font-size="20" font-weight="700">STUDIO FOCUS</text>
  <text x="1330" y="616" fill="${theme.textPrimary}" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="38" font-weight="700">${statValue}</text>
  ${statLabelSvg}
  <line x1="1330" y1="736" x2="1770" y2="736" stroke="${theme.cardBorder}" stroke-width="1.5"/>
  ${promptSvg}
  ${captionSvg}
  ${hudSvg}
</svg>`;
}
