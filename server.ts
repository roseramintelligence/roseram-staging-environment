import express from "express";
import path from "path";
import os from "os";
import fs from "fs/promises";
import { createReadStream, existsSync } from "fs";
import { spawn } from "child_process";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { renderTrainingFluidMp4 } from "./src/lib/trainingServerRenderer.ts";
import {
  getDeepDiveStudioState,
  startOneHourDeepDiveBuild,
  getLocalDeepDiveFilePath,
  clearLocalDeepDiveFile,
  saveYouTubeEmbed,
  removeYouTubeEmbed,
} from "./src/lib/trainingDeepDiveEngine.ts";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_VOICES = new Set(["Charon", "Fenrir", "Puck", "Kore", "Zephyr"]);
const ALLOWED_MODELS = new Set([
  "gemini-3.8-flash-lite-tts",
  "gemini-3.8-flash-tts",
]);

// Dedicated v1beta client for Gemini 3.8 TTS (required for speechMetadata & speechConfig)
const ttsAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: "v1beta",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function applyBrandPronunciation(text: string): string {
  return text
    .replace(/\bRoseram\.com\/free\b/gi, "Rose Ram dot com slash free")
    .replace(/\bRoseram\.com\b/gi, "Rose Ram dot com")
    .replace(/\bRoseram\b/gi, "Rose Ram");
}

async function synthesizeWithRetry(params: {
  text: string;
  voiceName: string;
  style: string;
  model: string;
}) {
  const { text, voiceName, style, model } = params;
  const spokenText = applyBrandPronunciation(text);
  const maxAttempts = 3;
  let lastError: unknown = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const part: {
        text: string;
        speechMetadata?: { style: string };
      } = { text: spokenText };

      if (style.trim()) {
        part.speechMetadata = { style: style.trim() };
      }

      const response = await ttsAi.models.generateContent({
        model,
        contents: [
          {
            role: "user",
            parts: [part],
          },
        ],
        config: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: {
                voiceName,
              },
            },
          },
        },
      });

      const parts = response.candidates?.[0]?.content?.parts ?? [];
      const audioPart = parts.find((p) => p.inlineData?.data);
      const base64Audio = audioPart?.inlineData?.data;
      const mimeType = audioPart?.inlineData?.mimeType || "audio/wav";

      if (!base64Audio) {
        throw new Error("Gemini TTS returned no audio data for this segment.");
      }

      return { audioBase64: base64Audio, mimeType };
    } catch (err: unknown) {
      lastError = err;
      const status =
        typeof err === "object" && err !== null && "status" in err
          ? Number((err as { status?: number }).status)
          : undefined;
      const message =
        err instanceof Error ? err.message : String(err ?? "Unknown TTS error");

      // Do not retry client-side argument or auth errors
      if (status === 400 || status === 401 || status === 403 || status === 404) {
        throw err;
      }

      if (attempt < maxAttempts) {
        const delayMs = 900 * Math.pow(2, attempt - 1);
        console.warn(
          `[TTS] Attempt ${attempt} failed (${message}). Retrying in ${delayMs}ms...`
        );
        await sleep(delayMs);
      }
    }
  }

  throw lastError;
}

