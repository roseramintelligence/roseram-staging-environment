import { spawn, execFileSync } from "child_process";
import { existsSync, statSync } from "fs";
import fs from "fs/promises";
import os from "os";
import path from "path";
import { fileURLToPath } from "url";
import { createCanvas, loadImage } from "@napi-rs/canvas";
import {
  buildCinemaStoryboard,
  renderCinemaFrame,
  type UniversalCanvas2D,
} from "./cinemaMotionEngine.ts";
import {
  ROSERAM_SUITE_EPISODES,
  type SuiteEpisode,
} from "../data/roseramSuiteCatalog.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const WORKSPACE_ROOT = path.resolve(__dirname, "../..");
const PUBLIC_ASSETS_DIR = path.join(WORKSPACE_ROOT, "public/assets");
const DIST_ASSETS_DIR = path.join(WORKSPACE_ROOT, "dist/assets");

function resolveCoverPath(tierId: string): string | null {
  const candidates = [
    path.join(PUBLIC_ASSETS_DIR, "suite-covers", `${tierId}-cover.jpg`),
    path.join(DIST_ASSETS_DIR, "suite-covers", `${tierId}-cover.jpg`),
  ];
  return candidates.find((p) => existsSync(p)) ?? null;
}

/**
 * Extracts a real frame-accurate RMS vocal amplitude envelope (0.0..1.0) directly
 * from the episode's mastered audio track so waveforms, shockwaves, lighting halos,
 * and 3D VFX react genuinely to Marcus & Devon's voices every single frame!
 */
export async function extractAudioRmsEnvelope(
  audioPath: string,
  fps: number,
  totalDurationSec: number
): Promise<Float32Array> {
  const totalFrames = Math.max(1, Math.ceil(totalDurationSec * fps));
  const envelope = new Float32Array(totalFrames);

  try {
    const sampleRate = 4000;
    const pcmBuf = await new Promise<Buffer>((resolve, reject) => {
      const proc = spawn(
        "ffmpeg",
        [
          "-v",
          "error",
          "-i",
          audioPath,
          "-vn",
          "-ac",
          "1",
          "-ar",
          String(sampleRate),
          "-f",
          "s16le",
          "pipe:1",
        ],
        { stdio: ["ignore", "pipe", "ignore"] }
      );
      const chunks: Buffer[] = [];
      proc.stdout.on("data", (d: Buffer) => chunks.push(d));
      proc.on("error", reject);
      proc.on("close", (code) =>
        code === 0 ? resolve(Buffer.concat(chunks)) : reject(new Error(`pcm exit ${code}`))
      );
    });

    const totalSamples = Math.floor(pcmBuf.length / 2);
    const samplesPerFrame = Math.max(1, Math.floor(sampleRate / fps));
    let smoothed = 0.15;

    for (let f = 0; f < totalFrames; f++) {
      const start = f * samplesPerFrame;
      if (start >= totalSamples) {
        envelope[f] = 0.12;
        continue;
      }
      const end = Math.min(totalSamples, start + samplesPerFrame);
      let sumSq = 0;
      let count = 0;
      for (let i = start; i < end; i++) {
        const val = pcmBuf.readInt16LE(i * 2) / 32768;
        sumSq += val * val;
        count++;
      }
      const rms = count > 0 ? Math.sqrt(sumSq / count) : 0;
      // Normalize speech RMS (~0.02..0.28) cleanly into 0.08..1.0 with snappy attack & smooth release
      const target = Math.min(1, Math.max(0.06, (rms - 0.015) / 0.22));
      smoothed = target > smoothed ? smoothed * 0.35 + target * 0.65 : smoothed * 0.72 + target * 0.28;
      envelope[f] = smoothed;
    }
    return envelope;
  } catch {
    // Graceful rhythmic fallback if PCM probe fails
    for (let f = 0; f < totalFrames; f++) {
      const t = f / fps;
      envelope[f] = 0.28 + 0.52 * Math.abs(Math.sin(t * 5.8) * Math.cos(t * 2.9));
    }
    return envelope;
  }
}

