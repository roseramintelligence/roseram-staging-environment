import {
  VideoSlide,
  VideoCaption,
  SlideVisualType,
} from "../data/videoSlides";
import { formatTimecode } from "./audioEngine";

export interface RenderOptions {
  width: number;
  height: number;
  timeSec: number;
  totalDurationSec: number;
  slides: VideoSlide[];
  captions: VideoCaption[];
  showCaptions: boolean;
  showProgressBar: boolean;
  showVisualizer: boolean;
  /** Normalized 0..1 audio energy level at this instant */
  audioLevel: number;
  /** Optional 18-band normalized spectrum (0..1) */
  spectrum?: number[];
  brandName?: string;
  episodeLabel?: string;
  /** Optional offscreen canvas factory for caching static 1920x1080 studio backdrops */
  createOffscreenCanvas?: (width: number, height: number) => CanvasImageSource & {
    getContext: (id: "2d") => CanvasRenderingContext2D | null;
  };
}

const VIRTUAL_W = 1920;
const VIRTUAL_H = 1080;

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function easeOutCubic(t: number): number {
  const c = clamp(t, 0, 1);
  return 1 - Math.pow(1 - c, 3);
}

function easeInOutCubic(t: number): number {
  const c = clamp(t, 0, 1);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function hexToRgba(hex: string, alpha: number): string {
  const cleaned = hex.replace("#", "");
  if (cleaned.length !== 6) return `rgba(234, 88, 12, ${alpha})`;
  const r = parseInt(cleaned.slice(0, 2), 16);
  const g = parseInt(cleaned.slice(2, 4), 16);
  const b = parseInt(cleaned.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 4
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = words[0];

  for (let i = 1; i < words.length; i++) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
      if (lines.length >= maxLines - 1) {
        const rest = [current, ...words.slice(i + 1)].join(" ");
        let trimmed = rest;
        while (
          trimmed.length > 3 &&
          ctx.measureText(`${trimmed}…`).width > maxWidth
        ) {
          trimmed = trimmed.slice(0, -1).trimEnd();
        }
        lines.push(trimmed === rest ? rest : `${trimmed}…`);
        return lines;
      }
    }
  }
  lines.push(current);
  return lines;
}

export function findActiveSlide(
  slides: VideoSlide[],
  timeSec: number
): VideoSlide {
  if (slides.length === 0) {
    return {
      id: "empty",
      index: 1,
      startSec: 0,
      endSec: 10,
      chapterLabel: "01. Slide",
      kicker: "Super Intelligence",
      headline: "Add a slide to begin",
      subheadline: "",
      bullets: [],
      statValue: "",
      statLabel: "",
      layout: "title-slam",
      visualType: "hero-rings",
      accentColor: "#EA580C",
    };
  }
  const found = slides.find(
    (s) => timeSec >= s.startSec && timeSec < s.endSec
  );
  if (found) return found;
  if (timeSec < slides[0].startSec) return slides[0];
  return slides[slides.length - 1];
}

export function findActiveCaptionObj(
  captions: VideoCaption[],
  timeSec: number
): VideoCaption | null {
  return (
    captions.find((c) => timeSec >= c.startSec && timeSec < c.endSec) ?? null
  );
}

export function buildAudioEnvelope(
  audioBuffer: AudioBuffer,
  fps = 30
): Float32Array {
  const channel = audioBuffer.getChannelData(0);
  const samplesPerFrame = Math.max(1, Math.floor(audioBuffer.sampleRate / fps));
  const totalFrames = Math.ceil(channel.length / samplesPerFrame);
  const envelope = new Float32Array(totalFrames);

  let maxRms = 0.001;
  for (let f = 0; f < totalFrames; f++) {
    const start = f * samplesPerFrame;
    const end = Math.min(channel.length, start + samplesPerFrame);
    let sumSq = 0;
    for (let i = start; i < end; i += 4) {
      const s = channel[i];
      sumSq += s * s;
    }
    const rms = Math.sqrt(sumSq / Math.max(1, (end - start) / 4));
    envelope[f] = rms;
    if (rms > maxRms) maxRms = rms;
  }

  let prev = 0;
  for (let f = 0; f < totalFrames; f++) {
    const norm = clamp(envelope[f] / (maxRms * 0.85), 0, 1);
    const smoothed = prev * 0.55 + norm * 0.45;
    envelope[f] = smoothed;
    prev = smoothed;
  }
  return envelope;
}

function synthesizeSpectrumFromLevel(
  level: number,
  timeSec: number,
  bands = 20
): number[] {
  const out: number[] = [];
  for (let i = 0; i < bands; i++) {
    const centerBias = 1 - Math.abs(i / (bands - 1) - 0.5) * 1.15;
    const wave =
      0.5 +
      0.32 * Math.sin(timeSec * (5.4 + i * 0.55) + i * 0.85) +
      0.18 * Math.cos(timeSec * (8.2 + i * 0.35) - i * 1.2);
    out.push(clamp(0.08 + level * centerBias * wave * 1.2, 0.06, 1));
  }
  return out;
}

// ============================================================================
// Cinematic Background Atmospheric Field (Drifting Grid + Studio Key Light)
// ============================================================================

const backdropCanvasCache = new Map<string, CanvasImageSource>();

function drawCinematicBackdrop(
  ctx: CanvasRenderingContext2D,
  accent: string,
  _timeSec: number,
  _audioLevel: number,
  createOffscreenCanvas?: RenderOptions["createOffscreenCanvas"]
) {
  const cached = backdropCanvasCache.get(accent);
  if (cached) {
    ctx.drawImage(cached, 0, 0, VIRTUAL_W, VIRTUAL_H);
    return;
  }

  const paintBackdrop = (targetCtx: CanvasRenderingContext2D) => {
    const bgGrad = targetCtx.createLinearGradient(0, 0, VIRTUAL_W, VIRTUAL_H);
    bgGrad.addColorStop(0, "#070B14");
    bgGrad.addColorStop(0.5, "#0B1120");
    bgGrad.addColorStop(1, "#060911");
    targetCtx.fillStyle = bgGrad;
    targetCtx.fillRect(0, 0, VIRTUAL_W, VIRTUAL_H);

    // Crisp static architectural grid (stationary background preserves razor-sharp 1080p H.264 clarity)
    targetCtx.strokeStyle = "rgba(148, 163, 184, 0.045)";
    targetCtx.lineWidth = 1;
    for (let x = 0; x < VIRTUAL_W; x += 96) {
      targetCtx.beginPath();
      targetCtx.moveTo(x + 0.5, 0);
      targetCtx.lineTo(x + 0.5, VIRTUAL_H);
      targetCtx.stroke();
    }
    for (let y = 0; y < VIRTUAL_H; y += 96) {
      targetCtx.beginPath();
      targetCtx.moveTo(0, y + 0.5);
      targetCtx.lineTo(VIRTUAL_W, y + 0.5);
      targetCtx.stroke();
    }

    // Clean studio key light wash anchored in upper-left quadrant
    const lx = VIRTUAL_W * 0.28;
    const ly = VIRTUAL_H * 0.24;
    const keyLight = targetCtx.createRadialGradient(lx, ly, 40, lx, ly, 920);
    keyLight.addColorStop(0, hexToRgba(accent, 0.16));
    keyLight.addColorStop(0.55, hexToRgba(accent, 0.04));
    keyLight.addColorStop(1, "rgba(7, 11, 20, 0)");
    targetCtx.fillStyle = keyLight;
    targetCtx.fillRect(0, 0, VIRTUAL_W, VIRTUAL_H);

    // Secondary cool rim light on opposite corner
    const rim = targetCtx.createRadialGradient(
      VIRTUAL_W * 0.84,
      VIRTUAL_H * 0.78,
      30,
      VIRTUAL_W * 0.84,
      VIRTUAL_H * 0.78,
      760
    );
    rim.addColorStop(0, "rgba(56, 189, 248, 0.07)");
    rim.addColorStop(1, "rgba(7, 11, 20, 0)");
    targetCtx.fillStyle = rim;
    targetCtx.fillRect(0, 0, VIRTUAL_W, VIRTUAL_H);
  };

  let offscreen:
    | (CanvasImageSource & {
        getContext: (id: "2d") => CanvasRenderingContext2D | null;
      })
    | null = null;
  if (createOffscreenCanvas) {
    offscreen = createOffscreenCanvas(VIRTUAL_W, VIRTUAL_H);
  } else if (typeof document !== "undefined") {
    const el = document.createElement("canvas");
    el.width = VIRTUAL_W;
    el.height = VIRTUAL_H;
    offscreen = el;
  }

  if (offscreen) {
    const offCtx = offscreen.getContext("2d");
    if (offCtx) {
      paintBackdrop(offCtx);
      backdropCanvasCache.set(accent, offscreen);
      ctx.drawImage(offscreen, 0, 0, VIRTUAL_W, VIRTUAL_H);
      return;
    }
  }

  paintBackdrop(ctx);
}

// ============================================================================
// LAYOUT 1: TITLE SLAM (Full-Bleed Centered Cinema Keynote Opener / Finale)
// ============================================================================

