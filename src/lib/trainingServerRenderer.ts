import { createCanvas, GlobalFonts } from "@napi-rs/canvas";
import { spawn, execFileSync } from "child_process";
import { existsSync } from "fs";
import {
  renderTrainingFrame,
  type TrainingScene,
  type TrainingCaption,
  type TrainingVisualThemeId,
} from "./trainingVideoRenderer.ts";

let trainingFontsRegistered = false;

function ensureTrainingFontsRegistered(): void {
  if (trainingFontsRegistered) return;
  trainingFontsRegistered = true;

  const registerIfExists = (filePath: string, alias?: string) => {
    if (existsSync(filePath)) {
      try {
        GlobalFonts.registerFromPath(filePath, alias);
      } catch {
        // Ignore font registration edge cases
      }
    }
  };

  for (const family of ["Plus Jakarta Sans", "DM Sans", "Inter"]) {
    registerIfExists(
      "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
      family
    );
    registerIfExists(
      "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
      family
    );
  }
  registerIfExists("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", "sans-serif");
  registerIfExists(
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    "sans-serif"
  );

  const jbDir = "/usr/share/fonts/truetype/jetbrains-mono";
  for (const monoFamily of ["JetBrains Mono", "IBM Plex Mono"]) {
    registerIfExists(`${jbDir}/JetBrainsMono-Regular.ttf`, monoFamily);
    registerIfExists(`${jbDir}/JetBrainsMono-Medium.ttf`, monoFamily);
    registerIfExists(`${jbDir}/JetBrainsMono-SemiBold.ttf`, monoFamily);
    registerIfExists(`${jbDir}/JetBrainsMono-Bold.ttf`, monoFamily);
    registerIfExists(`${jbDir}/JetBrainsMono-ExtraBold.ttf`, monoFamily);
  }
}

function extractTrainingAudioEnvelope(
  audioPath: string,
  durationSec: number,
  fps: number
): Float32Array {
  const totalFrames = Math.max(1, Math.ceil(durationSec * fps));
  const envelope = new Float32Array(totalFrames);
  try {
    const sampleRate = 8000;
    const raw = execFileSync(
      "ffmpeg",
      [
        "-v",
        "error",
        "-threads",
        "1",
        "-t",
        durationSec.toFixed(3),
        "-i",
        audioPath,
        "-ac",
        "1",
        "-ar",
        String(sampleRate),
        "-f",
        "s16le",
        "pipe:1",
      ],
      { maxBuffer: 32 * 1024 * 1024 }
    );
    const totalSamples = Math.floor(raw.length / 2);
    const samplesPerFrame = Math.max(1, Math.floor(sampleRate / fps));
    let prev = 0.14;
    for (let f = 0; f < totalFrames; f++) {
      const start = f * samplesPerFrame;
      const end = Math.min(totalSamples, start + samplesPerFrame);
      let sumSq = 0;
      const count = Math.max(1, end - start);
      for (let i = start; i < end; i++) {
        const v = raw.readInt16LE(i * 2) / 32768;
        sumSq += v * v;
      }
      const rms = Math.sqrt(sumSq / count);
      const level = Math.min(1, rms * 4.0);
      prev = prev * 0.48 + level * 0.52;
      envelope[f] = prev;
    }
  } catch {
    for (let f = 0; f < totalFrames; f++) {
      envelope[f] = 0.25 + Math.sin((f / fps) * 4.2) * 0.14;
    }
  }
  return envelope;
}

export interface RenderTrainingMp4Options {
  episodeNumber: number;
  chapterTitle: string;
  lessonTitle: string;
  themeId?: TrainingVisualThemeId;
  scenes: TrainingScene[];
  captions: TrainingCaption[];
  totalDurationSec: number;
  audioPath: string | null;
  outputPath: string;
  width?: number;
  height?: number;
  fps?: number;
  showCaptions?: boolean;
  showHud?: boolean;
  crf?: number;
  onProgress?: (frame: number, totalFrames: number) => void;
}

