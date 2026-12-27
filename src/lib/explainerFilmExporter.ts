import { spawn, execFileSync } from "child_process";
import { existsSync, statSync } from "fs";
import fs from "fs/promises";
import os from "os";
import path from "path";
import { fileURLToPath } from "url";
import { createCanvas, loadImage } from "@napi-rs/canvas";
import {
  buildExplainerFilmStoryboard,
  renderExplainerFilmFrame,
  type DocAssetKey,
} from "./explainerFilmEngine.ts";
import { extractAudioRmsEnvelope } from "./cinemaVideoExporter.ts";
import type { UniversalCanvas2D } from "./cinemaMotionEngine.ts";
import {
  ROSERAM_SUITE_EPISODES,
  type SuiteEpisode,
} from "../data/roseramSuiteCatalog.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const WORKSPACE_ROOT = path.resolve(__dirname, "../..");
const PUBLIC_ASSETS_DIR = path.join(WORKSPACE_ROOT, "public/assets");

async function loadDocAssetsForEpisode(
  tierId: string
): Promise<Partial<Record<DocAssetKey, unknown>>> {
  const docDir = path.join(PUBLIC_ASSETS_DIR, "doc-scenes");
  const coverPath = path.join(PUBLIC_ASSETS_DIR, "suite-covers", `${tierId}-cover.jpg`);
  const entries: Array<[DocAssetKey, string]> = [
    ["host-marcus", path.join(docDir, "host-marcus.jpg")],
    ["host-devon", path.join(docDir, "host-devon.jpg")],
    ["podcast-studio", path.join(docDir, "podcast-studio.jpg")],
    ["midnight-coder", path.join(docDir, "midnight-coder.jpg")],
    ["dawn-founder", path.join(docDir, "dawn-founder.jpg")],
    ["boardroom-conviction", path.join(docDir, "boardroom-conviction.jpg")],
    ["marble-ascent", path.join(docDir, "marble-ascent.jpg")],
    ["sovereign-freedom", path.join(docDir, "sovereign-freedom.jpg")],
    ["neural-studio", path.join(docDir, "neural-studio.jpg")],
    ["agentic-lab", path.join(docDir, "agentic-lab.jpg")],
    ["hyper-warroom", path.join(docDir, "hyper-warroom.jpg")],
    ["apex-leadership", path.join(docDir, "apex-leadership.jpg")],
    ["closer-call", path.join(docDir, "closer-call.jpg")],
    ["creator-writing", path.join(docDir, "creator-writing.jpg")],
    ["tier-cover", coverPath],
  ];

  const loaded: Partial<Record<DocAssetKey, unknown>> = {};
  await Promise.all(
    entries.map(async ([key, filePath]) => {
      if (existsSync(filePath)) {
        try {
          loaded[key] = await loadImage(filePath);
        } catch {
          // fallback cleanly if an asset fails to decode
        }
      }
    })
  );
  return loaded;
}