function drawLayoutTitleSlam(
  ctx: CanvasRenderingContext2D,
  slide: VideoSlide,
  totalSlides: number,
  localTime: number,
  slideProgress: number,
  audioLevel: number
) {
  const cx = VIRTUAL_W / 2;
  const cy = VIRTUAL_H * 0.48;
  const enter = easeOutCubic(clamp(localTime / 0.75, 0, 1));
  ctx.save();

  // Subtle concentric precision rings behind typography
  [210, 320, 440, 560].forEach((r, idx) => {
    const pulse = r + Math.sin(localTime * 1.1 + idx) * 8 + audioLevel * (8 + idx * 3);
    ctx.beginPath();
    ctx.arc(cx, cy - 20, pulse, 0, Math.PI * 2);
    ctx.strokeStyle =
      idx === 1
        ? hexToRgba(slide.accentColor, 0.28)
        : `rgba(148, 163, 184, ${0.12 - idx * 0.022})`;
    ctx.lineWidth = idx === 1 ? 2 : 1;
    if (idx === 2) ctx.setLineDash([10, 14]);
    else ctx.setLineDash([]);
    ctx.stroke();
  });
  ctx.setLineDash([]);

  // Orbiting subtle light dot
  const orbA = localTime * 0.45 - Math.PI / 3;
  ctx.beginPath();
  ctx.arc(cx + Math.cos(orbA) * 320, cy - 20 + Math.sin(orbA) * 320, 6, 0, Math.PI * 2);
  ctx.fillStyle = slide.accentColor;
  ctx.fill();

  // Kicker
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = slide.accentColor;
  ctx.font = '600 20px "IBM Plex Mono", monospace';
  const indexTag = `${String(slide.index).padStart(2, "0")} / ${String(totalSlides).padStart(2, "0")}`;
  ctx.fillText(`${indexTag}   ·   ${slide.kicker}`, cx, 255 + (1 - enter) * 18);

  // Giant centered display headline
  ctx.fillStyle = "#FFFFFF";
  ctx.font = '700 84px "Plus Jakarta Sans", sans-serif';
  const headLines = wrapTextLines(ctx, slide.headline, 1480, 3);
  const startY = headLines.length === 1 ? 430 : headLines.length === 2 ? 385 : 350;
  headLines.forEach((line, i) => {
    const lineEase = easeOutCubic(clamp((localTime - i * 0.14) / 0.65, 0, 1));
    ctx.save();
    ctx.globalAlpha = lineEase;
    ctx.fillText(line, cx, startY + i * 98 + (1 - lineEase) * 28);
    ctx.restore();
  });

  // Animated copper horizon rule
  const ruleW = 140 * easeOutCubic(clamp((localTime - 0.35) / 0.6, 0, 1));
  const afterHeadY = startY + headLines.length * 98 + 8;
  ctx.fillStyle = slide.accentColor;
  roundRectPath(ctx, cx - ruleW / 2, afterHeadY, Math.max(2, ruleW), 4, 2);
  ctx.fill();

  // Subheadline
  const subEase = easeOutCubic(clamp((localTime - 0.4) / 0.6, 0, 1));
  ctx.save();
  ctx.globalAlpha = subEase;
  ctx.fillStyle = "#CBD5E1";
  ctx.font = '400 26px "DM Sans", sans-serif';
  const subLines = wrapTextLines(ctx, slide.subheadline, 1180, 2);
  subLines.forEach((line, i) => {
    ctx.fillText(line, cx, afterHeadY + 46 + i * 38);
  });
  ctx.restore();

  // Horizontal 3-item strip at bottom of stage
  const stripY = afterHeadY + 148;
  const items = slide.bullets.slice(0, 3);
  const colW = 460;
  const totalW = items.length * colW + (items.length - 1) * 28;
  const startX = cx - totalW / 2;

  items.forEach((b, idx) => {
    const bEase = easeOutCubic(clamp((localTime - 0.55 - idx * 0.18) / 0.55, 0, 1));
    const bx = startX + idx * (colW + 28);
    ctx.save();
    ctx.globalAlpha = bEase;
    roundRectPath(ctx, bx, stripY + (1 - bEase) * 18, colW, 74, 12);
    ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
    ctx.fill();
    ctx.strokeStyle = "rgba(148, 163, 184, 0.18)";
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = slide.accentColor;
    ctx.font = '600 14px "IBM Plex Mono", monospace';
    ctx.fillText(`0${idx + 1}`, bx + 20, stripY + 37 + (1 - bEase) * 18);

    ctx.fillStyle = "#E2E8F0";
    ctx.font = '500 18px "DM Sans", sans-serif';
    const bLine = wrapTextLines(ctx, b, colW - 76, 1)[0] ?? b;
    ctx.fillText(bLine, bx + 58, stripY + 37 + (1 - bEase) * 18);
    ctx.restore();
  });

  ctx.restore();
}

// ============================================================================
// LAYOUT 2: PULL-QUOTE MANIFESTO (Dramatic Documentary Statement Beat)
// ============================================================================

function drawLayoutPullQuote(
  ctx: CanvasRenderingContext2D,
  slide: VideoSlide,
  totalSlides: number,
  localTime: number,
  slideProgress: number
) {
  const leftX = 160;
  const enter = easeOutCubic(clamp(localTime / 0.7, 0, 1));

  ctx.save();

  // Accent vertical editorial rule on left margin (subtle architectural hairline)
  const barH = 380 * easeOutCubic(clamp(localTime / 0.9, 0, 1));
  ctx.fillStyle = slide.accentColor;
  roundRectPath(ctx, leftX - 44, 240, 4, Math.max(4, barH), 2);
  ctx.fill();

  // Kicker
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = slide.accentColor;
  ctx.font = '600 19px "IBM Plex Mono", monospace';
  ctx.fillText(
    `${String(slide.index).padStart(2, "0")} / ${String(totalSlides).padStart(2, "0")}   ·   ${slide.kicker}`,
    leftX,
    255
  );

  // Oversized dramatic manifesto headline
  ctx.fillStyle = "#FFFFFF";
  ctx.font = '700 88px "Plus Jakarta Sans", sans-serif';
  const lines = wrapTextLines(ctx, slide.headline, 1560, 3);
  let cy = 365;
  lines.forEach((line, idx) => {
    const lEase = easeOutCubic(clamp((localTime - idx * 0.16) / 0.6, 0, 1));
    ctx.save();
    ctx.globalAlpha = lEase;
    // Highlight wash behind last line for punchline emphasis
    if (idx === lines.length - 1) {
      const w = ctx.measureText(line).width * easeOutCubic(clamp((localTime - 0.55) / 0.65, 0, 1));
      ctx.fillStyle = hexToRgba(slide.accentColor, 0.22);
      roundRectPath(ctx, leftX - 10, cy - 72, Math.max(10, w + 20), 92, 10);
      ctx.fill();
    }
    ctx.fillStyle = "#FFFFFF";
    ctx.fillText(line, leftX, cy + (1 - lEase) * 24);
    ctx.restore();
    cy += 104;
  });

  // Subheadline
  ctx.save();
  ctx.globalAlpha = enter;
  ctx.fillStyle = "#94A3B8";
  ctx.font = '400 28px "DM Sans", sans-serif';
  const subLines = wrapTextLines(ctx, slide.subheadline, 1280, 2);
  subLines.forEach((line, i) => {
    ctx.fillText(line, leftX, cy + 28 + i * 42);
  });
  ctx.restore();

  // Clean horizontal proof strip
  const proofY = 780;
  slide.bullets.slice(0, 3).forEach((b, idx) => {
    const bEase = easeOutCubic(clamp((localTime - 0.55 - idx * 0.2) / 0.55, 0, 1));
    const bx = leftX + idx * 540;
    ctx.save();
    ctx.globalAlpha = bEase;
    ctx.fillStyle = slide.accentColor;
    ctx.font = '600 15px "IBM Plex Mono", monospace';
    ctx.fillText(`0${idx + 1}`, bx, proofY);
    ctx.fillStyle = "#E2E8F0";
    ctx.font = '500 20px "DM Sans", sans-serif';
    const bLines = wrapTextLines(ctx, b, 480, 2);
    bLines.forEach((bl, j) => ctx.fillText(bl, bx, proofY + 34 + j * 28));
    ctx.restore();
  });

  ctx.restore();
}

// ============================================================================
// LAYOUT 3: 50/50 SPLIT CONTRAST (Old World vs. Agentic Era Full Stage)
// ============================================================================