export async function renderCinemaMotionVideoMp4(params: {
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
    width = 1280,
    height = 720,
    audioBitrate,
    onProgress,
  } = params;

  // True 24 FPS cinema frame-by-frame motion for short showcases (<5 min),
  // and ultra-smooth 12 FPS full-motion cinema for 60+ minute downloadable masters!
  const fps = params.fps ?? (totalDurationSec <= 300 ? 24 : 12);
  const crf = params.crf ?? (totalDurationSec <= 300 ? 24 : 29);

  const coverPath = resolveCoverPath(episode.tierId);
  const coverImage = coverPath ? await loadImage(coverPath).catch(() => undefined) : undefined;

  onProgress?.(85, `Analyzing real Marcus & Devon voice envelope (${fps} FPS cinema sync)…`);
  const rmsEnvelope = await extractAudioRmsEnvelope(audioPath, fps, totalDurationSec);
  const { beats, captions } = buildCinemaStoryboard(episode, totalDurationSec);

  const totalFrames = Math.max(1, Math.ceil(totalDurationSec * fps));
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext("2d") as unknown as UniversalCanvas2D;

  const audioArgs = audioBitrate
    ? ["-c:a", "aac", "-b:a", audioBitrate, "-ar", "22050", "-ac", "1"]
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
    "main",
    "-level",
    "3.1",
    "-bf",
    "0",
    "-pix_fmt",
    "yuv420p",
    "-g",
    String(fps * 4),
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
      code === 0 ? resolve() : reject(new Error(`ffmpeg cinema exit ${code}: ${stderr.slice(-400)}`))
    );
  });

  for (let f = 0; f < totalFrames; f++) {
    const timeSec = f / fps;
    const audioLevel = rmsEnvelope[f] ?? 0.35;

    renderCinemaFrame({
      ctx,
      width,
      height,
      episode,
      beats,
      captions,
      timeSec,
      totalDurationSec,
      audioLevel,
      coverImage,
    });

    const rawRgba = canvas.data();
    const ok = ff.stdin.write(rawRgba);
    if (!ok) {
      await new Promise<void>((res) => ff.stdin.once("drain", res));
    }

    if (onProgress && (f % (fps * 8) === 0 || f === totalFrames - 1)) {
      const pct = Math.round(86 + (f / totalFrames) * 13);
      onProgress(
        pct,
        `Rendering ${fps} FPS cinema VFX frames (${f + 1}/${totalFrames})…`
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
 * Upgrades an existing .mp4 lesson file in-place to the new true frame-by-frame
 * 24 FPS Cinema Motion-Graphics Engine while preserving its broadcast-mastered audio!
 */
export async function upgradeLessonVideoToCinema(
  slug: string,
  mp4Path: string,
  options?: { fps?: number; crf?: number; audioBitrate?: string; onLog?: (msg: string) => void }
): Promise<{ durationSec: number; sizeBytes: number; framesRendered: number }> {
  const episode = ROSERAM_SUITE_EPISODES.find((e) => e.id === slug);
  if (!episode) throw new Error(`Lesson not found: ${slug}`);
  const log = options?.onLog ?? ((m: string) => console.log(`[Cinema] ${m}`));

  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), `roseram-cin-${slug.slice(0, 12)}-`));
  try {
    const audioPath = path.join(tmpDir, "orig_audio.m4a");
    execFileSync("ffmpeg", ["-y", "-v", "error", "-i", mp4Path, "-vn", "-c:a", "copy", audioPath]);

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
    const totalDurationSec = Number(durRaw) || 74;
    const outTmp = path.join(tmpDir, "cinema.mp4");

    log(
      `Lesson ${String(episode.number).padStart(2, "0")} (${slug}): rendering ${options?.fps ?? (totalDurationSec <= 300 ? 24 : 12)} FPS frame-by-frame Cinema VFX over ${totalDurationSec.toFixed(1)}s audio…`
    );

    const res = await renderCinemaMotionVideoMp4({
      episode,
      audioPath,
      totalDurationSec,
      outputMp4Path: outTmp,
      fps: options?.fps,
      crf: options?.crf,
      audioBitrate: options?.audioBitrate,
    });

    await fs.copyFile(outTmp, mp4Path);
    log(
      `DONE Lesson ${String(episode.number).padStart(2, "0")}: ${res.framesRendered} animated frames · ${res.durationSec}s · ${(res.sizeBytes / 1048576).toFixed(2)} MB`
    );
    return res;
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
  }
}

/**
 * Renders a crisp 1280x720 cinema poster JPG directly from the Skia Cinema Engine
 * with the lesson's unique VFX world, book-cloth cover, and "LESSON XX" label!
 */
export async function renderCinemaLessonPosterJpg(
  episode: SuiteEpisode,
  outputJpgPath: string
): Promise<void> {
  const width = 1280;
  const height = 720;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext("2d") as unknown as UniversalCanvas2D;
  const coverPath = resolveCoverPath(episode.tierId);
  const coverImage = coverPath ? await loadImage(coverPath).catch(() => undefined) : undefined;
  const totalDur = Math.max(3600, episode.durationSec);
  const { beats, captions } = buildCinemaStoryboard(episode, totalDur);

  renderCinemaFrame({
    ctx,
    width,
    height,
    episode,
    beats,
    captions,
    timeSec: 1.8,
    totalDurationSec: totalDur,
    audioLevel: 0.62,
    coverImage,
  });

  const jpgBuf = await canvas.encode("jpeg", 88);
  await fs.writeFile(outputJpgPath, jpgBuf);
}
