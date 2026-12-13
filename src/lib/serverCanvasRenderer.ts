import { createCanvas, GlobalFonts } from "@napi-rs/canvas";
import { spawn, execFileSync } from "child_process";
import { existsSync } from "fs";
import type { VideoSlide, VideoCaption } from "../data/videoSlides";
import { renderSlideFrame } from "./videoSlideRenderer";

let fontsRegistered = false;

export function ensureServerFontsRegistered(): void {
  if (fontsRegistered) return;
  fontsRegistered = true;

  const registerIfExists = (filePath: string, alias?: string) => {
    if (existsSync(filePath)) {
      try {
        GlobalFonts.registerFromPath(filePath, alias);
      } catch {
        // Ignore font registration edge cases
      }
    }
  };

  // Register clean geometric sans fonts for display, captions & body copy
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
  registerIfExists(
    "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    "sans-serif"
  );
  registerIfExists(
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    "sans-serif"
  );

  // Register full JetBrains Mono family for technical readouts, code, kickers & timecodes
  const jbDir = "/usr/share/fonts/truetype/jetbrains-mono";
  for (const monoFamily of ["JetBrains Mono", "IBM Plex Mono"]) {
    registerIfExists(`${jbDir}/JetBrainsMono-Regular.ttf`, monoFamily);
    registerIfExists(`${jbDir}/JetBrainsMono-Medium.ttf`, monoFamily);
    registerIfExists(`${jbDir}/JetBrainsMono-SemiBold.ttf`, monoFamily);
    registerIfExists(`${jbDir}/JetBrainsMono-Bold.ttf`, monoFamily);
    registerIfExists(`${jbDir}/JetBrainsMono-ExtraBold.ttf`, monoFamily);
  }
}

/**
 * Extracts a normalized per-frame RMS audio energy envelope from an audio file
 * using local FFmpeg PCM decoding so the server-rendered spectrum visualizer
 * reacts authentically to the spoken voiceover.
 */
function extractAudioEnvelope(
  audioPath: string,
  startSec: number,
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
        "-ss",
        startSec.toFixed(3),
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
      { maxBuffer: 64 * 1024 * 1024 }
    );

    const totalSamples = Math.floor(raw.length / 2);
    const samplesPerFrame = Math.max(1, Math.floor(sampleRate / fps));

    let prev = 0.12;
    for (let f = 0; f < totalFrames; f++) {
      const start = f * samplesPerFrame;
      const end = Math.min(totalSamples, start + samplesPerFrame);
      let sumSq = 0;
      const count = Math.max(1, end - start);
      for (let i = start; i < end; i++) {
        const s = raw.readInt16LE(i * 2) / 32768;
        sumSq += s * s;
      }
      const rms = Math.sqrt(sumSq / count);
      const level = Math.min(1, rms * 3.8);
      prev = prev * 0.52 + level * 0.48;
      envelope[f] = prev;
    }
  } catch {
    for (let f = 0; f < totalFrames; f++) {
      envelope[f] = 0.28 + Math.sin((f / fps) * 4.2) * 0.14;
    }
  }
  return envelope;
}

export interface ServerFluidRenderOptions {
  slides: VideoSlide[];
  captions: VideoCaption[];
  episodeLabel: string;
  startSec: number;
  endSec: number;
  totalDurationSec: number;
  width: number;
  height: number;
  fps: number;
  showCaptions: boolean;
  showProgressBar: boolean;
  showVisualizer: boolean;
  audioPath: string | null;
  outputPath: string;
  preset?: "veryfast" | "superfast" | "ultrafast";
  crf?: number;
  threads?: number;
  videoOnly?: boolean;
  extraVideoArgs?: string[];
  onProgress?: (frame: number, totalFrames: number) => void;
}

/**
 * Renders a complete fluid-motion H.264 + AAC FastStart .MP4 directly on the server
 * by piping raw RGBA frames from @napi-rs/canvas into local /usr/bin/ffmpeg.
 * 100% free, zero external API calls.
 */