function drawLayoutSplitContrast(
  ctx: CanvasRenderingContext2D,
  slide: VideoSlide,
  totalSlides: number,
  localTime: number
) {
  const enter = easeOutCubic(clamp(localTime / 0.65, 0, 1));

  // Top Header Row
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = slide.accentColor;
  ctx.font = '600 18px "IBM Plex Mono", monospace';
  ctx.fillText(
    `${String(slide.index).padStart(2, "0")} / ${String(totalSlides).padStart(2, "0")}  ·  ${slide.kicker}`,
    112,
    182
  );

  ctx.fillStyle = "#FFFFFF";
  ctx.font = '700 54px "Plus Jakarta Sans", sans-serif';
  const headLine = wrapTextLines(ctx, slide.headline, 1690, 2);
  headLine.forEach((l, i) => ctx.fillText(l, 112, 246 + i * 64));

  const panelY = headLine.length > 1 ? 356 : 302;
  const panelH = 510;
  const panelW = 816;
  const leftX = 112;
  const rightX = 992;

  // LEFT PANEL: Muted Legacy Model
  ctx.save();
  ctx.globalAlpha = enter;
  roundRectPath(ctx, leftX, panelY, panelW, panelH, 20);
  ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
  ctx.fill();
  ctx.strokeStyle = "rgba(148, 163, 184, 0.16)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = "#94A3B8";
  ctx.font = '600 15px "IBM Plex Mono", monospace';
  ctx.fillText("OLD PARADIGM", leftX + 44, panelY + 56);

  ctx.fillStyle = "#E2E8F0";
  ctx.font = '700 34px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(slide.leftTitle ?? "Legacy Workflow", leftX + 44, panelY + 106);

  const leftItems = slide.leftPoints ?? [
    "Manual syntax & boilerplate",
    "Weeks of specs & meetings",
    "Fragile handoffs & bug loops",
    "High cost to launch & iterate",
  ];
  leftItems.slice(0, 4).forEach((item, idx) => {
    const iy = panelY + 170 + idx * 78;
    const itemEase = easeOutCubic(clamp((localTime - 0.2 - idx * 0.16) / 0.45, 0, 1));
    ctx.save();
    ctx.globalAlpha = itemEase;
    roundRectPath(ctx, leftX + 40, iy, panelW - 80, 58, 12);
    ctx.fillStyle = "rgba(30, 41, 59, 0.5)";
    ctx.fill();
    ctx.fillStyle = "#F87171";
    ctx.font = '700 20px "IBM Plex Mono", monospace';
    ctx.fillText("×", leftX + 62, iy + 36);
    ctx.fillStyle = "#94A3B8";
    ctx.font = '500 22px "DM Sans", sans-serif';
    ctx.fillText(item, leftX + 98, iy + 36);
    ctx.restore();
  });
  ctx.restore();

  // RIGHT PANEL: Illuminated Agentic Model
  ctx.save();
  ctx.globalAlpha = enter;
  roundRectPath(ctx, rightX, panelY, panelW, panelH, 20);
  const rightGrad = ctx.createLinearGradient(rightX, panelY, rightX + panelW, panelY + panelH);
  rightGrad.addColorStop(0, hexToRgba(slide.accentColor, 0.16));
  rightGrad.addColorStop(1, "rgba(15, 23, 42, 0.92)");
  ctx.fillStyle = rightGrad;
  ctx.fill();
  ctx.strokeStyle = hexToRgba(slide.accentColor, 0.72);
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = slide.accentColor;
  ctx.font = '600 15px "IBM Plex Mono", monospace';
  ctx.fillText("AGENTIC ERA", rightX + 44, panelY + 56);

  ctx.fillStyle = "#FFFFFF";
  ctx.font = '700 34px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(slide.rightTitle ?? "Autonomous Execution", rightX + 44, panelY + 106);

  const rightItems = slide.rightPoints ?? slide.bullets;
  rightItems.slice(0, 4).forEach((item, idx) => {
    const iy = panelY + 170 + idx * 78;
    const itemEase = easeOutCubic(clamp((localTime - 0.35 - idx * 0.18) / 0.5, 0, 1));
    ctx.save();
    ctx.globalAlpha = itemEase;
    roundRectPath(ctx, rightX + 40, iy + (1 - itemEase) * 12, panelW - 80, 58, 12);
    ctx.fillStyle = "#0B1120";
    ctx.fill();
    ctx.strokeStyle = hexToRgba(slide.accentColor, 0.45);
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = "#4ADE80";
    ctx.font = '700 19px "IBM Plex Mono", monospace';
    ctx.fillText("→", rightX + 62, iy + 36 + (1 - itemEase) * 12);
    ctx.fillStyle = "#F8FAFC";
    ctx.font = '600 22px "DM Sans", sans-serif';
    ctx.fillText(item, rightX + 98, iy + 36 + (1 - itemEase) * 12);
    ctx.restore();
  });
  ctx.restore();

  // Center VS medallion
  const midX = VIRTUAL_W / 2;
  const midY = panelY + panelH / 2;
  ctx.beginPath();
  ctx.arc(midX, midY, 34, 0, Math.PI * 2);
  ctx.fillStyle = "#070B14";
  ctx.fill();
  ctx.strokeStyle = slide.accentColor;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#FFFFFF";
  ctx.font = '700 18px "IBM Plex Mono", monospace';
  ctx.fillText("VS", midX, midY + 1);
}

// ============================================================================
// LAYOUT 4: THREE PILLARS SHOWCASE (3 Tall Architectural Cards Lighting Up)
// ============================================================================

function drawLayoutThreePillars(
  ctx: CanvasRenderingContext2D,
  slide: VideoSlide,
  totalSlides: number,
  localTime: number,
  slideProgress: number
) {
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = slide.accentColor;
  ctx.font = '600 18px "IBM Plex Mono", monospace';
  ctx.fillText(
    `${String(slide.index).padStart(2, "0")} / ${String(totalSlides).padStart(2, "0")}  ·  ${slide.kicker}`,
    112,
    185
  );

  ctx.fillStyle = "#FFFFFF";
  ctx.font = '700 58px "Plus Jakarta Sans", sans-serif';
  const headLines = wrapTextLines(ctx, slide.headline, 1680, 2);
  headLines.forEach((l, i) => ctx.fillText(l, 112, 255 + i * 68));

  ctx.fillStyle = "#94A3B8";
  ctx.font = '400 24px "DM Sans", sans-serif';
  ctx.fillText(
    wrapTextLines(ctx, slide.subheadline, 1400, 1)[0] ?? slide.subheadline,
    112,
    headLines.length > 1 ? 370 : 308
  );

  const cardTop = 415;
  const cardH = 425;
  const gap = 36;
  const cardW = (VIRTUAL_W - 224 - gap * 2) / 3;
  const activeCardIdx = Math.min(2, Math.floor(slideProgress * 3));

  slide.bullets.slice(0, 3).forEach((raw, idx) => {
    const parts = raw.split("—");
    const title = (parts[0] ?? raw).trim();
    const desc = (parts[1] ?? "Autonomous multi-agent execution at machine speed.").trim();
    const cx = 112 + idx * (cardW + gap);
    const enter = easeOutCubic(clamp((localTime - idx * 0.22) / 0.6, 0, 1));
    const isSpotlight = idx === activeCardIdx;

    ctx.save();
    ctx.globalAlpha = enter;
    const lift = isSpotlight ? -10 : 0;
    roundRectPath(ctx, cx, cardTop + (1 - enter) * 28 + lift, cardW, cardH, 20);
    ctx.fillStyle = isSpotlight ? "#121C32" : "#0D1426";
    ctx.fill();
    ctx.strokeStyle = isSpotlight
      ? slide.accentColor
      : "rgba(148, 163, 184, 0.18)";
    ctx.lineWidth = isSpotlight ? 2.5 : 1.5;
    ctx.stroke();

    // Big architectural index
    ctx.fillStyle = isSpotlight ? slide.accentColor : "rgba(148, 163, 184, 0.35)";
    ctx.font = '700 58px "IBM Plex Mono", monospace';
    ctx.fillText(`0${idx + 1}`, cx + 38, cardTop + 92 + (1 - enter) * 28 + lift);

    // Card Title
    ctx.fillStyle = "#FFFFFF";
    ctx.font = '700 32px "Plus Jakarta Sans", sans-serif';
    const tLines = wrapTextLines(ctx, title, cardW - 76, 2);
    tLines.forEach((tl, ti) => {
      ctx.fillText(tl, cx + 38, cardTop + 168 + ti * 42 + (1 - enter) * 28 + lift);
    });

    // Card Description
    ctx.fillStyle = "#94A3B8";
    ctx.font = '400 22px "DM Sans", sans-serif';
    const dLines = wrapTextLines(ctx, desc, cardW - 76, 4);
    dLines.forEach((dl, di) => {
      ctx.fillText(dl, cx + 38, cardTop + 260 + di * 34 + (1 - enter) * 28 + lift);
    });

    // Animated bottom accent bar
    const barProgress = isSpotlight
      ? clamp((slideProgress * 3 - idx), 0.15, 1)
      : idx < activeCardIdx
        ? 1
        : 0.12;
    roundRectPath(ctx, cx + 38, cardTop + cardH - 36 + (1 - enter) * 28 + lift, cardW - 76, 5, 3);
    ctx.fillStyle = "rgba(148, 163, 184, 0.16)";
    ctx.fill();
    roundRectPath(
      ctx,
      cx + 38,
      cardTop + cardH - 36 + (1 - enter) * 28 + lift,
      (cardW - 76) * barProgress,
      5,
      3
    );
    ctx.fillStyle = slide.accentColor;
    ctx.fill();

    ctx.restore();
  });
}

// ============================================================================
// LAYOUT 5: LIVE BROWSER SHOWCASE (Animated Interactive SaaS Web Build)
// ============================================================================

