import { spawn } from "child_process";
import { existsSync } from "fs";
import fs from "fs/promises";
import os from "os";
import path from "path";
import {
  type TrainingScene,
  type TrainingCaption,
  type TrainingVisualThemeId,
} from "./trainingVideoRenderer.ts";
import { renderTrainingSlideSvg } from "./trainingSvgRenderer.ts";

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

function runFfmpeg(args: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    const proc = spawn("ffmpeg", args, { stdio: ["ignore", "ignore", "pipe"] });
    let stderrBuf = "";
    proc.stderr.on("data", (chunk: Buffer) => {
      stderrBuf = (stderrBuf + chunk.toString()).slice(-2000);
    });
    proc.on("error", reject);
    proc.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`FFmpeg training render failed (${code}): ${stderrBuf.slice(-400)}`));
    });
  });
}

export async function renderTrainingFluidMp4(
  opts: RenderTrainingMp4Options
): Promise<void> {
  const width = opts.width ?? 1920;
  const height = opts.height ?? 1080;
  const durationSec = Math.max(1, opts.totalDurationSec);
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "roseram-svg-mp4-"));

  try {
    const boundaries = new Set<number>([0]);
    for (const sc of opts.scenes) {
      boundaries.add(Math.max(0, Math.min(durationSec - 0.25, sc.startSec)));
    }
    if (opts.showCaptions !== false && opts.captions.length > 0) {
      for (const cap of opts.captions) {
        boundaries.add(Math.max(0, Math.min(durationSec - 0.25, cap.startSec)));
      }
    }
    const times = Array.from(boundaries).sort((a, b) => a - b);
    const concatLines: string[] = [];
    let lastPng = "";

    for (let i = 0; i < times.length; i++) {
      const startSec = times[i];
      const endSec = i < times.length - 1 ? times[i + 1] : durationSec;
      const dur = Math.max(0.2, endSec - startSec);
      const sampleT = Math.min(endSec - 0.05, startSec + 0.1);
      const scene =
        opts.scenes.find((s) => sampleT >= s.startSec && sampleT < s.endSec) ??
        opts.scenes[opts.scenes.length - 1] ??
        opts.scenes[0];
      const activeCap =
        opts.showCaptions === false
          ? undefined
          : opts.captions.find((c) => sampleT >= c.startSec && sampleT < c.endSec);

      const svg = renderTrainingSlideSvg({
        width,
        height,
        episodeNumber: opts.episodeNumber,
        chapterTitle: opts.chapterTitle,
        lessonTitle: opts.lessonTitle,
        themeId: opts.themeId,
        scene,
        timeSec: sampleT,
        totalDurationSec: durationSec,
        captionText: activeCap?.text,
        showHud: opts.showHud,
      });

      const svgPath = path.join(tmpDir, `s_${String(i).padStart(4, "0")}.svg`);
      const pngName = `s_${String(i).padStart(4, "0")}.png`;
      const pngPath = path.join(tmpDir, pngName);
      await fs.writeFile(svgPath, svg, "utf8");
      await runFfmpeg(["-y", "-threads", "1", "-v", "error", "-i", svgPath, pngPath]);
      concatLines.push(`file '${pngName}'`);
      concatLines.push(`duration ${dur.toFixed(3)}`);
      lastPng = pngName;

      if (opts.onProgress && (i % 4 === 0 || i === times.length - 1)) {
        opts.onProgress(i + 1, times.length);
      }
    }

    if (lastPng) concatLines.push(`file '${lastPng}'`);
    const concatPath = path.join(tmpDir, "frames.txt");
    await fs.writeFile(concatPath, concatLines.join("\n"), "utf8");

    const ffmpegArgs: string[] = [
      "-y",
      "-threads",
      "1",
      "-f",
      "concat",
      "-safe",
      "0",
      "-i",
      concatPath,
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
        "64k",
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
      "-vf",
      "fps=2,format=yuv420p",
      "-c:v",
      "libx264",
      "-preset",
      "veryfast",
      "-tune",
      "stillimage",
      "-profile:v",
      "main",
      "-level",
      "4.0",
      "-bf",
      "0",
      "-g",
      "60",
      "-keyint_min",
      "60",
      "-sc_threshold",
      "0",
      "-crf",
      String(opts.crf ?? 28),
      "-t",
      durationSec.toFixed(3),
      "-movflags",
      "+faststart",
      opts.outputPath
    );

    await runFfmpeg(ffmpegArgs);
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
  }
}