export async function renderExplainerFilmMp4(params: {
  episode: SuiteEpisode;
  audioPath: string;
  totalDurationSec: number;
  outputMp4Path: string;
  fps?: number;
  width?: number;
  height?: number;
  crf?: number;
  audioBitrate?: string;
  onProgress?: (pct: number, label: string) => void;
}): Promise<{ durationSec: number; sizeBytes: number; framesRendered: number }> {
  const {
    episode,
    audioPath,
    totalDurationSec,
    outputMp4Path,
    audioBitrate,
    onProgress,
  } = params;

  const isLongForm = totalDurationSec > 300;
  // Uncompromised Full 1080p HD Cinema quality for Google Drive / external cloud hosting
  const width = params.width ?? 1920;
  const height = params.height ?? 1080;
  const fps = params.fps ?? (isLongForm ? 6 : 24);
  const crf = params.crf ?? (isLongForm ? 21 : 19);

  const assets = await loadDocAssetsForEpisode(episode.tierId);

  onProgress?.(
    85,
    `Syncing Marcus & Devon broadcast audio (${width}×${height} Full HD · ${fps} FPS Cinema Explainer)…`
  );
  const rmsEnvelope = await extractAudioRmsEnvelope(audioPath, fps, totalDurationSec);
  const { shots, captions } = buildExplainerFilmStoryboard(episode, totalDurationSec);

  const totalFrames = Math.max(1, Math.ceil(totalDurationSec * fps));
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext("2d") as unknown as UniversalCanvas2D;

  const cacheCanvas = isLongForm ? createCanvas(width, height) : null;
  const longFormCache =
    cacheCanvas
      ? {
          cacheCanvas,
          cacheCtx: cacheCanvas.getContext("2d") as unknown as UniversalCanvas2D,
          settledShotIdx: -1,
          settleAfterSec: 5.5,
        }
      : undefined;

  const audioArgs = audioBitrate
    ? ["-c:a", "aac", "-b:a", audioBitrate, "-ar", "48000", "-ac", "2"]
    : ["-c:a", "copy"];

  const ffmpegArgs = [
    "-y",
    "-threads",
    "2",
    "-v",
    "error",
    "-f",
    "rawvideo",
    "-pix_fmt",
    "rgba",
    "-s",
    `${width}x${height}`,
    "-r",
    String(fps),
    "-i",
    "pipe:0",
    "-i",
    audioPath,
    "-map",
    "0:v:0",
    "-map",
    "1:a:0",
    "-c:v",
    "libx264",
    "-profile:v",
    "high",
    "-level",
    "4.1",
    "-pix_fmt",
    "yuv420p",
    "-g",
    String(isLongForm ? fps * 10 : fps * 2),
    "-crf",
    String(crf),
    "-preset",
    "veryfast",
    ...audioArgs,
    "-shortest",
    "-movflags",
    "+faststart",
    outputMp4Path,
  ];

  const ff = spawn("ffmpeg", ffmpegArgs, { stdio: ["pipe", "ignore", "pipe"] });
  let stderr = "";
  ff.stderr.on("data", (d: Buffer) => {
    stderr = (stderr + d.toString()).slice(-1500);
  });

  const ffDone = new Promise<void>((resolve, reject) => {
    ff.on("error", reject);
    ff.on("close", (code) =>
      code === 0
        ? resolve()
        : reject(new Error(`ffmpeg explainer exit ${code}: ${stderr.slice(-400)}`))
    );
  });

  for (let f = 0; f < totalFrames; f++) {
    const timeSec = f / fps;
    const audioLevel = rmsEnvelope[f] ?? 0.38;

    renderExplainerFilmFrame({
      ctx,
      width,
      height,
      episode,
      shots,
      captions,
      timeSec,
      totalDurationSec,
      audioLevel,
      assets,
      longFormCache,
    });

    const rawRgba = canvas.data();
    const ok = ff.stdin.write(rawRgba);
    if (!ok) {
      await new Promise<void>((res) => ff.stdin.once("drain", res));
    }

    if (onProgress && (f % (fps * 6) === 0 || f === totalFrames - 1)) {
      const pct = Math.round(86 + (f / totalFrames) * 13);
      onProgress(
        pct,
        `Rendering ${fps} FPS Documentary & Explainer Film (${f + 1}/${totalFrames})…`
      );
    }
  }

  ff.stdin.end();
  await ffDone;

  const st = statSync(outputMp4Path);
  let dur = Math.round(totalDurationSec);
  try {
    const out = execFileSync("ffprobe", [
      "-v",
      "error",
      "-show_entries",
      "format=duration",
      "-of",
      "default=noprint_wrappers=1:nokey=1",
      outputMp4Path,
    ])
      .toString()
      .trim();
    const num = Number(out);
    if (Number.isFinite(num) && num > 0) dur = Math.round(num);
  } catch {
    // ignore
  }

  return { durationSec: dur, sizeBytes: st.size, framesRendered: totalFrames };
}

/**
 * Renders a crisp 1280x720 Documentary Explainer Poster JPG using the real-life
 * studio / B-roll aesthetic (zero overlapping slides, zero truncated pills!).
 */