function drawLayoutBrowserShowcase(
  ctx: CanvasRenderingContext2D,
  slide: VideoSlide,
  totalSlides: number,
  localTime: number
) {
  const enter = easeOutCubic(clamp(localTime / 0.65, 0, 1));

  // Left Compact Editorial Column (x: 112..720)
  ctx.save();
  ctx.globalAlpha = enter;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = slide.accentColor;
  ctx.font = '600 17px "IBM Plex Mono", monospace';
  ctx.fillText(
    `${String(slide.index).padStart(2, "0")} / ${String(totalSlides).padStart(2, "0")} · ${slide.kicker}`,
    112,
    210
  );

  ctx.fillStyle = "#FFFFFF";
  ctx.font = '700 52px "Plus Jakarta Sans", sans-serif';
  const hLines = wrapTextLines(ctx, slide.headline, 580, 3);
  let y = 278;
  hLines.forEach((l) => {
    ctx.fillText(l, 112, y);
    y += 64;
  });

  ctx.fillStyle = "#94A3B8";
  ctx.font = '400 22px "DM Sans", sans-serif';
  const sLines = wrapTextLines(ctx, slide.subheadline, 580, 4);
  y += 14;
  sLines.forEach((l) => {
    ctx.fillText(l, 112, y);
    y += 34;
  });

  y += 30;
  slide.bullets.slice(0, 3).forEach((b, idx) => {
    const bEase = easeOutCubic(clamp((localTime - 0.3 - idx * 0.22) / 0.5, 0, 1));
    ctx.save();
    ctx.globalAlpha = enter * bEase;
    ctx.fillStyle = slide.accentColor;
    ctx.font = '600 15px "IBM Plex Mono", monospace';
    ctx.fillText(`0${idx + 1}`, 112, y);
    ctx.fillStyle = "#E2E8F0";
    ctx.font = '500 20px "DM Sans", sans-serif';
    const bLines = wrapTextLines(ctx, b, 530, 2);
    bLines.forEach((bl, j) => ctx.fillText(bl, 154, y + j * 28));
    y += bLines.length > 1 ? 74 : 52;
    ctx.restore();
  });
  ctx.restore();

  // Right Wide Cinema Browser Frame (x: 750..1808, y: 158..850)
  const bx = 750;
  const by = 158;
  const bw = 1058;
  const bh = 690;

  ctx.save();
  ctx.globalAlpha = enter;
  roundRectPath(ctx, bx, by, bw, bh, 20);
  ctx.fillStyle = "#0F172A";
  ctx.fill();
  ctx.strokeStyle = hexToRgba(slide.accentColor, 0.55);
  ctx.lineWidth = 2;
  ctx.stroke();

  // Top browser chrome
  roundRectPath(ctx, bx, by, bw, 52, 20);
  ctx.fillStyle = "#1E293B";
  ctx.fill();
  ctx.fillRect(bx, by + 30, bw, 22);

  // URL Bar
  roundRectPath(ctx, bx + 28, by + 11, 560, 30, 8);
  ctx.fillStyle = "#0B1120";
  ctx.fill();
  ctx.fillStyle = "#CBD5E1";
  ctx.font = '500 14px "IBM Plex Mono", monospace';
  ctx.fillText("https://yourbrand.com  ·  Deployed Live", bx + 44, by + 31);

  ctx.textAlign = "right";
  ctx.fillStyle = "#4ADE80";
  ctx.font = '600 14px "IBM Plex Mono", monospace';
  ctx.fillText("PRODUCTION BUILD · 0 PLUGINS", bx + bw - 28, by + 31);
  ctx.textAlign = "left";

  // Simulated Hero Headline Split-Test inside Browser
  const splitSwapped = Math.floor(localTime / 6) % 2 === 1;
  roundRectPath(ctx, bx + 32, by + 76, bw - 64, 152, 14);
  ctx.fillStyle = "#0B1120";
  ctx.fill();
  ctx.strokeStyle = "rgba(148, 163, 184, 0.16)";
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = slide.accentColor;
  ctx.font = '600 13px "IBM Plex Mono", monospace';
  ctx.fillText(
    splitSwapped ? "LIVE SPLIT TEST · VARIANT B ACTIVE" : "LIVE HERO · VARIANT A",
    bx + 58,
    by + 112
  );
  ctx.fillStyle = "#FFFFFF";
  ctx.font = '700 30px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    splitSwapped
      ? "Ship Your Product in 10 Minutes — Zero Code Required"
      : "Launch High-Converting Pages at Conversation Speed",
    bx + 58,
    by + 156
  );
  ctx.fillStyle = "#94A3B8";
  ctx.font = '400 17px "DM Sans", sans-serif';
  ctx.fillText(
    "Responsive layout · Lead capture · Seamless checkout · Updated without breaking a pixel",
    bx + 58,
    by + 194
  );

  // Middle Row: Interactive ROI Calculator + Pricing Tiers
  const midY = by + 250;
  const calcW = 540;
  const midH = 290;

  // Interactive ROI Calculator Card
  roundRectPath(ctx, bx + 32, midY, calcW, midH, 14);
  ctx.fillStyle = "#0B1120";
  ctx.fill();
  ctx.strokeStyle = hexToRgba(slide.accentColor, 0.45);
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = "#CBD5E1";
  ctx.font = '600 14px "IBM Plex Mono", monospace';
  ctx.fillText("INTERACTIVE ROI CALCULATOR", bx + 56, midY + 38);

  const sliderPos = 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(localTime * 1.1));
  const monthlySaved = Math.round(2500 + sliderPos * 14500);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = '700 44px "IBM Plex Mono", monospace';
  ctx.fillText(`$${monthlySaved.toLocaleString()}/mo`, bx + 56, midY + 104);
  ctx.fillStyle = "#4ADE80";
  ctx.font = '500 16px "DM Sans", sans-serif';
  ctx.fillText("Estimated agency & SaaS savings", bx + 56, midY + 134);

  // Animated slider track
  const slX = bx + 56;
  const slW = calcW - 112;
  const slY = midY + 188;
  roundRectPath(ctx, slX, slY, slW, 12, 6);
  ctx.fillStyle = "#1E293B";
  ctx.fill();
  roundRectPath(ctx, slX, slY, slW * sliderPos, 12, 6);
  ctx.fillStyle = slide.accentColor;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(slX + slW * sliderPos, slY + 6, 13, 0, Math.PI * 2);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();
  ctx.strokeStyle = slide.accentColor;
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = "#94A3B8";
  ctx.font = '400 15px "DM Sans", sans-serif';
  ctx.fillText("Live interactive component generated in native code", bx + 56, midY + 252);

  // Right Card: Pricing Tiers + Instant Checkout
  const priceX = bx + 32 + calcW + 24;
  const priceW = bw - 88 - calcW;
  roundRectPath(ctx, priceX, midY, priceW, midH, 14);
  ctx.fillStyle = "#0B1120";
  ctx.fill();
  ctx.strokeStyle = "rgba(148, 163, 184, 0.2)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = "#CBD5E1";
  ctx.font = '600 14px "IBM Plex Mono", monospace';
  ctx.fillText("PRICING & CHECKOUT", priceX + 26, midY + 38);

  const tiers = [
    { name: "Starter", price: "$0/mo", active: false },
    { name: "Growth Pro", price: "$49/mo", active: true },
    { name: "Scale Team", price: "$149/mo", active: false },
  ];
  tiers.forEach((tier, i) => {
    const ty = midY + 62 + i * 70;
    roundRectPath(ctx, priceX + 24, ty, priceW - 48, 56, 10);
    ctx.fillStyle = tier.active ? hexToRgba(slide.accentColor, 0.2) : "#111A2E";
    ctx.fill();
    ctx.strokeStyle = tier.active ? slide.accentColor : "rgba(148, 163, 184, 0.14)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = "#F8FAFC";
    ctx.font = '600 17px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(tier.name, priceX + 42, ty + 34);
    ctx.textAlign = "right";
    ctx.fillStyle = tier.active ? "#FFFFFF" : "#94A3B8";
    ctx.font = '700 17px "IBM Plex Mono", monospace';
    ctx.fillText(tier.price, priceX + priceW - 42, ty + 34);
    ctx.textAlign = "left";
  });

  // Conversational Prompt Input Bar at Bottom of Browser
  const promptY = by + bh - 86;
  roundRectPath(ctx, bx + 32, promptY, bw - 64, 58, 12);
  ctx.fillStyle = "#070B14";
  ctx.fill();
  ctx.strokeStyle = hexToRgba(slide.accentColor, 0.7);
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = "#F8FAFC";
  ctx.font = '500 18px "DM Sans", sans-serif';
  ctx.fillText(
    "“Add an interactive ROI calculator & test a bolder headline”",
    bx + 56,
    promptY + 35
  );
  ctx.textAlign = "right";
  ctx.fillStyle = "#4ADE80";
  ctx.font = '600 14px "IBM Plex Mono", monospace';
  ctx.fillText("LIVE UPDATED · 2.4s", bx + bw - 56, promptY + 35);
  ctx.textAlign = "left";

  ctx.restore();
}

// ============================================================================
// LAYOUT 6: CENTER-STAGE MULTI-AGENT ORCHESTRA
// ============================================================================

