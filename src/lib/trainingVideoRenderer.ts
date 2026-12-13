export type TrainingSceneLayout =
  | "title-kinetic"
  | "before-after"
  | "workspace-prompt"
  | "concept-diagram"
  | "checklist-steps"
  | "practice-challenge";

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
  // For before-after
  beforeLabel?: string;
  beforeTitle?: string;
  beforePoints?: string[];
  afterLabel?: string;
  afterTitle?: string;
  afterPoints?: string[];
  // For workspace-prompt
  workspaceMode?: "Chat" | "Plan" | "Build";
  promptText?: string;
  outputTitle?: string;
  outputItems?: string[];
  // For concept-diagram
  nodes?: Array<{
    tag: string;
    title: string;
    detail: string;
    tone?: "ember" | "emerald" | "sky" | "amber";
  }>;
  // For checklist-steps
  steps?: Array<{
    step: string;
    title: string;
    detail: string;
  }>;
  // For practice-challenge
  templateText?: string;
  challengePrompt?: string;
  ctaLabel?: string;
  // Optional stat callout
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
  const c1 = 1.35;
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

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 4
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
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

function drawAmbientStudioBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  accent: string
) {
  // Deep studio obsidian gradient
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#070B12");
  bg.addColorStop(0.52, "#0C121E");
  bg.addColorStop(1, "#090D16");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Slowly drifting studio illumination pools
  const orb1X = w * (0.18 + Math.sin(t * 0.22) * 0.04);
  const orb1Y = h * (0.22 + Math.cos(t * 0.19) * 0.04);
  const rad1 = ctx.createRadialGradient(orb1X, orb1Y, 0, orb1X, orb1Y, w * 0.42);
  rad1.addColorStop(0, hexToRgba(accent, 0.14));
  rad1.addColorStop(0.55, hexToRgba(accent, 0.04));
  rad1.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = rad1;
  ctx.fillRect(0, 0, w, h);

  const orb2X = w * (0.82 + Math.cos(t * 0.17) * 0.04);
  const orb2Y = h * (0.76 + Math.sin(t * 0.21) * 0.04);
  const rad2 = ctx.createRadialGradient(orb2X, orb2Y, 0, orb2X, orb2Y, w * 0.36);
  rad2.addColorStop(0, "rgba(56, 189, 248, 0.09)");
  rad2.addColorStop(0.5, "rgba(16, 185, 129, 0.03)");
  rad2.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = rad2;
  ctx.fillRect(0, 0, w, h);

  // Precision architectural dot matrix (subtle drift)
  const spacing = Math.round(w * 0.032);
  const offsetX = (t * 6) % spacing;
  ctx.fillStyle = "rgba(148, 163, 184, 0.075)";
  for (let gx = -spacing + offsetX; gx < w + spacing; gx += spacing) {
    for (let gy = spacing * 1.5; gy < h - spacing; gy += spacing) {
      ctx.fillRect(gx, gy, 1.5, 1.5);
    }
  }
}