export async function renderTrainingFluidMp4(
  opts: RenderTrainingMp4Options
): Promise<void> {
  ensureTrainingFontsRegistered();

  const width = opts.width ?? 1920;
  const height = opts.height ?? 1080;
  const fps = opts.fps ?? 16;
  const durationSec = Math.max(1, opts.totalDurationSec);
  const totalFrames = Math.max(1, Math.ceil(durationSec * fps));

  const envelope =
    opts.audioPath && existsSync(opts.audioPath)
      ? extractTrainingAudioEnvelope(opts.audioPath, durationSec, fps)
      : null;

  const ffmpegArgs: string[] = [
    "-y",
    "-threads",
    "1",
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
  ];

  if (opts.audioPath && existsSync(opts.audioPath)) {
    ffmpegArgs.push(
      "-i",
      opts.audioPath,
      "-map",
      "0:v:0",
      "-map",
      "1:a:0",
      "-c:a",
      "aac",
      "-b:a",
      "56k",
      "-ar",
      "44100",
      "-ac",
      "1"
    );
  } else {
    ffmpegArgs.push(
      "-f",
      "lavfi",
      "-t",
      durationSec.toFixed(3),
      "-i",
      "anullsrc=channel_layout=mono:sample_rate=44100",
      "-map",
      "0:v:0",
      "-map",
      "1:a:0",
      "-c:a",
      "aac",
      "-b:a",
      "48k"
    );
  }

  ffmpegArgs.push(
    "-c:v",
    "libx264",
    "-preset",
    "veryfast",
    "-profile:v",
    "high",
    "-level",
    "4.1",
    "-crf",
    String(opts.crf ?? 26),
    "-threads",
    "1",
    "-pix_fmt",
    "yuv420p",
    "-t",
    durationSec.toFixed(3),
    "-movflags",
    "+faststart",
    opts.outputPath
  );

  const ffmpeg = spawn("ffmpeg", ffmpegArgs, {
    stdio: ["pipe", "ignore", "pipe"],
  });

  let stderrBuf = "";
  ffmpeg.stderr.on("data", (chunk: Buffer) => {
    stderrBuf = (stderrBuf + chunk.toString()).slice(-3000);
  });

  const closePromise = new Promise<void>((resolve, reject) => {
    ffmpeg.on("error", reject);
    ffmpeg.on("close", (code) => {
      if (code === 0) resolve();
      else
        reject(
          new Error(
            `FFmpeg training render failed (code ${code}): ${stderrBuf.slice(-400)}`
          )
        );
    });
  });

  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext("2d") as unknown as CanvasRenderingContext2D;

  try {
    for (let f = 0; f < totalFrames; f++) {
      const timeSec = f / fps;
      const audioLevel = envelope
        ? envelope[f] ?? 0.25
        : 0.26 + Math.sin(timeSec * 4.5) * 0.14;

      renderTrainingFrame(ctx, {
        width,
        height,
        timeSec,
        totalDurationSec: durationSec,
        episodeNumber: opts.episodeNumber,
        chapterTitle: opts.chapterTitle,
        lessonTitle: opts.lessonTitle,
        themeId: opts.themeId,
        scenes: opts.scenes,
        captions: opts.captions,
        showCaptions: opts.showCaptions ?? true,
        showHud: opts.showHud ?? true,
        audioLevel,
      });

      const rawRgba = canvas.data();
      if (!ffmpeg.stdin.write(rawRgba)) {
        await new Promise<void>((resolve) =>
          ffmpeg.stdin.once("drain", resolve)
        );
      }

      if (opts.onProgress && (f % 80 === 0 || f === totalFrames - 1)) {
        opts.onProgress(f + 1, totalFrames);
      }
    }
  } finally {
    ffmpeg.stdin.end();
  }

  await closePromise;
}