function drawLayoutAgentOrchestra(
  ctx: CanvasRenderingContext2D,
  slide: VideoSlide,
  totalSlides: number,
  localTime: number,
  audioLevel: number
) {
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = slide.accentColor;
  ctx.font = '600 18px "IBM Plex Mono", monospace';
  ctx.fillText(
    `${String(slide.index).padStart(2, "0")} / ${String(totalSlides).padStart(2, "0")}  ·  ${slide.kicker}`,
    112,
    176
  );

  ctx.fillStyle = "#FFFFFF";
  ctx.font = '700 54px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    wrapTextLines(ctx, slide.headline, 1680, 1)[0] ?? slide.headline,
    112,
    240
  );

  const stageX = 112;
  const stageY = 282;
  const stageW = VIRTUAL_W - 224;
  const stageH = 560;
  const cx = stageX + stageW / 2;
  const cy = stageY + stageH / 2;

  roundRectPath(ctx, stageX, stageY, stageW, stageH, 24);
  ctx.fillStyle = "rgba(13, 20, 38, 0.86)";
  ctx.fill();
  ctx.strokeStyle = "rgba(148, 163, 184, 0.16)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const agents = [
    { x: stageX + 245, y: stageY + 148, tag: "AGENT 01", title: "Auth & Billing", sub: "User logins · Stripe · Subscriptions" },
    { x: stageX + stageW - 245, y: stageY + 148, tag: "AGENT 02", title: "Database & APIs", sub: "Schemas · Live endpoints · Logic" },
    { x: stageX + 245, y: stageY + stageH - 148, tag: "AGENT 03", title: "Silicon Valley UI", sub: "Responsive design · Smooth flows" },
    { x: stageX + stageW - 245, y: stageY + stageH - 148, tag: "AGENT 04", title: "QA & Live Deploy", sub: "Self-healing tests · Instant URL" },
  ];

  // Animated flowing data lines into central Production App Core
  agents.forEach((ag, idx) => {
    ctx.beginPath();
    ctx.moveTo(ag.x, ag.y);
    ctx.lineTo(cx, cy);
    ctx.strokeStyle = hexToRgba(slide.accentColor, 0.35);
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Two luminous packets streaming along each connection
    for (let k = 0; k < 2; k++) {
      const p = (localTime * 0.65 + idx * 0.25 + k * 0.5) % 1;
      const px = ag.x + (cx - ag.x) * p;
      const py = ag.y + (cy - ag.y) * p;
      ctx.beginPath();
      ctx.arc(px, py, 6, 0, Math.PI * 2);
      ctx.fillStyle = slide.accentColor;
      ctx.fill();
    }
  });

  // Draw 4 Agent Cards
  agents.forEach((ag, idx) => {
    const enter = easeOutCubic(clamp((localTime - idx * 0.16) / 0.55, 0, 1));
    ctx.save();
    ctx.globalAlpha = enter;
    roundRectPath(ctx, ag.x - 190, ag.y - 68, 380, 136, 16);
    ctx.fillStyle = "#0B1120";
    ctx.fill();
    ctx.strokeStyle = hexToRgba(slide.accentColor, 0.55);
    ctx.lineWidth = 1.75;
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = slide.accentColor;
    ctx.font = '600 13px "IBM Plex Mono", monospace';
    ctx.fillText(ag.tag, ag.x - 162, ag.y - 28);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(ag.title, ag.x - 162, ag.y + 8);

    ctx.fillStyle = "#94A3B8";
    ctx.font = '400 17px "DM Sans", sans-serif';
    ctx.fillText(ag.sub, ag.x - 162, ag.y + 40);
    ctx.restore();
  });

  // Central Production Core
  ctx.beginPath();
  ctx.arc(cx, cy, 118 + audioLevel * 8, 0, Math.PI * 2);
  ctx.fillStyle = hexToRgba(slide.accentColor, 0.14);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy, 94, 0, Math.PI * 2);
  ctx.fillStyle = "#070B14";
  ctx.fill();
  ctx.strokeStyle = slide.accentColor;
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#FFFFFF";
  ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText("LIVE SAAS", cx, cy - 12);
  ctx.fillStyle = "#4ADE80";
  ctx.font = '600 15px "IBM Plex Mono", monospace';
  ctx.fillText(slide.statValue || "SHIPPED", cx, cy + 18);
}

// ============================================================================
// LAYOUT 7: LEVERAGE DASHBOARD (10 Messy Apps -> 1 Owned Internal Tool)
// ============================================================================

function drawLayoutLeverageDashboard(
  ctx: CanvasRenderingContext2D,
  slide: VideoSlide,
  totalSlides: number,
  localTime: number
) {
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = slide.accentColor;
  ctx.font = '600 18px "IBM Plex Mono", monospace';
  ctx.fillText(
    `${String(slide.index).padStart(2, "0")} / ${String(totalSlides).padStart(2, "0")}  ·  ${slide.kicker}`,
    112,
    178
  );

  ctx.fillStyle = "#FFFFFF";
  ctx.font = '700 54px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    wrapTextLines(ctx, slide.headline, 1680, 1)[0] ?? slide.headline,
    112,
    242
  );

  // Left: 6 Disconnected Legacy Subscriptions collapsing
  const oldApps = [
    "Manual Spreadsheets",
    "Disconnected CRM ($240/mo)",
    "Support Inbox ($180/mo)",
    "Onboarding Docs ($95/mo)",
    "Reporting BI ($320/mo)",
    "Zapier Glue ($150/mo)",
  ];
  const leftX = 112;
  const rightX = 680;
  const dashW = 1128;
  const dashY = 290;
  const dashH = 550;

  oldApps.forEach((app, i) => {
    const ay = dashY + 24 + i * 84;
    roundRectPath(ctx, leftX, ay, 420, 62, 12);
    ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
    ctx.fill();
    ctx.strokeStyle = "rgba(239, 68, 68, 0.35)";
    ctx.lineWidth = 1.25;
    ctx.stroke();

    ctx.fillStyle = "#94A3B8";
    ctx.font = '500 18px "DM Sans", sans-serif';
    ctx.fillText(app, leftX + 24, ay + 38);

    // Animated merge flow line into Unified Dashboard
    ctx.beginPath();
    ctx.moveTo(leftX + 420, ay + 31);
    ctx.bezierCurveTo(
      leftX + 510,
      ay + 31,
      rightX - 90,
      dashY + dashH / 2,
      rightX,
      dashY + dashH / 2
    );
    ctx.strokeStyle = hexToRgba(slide.accentColor, 0.32);
    ctx.lineWidth = 2;
    ctx.stroke();

    const p = (localTime * 0.55 + i * 0.17) % 1;
    const bx = leftX + 420 + (rightX - (leftX + 420)) * p;
    const by = ay + 31 + (dashY + dashH / 2 - (ay + 31)) * easeInOutCubic(p);
    ctx.beginPath();
    ctx.arc(bx, by, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = slide.accentColor;
    ctx.fill();
  });

  // Right: Unified Owned Internal Dashboard
  roundRectPath(ctx, rightX, dashY, dashW, dashH, 20);
  ctx.fillStyle = "#0F172A";
  ctx.fill();
  ctx.strokeStyle = hexToRgba(slide.accentColor, 0.7);
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = slide.accentColor;
  ctx.font = '600 14px "IBM Plex Mono", monospace';
  ctx.fillText("UNIFIED INTERNAL COMMAND DASHBOARD · 100% OWNED", rightX + 36, dashY + 46);

  ctx.fillStyle = "#FFFFFF";
  ctx.font = '700 30px "Plus Jakarta Sans", sans-serif';
  ctx.fillText("Zero Recurring Per-Seat SaaS Taxes", rightX + 36, dashY + 88);

  // 3 KPI tiles inside dashboard
  const kpis = [
    { label: "Live Sales Sync", val: "$148,920", delta: "Automated" },
    { label: "Client Onboarding", val: "100% Auto", delta: "0 Manual Steps" },
    { label: "SaaS Seat Tax", val: "$0 / mo", delta: "Owned Outright" },
  ];
  const kpiW = (dashW - 104) / 3;
  kpis.forEach((k, idx) => {
    const kx = rightX + 36 + idx * (kpiW + 16);
    const ky = dashY + 122;
    roundRectPath(ctx, kx, ky, kpiW, 134, 14);
    ctx.fillStyle = "#0B1120";
    ctx.fill();
    ctx.strokeStyle = idx === 2 ? hexToRgba(slide.accentColor, 0.7) : "rgba(148, 163, 184, 0.18)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = "#94A3B8";
    ctx.font = '500 15px "DM Sans", sans-serif';
    ctx.fillText(k.label, kx + 22, ky + 36);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = '700 32px "IBM Plex Mono", monospace';
    ctx.fillText(k.val, kx + 22, ky + 84);
    ctx.fillStyle = "#4ADE80";
    ctx.font = '600 13px "IBM Plex Mono", monospace';
    ctx.fillText(k.delta, kx + 22, ky + 114);
  });

  // Animated Live Revenue & Workflow Bar Chart at bottom of dashboard
  const chartX = rightX + 36;
  const chartY = dashY + 286;
  const chartW = dashW - 72;
  const chartH = 228;
  roundRectPath(ctx, chartX, chartY, chartW, chartH, 14);
  ctx.fillStyle = "#0B1120";
  ctx.fill();
  ctx.strokeStyle = "rgba(148, 163, 184, 0.14)";
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = "#CBD5E1";
  ctx.font = '600 14px "IBM Plex Mono", monospace';
  ctx.fillText("AUTOMATED WORKFLOW THROUGHPUT", chartX + 24, chartY + 34);

  const barCount = 16;
  const barGap = 14;
  const bw = (chartW - 48 - barGap * (barCount - 1)) / barCount;
  for (let i = 0; i < barCount; i++) {
    const base = 0.28 + (i / barCount) * 0.62;
    const wave = 0.08 * Math.sin(localTime * 2.1 + i * 0.6);
    const grow = easeOutCubic(clamp((localTime - i * 0.05) / 0.8, 0.1, 1));
    const bh = clamp((base + wave) * grow, 0.1, 0.96) * 145;
    const bx = chartX + 24 + i * (bw + barGap);
    const by = chartY + chartH - 24 - bh;
    roundRectPath(ctx, bx, by, bw, bh, 6);
    ctx.fillStyle = i >= barCount - 4 ? slide.accentColor : "rgba(148, 163, 184, 0.32)";
    ctx.fill();
  }
}

// ============================================================================
// LAYOUT 8: ROSERAM.COM /WORKSPACE COMMAND CENTER SPOTLIGHT
// ============================================================================