function drawTopHud(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  opts: RenderTrainingFrameOptions,
  activeIdx: number,
  accent: string
) {
  const s = w / 1920;
  const padX = 88 * s;
  const topY = 52 * s;

  // Brand + Episode breadcrumb (clean unboxed typography)
  ctx.save();
  ctx.fillStyle = accent;
  ctx.fillRect(padX, topY + 2 * s, 4 * s, 26 * s);

  ctx.font = `700 ${17 * s}px "JetBrains Mono", monospace`;
  ctx.fillStyle = "#F8FAFC";
  ctx.textBaseline = "middle";
  const epTag = `ROSERAM TRAINING  ·  EP ${String(opts.episodeNumber).padStart(2, "0")}`;
  ctx.fillText(epTag, padX + 18 * s, topY + 15 * s);

  const tagW = ctx.measureText(epTag).width;
  ctx.font = `500 ${16 * s}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
  ctx.fillStyle = "rgba(148, 163, 184, 0.9)";
  ctx.fillText(`  /  ${opts.chapterTitle}`, padX + 18 * s + tagW, topY + 15 * s);

  // Right side: segmented chapter progress bar + tabular clock
  const totalScenes = Math.max(1, opts.scenes.length);
  const segW = 28 * s;
  const segGap = 6 * s;
  const totalSegW = totalScenes * segW + (totalScenes - 1) * segGap;
  const clockStr = `${formatClock(opts.timeSec)} / ${formatClock(opts.totalDurationSec)}`;
  ctx.font = `600 ${16 * s}px "JetBrains Mono", monospace`;
  const clockW = ctx.measureText(clockStr).width;

  const rightEdge = w - padX;
  ctx.fillStyle = "rgba(226, 232, 240, 0.85)";
  ctx.fillText(clockStr, rightEdge - clockW, topY + 15 * s);

  const segStartX = rightEdge - clockW - 28 * s - totalSegW;
  for (let i = 0; i < totalScenes; i++) {
    const sx = segStartX + i * (segW + segGap);
    const sy = topY + 12 * s;
    const sh = 6 * s;
    roundRectPath(ctx, sx, sy, segW, sh, 3 * s);
    if (i < activeIdx) {
      ctx.fillStyle = "rgba(248, 250, 252, 0.72)";
      ctx.fill();
    } else if (i === activeIdx) {
      ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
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
      ctx.fillStyle = "rgba(148, 163, 184, 0.22)";
      ctx.fill();
    }
  }

  // Hairline header rule
  ctx.strokeStyle = "rgba(148, 163, 184, 0.14)";
  ctx.lineWidth = 1 * s;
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
  accent: string
) {
  const s = w / 1920;
  const bars = 36;
  const barW = 4 * s;
  const gap = 5 * s;
  const totalW = bars * barW + (bars - 1) * gap;
  const startX = w - 88 * s - totalW;
  const baseY = h - 42 * s;

  ctx.save();
  for (let i = 0; i < bars; i++) {
    const wave =
      0.35 +
      0.65 *
        Math.abs(
          Math.sin(t * 6.4 + i * 0.48) * 0.6 + Math.cos(t * 4.1 - i * 0.31) * 0.4
        );
    const barH = Math.max(4 * s, (6 + 26 * audioLevel * wave) * s);
    const x = startX + i * (barW + gap);
    roundRectPath(ctx, x, baseY - barH / 2, barW, barH, 2 * s);
    ctx.fillStyle =
      i % 3 === 0 ? hexToRgba(accent, 0.85) : "rgba(148, 163, 184, 0.42)";
    ctx.fill();
  }

  // Left footer watermark
  ctx.font = `600 ${15 * s}px "JetBrains Mono", monospace`;
  ctx.fillStyle = "rgba(148, 163, 184, 0.65)";
  ctx.textBaseline = "middle";
  ctx.fillText("ROSERAM.COM/TRAINING", 88 * s, baseY);
  ctx.restore();
}

function drawBroadcastCaption(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  captions: TrainingCaption[]
) {
  const active = captions.find(
    (c) => timeSec >= c.startSec && timeSec <= c.endSec
  );
  if (!active || !active.text.trim()) return;

  const s = w / 1920;
  const fadeIn = clamp((timeSec - active.startSec) / 0.18, 0, 1);
  const fadeOut = clamp((active.endSec - timeSec) / 0.18, 0, 1);
  const alpha = Math.min(fadeIn, fadeOut);

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = `600 ${30 * s}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
  const maxTextW = w * 0.72;
  const lines = wrapTextLines(ctx, active.text, maxTextW, 2);
  const lineH = 40 * s;
  const padX = 32 * s;
  const padY = 16 * s;
  const widest = Math.max(...lines.map((l) => ctx.measureText(l).width), 200 * s);
  const boxW = widest + padX * 2;
  const boxH = lines.length * lineH + padY * 2 - 6 * s;
  const boxX = (w - boxW) / 2;
  const boxY = h - 86 * s - boxH;

  roundRectPath(ctx, boxX, boxY, boxW, boxH, 12 * s);
  ctx.fillStyle = "rgba(7, 11, 18, 0.86)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
  ctx.lineWidth = 1.2 * s;
  ctx.stroke();

  ctx.fillStyle = "#F8FAFC";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  lines.forEach((line, idx) => {
    ctx.fillText(
      line,
      w / 2,
      boxY + padY + lineH * idx + lineH * 0.44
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
  accent: string,
  episodeNumber: number
) {
  const s = w / 1920;
  const padX = 110 * s;
  const p0 = easeOutCubic(localT / 0.55);
  const p1 = easeOutCubic((localT - 0.16) / 0.65);
  const p2 = easeOutCubic((localT - 0.36) / 0.65);

  // Right-side kinetic orbital studio emblem (animated concentric arcs)
  ctx.save();
  const cx = w * 0.77;
  const cy = h * 0.47;
  for (let ring = 0; ring < 3; ring++) {
    const r = (135 + ring * 68) * s * (0.85 + 0.15 * p0);
    const speed = ring % 2 === 0 ? 0.38 : -0.26;
    const startAngle = globalT * speed + ring * 1.1;
    ctx.beginPath();
    ctx.arc(cx, cy, r, startAngle, startAngle + Math.PI * (1.25 - ring * 0.18));
    ctx.strokeStyle =
      ring === 0
        ? hexToRgba(accent, 0.75)
        : ring === 1
          ? "rgba(56, 189, 248, 0.35)"
          : "rgba(148, 163, 184, 0.18)";
    ctx.lineWidth = (ring === 0 ? 3.5 : 1.8) * s;
    ctx.stroke();

    // Orbiting spark node
    const dotX = cx + Math.cos(startAngle) * r;
    const dotY = cy + Math.sin(startAngle) * r;
    ctx.beginPath();
    ctx.arc(dotX, dotY, (ring === 0 ? 6 : 4) * s, 0, Math.PI * 2);
    ctx.fillStyle = ring === 0 ? accent : "#38BDF8";
    ctx.fill();
  }

  // Center Episode Number Monogram inside orbital
  ctx.globalAlpha = p1;
  ctx.font = `700 ${96 * s}px "JetBrains Mono", monospace`;
  ctx.fillStyle = "#F8FAFC";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(String(episodeNumber).padStart(2, "0"), cx, cy - 8 * s);
  ctx.font = `600 ${17 * s}px "JetBrains Mono", monospace`;
  ctx.fillStyle = accent;
  ctx.fillText("STUDIO LESSON", cx, cy + 56 * s);
  ctx.restore();

  // Left-side kinetic typography
  ctx.save();
  const textMaxW = w * 0.56;
  const baseTop = 235 * s;

  // Kicker with animated accent bar
  ctx.globalAlpha = p0;
  ctx.fillStyle = accent;
  ctx.fillRect(padX, baseTop - 8 * s, 48 * s * p0, 4 * s);
  ctx.font = `700 ${21 * s}px "JetBrains Mono", monospace`;
  ctx.fillStyle = accent;
  ctx.textBaseline = "alphabetic";
  ctx.fillText(scene.kicker.toUpperCase(), padX + 64 * s, baseTop);

  // Staggered headline lines
  ctx.font = `800 ${76 * s}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
  const lines = wrapTextLines(ctx, scene.headline, textMaxW, 3);
  lines.forEach((line, idx) => {
    const lp = easeOutCubic((localT - 0.12 - idx * 0.11) / 0.55);
    ctx.save();
    ctx.globalAlpha = lp;
    const y = baseTop + (96 + idx * 90) * s + (1 - lp) * 28 * s;
    ctx.fillStyle = "#F8FAFC";
    ctx.fillText(line, padX, y);
    ctx.restore();
  });

  // Subheadline
  ctx.globalAlpha = p2;
  ctx.font = `400 ${30 * s}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
  const subLines = wrapTextLines(ctx, scene.subheadline, textMaxW, 3);
  const subBaseY = baseTop + (116 + lines.length * 90) * s;
  ctx.fillStyle = "rgba(203, 213, 225, 0.92)";
  subLines.forEach((sl, idx) => {
    ctx.fillText(sl, padX, subBaseY + idx * 44 * s + (1 - p2) * 16 * s);
  });

  // Optional stat callout line
  if (scene.statValue) {
    const p3 = easeOutCubic((localT - 0.52) / 0.5);
    ctx.globalAlpha = p3;
    const statY = subBaseY + subLines.length * 44 * s + 52 * s;
    roundRectPath(ctx, padX, statY - 28 * s, 520 * s, 66 * s, 12 * s);
    ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
    ctx.fill();
    ctx.strokeStyle = hexToRgba(accent, 0.4);
    ctx.lineWidth = 1.5 * s;
    ctx.stroke();

    ctx.font = `700 ${26 * s}px "JetBrains Mono", monospace`;
    ctx.fillStyle = accent;
    ctx.textBaseline = "middle";
    ctx.fillText(scene.statValue, padX + 24 * s, statY + 5 * s);
    const sw = ctx.measureText(scene.statValue).width;
    ctx.font = `500 ${20 * s}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
    ctx.fillStyle = "#CBD5E1";
    ctx.fillText(
      `  ·  ${scene.statLabel ?? ""}`,
      padX + 24 * s + sw,
      statY + 5 * s
    );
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
  accent: string
) {
  const s = w / 1920;
  const padX = 96 * s;
  const headP = easeOutCubic(localT / 0.45);
  const leftP = easeOutBack((localT - 0.18) / 0.55);
  const rightP = easeOutBack((localT - 0.48) / 0.58);
  const strikeP = easeOutCubic((localT - 0.72) / 0.45);

  // Header
  ctx.save();
  ctx.globalAlpha = headP;
  ctx.font = `700 ${19 * s}px "JetBrains Mono", monospace`;
  ctx.fillStyle = accent;
  ctx.fillText(scene.kicker.toUpperCase(), padX, 160 * s);
  ctx.font = `800 ${54 * s}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
  ctx.fillStyle = "#F8FAFC";
  ctx.fillText(scene.headline, padX, 226 * s);
  ctx.font = `400 ${24 * s}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
  ctx.fillStyle = "rgba(148, 163, 184, 0.95)";
  ctx.fillText(scene.subheadline, padX, 268 * s);
  ctx.restore();

  const cardY = 312 * s;
  const cardH = 520 * s;
  const gap = 110 * s;
  const cardW = (w - padX * 2 - gap) / 2;

  // Left card (Before / Trap)
  ctx.save();
  const lx = padX - (1 - clamp(leftP, 0, 1)) * 40 * s;
  ctx.globalAlpha = clamp(leftP, 0, 1);
  roundRectPath(ctx, lx, cardY, cardW, cardH, 20 * s);
  ctx.fillStyle = "rgba(30, 20, 26, 0.78)";
  ctx.fill();
  ctx.strokeStyle = "rgba(244, 63, 94, 0.36)";
  ctx.lineWidth = 2 * s;
  ctx.stroke();

  ctx.font = `700 ${18 * s}px "JetBrains Mono", monospace`;
  ctx.fillStyle = "#FB7185";
  ctx.fillText((scene.beforeLabel ?? "VAGUE WISH").toUpperCase(), lx + 38 * s, cardY + 54 * s);

  ctx.font = `700 ${34 * s}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
  ctx.fillStyle = "#F1F5F9";
  const bTitleLines = wrapTextLines(ctx, scene.beforeTitle ?? "", cardW - 76 * s, 2);
  bTitleLines.forEach((l, i) => {
    const ty = cardY + 112 * s + i * 44 * s;
    ctx.fillText(l, lx + 38 * s, ty);
    // Animated subtle strikethrough on first title line
    if (i === 0 && strikeP > 0.02) {
      const lw = ctx.measureText(l).width;
      ctx.strokeStyle = "rgba(244, 63, 94, 0.85)";
      ctx.lineWidth = 3.5 * s;
      ctx.beginPath();
      ctx.moveTo(lx + 36 * s, ty - 11 * s);
      ctx.lineTo(lx + 36 * s + lw * strikeP, ty - 11 * s);
      ctx.stroke();
    }
  });

  const bPoints = scene.beforePoints ?? [];
  bPoints.forEach((pt, idx) => {
    const py = cardY + 232 * s + idx * 82 * s;
    ctx.fillStyle = "rgba(244, 63, 94, 0.85)";
    ctx.font = `700 ${22 * s}px "JetBrains Mono", monospace`;
    ctx.fillText("×", lx + 38 * s, py);
    ctx.fillStyle = "rgba(203, 213, 225, 0.82)";
    ctx.font = `400 ${24 * s}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
    const pLines = wrapTextLines(ctx, pt, cardW - 115 * s, 2);
    pLines.forEach((pl, j) => ctx.fillText(pl, lx + 74 * s, py + j * 32 * s));
  });
  ctx.restore();

  // Animated Center Arrow Beam
  ctx.save();
  const arrowStartX = padX + cardW + 14 * s;
  const arrowEndX = padX + cardW + gap - 14 * s;
  const arrowY = cardY + cardH / 2;
  ctx.strokeStyle = hexToRgba(accent, 0.85);
  ctx.lineWidth = 4 * s;
  ctx.setLineDash([10 * s, 8 * s]);
  ctx.lineDashOffset = -globalT * 60 * s;
  ctx.beginPath();
  ctx.moveTo(arrowStartX, arrowY);
  ctx.lineTo(arrowEndX - 12 * s, arrowY);
  ctx.stroke();
  ctx.setLineDash([]);
  // Arrowhead
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.moveTo(arrowEndX, arrowY);
  ctx.lineTo(arrowEndX - 20 * s, arrowY - 12 * s);
  ctx.lineTo(arrowEndX - 20 * s, arrowY + 12 * s);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Right card (After / Clear Action)
  ctx.save();
  const rx = padX + cardW + gap + (1 - clamp(rightP, 0, 1)) * 40 * s;
  ctx.globalAlpha = clamp(rightP, 0, 1);
  roundRectPath(ctx, rx, cardY, cardW, cardH, 20 * s);
  ctx.fillStyle = "rgba(12, 28, 28, 0.86)";
  ctx.fill();
  ctx.strokeStyle = "rgba(16, 185, 129, 0.62)";
  ctx.lineWidth = 2.5 * s;
  ctx.stroke();

  ctx.font = `700 ${18 * s}px "JetBrains Mono", monospace`;
  ctx.fillStyle = "#34D399";
  ctx.fillText((scene.afterLabel ?? "CONCRETE FIRST STEP").toUpperCase(), rx + 38 * s, cardY + 54 * s);

  ctx.font = `700 ${34 * s}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
  ctx.fillStyle = "#FFFFFF";
  const aTitleLines = wrapTextLines(ctx, scene.afterTitle ?? "", cardW - 76 * s, 2);
  aTitleLines.forEach((l, i) => {
    ctx.fillText(l, rx + 38 * s, cardY + 112 * s + i * 44 * s);
  });

  const aPoints = scene.afterPoints ?? [];
  aPoints.forEach((pt, idx) => {
    const itemP = easeOutCubic((localT - 0.72 - idx * 0.25) / 0.45);
    ctx.save();
    ctx.globalAlpha = itemP;
    const py = cardY + 232 * s + idx * 82 * s;
    ctx.fillStyle = "#10B981";
    ctx.font = `700 ${22 * s}px "JetBrains Mono", monospace`;
    ctx.fillText("✓", rx + 38 * s, py);
    ctx.fillStyle = "#E2E8F0";
    ctx.font = `500 ${24 * s}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
    const pLines = wrapTextLines(ctx, pt, cardW - 115 * s, 2);
    pLines.forEach((pl, j) => ctx.fillText(pl, rx + 74 * s, py + j * 32 * s));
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
  accent: string
) {
  const s = w / 1920;
  const padX = 96 * s;
  const headP = easeOutCubic(localT / 0.45);
  const winP = easeOutCubic((localT - 0.14) / 0.55);

  // Header
  ctx.save();
  ctx.globalAlpha = headP;
  ctx.font = `700 ${19 * s}px "JetBrains Mono", monospace`;
  ctx.fillStyle = accent;
  ctx.fillText(scene.kicker.toUpperCase(), padX, 154 * s);
  ctx.font = `800 ${50 * s}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
  ctx.fillStyle = "#F8FAFC";
  ctx.fillText(scene.headline, padX, 216 * s);
  ctx.restore();

  // Animated Roseram Workspace Window
  const winX = padX;
  const winY = 254 * s + (1 - winP) * 28 * s;
  const winW = w - padX * 2;
  const winH = 590 * s;

  ctx.save();
  ctx.globalAlpha = winP;
  roundRectPath(ctx, winX, winY, winW, winH, 20 * s);
  ctx.fillStyle = "#0B111C";
  ctx.fill();
  ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
  ctx.lineWidth = 2 * s;
  ctx.stroke();

  // Top browser chrome bar
  const barH = 58 * s;
  ctx.fillStyle = "rgba(15, 23, 42, 0.95)";
  roundRectPath(ctx, winX, winY, winW, barH, 20 * s);
  ctx.fill();
  ctx.fillRect(winX, winY + barH - 20 * s, winW, 20 * s);

  // Window dots
  const dotColors = ["#EF4444", "#F59E0B", "#10B981"];
  dotColors.forEach((col, i) => {
    ctx.beginPath();
    ctx.arc(winX + (30 + i * 24) * s, winY + barH / 2, 6 * s, 0, Math.PI * 2);
    ctx.fillStyle = col;
    ctx.fill();
  });

  // URL label
  ctx.font = `600 ${17 * s}px "JetBrains Mono", monospace`;
  ctx.fillStyle = "rgba(148, 163, 184, 0.9)";
  ctx.textBaseline = "middle";
  ctx.fillText("roseram.com/workspace", winX + 124 * s, winY + barH / 2);

  // Interactive Mode Switcher: Chat | Plan | Build
  const modes: Array<"Chat" | "Plan" | "Build"> = ["Chat", "Plan", "Build"];
  const activeMode = scene.workspaceMode ?? "Plan";
  const tabW = 104 * s;
  const tabsStartX = winX + winW - 32 * s - modes.length * tabW;
  modes.forEach((m, idx) => {
    const tx = tabsStartX + idx * tabW;
    const isAct = m === activeMode;
    if (isAct) {
      roundRectPath(ctx, tx, winY + 11 * s, tabW - 8 * s, 36 * s, 8 * s);
      ctx.fillStyle = accent;
      ctx.fill();
    }
    ctx.font = `700 ${17 * s}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
    ctx.fillStyle = isAct ? "#FFFFFF" : "rgba(148, 163, 184, 0.72)";
    ctx.textAlign = "center";
    ctx.fillText(m, tx + (tabW - 8 * s) / 2, winY + barH / 2);
  });
  ctx.textAlign = "left";

  // Split interior: Left = Live Typing Prompt, Right = Structured Output Reveal
  const innerY = winY + barH + 34 * s;
  const innerH = winH - barH - 68 * s;
  const leftW = winW * 0.47;
  const rightX = winX + leftW + 46 * s;
  const rightW = winW - leftW - 82 * s;

  // Left Prompt Box
  roundRectPath(ctx, winX + 32 * s, innerY, leftW - 14 * s, innerH, 14 * s);
  ctx.fillStyle = "rgba(15, 23, 42, 0.78)";
  ctx.fill();
  ctx.strokeStyle = hexToRgba(accent, 0.45);
  ctx.lineWidth = 1.8 * s;
  ctx.stroke();

  ctx.font = `700 ${16 * s}px "JetBrains Mono", monospace`;
  ctx.fillStyle = accent;
  ctx.fillText(`PROMPT · ${activeMode.toUpperCase()} MODE`, winX + 58 * s, innerY + 38 * s);

  // Live typing character reveal
  const fullPrompt = scene.promptText ?? scene.subheadline;
  const typingSpeed = 36; // chars per second
  const charsVisible = Math.min(
    fullPrompt.length,
    Math.floor(Math.max(0, localT - 0.45) * typingSpeed)
  );
  const typedText = fullPrompt.slice(0, charsVisible);
  const blink = Math.floor(globalT * 2.5) % 2 === 0;
  const displayPrompt =
    charsVisible < fullPrompt.length || blink ? `${typedText}▌` : typedText;

  ctx.font = `500 ${25 * s}px "JetBrains Mono", monospace`;
  ctx.fillStyle = "#F8FAFC";
  ctx.textBaseline = "alphabetic";
  const promptLines = wrapTextLines(ctx, displayPrompt, leftW - 76 * s, 9);
  promptLines.forEach((line, idx) => {
    ctx.fillText(line, winX + 58 * s, innerY + 94 * s + idx * 39 * s);
  });

  // Animated Routing Pulse from Left to Right
  const routingActive = localT > 1.2;
  if (routingActive) {
    const pulseX =
      winX +
      leftW +
      18 * s +
      (((globalT * 1.4) % 1) * 26) * s;
    ctx.beginPath();
    ctx.arc(pulseX, innerY + innerH / 2, 5 * s, 0, Math.PI * 2);
    ctx.fillStyle = "#38BDF8";
    ctx.fill();
  }

  // Right Output Panel
  roundRectPath(ctx, rightX, innerY, rightW, innerH, 14 * s);
  ctx.fillStyle = "rgba(13, 25, 38, 0.72)";
  ctx.fill();
  ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
  ctx.lineWidth = 1.8 * s;
  ctx.stroke();

  ctx.font = `700 ${16 * s}px "JetBrains Mono", monospace`;
  ctx.fillStyle = "#38BDF8";
  ctx.textBaseline = "middle";
  ctx.fillText(
    (scene.outputTitle ?? "VERIFIED WORKSPACE OUTPUT").toUpperCase(),
    rightX + 28 * s,
    innerY + 38 * s
  );

  const outputs = scene.outputItems ?? [];
  outputs.forEach((item, idx) => {
    const itemP = easeOutCubic((localT - 1.35 - idx * 0.45) / 0.45);
    if (itemP <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = itemP;
    const iy = innerY + 84 * s + idx * 94 * s + (1 - itemP) * 18 * s;
    roundRectPath(ctx, rightX + 24 * s, iy, rightW - 48 * s, 76 * s, 10 * s);
    ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
    ctx.fill();
    ctx.strokeStyle = "rgba(16, 185, 129, 0.32)";
    ctx.lineWidth = 1.4 * s;
    ctx.stroke();

    ctx.fillStyle = "#10B981";
    ctx.font = `700 ${20 * s}px "JetBrains Mono", monospace`;
    ctx.fillText(String(idx + 1).padStart(2, "0"), rightX + 44 * s, iy + 38 * s);

    ctx.fillStyle = "#F1F5F9";
    ctx.font = `500 ${22 * s}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
    const oLines = wrapTextLines(ctx, item, rightW - 130 * s, 2);
    oLines.forEach((ol, j) => {
      ctx.fillText(
        ol,
        rightX + 86 * s,
        iy + (oLines.length === 1 ? 38 : 26 + j * 26) * s
      );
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
  accent: string
) {
  const s = w / 1920;
  const padX = 96 * s;
  const headP = easeOutCubic(localT / 0.45);

  ctx.save();
  ctx.globalAlpha = headP;
  ctx.font = `700 ${19 * s}px "JetBrains Mono", monospace`;
  ctx.fillStyle = accent;
  ctx.fillText(scene.kicker.toUpperCase(), padX, 162 * s);
  ctx.font = `800 ${54 * s}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
  ctx.fillStyle = "#F8FAFC";
  ctx.fillText(scene.headline, padX, 228 * s);
  ctx.font = `400 ${25 * s}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
  ctx.fillStyle = "rgba(148, 163, 184, 0.92)";
  ctx.fillText(scene.subheadline, padX, 272 * s);
  ctx.restore();

  const nodes = scene.nodes ?? [];
  const count = Math.max(1, nodes.length);
  const gap = 54 * s;
  const cardW = (w - padX * 2 - gap * (count - 1)) / count;
  const cardH = 440 * s;
  const cardY = 344 * s;

  const toneColors: Record<string, string> = {
    ember: "#F97316",
    emerald: "#10B981",
    sky: "#38BDF8",
    amber: "#F59E0B",
  };

  // Animated flow connectors behind cards
  for (let i = 0; i < count - 1; i++) {
    const connP = easeOutCubic((localT - 0.55 - i * 0.25) / 0.45);
    if (connP <= 0.01) continue;
    const x1 = padX + i * (cardW + gap) + cardW;
    const x2 = x1 + gap;
    const cy = cardY + cardH / 2;

    ctx.save();
    ctx.strokeStyle = hexToRgba(accent, 0.7 * connP);
    ctx.lineWidth = 3.5 * s;
    ctx.setLineDash([8 * s, 6 * s]);
    ctx.lineDashOffset = -globalT * 48 * s;
    ctx.beginPath();
    ctx.moveTo(x1 + 4 * s, cy);
    ctx.lineTo(x1 + 4 * s + (gap - 8 * s) * connP, cy);
    ctx.stroke();
    ctx.setLineDash([]);

    // Moving signal dot
    const dotPos = x1 + ((globalT * 0.9 + i * 0.35) % 1) * gap;
    ctx.beginPath();
    ctx.arc(dotPos, cy, 5.5 * s, 0, Math.PI * 2);
    ctx.fillStyle = "#F8FAFC";
    ctx.fill();
    ctx.restore();
  }

  // Draw cards
  nodes.forEach((node, idx) => {
    const np = easeOutBack((localT - 0.16 - idx * 0.22) / 0.55);
    const col = toneColors[node.tone ?? "ember"] ?? accent;
    const nx = padX + idx * (cardW + gap);
    const lift = (1 - clamp(np, 0, 1)) * 34 * s;

    ctx.save();
    ctx.globalAlpha = clamp(np, 0, 1);
    roundRectPath(ctx, nx, cardY + lift, cardW, cardH, 20 * s);
    ctx.fillStyle = "rgba(15, 23, 42, 0.86)";
    ctx.fill();
    ctx.strokeStyle = hexToRgba(col, 0.5);
    ctx.lineWidth = 2 * s;
    ctx.stroke();

    // Top accent bar inside card
    roundRectPath(ctx, nx + 28 * s, cardY + lift + 28 * s, 54 * s, 5 * s, 3 * s);
    ctx.fillStyle = col;
    ctx.fill();

    // Tag
    ctx.font = `700 ${17 * s}px "JetBrains Mono", monospace`;
    ctx.fillStyle = col;
    ctx.fillText(node.tag.toUpperCase(), nx + 28 * s, cardY + lift + 68 * s);

    // Title
    ctx.font = `700 ${32 * s}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
    ctx.fillStyle = "#FFFFFF";
    const tLines = wrapTextLines(ctx, node.title, cardW - 56 * s, 2);
    tLines.forEach((l, li) => {
      ctx.fillText(l, nx + 28 * s, cardY + lift + 126 * s + li * 42 * s);
    });

    // Detail
    ctx.font = `400 ${23 * s}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
    ctx.fillStyle = "rgba(203, 213, 225, 0.9)";
    const dLines = wrapTextLines(ctx, node.detail, cardW - 56 * s, 5);
    const detailY = cardY + lift + (154 + tLines.length * 42) * s;
    dLines.forEach((dl, di) => {
      ctx.fillText(dl, nx + 28 * s, detailY + di * 35 * s);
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
  accent: string
) {
  const s = w / 1920;
  const padX = 96 * s;
  const headP = easeOutCubic(localT / 0.45);

  ctx.save();
  ctx.globalAlpha = headP;
  ctx.font = `700 ${19 * s}px "JetBrains Mono", monospace`;
  ctx.fillStyle = accent;
  ctx.fillText(scene.kicker.toUpperCase(), padX, 160 * s);
  ctx.font = `800 ${52 * s}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
  ctx.fillStyle = "#F8FAFC";
  ctx.fillText(scene.headline, padX, 224 * s);
  ctx.font = `400 ${24 * s}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
  ctx.fillStyle = "rgba(148, 163, 184, 0.95)";
  ctx.fillText(scene.subheadline, padX, 266 * s);
  ctx.restore();

  const steps = scene.steps ?? [];
  const startY = 312 * s;
  const rowH = Math.min(126 * s, (530 * s) / Math.max(1, steps.length));
  const rowW = w - padX * 2;

  steps.forEach((st, idx) => {
    const rp = easeOutCubic((localT - 0.18 - idx * 0.28) / 0.48);
    const checkP = easeOutCubic((localT - 0.55 - idx * 0.35) / 0.35);
    const ry = startY + idx * (rowH + 16 * s);
    const slideX = (1 - rp) * 44 * s;

    ctx.save();
    ctx.globalAlpha = rp;
    roundRectPath(ctx, padX + slideX, ry, rowW, rowH, 16 * s);
    ctx.fillStyle = "rgba(15, 23, 42, 0.86)";
    ctx.fill();
    ctx.strokeStyle =
      checkP > 0.5
        ? "rgba(16, 185, 129, 0.45)"
        : "rgba(148, 163, 184, 0.22)";
    ctx.lineWidth = 1.8 * s;
    ctx.stroke();

    // Animated Circle Checkmark / Step badge
    const cx = padX + slideX + 48 * s;
    const cy = ry + rowH / 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 24 * s, 0, Math.PI * 2);
    ctx.fillStyle =
      checkP > 0.5 ? "rgba(16, 185, 129, 0.2)" : hexToRgba(accent, 0.16);
    ctx.fill();
    ctx.strokeStyle = checkP > 0.5 ? "#10B981" : accent;
    ctx.lineWidth = 2.2 * s;
    ctx.stroke();

    ctx.font = `700 ${20 * s}px "JetBrains Mono", monospace`;
    ctx.fillStyle = checkP > 0.5 ? "#34D399" : accent;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(checkP > 0.5 ? "✓" : st.step, cx, cy + 1 * s);
    ctx.textAlign = "left";

    // Step Title & Detail
    ctx.font = `700 ${28 * s}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
    ctx.fillStyle = "#F8FAFC";
    ctx.fillText(st.title, padX + slideX + 94 * s, ry + rowH * 0.36);

    ctx.font = `400 ${22 * s}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
    ctx.fillStyle = "rgba(203, 213, 225, 0.86)";
    ctx.fillText(st.detail, padX + slideX + 94 * s, ry + rowH * 0.7);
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
  accent: string
) {
  const s = w / 1920;
  const padX = 110 * s;
  const p0 = easeOutCubic(localT / 0.45);
  const p1 = easeOutBack((localT - 0.18) / 0.55);
  const p2 = easeOutCubic((localT - 0.52) / 0.5);

  ctx.save();
  ctx.globalAlpha = p0;
  ctx.font = `700 ${20 * s}px "JetBrains Mono", monospace`;
  ctx.fillStyle = accent;
  ctx.fillText(scene.kicker.toUpperCase(), padX, 174 * s);
  ctx.font = `800 ${58 * s}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
  ctx.fillStyle = "#F8FAFC";
  ctx.fillText(scene.headline, padX, 246 * s);
  ctx.restore();

  // Main Action Template Card
  const cardW = w - padX * 2;
  const cardY = 294 * s + (1 - clamp(p1, 0, 1)) * 28 * s;
  const cardH = 224 * s;
  ctx.save();
  ctx.globalAlpha = clamp(p1, 0, 1);
  roundRectPath(ctx, padX, cardY, cardW, cardH, 22 * s);
  ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
  ctx.fill();
  const pulseAlpha = 0.45 + Math.sin(globalT * 3.2) * 0.18;
  ctx.strokeStyle = hexToRgba(accent, pulseAlpha);
  ctx.lineWidth = 2.6 * s;
  ctx.stroke();

  ctx.font = `700 ${17 * s}px "JetBrains Mono", monospace`;
  ctx.fillStyle = accent;
  ctx.fillText("YOUR 5-MINUTE ACTION STEP", padX + 42 * s, cardY + 48 * s);

  ctx.font = `700 ${34 * s}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
  ctx.fillStyle = "#FFFFFF";
  const tplLines = wrapTextLines(
    ctx,
    scene.templateText ?? scene.subheadline,
    cardW - 84 * s,
    3
  );
  tplLines.forEach((l, idx) => {
    ctx.fillText(l, padX + 42 * s, cardY + 110 * s + idx * 46 * s);
  });
  ctx.restore();

  // Bottom Ready-to-Use Roseram Prompt Box
  if (scene.challengePrompt) {
    ctx.save();
    ctx.globalAlpha = p2;
    const py = cardY + cardH + 34 * s;
    const ph = 210 * s;
    roundRectPath(ctx, padX, py, cardW, ph, 18 * s);
    ctx.fillStyle = "rgba(11, 22, 34, 0.86)";
    ctx.fill();
    ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
    ctx.lineWidth = 1.8 * s;
    ctx.stroke();

    ctx.font = `700 ${16 * s}px "JetBrains Mono", monospace`;
    ctx.fillStyle = "#38BDF8";
    ctx.fillText("TRY THIS PROMPT AT ROSERAM.COM/FREE", padX + 42 * s, py + 44 * s);

    ctx.font = `500 ${24 * s}px "JetBrains Mono", monospace`;
    ctx.fillStyle = "#E2E8F0";
    const prLines = wrapTextLines(ctx, scene.challengePrompt, cardW - 84 * s, 4);
    prLines.forEach((pl, idx) => {
      ctx.fillText(pl, padX + 42 * s, py + 92 * s + idx * 36 * s);
    });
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
  const accent = scene.accentColor || "#F97316";

  // 1. Studio Backdrop
  drawAmbientStudioBackdrop(ctx, w, h, timeSec, accent);

  // 2. Active Motion Scene Layout
  switch (scene.layout) {
    case "title-kinetic":
      drawTitleKineticScene(
        ctx,
        w,
        h,
        scene,
        localT,
        timeSec,
        accent,
        opts.episodeNumber
      );
      break;
    case "before-after":
      drawBeforeAfterScene(ctx, w, h, scene, localT, timeSec, accent);
      break;
    case "workspace-prompt":
      drawWorkspacePromptScene(ctx, w, h, scene, localT, timeSec, accent);
      break;
    case "concept-diagram":
      drawConceptDiagramScene(ctx, w, h, scene, localT, timeSec, accent);
      break;
    case "checklist-steps":
      drawChecklistStepsScene(ctx, w, h, scene, localT, accent);
      break;
    case "practice-challenge":
      drawPracticeChallengeScene(ctx, w, h, scene, localT, timeSec, accent);
      break;
  }

  // 3. Broadcast HUD + Audio-Reactive Waveform
  if (opts.showHud) {
    drawTopHud(ctx, w, h, opts, activeIdx, accent);
    drawAudioWaveformStrip(ctx, w, h, timeSec, opts.audioLevel, accent);
  }

  // 4. Synced Captions
  if (opts.showCaptions && opts.captions.length > 0) {
    drawBroadcastCaption(ctx, w, h, timeSec, opts.captions);
  }
}

/**
 * Generates clean, evenly paced broadcast subtitles from a training script
 * and scales scene timings cleanly to any final voiceover duration.
 */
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

  // Split long sentences into clean <= 13-word subtitle chunks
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
  const origMax = scenes[scenes.length - 1].endSec || 120;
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