export async function renderExplainerPosterJpg(
  episode: SuiteEpisode,
  outputJpgPath: string
): Promise<void> {
  const width = 1280;
  const height = 720;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext("2d") as unknown as UniversalCanvas2D;
  const assets = await loadDocAssetsForEpisode(episode.tierId);
  const totalDur = Math.max(123, episode.durationSec);
  const { shots, captions } = buildExplainerFilmStoryboard(episode, totalDur);

  // Guarantee every single lesson (1..36) gets a visually distinct hero poster
  // rotating across its unique documentary B-roll, unique whiteboard diagram,
  // luxury edition showcase, and varied studio camera angles (never duplicating L1 vs L6).
  const brollShots = shots.filter((sh) => sh.kind === "doc-broll-story");
  const diagramShots = shots.filter((sh) => sh.kind === "whiteboard-explainer");
  const studioShots = shots.filter((sh) => sh.kind === "studio-host-cam");
  const editionShots = shots.filter((sh) => sh.kind === "edition-showcase-cinema");

  const n = episode.number;
  let targetShot = shots[2] ?? shots[0];
  const bucket = (n - 1) % 4;
  if (bucket === 0 && brollShots.length > 0) {
    targetShot = brollShots[(n * 3) % brollShots.length];
  } else if (bucket === 1 && diagramShots.length > 0) {
    targetShot = diagramShots[(n * 5) % diagramShots.length];
  } else if (bucket === 2 && studioShots.length > 0) {
    targetShot = studioShots[(n * 7) % studioShots.length];
  } else if (editionShots.length > 0) {
    targetShot = editionShots[0];
  } else if (brollShots.length > 0) {
    targetShot = brollShots[n % brollShots.length];
  }

  // Sample well into the shot so diagrams are fully drawn & motion frames are crisp
  const sampleT =
    targetShot.startSec +
    Math.min(
      targetShot.kind === "whiteboard-explainer" ? 6.5 : 3.2,
      (targetShot.endSec - targetShot.startSec) * 0.68
    );

  renderExplainerFilmFrame({
    ctx,
    width,
    height,
    episode,
    shots,
    captions,
    timeSec: sampleT,
    totalDurationSec: totalDur,
    audioLevel: 0.65,
    assets,
  });

  const jpgBuf = await canvas.encode("jpeg", 72);
  await fs.writeFile(outputJpgPath, jpgBuf);
}

/**
 * Upgrades an existing lesson .mp4 into the new 24 FPS Real-Life Animated
 * Documentary & Explainer Film template, optionally trimming cleanly at a
 * natural sentence pause (e.g. 123.1s for the Lesson 1 Master Template Cut)
 * with a silky audio fade-out so it never clips mid-word!
 */
export async function upgradeLessonToExplainerFilm(
  slug: string,
  mp4Path: string,
  options?: {
    maxDurationSec?: number;
    fps?: number;
    crf?: number;
    onLog?: (msg: string) => void;
  }
): Promise<{ durationSec: number; sizeBytes: number; framesRendered: number }> {
  const episode = ROSERAM_SUITE_EPISODES.find((e) => e.id === slug);
  if (!episode) throw new Error(`Lesson not found: ${slug}`);
  const log = options?.onLog ?? ((m: string) => console.log(`[ExplainerFilm] ${m}`));

  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), `roseram-exp-${slug.slice(0, 12)}-`));
  try {
    const audioPath = path.join(tmpDir, "lesson_audio.m4a");
    if (options?.maxDurationSec && options.maxDurationSec > 10) {
      const fadeStart = Math.max(1, options.maxDurationSec - 0.8);
      execFileSync("ffmpeg", [
        "-y",
        "-v",
        "error",
        "-i",
        mp4Path,
        "-t",
        options.maxDurationSec.toFixed(2),
        "-vn",
        "-af",
        `afade=t=out:st=${fadeStart.toFixed(2)}:d=0.75`,
        "-c:a",
        "aac",
        "-b:a",
        "64k",
        "-ar",
        "24000",
        "-ac",
        "1",
        audioPath,
      ]);
    } else {
      execFileSync("ffmpeg", ["-y", "-v", "error", "-i", mp4Path, "-vn", "-c:a", "copy", audioPath]);
    }

    const durRaw = execFileSync("ffprobe", [
      "-v",
      "error",
      "-show_entries",
      "format=duration",
      "-of",
      "default=noprint_wrappers=1:nokey=1",
      audioPath,
    ])
      .toString()
      .trim();
    const totalDurationSec = Number(durRaw) || options?.maxDurationSec || 123;
    const outTmp = path.join(tmpDir, "explainer_film.mp4");
    const isLongForm = totalDurationSec > 300;
    const fps = options?.fps ?? (isLongForm ? 2 : 24);
    const crf = options?.crf ?? (isLongForm ? 32 : 26);

    log(
      `Lesson ${String(episode.number).padStart(2, "0")} (${slug}): rendering ${fps} FPS Documentary & Animated Explainer Film (${totalDurationSec.toFixed(1)}s, crf=${crf})…`
    );

    const res = await renderExplainerFilmMp4({
      episode,
      audioPath,
      totalDurationSec,
      outputMp4Path: outTmp,
      fps,
      crf,
    });

    await fs.copyFile(outTmp, mp4Path);
    log(
      `DONE Lesson ${String(episode.number).padStart(2, "0")}: ${res.framesRendered} frames · ${res.durationSec}s · ${(res.sizeBytes / 1048576).toFixed(2)} MB`
    );
    return res;
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
  }
}