function drawLayoutWorkspaceCommand(
  ctx: CanvasRenderingContext2D,
  slide: VideoSlide,
  totalSlides: number,
  localTime: number,
  audioLevel: number
) {
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = slide.accentColor;
  ctx.font = '600 18px "IBM Plex Mono", monospace';
  ctx.fillText(
    `${String(slide.index).padStart(2, "0")} / ${String(totalSlides).padStart(2, "0")}   ·   ${slide.kicker}`,
    VIRTUAL_W / 2,
    175
  );

  ctx.fillStyle = "#FFFFFF";
  ctx.font = '700 58px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    wrapTextLines(ctx, slide.headline, 1600, 1)[0] ?? slide.headline,
    VIRTUAL_W / 2,
    244
  );

  // Full-Width Browser IDE Command Center
  const wx = 148;
  const wy = 286;
  const ww = VIRTUAL_W - 296;
  const wh = 556;

  roundRectPath(ctx, wx, wy, ww, wh, 22);
  ctx.fillStyle = "#0B1120";
  ctx.fill();
  ctx.strokeStyle = hexToRgba(slide.accentColor, 0.72);
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Top Chrome
  roundRectPath(ctx, wx, wy, ww, 56, 22);
  ctx.fillStyle = "#162036";
  ctx.fill();
  ctx.fillRect(wx, wy + 34, ww, 22);

  ctx.textAlign = "left";
  ctx.fillStyle = "#FFFFFF";
  ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText("Roseram.com /workspace", wx + 32, wy + 35);

  ctx.textAlign = "right";
  ctx.fillStyle = "#4ADE80";
  ctx.font = '600 14px "IBM Plex Mono", monospace';
  ctx.fillText("START FREE · ONE-CLICK DEPLOY", wx + ww - 32, wy + 35);
  ctx.textAlign = "left";

  // 3 Columns inside Workspace: Prompt | Agents | Live Preview
  const innerY = wy + 80;
  const innerH = wh - 108;
  const c1W = 460;
  const c2W = 480;
  const c3W = ww - 96 - c1W - c2W;

  // Col 1: Plain-English Intent
  roundRectPath(ctx, wx + 28, innerY, c1W, innerH, 14);
  ctx.fillStyle = "#0F172A";
  ctx.fill();
  ctx.strokeStyle = "rgba(148, 163, 184, 0.16)";
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = slide.accentColor;
  ctx.font = '600 13px "IBM Plex Mono", monospace';
  ctx.fillText("01 · PLAIN-ENGLISH INTENT", wx + 52, innerY + 38);
  ctx.fillStyle = "#F8FAFC";
  ctx.font = '500 22px "DM Sans", sans-serif';
  const promptLines = wrapTextLines(
    ctx,
    "“Build a modern subscription SaaS with client onboarding, Stripe billing, and a live analytics dashboard.”",
    c1W - 48,
    5
  );
  promptLines.forEach((l, i) => ctx.fillText(l, wx + 52, innerY + 92 + i * 36));

  roundRectPath(ctx, wx + 52, innerY + innerH - 74, c1W - 48, 48, 10);
  ctx.fillStyle = slide.accentColor;
  ctx.fill();
  ctx.textAlign = "center";
  ctx.fillStyle = "#FFFFFF";
  ctx.font = '700 17px "Plus Jakarta Sans", sans-serif';
  ctx.fillText("Execute Objective →", wx + 28 + c1W / 2, innerY + innerH - 44);
  ctx.textAlign = "left";

  // Col 2: Live Multi-Agent Orchestration
  const c2X = wx + 48 + c1W;
  roundRectPath(ctx, c2X, innerY, c2W, innerH, 14);
  ctx.fillStyle = "#0F172A";
  ctx.fill();
  ctx.strokeStyle = "rgba(148, 163, 184, 0.16)";
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = "#CBD5E1";
  ctx.font = '600 13px "IBM Plex Mono", monospace';
  ctx.fillText("02 · MULTI-AGENT ORCHESTRATION", c2X + 24, innerY + 38);

  const tasks = [
    "Architecting modular database & APIs",
    "Building responsive UI & billing flows",
    "Running automated QA & security scan",
    "Deploying production edge build",
  ];
  const doneIdx = Math.floor(localTime * 0.9) % 5;
  tasks.forEach((task, i) => {
    const ty = innerY + 72 + i * 86;
    const isDone = i <= doneIdx;
    roundRectPath(ctx, c2X + 22, ty, c2W - 44, 66, 12);
    ctx.fillStyle = isDone ? hexToRgba(slide.accentColor, 0.14) : "#0B1120";
    ctx.fill();
    ctx.strokeStyle = isDone ? hexToRgba(slide.accentColor, 0.65) : "rgba(148, 163, 184, 0.14)";
    ctx.lineWidth = 1.25;
    ctx.stroke();

    ctx.fillStyle = isDone ? "#4ADE80" : "#64748B";
    ctx.font = '700 15px "IBM Plex Mono", monospace';
    ctx.fillText(isDone ? "DONE" : "WAIT", c2X + 40, ty + 39);
    ctx.fillStyle = isDone ? "#FFFFFF" : "#94A3B8";
    ctx.font = '500 17px "DM Sans", sans-serif';
    ctx.fillText(task, c2X + 104, ty + 39);
  });

  // Col 3: Instant Live Deployed Preview
  const c3X = c2X + c2W + 20;
  roundRectPath(ctx, c3X, innerY, c3W, innerH, 14);
  ctx.fillStyle = "#0F172A";
  ctx.fill();
  ctx.strokeStyle = hexToRgba("#4ADE80", 0.45);
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = "#4ADE80";
  ctx.font = '600 13px "IBM Plex Mono", monospace';
  ctx.fillText("03 · LIVE PRODUCTION URL", c3X + 24, innerY + 38);

  // Live pulse ring inside preview
  const pcx = c3X + c3W / 2;
  const pcy = innerY + innerH / 2 + 10;
  ctx.beginPath();
  ctx.arc(pcx, pcy, 96 + audioLevel * 10, 0, Math.PI * 2);
  ctx.strokeStyle = hexToRgba("#4ADE80", 0.35);
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = "#FFFFFF";
  ctx.font = '700 38px "Plus Jakarta Sans", sans-serif';
  ctx.fillText("LIVE", pcx, pcy - 6);
  ctx.fillStyle = "#94A3B8";
  ctx.font = '500 15px "IBM Plex Mono", monospace';
  ctx.fillText("roseram.com/workspace", pcx, pcy + 30);
  ctx.textAlign = "left";
}

// ============================================================================
// LAYOUT 9: STAT HERO & EDITORIAL SPLIT (Fallback Vector Diagrams)
// ============================================================================

function drawLayoutEditorialSplit(
  ctx: CanvasRenderingContext2D,
  slide: VideoSlide,
  totalSlides: number,
  localTime: number,
  slideProgress: number,
  audioLevel: number,
  isStatHero: boolean
) {
  const enter = easeOutCubic(clamp(localTime / 0.65, 0, 1));
  const leftX = 112;
  const colW = 820;

  ctx.save();
  ctx.globalAlpha = enter;
  ctx.translate(0, (1 - enter) * 20);

  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = slide.accentColor;
  ctx.font = '600 18px "IBM Plex Mono", monospace';
  ctx.fillText(
    `${String(slide.index).padStart(2, "0")} / ${String(totalSlides).padStart(2, "0")}  ·  ${slide.kicker}`,
    leftX,
    206
  );

  let cursorY = 278;

  if (isStatHero && slide.statValue) {
    ctx.fillStyle = "#FFFFFF";
    ctx.font = '700 118px "IBM Plex Mono", monospace';
    ctx.fillText(slide.statValue, leftX, 344);
    ctx.fillStyle = slide.accentColor;
    ctx.font = '600 22px "DM Sans", sans-serif';
    ctx.fillText(slide.statLabel, leftX, 390);
    cursorY = 468;
  }

  ctx.fillStyle = "#FFFFFF";
  ctx.font = isStatHero
    ? '700 46px "Plus Jakarta Sans", sans-serif'
    : '700 60px "Plus Jakarta Sans", sans-serif';
  const hLines = wrapTextLines(ctx, slide.headline, colW, 3);
  for (const l of hLines) {
    ctx.fillText(l, leftX, cursorY);
    cursorY += isStatHero ? 58 : 72;
  }

  cursorY += 12;
  ctx.fillStyle = "#94A3B8";
  ctx.font = '400 24px "DM Sans", sans-serif';
  const sLines = wrapTextLines(ctx, slide.subheadline, colW, 3);
  for (const l of sLines) {
    ctx.fillText(l, leftX, cursorY);
    cursorY += 36;
  }

  cursorY += 28;
  slide.bullets.slice(0, 3).forEach((b, idx) => {
    const bEase = easeOutCubic(clamp((localTime - 0.25 - idx * 0.2) / 0.5, 0, 1));
    ctx.save();
    ctx.globalAlpha = enter * bEase;
    ctx.fillStyle = slide.accentColor;
    ctx.font = '600 16px "IBM Plex Mono", monospace';
    ctx.fillText(`0${idx + 1}`, leftX, cursorY);
    ctx.fillStyle = "#E2E8F0";
    ctx.font = '500 22px "DM Sans", sans-serif';
    const bLines = wrapTextLines(ctx, b, colW - 50, 2);
    bLines.forEach((bl, j) => ctx.fillText(bl, leftX + 46, cursorY + j * 30));
    cursorY += bLines.length > 1 ? 72 : 50;
    ctx.restore();
  });
  ctx.restore();

  // Right Vector Diagram Panel
  drawSecondaryVectorStage(
    ctx,
    slide.visualType,
    slide.accentColor,
    localTime,
    slideProgress,
    audioLevel,
    enter
  );
}

// ============================================================================
// LAYOUT 10: NEXT EPISODE CLOSING SLATE
// ============================================================================