export async function renderFluidMp4OnServer(
  opts: ServerFluidRenderOptions
): Promise<void> {
  ensureServerFontsRegistered();

  const clipDuration = Math.max(0.5, opts.endSec - opts.startSec);
  const totalFrames = Math.max(1, Math.ceil(clipDuration * opts.fps));
  const envelope = opts.audioPath
    ? extractAudioEnvelope(opts.audioPath, opts.startSec, clipDuration, opts.fps)
    : null;

  const ffmpegArgs: string[] = [
    "-y",
    "-f",
    "rawvideo",
    "-pix_fmt",
    "rgba",
    "-s",
    `${opts.width}x${opts.height}`,
    "-r",
    String(opts.fps),
    "-i",
    "pipe:0",
  ];

  if (opts.videoOnly) {
    ffmpegArgs.push("-map", "0:v:0", "-an");
  } else if (opts.audioPath && existsSync(opts.audioPath)) {
    ffmpegArgs.push(
      "-ss",
      opts.startSec.toFixed(3),
      "-t",
      clipDuration.toFixed(3),
      "-i",
      opts.audioPath,
      "-map",
      "0:v:0",
      "-map",
      "1:a:0",
      "-c:a",
      "aac",
      "-b:a",
      "160k",
      "-ar",
      "48000",
      "-ac",
      "2"
    );
  } else {
    // Include clean silent stereo AAC track for universal compatibility in QuickTime, YouTube, Premiere, & CapCut
    ffmpegArgs.push(
      "-f",
      "lavfi",
      "-t",
      clipDuration.toFixed(3),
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
    opts.preset ?? "veryfast",
    "-crf",
    String(opts.crf ?? 22),
    ...(opts.threads ? ["-threads", String(opts.threads)] : []),
    ...(opts.extraVideoArgs ?? []),
    "-pix_fmt",
    "yuv420p",
    "-t",
    clipDuration.toFixed(3),
    "-movflags",
    "+faststart",
    opts.outputPath
  );

  const ffmpeg = spawn("ffmpeg", ffmpegArgs, {
    stdio: ["pipe", "ignore", "pipe"],
  });

  let stderrBuf = "";
  ffmpeg.stderr.on("data", (chunk: Buffer) => {
    stderrBuf += chunk.toString();
    if (stderrBuf.length > 4000) stderrBuf = stderrBuf.slice(-4000);
  });

  const closePromise = new Promise<void>((resolve, reject) => {
    ffmpeg.on("error", reject);
    ffmpeg.on("close", (code) => {
      if (code === 0) resolve();
      else
        reject(
          new Error(
            `FFmpeg fluid render failed (code ${code}): ${stderrBuf.slice(-400)}`
          )
        );
    });
  });

  const canvas = createCanvas(opts.width, opts.height);
  const ctx = canvas.getContext("2d") as unknown as CanvasRenderingContext2D;
  const serverOffscreenFactory = (w: number, h: number) =>
    createCanvas(w, h) as unknown as CanvasImageSource & {
      getContext: (id: "2d") => CanvasRenderingContext2D | null;
    };

  try {
    for (let frameIdx = 0; frameIdx < totalFrames; frameIdx++) {
      const clipTime = frameIdx / opts.fps;
      const episodeTime = opts.startSec + clipTime;
      const audioLevel = envelope
        ? envelope[frameIdx] ?? 0.25
        : 0.26 + Math.sin(episodeTime * 4.2) * 0.14;

      renderSlideFrame(ctx, {
        width: opts.width,
        height: opts.height,
        timeSec: episodeTime,
        totalDurationSec: opts.totalDurationSec,
        slides: opts.slides,
        captions: opts.captions,
        showCaptions: opts.showCaptions,
        showProgressBar: opts.showProgressBar,
        showVisualizer: opts.showVisualizer,
        audioLevel,
        episodeLabel: opts.episodeLabel,
        createOffscreenCanvas: serverOffscreenFactory,
      });

      const rawRgba = canvas.data();
      if (!ffmpeg.stdin.write(rawRgba)) {
        await new Promise<void>((resolve) => ffmpeg.stdin.once("drain", resolve));
      }

      if (opts.onProgress && (frameIdx % 48 === 0 || frameIdx === totalFrames - 1)) {
        opts.onProgress(frameIdx + 1, totalFrames);
      }
    }
  } finally {
    ffmpeg.stdin.end();
  }

  await closePromise;
}
