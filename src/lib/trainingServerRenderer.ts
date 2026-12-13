import { createCanvas } from "@napi-rs/canvas";
import { spawn, execFileSync } from "child_process";
import { existsSync } from "fs";
import { ensureServerFontsRegistered } from "./serverCanvasRenderer";
import {
  renderTrainingFrame,
  TrainingScene,
  TrainingCaption,
} from "./trainingVideoRenderer";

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
  ensureServerFontsRegistered();

  const width = opts.width ?? 1920;
  const height = opts.height ?? 1080;
  const fps = opts.fps ?? 20;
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
      "128k",
      "-ar",
      "48000",
      "-ac",
      "2"
    );
  } else {
    ffmpegArgs.push(
      "-f",
      "lavfi",
      "-t",
      durationSec.toFixed(3),
      "-i",
      "anullsrc=channel_layout=stereo:sample_rate=48000",
      "-map",
      "0:v:0",
      "-map",
      "1:a:0",
      "-c:a",
      "aac",
      "-b:a",
      "96k"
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
    String(opts.crf ?? 21),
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