function drawLayoutNextEpisode(
  ctx: CanvasRenderingContext2D,
  slide: VideoSlide,
  totalSlides: number,
  localTime: number
) {
  const enter = easeOutCubic(clamp(localTime / 0.7, 0, 1));
  ctx.save();
  ctx.globalAlpha = enter;

  // Dramatic wide card
  const cx = 148;
  const cy = 200;
  const cw = VIRTUAL_W - 296;
  const ch = 640;

  roundRectPath(ctx, cx, cy, cw, ch, 26);
  const grad = ctx.createLinearGradient(cx, cy, cx + cw, cy + ch);
  grad.addColorStop(0, "#111A2E");
  grad.addColorStop(1, "#090E1A");
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = hexToRgba(slide.accentColor, 0.7);
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = slide.accentColor;
  ctx.font = '600 18px "IBM Plex Mono", monospace';
  ctx.fillText(
    `${String(slide.index).padStart(2, "0")} / ${String(totalSlides).padStart(2, "0")}  ·  ${slide.kicker}`,
    cx + 76,
    cy + 90
  );

  ctx.fillStyle = "#FFFFFF";
  ctx.font = '700 68px "Plus Jakarta Sans", sans-serif';
  const hLines = wrapTextLines(ctx, slide.headline, cw - 152, 2);
  hLines.forEach((l, i) => ctx.fillText(l, cx + 76, cy + 178 + i * 82));

  ctx.fillStyle = "#94A3B8";
  ctx.font = '400 26px "DM Sans", sans-serif';
  const sLines = wrapTextLines(ctx, slide.subheadline, cw - 240, 2);
  sLines.forEach((l, i) => ctx.fillText(l, cx + 76, cy + 358 + i * 40));

  // Bottom action strip
  const stripY = cy + ch - 148;
  ctx.strokeStyle = "rgba(148, 163, 184, 0.16)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx + 76, stripY - 24);
  ctx.lineTo(cx + cw - 76, stripY - 24);
  ctx.stroke();

  slide.bullets.slice(0, 3).forEach((b, idx) => {
    const bx = cx + 76 + idx * 490;
    ctx.fillStyle = slide.accentColor;
    ctx.font = '600 14px "IBM Plex Mono", monospace';
    ctx.fillText(`0${idx + 1}`, bx, stripY + 18);
    ctx.fillStyle = "#E2E8F0";
    ctx.font = '500 19px "DM Sans", sans-serif';
    const bLines = wrapTextLines(ctx, b, 440, 2);
    bLines.forEach((bl, j) => ctx.fillText(bl, bx, stripY + 50 + j * 28));
  });

  ctx.restore();
}

// ============================================================================
// Bespoke Vector Diagrams for Editorial Split / Stat Hero Stages
// ============================================================================

function drawSecondaryVectorStage(
  ctx: CanvasRenderingContext2D,
  visualType: SlideVisualType,
  accent: string,
  t: number,
  progress: number,
  audioLevel: number,
  enterEase: number
) {
  const sx = 1016;
  const sy = 158;
  const sw = 792;
  const sh = 668;

  ctx.save();
  ctx.globalAlpha = enterEase;
  roundRectPath(ctx, sx, sy, sw, sh, 24);
  ctx.fillStyle = "#0F172A";
  ctx.fill();
  ctx.strokeStyle = "rgba(148, 163, 184, 0.18)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  if (visualType === "timeline-40yr") {
    const cy = sy + sh * 0.54;
    const startX = sx + 68;
    const endX = sx + sw - 68;
    const span = endX - startX;

    ctx.strokeStyle = "rgba(148, 163, 184, 0.28)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(startX, cy);
    ctx.lineTo(endX, cy);
    ctx.stroke();

    const activeEnd = startX + span * easeOutCubic(clamp(t / 2.4, 0.25, 0.94));
    ctx.strokeStyle = accent;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(startX, cy);
    ctx.lineTo(activeEnd, cy);
    ctx.stroke();

    const years = [
      { year: "1998", note: "Manual Servers", x: startX + span * 0.05 },
      { year: "2008", note: "Heavy Frameworks", x: startX + span * 0.34 },
      { year: "2018", note: "Complex Cloud", x: startX + span * 0.63 },
      { year: "NOW", note: "Shattered", x: startX + span * 0.94 },
    ];
    years.forEach((it, idx) => {
      const isNow = idx === 3;
      ctx.beginPath();
      ctx.arc(it.x, cy, isNow ? 14 : 9, 0, Math.PI * 2);
      ctx.fillStyle = isNow ? accent : "#0B1120";
      ctx.fill();
      ctx.strokeStyle = isNow ? "#FFFFFF" : "#94A3B8";
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.textAlign = "center";
      ctx.fillStyle = isNow ? "#FFFFFF" : "#CBD5E1";
      ctx.font = '700 22px "IBM Plex Mono", monospace';
      ctx.fillText(it.year, it.x, cy + 48);
      ctx.fillStyle = isNow ? accent : "#64748B";
      ctx.font = '500 14px "DM Sans", sans-serif';
      ctx.fillText(it.note, it.x, cy + 74);
    });
  } else if (visualType === "debug-gauge") {
    const pad = 52;
    const barW = sw - pad * 2;
    const barY = sy + 96;
    ctx.textAlign = "left";
    ctx.fillStyle = "#94A3B8";
    ctx.font = '600 14px "IBM Plex Mono", monospace';
    ctx.fillText("LEGACY TIME SPLIT", sx + pad, barY - 18);

    roundRectPath(ctx, sx + pad, barY, barW * 0.2, 54, 10);
    ctx.fillStyle = "#334155";
    ctx.fill();
    roundRectPath(ctx, sx + pad + barW * 0.2 + 8, barY, barW * 0.8 - 8, 54, 10);
    ctx.fillStyle = "rgba(220, 38, 38, 0.25)";
    ctx.fill();
    ctx.strokeStyle = "#EF4444";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.fillStyle = "#FFFFFF";
    ctx.font = '700 16px "IBM Plex Mono", monospace';
    ctx.fillText("20%", sx + pad + barW * 0.1, barY + 33);
    ctx.fillStyle = "#FCA5A5";
    ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText("80% Hunting Bugs", sx + pad + barW * 0.6, barY + 33);

    const loopCx = sx + sw / 2;
    const loopCy = sy + 422;
    const r = 148;
    ctx.beginPath();
    ctx.arc(loopCx, loopCy, r, 0, Math.PI * 2);
    ctx.strokeStyle = hexToRgba(accent, 0.35);
    ctx.lineWidth = 4;
    ctx.stroke();

    const sweep = t * 1.8;
    ctx.beginPath();
    ctx.arc(loopCx, loopCy, r, sweep, sweep + Math.PI * 0.6);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 6;
    ctx.stroke();

    ctx.fillStyle = "#4ADE80";
    ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText("SELF-HEALING", loopCx, loopCy - 4);
    ctx.fillStyle = "#94A3B8";
    ctx.font = '500 14px "IBM Plex Mono", monospace';
    ctx.fillText("TRACE → PATCH → VERIFY", loopCx, loopCy + 24);
  } else if (visualType === "lifecycle-flow") {
    const stages = [
      "01  Assign High-Level Objective",
      "02  Architect Schemas & APIs",
      "03  Generate Full-Stack UI & Logic",
      "04  Run Automated QA & Self-Heal",
      "05  Deploy Live Production URL",
    ];
    const active = Math.floor(t * 0.9) % stages.length;
    stages.forEach((label, i) => {
      const ry = sy + 76 + i * 108;
      const isAct = i === active;
      roundRectPath(ctx, sx + 56, ry, sw - 112, 82, 14);
      ctx.fillStyle = isAct ? hexToRgba(accent, 0.18) : "#0B1120";
      ctx.fill();
      ctx.strokeStyle = isAct ? accent : "rgba(148, 163, 184, 0.18)";
      ctx.lineWidth = isAct ? 2 : 1.25;
      ctx.stroke();
      ctx.textAlign = "left";
      ctx.fillStyle = isAct ? "#FFFFFF" : "#CBD5E1";
      ctx.font = '600 21px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(label, sx + 84, ry + 48);
    });
  } else {
    // Speed Trajectory / Architecture Velocity Curve
    const gx = sx + 74;
    const gy = sy + 96;
    const gw = sw - 148;
    const gh = sh - 210;
    ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx, gy + gh);
    ctx.lineTo(gx + gw, gy + gh);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(gx, gy + gh);
    ctx.quadraticCurveTo(gx + gw * 0.55, gy + gh - 30, gx + gw, gy + gh - 120);
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 8]);
    ctx.stroke();
    ctx.setLineDash([]);

    const anim = easeOutCubic(clamp(t / 2 + progress * 0.3, 0.25, 1));
    const endX = gx + gw * 0.22 + gw * 0.72 * anim;
    const endY = gy + 44;
    ctx.beginPath();
    ctx.moveTo(gx, gy + gh);
    ctx.bezierCurveTo(gx + gw * 0.1, gy + gh - 16, gx + gw * 0.18, gy + 44, endX, endY);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 5;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(endX, endY, 10 + audioLevel * 6, 0, Math.PI * 2);
    ctx.fillStyle = accent;
    ctx.fill();

    ctx.textAlign = "left";
    ctx.fillStyle = "#FFFFFF";
    ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText("Real-Time Agentic Execution", gx + 48, gy + 94);
    ctx.fillStyle = "#64748B";
    ctx.font = '500 16px "DM Sans", sans-serif';
    ctx.fillText("Traditional 30-Day / 6-Month Cycle", gx + gw - 280, gy + gh - 134);
  }

  ctx.restore();
}