async function startServer() {
  const app = express();
  const defaultJson = express.json({ limit: "10mb" });
  app.use((req, res, next) => {
    if (req.path === "/api/video/render" || req.path === "/api/training/render") {
      return next();
    }
    return defaultJson(req, res, next);
  });

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  // Allowlisted pre-rendered production MP4 episodes
  const PREBUILT_EPISODES: Record<string, string> = {
    ep1: "super-intelligence-ep1-roseram.mp4",
    ep2: "super-intelligence-ep2-roseram.mp4",
    ep3: "super-intelligence-ep3-roseram.mp4",
    ep4: "super-intelligence-ep4-roseram.mp4",
    ep5: "super-intelligence-ep5-roseram.mp4",
    ep6: "super-intelligence-ep6-roseram.mp4",
    ep7: "super-intelligence-ep7-roseram.mp4",
    ep8: "super-intelligence-ep8-roseram.mp4",
    ep9: "super-intelligence-ep9-roseram.mp4",
    ep10: "super-intelligence-ep10-roseram.mp4",
    ep11: "super-intelligence-ep11-roseram.mp4",
    ep12: "super-intelligence-ep12-roseram.mp4",
    ep13: "super-intelligence-ep13-roseram.mp4",
    ep14: "super-intelligence-ep14-roseram.mp4",
    ep15: "super-intelligence-ep15-roseram.mp4",
    ep16: "super-intelligence-ep16-roseram.mp4",
  };

  const resolvePublicAsset = (filename: string): string | null => {
    const candidates = [
      path.resolve(__dirname, "public/assets", filename),
      path.resolve(__dirname, "dist/assets", filename),
    ];
    return candidates.find((p) => existsSync(p)) ?? null;
  };

  app.post("/api/tts/synthesize", async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({
          error:
            "GEMINI_API_KEY is not configured. Please check your API key in Settings > Secrets.",
        });
      }

      const {
        text,
        voiceName = "Charon",
        style = "Authoritative, crisp tech podcast narrator with natural pacing and clear emphasis",
        model = "gemini-3.8-flash-lite-tts",
      } = req.body ?? {};

      if (typeof text !== "string" || !text.trim()) {
        return res.status(400).json({ error: "Segment text is required." });
      }

      if (text.length > 4500) {
        return res.status(400).json({
          error:
            "Segment text is too long. Split text into segments under 4,500 characters.",
        });
      }

      const safeVoice = ALLOWED_VOICES.has(voiceName) ? voiceName : "Charon";
      const safeModel = ALLOWED_MODELS.has(model)
        ? model
        : "gemini-3.8-flash-lite-tts";
      const safeStyle =
        typeof style === "string" ? style.slice(0, 300) : "";

      const result = await synthesizeWithRetry({
        text: text.trim(),
        voiceName: safeVoice,
        style: safeStyle,
        model: safeModel,
      });

      return res.json(result);
    } catch (err: unknown) {
      const status =
        typeof err === "object" && err !== null && "status" in err
          ? Number((err as { status?: number }).status)
          : 500;
      const message =
        err instanceof Error
          ? err.message
          : "Voiceover synthesis failed. Please try again.";

      console.error("[TTS Error]", err);

      if (status === 403 || status === 401) {
        return res.status(status).json({
          error:
            "API key authentication failed. Please check your key in Settings > Secrets.",
        });
      }

      if (status === 429) {
        return res.status(429).json({
          error:
            "Rate limit reached on the Gemini TTS API. Wait a moment and retry remaining segments.",
        });
      }

      return res.status(status >= 400 && status < 600 ? status : 500).json({
        error: message,
      });
    }
  });

  // 100% Free, Zero-API Local FFmpeg Production MP4 Video Renderer
  app.post(
    "/api/video/render",
    express.json({ limit: "80mb" }),
    async (req, res) => {
      let tempDir: string | null = null;

      try {
        const {
          frames,
          startSec = 0,
          endSec = 10,
          width = 1280,
          height = 720,
          fps = 30,
          audioSource = "default",
          episodeId = "ep1",
          customAudioBase64,
          customAudioExt = "mp3",
          filename = "super-intelligence-ep2-roseram.mp4",
        } = req.body ?? {};

        if (!Array.isArray(frames) || frames.length === 0 || frames.length > 260) {
          return res.status(400).json({
            error: "Expected between 1 and 260 slide frames to render.",
          });
        }

        const safeStart = Math.max(0, Number(startSec) || 0);
        const safeEnd = Math.max(safeStart + 0.5, Number(endSec) || safeStart + 10);
        const clipDuration = Math.min(3600, safeEnd - safeStart);

        const safeW = width === 1920 ? 1920 : 1280;
        const safeH = safeW === 1920 ? 1080 : 720;
        const safeFps = fps === 24 ? 24 : 30;
        const safeFilename =
          String(filename || "roseram-video.mp4")
            .replace(/[^a-zA-Z0-9._-]+/g, "-")
            .replace(/^-+|-+$/g, "") || "roseram-video.mp4";
        const finalName = safeFilename.endsWith(".mp4")
          ? safeFilename
          : `${safeFilename}.mp4`;

        tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "roseram-mp4-"));

        // Write slide cue frames & build FFmpeg concat demuxer manifest
        const concatLines: string[] = [];
        let lastFrameFile = "";

        for (let i = 0; i < frames.length; i++) {
          const item = frames[i];
          if (
            !item ||
            typeof item.dataUrl !== "string" ||
            typeof item.durationSec !== "number" ||
            !Number.isFinite(item.durationSec) ||
            item.durationSec <= 0
          ) {
            return res.status(400).json({
              error: `Invalid frame payload at index ${i}.`,
            });
          }

          const match = item.dataUrl.match(
            /^data:image\/(jpeg|jpg|png);base64,([A-Za-z0-9+/=]+)$/
          );
          if (!match) {
            return res.status(400).json({
              error: `Unsupported image encoding at frame ${i}.`,
            });
          }

          const ext = match[1] === "png" ? "png" : "jpg";
          const frameName = `frame_${String(i).padStart(4, "0")}.${ext}`;
          const framePath = path.join(tempDir, frameName);
          await fs.writeFile(framePath, Buffer.from(match[2], "base64"));

          const dur = Math.max(0.1, Math.min(600, item.durationSec));
          concatLines.push(`file '${frameName}'`);
          concatLines.push(`duration ${dur.toFixed(3)}`);
          lastFrameFile = frameName;
        }

        // FFmpeg concat demuxer requires repeating the final file entry without duration
        if (lastFrameFile) {
          concatLines.push(`file '${lastFrameFile}'`);
        }

        const concatPath = path.join(tempDir, "frames.txt");
        await fs.writeFile(concatPath, concatLines.join("\n"), "utf8");

        // Resolve audio input file (optional: supports "default", "custom", or "none")
        let audioPath: string | null = null;
        if (audioSource === "none") {
          audioPath = null;
        } else if (
          audioSource === "custom" &&
          typeof customAudioBase64 === "string" &&
          customAudioBase64.length > 0
        ) {
          const safeExt = /^(mp3|wav|m4a|ogg)$/i.test(String(customAudioExt))
            ? String(customAudioExt).toLowerCase()
            : "mp3";
          const cleanB64 = customAudioBase64.replace(/^data:[^;]+;base64,/, "");
          audioPath = path.join(tempDir, `custom_audio.${safeExt}`);
          await fs.writeFile(audioPath, Buffer.from(cleanB64, "base64"));
        } else {
          const mp4Filename = PREBUILT_EPISODES[String(episodeId)];
          const mp4Path = mp4Filename ? resolvePublicAsset(mp4Filename) : null;
          if (mp4Path) {
            audioPath = mp4Path;
          } else {
            return res.status(404).json({
              error: "Default voiceover media not found on server.",
            });
          }
        }

        const outputPath = path.join(tempDir, "output.mp4");

        const ffmpegArgs: string[] = [
          "-y",
          "-f",
          "concat",
          "-safe",
          "0",
          "-i",
          concatPath,
        ];

        if (audioPath) {
          ffmpegArgs.push(
            "-ss",
            safeStart.toFixed(3),
            "-t",
            clipDuration.toFixed(3),
            "-i",
            audioPath,
            "-map",
            "0:v:0",
            "-map",
            "1:a:0"
          );
        } else {
          ffmpegArgs.push("-map", "0:v:0");
        }

        ffmpegArgs.push(
          "-vf",
          `fps=${safeFps},scale=${safeW}:${safeH}:flags=lanczos,format=yuv420p`,
          "-c:v",
          "libx264",
          "-preset",
          "veryfast",
          "-profile:v",
          "high",
          "-level",
          "4.1",
          "-tune",
          "stillimage",
          "-crf",
          "19",
          "-pix_fmt",
          "yuv420p"
        );

        if (audioPath) {
          ffmpegArgs.push(
            "-c:a",
            "aac",
            "-b:a",
            "192k",
            "-ar",
            "48000",
            "-ac",
            "2"
          );
        }

        ffmpegArgs.push(
          "-t",
          clipDuration.toFixed(3),
          "-movflags",
          "+faststart",
          outputPath
        );

        await new Promise<void>((resolve, reject) => {
          const proc = spawn("ffmpeg", ffmpegArgs, {
            stdio: ["ignore", "ignore", "pipe"],
          });
          let stderrTail = "";

          proc.stderr.on("data", (chunk: Buffer) => {
            stderrTail = (stderrTail + chunk.toString()).slice(-1800);
          });

          const onClientAbort = () => {
            if (!proc.killed) proc.kill("SIGKILL");
          };
          req.on("close", onClientAbort);

          proc.on("error", (err) => {
            req.off("close", onClientAbort);
            reject(err);
          });

          proc.on("close", (code) => {
            req.off("close", onClientAbort);
            if (code === 0) {
              resolve();
            } else {
              reject(
                new Error(
                  `FFmpeg exited with code ${code}: ${stderrTail.trim().split("\n").slice(-3).join(" | ")}`
                )
              );
            }
          });
        });

        const stat = await fs.stat(outputPath);
        res.setHeader("Content-Type", "video/mp4");
        res.setHeader("Content-Length", String(stat.size));
        res.setHeader(
          "Content-Disposition",
          `attachment; filename="${finalName}"`
        );

        const stream = createReadStream(outputPath);
        const dirToClean = tempDir;
        tempDir = null;

        stream.on("close", () => {
          fs.rm(dirToClean, { recursive: true, force: true }).catch(() => {});
        });
        stream.on("error", (err) => {
          console.error("[Video Stream Error]", err);
          fs.rm(dirToClean, { recursive: true, force: true }).catch(() => {});
          if (!res.headersSent) {
            res.status(500).json({ error: "Failed to stream rendered MP4." });
          }
        });

        stream.pipe(res);
      } catch (err: unknown) {
        if (tempDir) {
          fs.rm(tempDir, { recursive: true, force: true }).catch(() => {});
        }
        console.error("[Video Render Error]", err);
        if (!res.headersSent) {
          const message =
            err instanceof Error
              ? err.message
              : "Server video rendering failed.";
          res.status(500).json({ error: message });
        }
      }
    }
  );

  // Helper for reliable HTTP 206 Range streaming (caps open-ended ranges to 4 MiB chunks for instant seek & Cloud Run compatibility)
  const streamMediaWithRanges = async (
    req: express.Request,
    res: express.Response,
    filePath: string,
    contentType: string,
    downloadFilename?: string
  ) => {
    try {
      const stat = await fs.stat(filePath);
      const fileSize = stat.size;
      const rangeHeader = req.headers.range;

      res.setHeader("Accept-Ranges", "bytes");
      res.setHeader("Content-Type", contentType);
      res.setHeader("Cache-Control", "no-cache");
      if (downloadFilename) {
        res.setHeader(
          "Content-Disposition",
          `attachment; filename="${downloadFilename}"`
        );
      }

      if (rangeHeader) {
        const match = rangeHeader.match(/bytes=(\d*)-(\d*)/);
        if (!match) {
          res.status(416).setHeader("Content-Range", `bytes */${fileSize}`).end();
          return;
        }
        const MAX_CHUNK = 4 * 1024 * 1024; // 4 MiB chunk cap
        const start = match[1] ? parseInt(match[1], 10) : 0;
        const requestedEnd = match[2]
          ? parseInt(match[2], 10)
          : Math.min(fileSize - 1, start + MAX_CHUNK - 1);
        const end = Math.min(fileSize - 1, requestedEnd);

        if (isNaN(start) || isNaN(end) || start > end || start >= fileSize) {
          res.status(416).setHeader("Content-Range", `bytes */${fileSize}`).end();
          return;
        }

        res.status(206);
        res.setHeader("Content-Range", `bytes ${start}-${end}/${fileSize}`);
        res.setHeader("Content-Length", String(end - start + 1));
        if (req.method === "HEAD") {
          res.end();
          return;
        }
        const stream = createReadStream(filePath, { start, end });
        stream.on("error", () => {
          if (!res.headersSent) res.status(500).end();
          else res.end();
        });
        res.on("close", () => stream.destroy());
        stream.pipe(res);
        return;
      }

      res.status(200);
      res.setHeader("Content-Length", String(fileSize));
      if (req.method === "HEAD") {
        res.end();
        return;
      }
      const stream = createReadStream(filePath);
      stream.on("error", () => {
        if (!res.headersSent) res.status(500).end();
        else res.end();
      });
      res.on("close", () => stream.destroy());
      stream.pipe(res);
    } catch {
      if (!res.headersSent) {
        res.status(500).json({ error: "Could not stream media file." });
      }
    }
  };

  // Cached on-demand MP3 extraction from bundled MP4 masters eliminates ~267 MB of duplicate audio files in public/assets
  const audioCacheDir = path.join(os.tmpdir(), "roseram-audio-cache");
  const audioExtractInFlight = new Map<string, Promise<string>>();

  const ensureExtractedMp3 = async (
    cacheKey: string,
    sourceMp4Path: string
  ): Promise<string> => {
    const safeKey = cacheKey.replace(/[^a-zA-Z0-9_-]+/g, "-");
    const targetPath = path.join(audioCacheDir, `${safeKey}.mp3`);
    if (existsSync(targetPath)) return targetPath;

    const existingJob = audioExtractInFlight.get(safeKey);
    if (existingJob) return existingJob;

    const job = (async () => {
      await fs.mkdir(audioCacheDir, { recursive: true });
      const tmpOut = path.join(
        audioCacheDir,
        `${safeKey}.${Date.now()}.tmp.mp3`
      );
      await new Promise<void>((resolve, reject) => {
        const proc = spawn(
          "ffmpeg",
          [
            "-y",
            "-threads",
            "1",
            "-v",
            "error",
            "-i",
            sourceMp4Path,
            "-vn",
            "-c:a",
            "libmp3lame",
            "-b:a",
            "64k",
            "-ar",
            "24000",
            "-ac",
            "1",
            tmpOut,
          ],
          { stdio: ["ignore", "ignore", "pipe"] }
        );
        let stderr = "";
        proc.stderr.on("data", (d: Buffer) => {
          stderr = (stderr + d.toString()).slice(-600);
        });
        proc.on("error", reject);
        proc.on("close", (code) =>
          code === 0
            ? resolve()
            : reject(new Error(`Audio extract failed (${code}): ${stderr}`))
        );
      });
      await fs.rename(tmpOut, targetPath);
      return targetPath;
    })();

    audioExtractInFlight.set(safeKey, job);
    try {
      return await job;
    } finally {
      audioExtractInFlight.delete(safeKey);
    }
  };

  app.get("/api/video/stream/:episodeId", async (req, res) => {
    const filename = PREBUILT_EPISODES[req.params.episodeId];
    if (!filename) {
      return res.status(404).json({ error: "Episode video not found." });
    }
    const filePath = resolvePublicAsset(filename);
    if (!filePath) {
      return res.status(404).json({ error: "Rendered MP4 asset not found." });
    }
    return streamMediaWithRanges(req, res, filePath, "video/mp4");
  });

  app.get("/api/video/download/:episodeId", async (req, res) => {
    const filename = PREBUILT_EPISODES[req.params.episodeId];
    if (!filename) {
      return res.status(404).json({ error: "Episode video not found." });
    }
    const filePath = resolvePublicAsset(filename);
    if (!filePath) {
      return res.status(404).json({ error: "Rendered MP4 asset not found." });
    }
    return streamMediaWithRanges(req, res, filePath, "video/mp4", filename);
  });

  app.get("/api/audio/stream/:episodeId", async (req, res) => {
    const epId = req.params.episodeId;
    const mp4Name = PREBUILT_EPISODES[epId];
    if (!mp4Name) {
      return res.status(404).json({ error: "Episode audio not found." });
    }
    const mp4Path = resolvePublicAsset(mp4Name);
    if (!mp4Path) {
      return res.status(404).json({ error: "Episode media asset not found." });
    }
    try {
      const mp3Path = await ensureExtractedMp3(`podcast-${epId}`, mp4Path);
      return streamMediaWithRanges(req, res, mp3Path, "audio/mpeg");
    } catch (err) {
      console.error("[Audio Stream Extract Error]", err);
      return res.status(500).json({ error: "Could not prepare episode audio." });
    }
  });

  app.get("/api/audio/download/:episodeId", async (req, res) => {
    const epId = req.params.episodeId;
    const mp4Name = PREBUILT_EPISODES[epId];
    if (!mp4Name) {
      return res.status(404).json({ error: "Episode audio not found." });
    }
    const mp4Path = resolvePublicAsset(mp4Name);
    if (!mp4Path) {
      return res.status(404).json({ error: "Episode media asset not found." });
    }
    try {
      const mp3Path = await ensureExtractedMp3(`podcast-${epId}`, mp4Path);
      return streamMediaWithRanges(
        req,
        res,
        mp3Path,
        "audio/mpeg",
        `super-intelligence-${epId}-roseram.mp3`
      );
    } catch (err) {
      console.error("[Audio Download Extract Error]", err);
      return res.status(500).json({ error: "Could not prepare episode MP3." });
    }
  });

  // =========================================================================
  // ROSERAM TRAINING STUDIO ROUTES (/api/training/*)
  // =========================================================================
  const PREBUILT_TRAINING_SLUGS = new Set([
    // Chapter 1: Find your unfair advantage
    "choose-one-goal",
    "find-your-first-audience",
    "shape-a-simple-offer",
    "how-models-work",
    "workspace-first-plan",
    "build-a-small-routine",
    // Chapter 2: From blank page to working parts
    "html-css-javascript",
    "choose-a-stack",
    "build-one-component",
    "test-and-fix",
    "connect-tools-safely",
    "hosting-and-env",
    // Chapter 3: Make the work worth doing
    "launch-a-small-site",
    "choose-your-work-path",
    "choose-a-business-type",
    "measure-and-improve",
    "compare-agentic-tools",
    "make-your-first-ai-project",
    // Chapter 4: Earn attention. Build trust.
    "partner-link-and-offer",
    "partner-creative-and-caption",
    "partner-publish-and-schedule",
    "partner-understand-reports",
    "partner-improve-campaign",
    "partner-launch-checklist",
  ]);

  const ALLOWED_TRAINING_THEMES = new Set([
    "volcanic-ember",
    "editorial-ivory",
    "emerald-atelier",
    "blueprint-cobalt",
    "studio-sand",
    "midnight-plum",
    "arctic-slate",
    "graphite-gold",
  ]);

  const resolveTrainingVideoAsset = (slug: string) => {
    if (!PREBUILT_TRAINING_SLUGS.has(slug)) return null;
    const deepDivePath = getLocalDeepDiveFilePath(slug);
    if (deepDivePath) {
      return {
        filePath: deepDivePath,
        filename: `training-${slug}-1hr-1080p.mp4`,
      };
    }
    const fallbackName = `training-${slug}.mp4`;
    const fallbackPath = resolvePublicAsset(fallbackName);
    return fallbackPath ? { filePath: fallbackPath, filename: fallbackName } : null;
  };

  app.get("/assets/training-:slug.mp4", async (req, res, next) => {
    const slug = req.params.slug.replace(/-1hr$/, "");
    const found = resolveTrainingVideoAsset(slug);
    if (!found) return next();
    return streamMediaWithRanges(req, res, found.filePath, "video/mp4");
  });

  app.get("/api/training/video/stream/:slug", async (req, res) => {
    const found = resolveTrainingVideoAsset(req.params.slug);
    if (!found) {
      return res.status(404).json({ error: "Training video not found." });
    }
    return streamMediaWithRanges(req, res, found.filePath, "video/mp4");
  });

  app.get("/api/training/video/download/:slug", async (req, res) => {
    const found = resolveTrainingVideoAsset(req.params.slug);
    if (!found) {
      return res.status(404).json({ error: "Training video not found." });
    }
    return streamMediaWithRanges(
      req,
      res,
      found.filePath,
      "video/mp4",
      `roseram-${found.filename}`
    );
  });

  app.get("/api/training/audio/stream/:slug", async (req, res) => {
    const slug = req.params.slug;
    const found = resolveTrainingVideoAsset(slug);
    if (!found) {
      return res.status(404).json({ error: "Training voiceover not found." });
    }
    try {
      const mp3Path = await ensureExtractedMp3(`training-1hr-${slug}`, found.filePath);
      return streamMediaWithRanges(req, res, mp3Path, "audio/mpeg");
    } catch (err) {
      console.error("[Training Audio Extract Error]", err);
      return res.status(500).json({ error: "Could not prepare training audio." });
    }
  });

  app.get("/api/training/audio/download/:slug", async (req, res) => {
    const slug = req.params.slug;
    const found = resolveTrainingVideoAsset(slug);
    if (!found) {
      return res.status(404).json({ error: "Training voiceover not found." });
    }
    try {
      const mp3Path = await ensureExtractedMp3(`training-1hr-${slug}`, found.filePath);
      return streamMediaWithRanges(
        req,
        res,
        mp3Path,
        "audio/mpeg",
        `roseram-training-${slug}-1hr.mp3`
      );
    } catch (err) {
      console.error("[Training Audio Download Error]", err);
      return res.status(500).json({ error: "Could not prepare training MP3." });
    }
  });

  // =========================================================================
  // 1-HOUR DEEP-DIVE MASTER STUDIO & YOUTUBE EMBED ROUTES
  // =========================================================================
  app.get("/api/training/deep-dive/status", (_req, res) => {
    return res.json(getDeepDiveStudioState());
  });

  app.post("/api/training/deep-dive/build/:slug", async (req, res) => {
    const slug = req.params.slug;
    if (!PREBUILT_TRAINING_SLUGS.has(slug)) {
      return res.status(404).json({ error: "Training lesson not found." });
    }
    const rawTheme = String(req.body?.themeId ?? "");
    const themeId = ALLOWED_TRAINING_THEMES.has(rawTheme)
      ? (rawTheme as
          | "volcanic-ember"
          | "editorial-ivory"
          | "emerald-atelier"
          | "blueprint-cobalt"
          | "studio-sand"
          | "midnight-plum"
          | "arctic-slate"
          | "graphite-gold")
      : undefined;
    try {
      const job = await startOneHourDeepDiveBuild(slug, themeId);
      return res.status(202).json({ job, state: getDeepDiveStudioState() });
    } catch (err: unknown) {
      return res.status(409).json({
        error:
          err instanceof Error
            ? err.message
            : "Could not start 1-hour deep-dive build.",
        state: getDeepDiveStudioState(),
      });
    }
  });

  app.get("/api/training/deep-dive/stream/:slug", async (req, res) => {
    const slug = req.params.slug;
    if (!PREBUILT_TRAINING_SLUGS.has(slug)) {
      return res.status(404).json({ error: "Training lesson not found." });
    }
    const filePath = getLocalDeepDiveFilePath(slug);
    if (!filePath) {
      return res.status(404).json({ error: "No local 1-hour master exists for this episode." });
    }
    return streamMediaWithRanges(req, res, filePath, "video/mp4");
  });

  app.get("/api/training/deep-dive/download/:slug", async (req, res) => {
    const slug = req.params.slug;
    if (!PREBUILT_TRAINING_SLUGS.has(slug)) {
      return res.status(404).json({ error: "Training lesson not found." });
    }
    const filePath = getLocalDeepDiveFilePath(slug);
    if (!filePath) {
      return res.status(404).json({ error: "No local 1-hour master exists for this episode." });
    }
    return streamMediaWithRanges(
      req,
      res,
      filePath,
      "video/mp4",
      `roseram-training-${slug}-1hr-1080p.mp4`
    );
  });

  app.delete("/api/training/deep-dive/local/:slug", (req, res) => {
    const slug = req.params.slug;
    if (slug !== "all" && !PREBUILT_TRAINING_SLUGS.has(slug)) {
      return res.status(404).json({ error: "Training lesson not found." });
    }
    const result = clearLocalDeepDiveFile(slug === "all" ? undefined : slug);
    return res.json({ ...result, state: getDeepDiveStudioState() });
  });

  app.post("/api/training/youtube/:slug", (req, res) => {
    const slug = req.params.slug;
    if (!PREBUILT_TRAINING_SLUGS.has(slug)) {
      return res.status(404).json({ error: "Training lesson not found." });
    }
    const url = String(req.body?.url ?? "").trim();
    const clearLocal = req.body?.clearLocalFile !== false;
    const saved = saveYouTubeEmbed(slug, url);
    if (!saved) {
      return res.status(400).json({
        error: "Enter a valid YouTube video URL (youtube.com/watch?v=… or youtu.be/…).",
      });
    }
    const cleared = clearLocal
      ? clearLocalDeepDiveFile(slug)
      : { cleared: [], freedBytes: 0 };
    return res.json({
      embed: saved,
      cleared,
      state: getDeepDiveStudioState(),
    });
  });

  app.delete("/api/training/youtube/:slug", (req, res) => {
    const slug = req.params.slug;
    if (!PREBUILT_TRAINING_SLUGS.has(slug)) {
      return res.status(404).json({ error: "Training lesson not found." });
    }
    removeYouTubeEmbed(slug);
    return res.json({ ok: true, state: getDeepDiveStudioState() });
  });

  app.post(
    "/api/training/render",
    express.json({ limit: "60mb" }),
    async (req, res) => {
      let tempDir: string | null = null;
      try {
        const {
          slug = "training-lesson",
          episodeNumber = 1,
          chapterTitle = "Roseram Training",
          lessonTitle = "Build Something Useful",
          themeId = "volcanic-ember",
          scenes = [],
          captions = [],
          durationSec = 90,
          showCaptions = true,
          showHud = true,
          customAudioBase64 = null,
          customAudioExt = "wav",
          usePrebuiltAudio = false,
        } = req.body ?? {};

        if (!Array.isArray(scenes) || scenes.length === 0 || scenes.length > 20) {
          return res.status(400).json({ error: "Invalid training scenes payload." });
        }

        const safeDur = Math.max(5, Math.min(360, Number(durationSec) || 90));
        const safeThemeId = ALLOWED_TRAINING_THEMES.has(String(themeId))
          ? (String(themeId) as
              | "volcanic-ember"
              | "editorial-ivory"
              | "emerald-atelier"
              | "blueprint-cobalt"
              | "studio-sand"
              | "midnight-plum"
              | "arctic-slate"
              | "graphite-gold")
          : "volcanic-ember";
        const safeSlug = String(slug)
          .toLowerCase()
          .replace(/[^a-z0-9-]+/g, "-")
          .replace(/^-+|-+$/g, "") || "lesson";
        const safeName = `roseram-training-${String(Number(episodeNumber) || 1).padStart(2, "0")}-${safeSlug}-1080p.mp4`;

        tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "roseram-tr-render-"));
        let audioPath: string | null = null;

        if (typeof customAudioBase64 === "string" && customAudioBase64.length > 0) {
          const safeExt = /^(wav|mp3|m4a)$/i.test(String(customAudioExt))
            ? String(customAudioExt).toLowerCase()
            : "wav";
          const clean = customAudioBase64.replace(/^data:[^;]+;base64,/, "");
          audioPath = path.join(tempDir, `voice.${safeExt}`);
          await fs.writeFile(audioPath, Buffer.from(clean, "base64"));
        } else if (usePrebuiltAudio) {
          const prebuilt = resolveTrainingVideoAsset(safeSlug);
          if (prebuilt) audioPath = prebuilt.filePath;
        }

        const outputPath = path.join(tempDir, "output.mp4");
        await renderTrainingFluidMp4({
          episodeNumber: Number(episodeNumber) || 1,
          chapterTitle: String(chapterTitle).slice(0, 120),
          lessonTitle: String(lessonTitle).slice(0, 160),
          themeId: safeThemeId,
          scenes,
          captions: Array.isArray(captions) ? captions : [],
          totalDurationSec: safeDur,
          audioPath,
          outputPath,
          width: 1920,
          height: 1080,
          fps: 16,
          crf: 26,
          showCaptions: Boolean(showCaptions),
          showHud: Boolean(showHud),
        });

        const stat = await fs.stat(outputPath);
        res.setHeader("Content-Type", "video/mp4");
        res.setHeader("Content-Length", String(stat.size));
        res.setHeader("Content-Disposition", `attachment; filename="${safeName}"`);

        const stream = createReadStream(outputPath);
        const dirToClean = tempDir;
        tempDir = null;
        stream.on("close", () => {
          fs.rm(dirToClean, { recursive: true, force: true }).catch(() => {});
        });
        stream.on("error", () => {
          fs.rm(dirToClean, { recursive: true, force: true }).catch(() => {});
          if (!res.headersSent) res.status(500).end();
        });
        stream.pipe(res);
      } catch (err: unknown) {
        if (tempDir) {
          fs.rm(tempDir, { recursive: true, force: true }).catch(() => {});
        }
        console.error("[Training Render Error]", err);
        if (!res.headersSent) {
          res.status(500).json({
            error:
              err instanceof Error
                ? err.message
                : "Could not render 1080p training video.",
          });
        }
      }
    }
  );

  // Fast cached waveform peaks extraction via local FFmpeg directly from bundled MP4 masters
  const peaksCache = new Map<string, { durationSec: number; peaks: number[] }>();
  app.get("/api/audio/peaks/:episodeId", async (req, res) => {
    const epId = req.params.episodeId;
    const mp4Name = PREBUILT_EPISODES[epId];
    if (!mp4Name) {
      return res.status(404).json({ error: "Episode audio not found." });
    }
    const cached = peaksCache.get(epId);
    if (cached) {
      return res.json(cached);
    }
    const filePath = resolvePublicAsset(mp4Name);
    if (!filePath) {
      return res.status(404).json({ error: "Episode media asset not found." });
    }
    try {
      const sampleRate = 2000;
      const chunks: Buffer[] = [];
      await new Promise<void>((resolve, reject) => {
        const proc = spawn(
          "ffmpeg",
          [
            "-v",
            "error",
            "-i",
            filePath,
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
        proc.stdout.on("data", (d: Buffer) => chunks.push(d));
        proc.on("error", reject);
        proc.on("close", (code) =>
          code === 0 ? resolve() : reject(new Error(`FFmpeg peaks exit ${code}`))
        );
      });
      const raw = Buffer.concat(chunks);
      const totalSamples = Math.floor(raw.length / 2);
      const durationSec = totalSamples / sampleRate;
      const bins = 180;
      const blockSize = Math.max(1, Math.floor(totalSamples / bins));
      const rawPeaks: number[] = [];
      let maxVal = 0.01;
      for (let i = 0; i < bins; i++) {
        const start = i * blockSize;
        const end = Math.min(totalSamples, start + blockSize);
        let peak = 0;
        for (let j = start; j < end; j += 2) {
          const v = Math.abs(raw.readInt16LE(j * 2)) / 32768;
          if (v > peak) peak = v;
        }
        rawPeaks.push(peak);
        if (peak > maxVal) maxVal = peak;
      }
      const result = {
        durationSec: Number(durationSec.toFixed(3)),
        peaks: rawPeaks.map((p) => Number(Math.max(0.08, p / maxVal).toFixed(3))),
      };
      peaksCache.set(epId, result);
      return res.json(result);
    } catch (err) {
      console.error("[Audio Peaks Error]", err);
      return res.status(500).json({ error: "Could not compute waveform peaks." });
    }
  });

  const distDir = path.resolve(__dirname, "dist");
  const distIndexPath = path.join(distDir, "index.html");
  const publicDir = path.resolve(__dirname, "public");
  const useBuiltBundle =
    existsSync(distIndexPath) && process.env.FORCE_VITE_DEV !== "true";

  if (!useBuiltBundle) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        cors: true,
        hmr: false,
        watch: null,
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(
      "/assets",
      express.static(path.join(distDir, "assets"), {
        maxAge: "1y",
        immutable: true,
      })
    );
    app.use(
      express.static(distDir, {
        index: false,
      })
    );
    app.use(express.static(publicDir, { index: false }));
    app.get("*", (_req, res) => {
      res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
      res.setHeader("Pragma", "no-cache");
      res.sendFile(distIndexPath);
    });
  }

  const PORT = Number(process.env.PORT || 3000);
  app.listen(PORT, "0.0.0.0", () => {
    console.log(
      `Roseram Voice Studio running at http://0.0.0.0:${PORT} (${useBuiltBundle ? "dist" : "vite"})`
    );
  });
}

process.on("uncaughtException", (err) => {
  console.error("[UncaughtException]", err);
});
process.on("unhandledRejection", (reason) => {
  console.error("[UnhandledRejection]", reason);
});

startServer();