// ============================================================================
// Scene Dispatcher (Renders any slide cleanly according to its unique layout)
// ============================================================================

function drawSceneContent(
  ctx: CanvasRenderingContext2D,
  slide: VideoSlide,
  totalSlides: number,
  localTime: number,
  slideProgress: number,
  audioLevel: number
) {
  switch (slide.layout) {
    case "title-slam":
      drawLayoutTitleSlam(ctx, slide, totalSlides, localTime, slideProgress, audioLevel);
      break;
    case "pull-quote":
      drawLayoutPullQuote(ctx, slide, totalSlides, localTime, slideProgress);
      break;
    case "split-contrast":
      drawLayoutSplitContrast(ctx, slide, totalSlides, localTime);
      break;
    case "three-pillars":
      drawLayoutThreePillars(ctx, slide, totalSlides, localTime, slideProgress);
      break;
    case "browser-showcase":
      drawLayoutBrowserShowcase(ctx, slide, totalSlides, localTime);
      break;
    case "agent-orchestra":
      drawLayoutAgentOrchestra(ctx, slide, totalSlides, localTime, audioLevel);
      break;
    case "leverage-dashboard":
      drawLayoutLeverageDashboard(ctx, slide, totalSlides, localTime);
      break;
    case "workspace-command":
      drawLayoutWorkspaceCommand(ctx, slide, totalSlides, localTime, audioLevel);
      break;
    case "stat-hero":
      drawLayoutEditorialSplit(ctx, slide, totalSlides, localTime, slideProgress, audioLevel, true);
      break;
    case "next-episode":
      drawLayoutNextEpisode(ctx, slide, totalSlides, localTime);
      break;
    case "editorial-split":
    default:
      drawLayoutEditorialSplit(ctx, slide, totalSlides, localTime, slideProgress, audioLevel, false);
      break;
  }
}

// ============================================================================
// Main 1920x1080 Broadcast Frame Renderer (with Crossfades + Kinetic Captions)
// ============================================================================

export function renderSlideFrame(
  ctx: CanvasRenderingContext2D,
  opts: RenderOptions
): void {
  const {
    width,
    height,
    timeSec,
    totalDurationSec,
    slides,
    captions,
    showCaptions,
    showProgressBar,
    showVisualizer,
    audioLevel,
    spectrum,
    brandName = "SUPER INTELLIGENCE",
    episodeLabel = "EPISODE 02 · ROSERAM.COM",
    createOffscreenCanvas,
  } = opts;

  ctx.save();
  ctx.scale(width / VIRTUAL_W, height / VIRTUAL_H);

  const slide = findActiveSlide(slides, timeSec);
  const slideIdx = slides.findIndex((s) => s.id === slide.id);
  const prevSlide = slideIdx > 0 ? slides[slideIdx - 1] : null;
  const slideDuration = Math.max(0.5, slide.endSec - slide.startSec);
  const localTime = Math.max(0, timeSec - slide.startSec);
  const slideProgress = clamp(localTime / slideDuration, 0, 1);

  // 1. Crisp Studio Backdrop (cached per accent color)
  drawCinematicBackdrop(ctx, slide.accentColor, timeSec, audioLevel, createOffscreenCanvas);

  // 2. Smooth Crossfade Transition from Previous Scene (first 0.55s)
  const crossfadeDur = 0.55;
  if (prevSlide && localTime < crossfadeDur) {
    const t = easeInOutCubic(localTime / crossfadeDur);
    // Outgoing scene gently fades & lifts
    ctx.save();
    ctx.globalAlpha = 1 - t;
    ctx.translate(0, -t * 18);
    drawSceneContent(
      ctx,
      prevSlide,
      slides.length,
      Math.max(1, prevSlide.endSec - prevSlide.startSec),
      1,
      audioLevel
    );
    ctx.restore();

    // Incoming scene fades in smoothly
    ctx.save();
    ctx.globalAlpha = t;
    ctx.translate(0, (1 - t) * 18);
    drawSceneContent(ctx, slide, slides.length, localTime, slideProgress, audioLevel);
    ctx.restore();
  } else {
    drawSceneContent(ctx, slide, slides.length, localTime, slideProgress, audioLevel);
  }

  // 3. Top Broadcast Header Bar
  ctx.save();
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#F8FAFC";
  ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(brandName, 112, 66);

  ctx.fillStyle = "#64748B";
  ctx.font = '500 15px "IBM Plex Mono", monospace';
  ctx.fillText(
    `  ·  ${episodeLabel}`,
    112 + ctx.measureText(brandName).width + 18,
    66
  );

  // Right header: live audio-reactive spectrum + tabular timecode
  const timeText = `${formatTimecode(timeSec)} / ${formatTimecode(totalDurationSec)}`;
  ctx.textAlign = "right";
  ctx.fillStyle = "#CBD5E1";
  ctx.font = '500 18px "IBM Plex Mono", monospace';
  ctx.fillText(timeText, VIRTUAL_W - 112, 66);

  if (showVisualizer) {
    const bands = spectrum ?? synthesizeSpectrumFromLevel(audioLevel, timeSec, 20);
    const vizRight = VIRTUAL_W - 286;
    const barW = 4;
    const gap = 4;
    const maxH = 26;
    for (let i = 0; i < bands.length; i++) {
      const h = Math.max(4, bands[i] * maxH);
      const bx = vizRight - (bands.length - i) * (barW + gap);
      const by = 66 - h / 2;
      ctx.fillStyle =
        i > bands.length * 0.62 ? slide.accentColor : "rgba(148, 163, 184, 0.5)";
      roundRectPath(ctx, bx, by, barW, h, 2);
      ctx.fill();
    }
  }

  ctx.strokeStyle = "rgba(148, 163, 184, 0.12)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(112, 108);
  ctx.lineTo(VIRTUAL_W - 112, 108);
  ctx.stroke();
  ctx.restore();

  // 4. Broadcast Documentary Captions with Progressive Phrase Highlighting
  if (showCaptions) {
    const capObj = findActiveCaptionObj(captions, timeSec);
    if (capObj) {
      ctx.save();
      // Subtle feathered lower-third contrast scrim
      const scrim = ctx.createLinearGradient(0, VIRTUAL_H - 230, 0, VIRTUAL_H);
      scrim.addColorStop(0, "rgba(7, 11, 20, 0)");
      scrim.addColorStop(0.55, "rgba(7, 11, 20, 0.78)");
      scrim.addColorStop(1, "rgba(7, 11, 20, 0.94)");
      ctx.fillStyle = scrim;
      ctx.fillRect(0, VIRTUAL_H - 230, VIRTUAL_W, 230);

      ctx.font = '600 30px "DM Sans", sans-serif';
      const capLines = wrapTextLines(ctx, capObj.text, 1480, 2);
      const capProgress = clamp(
        (timeSec - capObj.startSec) / Math.max(0.2, capObj.endSec - capObj.startSec),
        0,
        1
      );
      const totalChars = capObj.text.length;
      const litChars = Math.floor(totalChars * capProgress);

      ctx.textBaseline = "middle";
      let charCursor = 0;

      capLines.forEach((line, idx) => {
        const ly =
          capLines.length === 1
            ? showProgressBar
              ? 936
              : 976
            : (showProgressBar ? 912 : 950) + idx * 42;
        const lineW = ctx.measureText(line).width;
        let xCursor = (VIRTUAL_W - lineW) / 2;

        const words = line.split(" ");
        words.forEach((word, wi) => {
          const piece = wi < words.length - 1 ? `${word} ` : word;
          const isSpoken = charCursor <= litChars + 4;
          ctx.textAlign = "left";
          ctx.fillStyle = isSpoken ? "#FFFFFF" : "rgba(203, 213, 225, 0.58)";
          ctx.fillText(piece, xCursor, ly);
          xCursor += ctx.measureText(piece).width;
          charCursor += piece.length;
        });
      });

      ctx.restore();
    }
  }

  // 5. Sleek Bottom Segmented Chapter Progress Track
  if (showProgressBar && totalDurationSec > 0) {
    const trackX = 112;
    const trackW = VIRTUAL_W - 224;
    const trackY = 1024;
    const trackH = 5;

    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "#94A3B8";
    ctx.font = '500 14px "IBM Plex Mono", monospace';
    ctx.fillText(slide.chapterLabel, trackX, trackY - 12);

    ctx.textAlign = "right";
    ctx.fillStyle = "#64748B";
    ctx.font = '500 14px "IBM Plex Mono", monospace';
    ctx.fillText("ROSERAM.COM", trackX + trackW, trackY - 12);

    slides.forEach((s) => {
      const segStart = clamp(s.startSec / totalDurationSec, 0, 1);
      const segEnd = clamp(s.endSec / totalDurationSec, 0, 1);
      const x = trackX + segStart * trackW;
      const w = Math.max(4, (segEnd - segStart) * trackW - 4);

      roundRectPath(ctx, x, trackY, w, trackH, 2.5);
      ctx.fillStyle = "rgba(148, 163, 184, 0.2)";
      ctx.fill();

      if (timeSec >= s.startSec) {
        const fillRatio = clamp(
          (timeSec - s.startSec) / Math.max(0.1, s.endSec - s.startSec),
          0,
          1
        );
        roundRectPath(ctx, x, trackY, Math.max(3, w * fillRatio), trackH, 2.5);
        ctx.fillStyle = s.id === slide.id ? slide.accentColor : "#CBD5E1";
        ctx.fill();
      }
    });
  }

  ctx.restore();
}
