import express from "express";
import path from "path";
import os from "os";
import fs from "fs/promises";
import { createReadStream, existsSync } from "fs";
import { spawn } from "child_process";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";
import { renderTrainingFluidMp4 } from "./src/lib/trainingServerRenderer";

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
          const relAsset =
            episodeId === "ep16"
              ? "assets/super-intelligence-ep16-roseram.mp3"
              : episodeId === "ep15"
                ? "assets/super-intelligence-ep15-roseram.mp3"
              : episodeId === "ep14"
                ? "assets/super-intelligence-ep14-roseram.mp3"
              : episodeId === "ep13"
                ? "assets/super-intelligence-ep13-roseram.mp3"
              : episodeId === "ep12"
                ? "assets/super-intelligence-ep12-roseram.mp3"
              : episodeId === "ep11"
                ? "assets/super-intelligence-ep11-roseram.mp3"
                : episodeId === "ep10"
                  ? "assets/super-intelligence-ep10-roseram.mp3"
                : episodeId === "ep9"
                  ? "assets/super-intelligence-ep9-roseram.mp3"
              : episodeId === "ep8"
                ? "assets/super-intelligence-ep8-roseram.mp3"
                : episodeId === "ep7"
                ? "assets/super-intelligence-ep7-roseram.mp3"
                : episodeId === "ep6"
                  ? "assets/super-intelligence-ep6-roseram.mp3"
                  : episodeId === "ep5"
                    ? "assets/super-intelligence-ep5-roseram.mp3"
                    : episodeId === "ep4"
                      ? "assets/super-intelligence-ep4-roseram.mp3"
                      : episodeId === "ep3"
                        ? "assets/super-intelligence-ep3-roseram.mp3"
                        : episodeId === "ep2"
                          ? "assets/super-intelligence-ep2-roseram.mp3"
                          : "assets/aistudio/super-intelligence-ep1-roseram_7e973327.mp3";
          const defaultPublic = path.resolve(__dirname, "public", relAsset);
          const defaultDist = path.resolve(__dirname, "dist", relAsset);
          if (existsSync(defaultPublic)) {
            audioPath = defaultPublic;
          } else if (existsSync(defaultDist)) {
            audioPath = defaultDist;
          } else {
            return res.status(404).json({
              error: "Default voiceover MP3 not found on server.",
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

  // Instant streaming & download routes for pre-rendered production MP4 episodes (allowlisted)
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

  app.get("/api/video/stream/:episodeId", async (req, res) => {
    const filename = PREBUILT_EPISODES[req.params.episodeId];
    if (!filename) {
      return res.status(404).json({ error: "Episode video not found." });
    }
    const candidates = [
      path.resolve(__dirname, "public/assets", filename),
      path.resolve(__dirname, "dist/assets", filename),
    ];
    const filePath = candidates.find((p) => existsSync(p));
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
    const candidates = [
      path.resolve(__dirname, "public/assets", filename),
      path.resolve(__dirname, "dist/assets", filename),
    ];
    const filePath = candidates.find((p) => existsSync(p));
    if (!filePath) {
      return res.status(404).json({ error: "Rendered MP4 asset not found." });
    }
    return streamMediaWithRanges(req, res, filePath, "video/mp4", filename);
  });

  // Instant streaming & download routes for pre-rendered episode MP3 voiceovers (allowlisted)
  const PREBUILT_AUDIO: Record<string, { relPath: string; downloadName: string }> = {
    ep1: {
      relPath: "assets/aistudio/super-intelligence-ep1-roseram_7e973327.mp3",
      downloadName: "super-intelligence-ep1-roseram.mp3",
    },
    ep2: {
      relPath: "assets/super-intelligence-ep2-roseram.mp3",
      downloadName: "super-intelligence-ep2-roseram.mp3",
    },
    ep3: {
      relPath: "assets/super-intelligence-ep3-roseram.mp3",
      downloadName: "super-intelligence-ep3-roseram.mp3",
    },
    ep4: {
      relPath: "assets/super-intelligence-ep4-roseram.mp3",
      downloadName: "super-intelligence-ep4-roseram.mp3",
    },
    ep5: {
      relPath: "assets/super-intelligence-ep5-roseram.mp3",
      downloadName: "super-intelligence-ep5-roseram.mp3",
    },
    ep6: {
      relPath: "assets/super-intelligence-ep6-roseram.mp3",
      downloadName: "super-intelligence-ep6-roseram.mp3",
    },
    ep7: {
      relPath: "assets/super-intelligence-ep7-roseram.mp3",
      downloadName: "super-intelligence-ep7-roseram.mp3",
    },
    ep8: {
      relPath: "assets/super-intelligence-ep8-roseram.mp3",
      downloadName: "super-intelligence-ep8-roseram.mp3",
    },
    ep9: {
      relPath: "assets/super-intelligence-ep9-roseram.mp3",
      downloadName: "super-intelligence-ep9-roseram.mp3",
    },
    ep10: {
      relPath: "assets/super-intelligence-ep10-roseram.mp3",
      downloadName: "super-intelligence-ep10-roseram.mp3",
    },
    ep11: {
      relPath: "assets/super-intelligence-ep11-roseram.mp3",
      downloadName: "super-intelligence-ep11-roseram.mp3",
    },
    ep12: {
      relPath: "assets/super-intelligence-ep12-roseram.mp3",
      downloadName: "super-intelligence-ep12-roseram.mp3",
    },
    ep13: {
      relPath: "assets/super-intelligence-ep13-roseram.mp3",
      downloadName: "super-intelligence-ep13-roseram.mp3",
    },
    ep14: {
      relPath: "assets/super-intelligence-ep14-roseram.mp3",
      downloadName: "super-intelligence-ep14-roseram.mp3",
    },
    ep15: {
      relPath: "assets/super-intelligence-ep15-roseram.mp3",
      downloadName: "super-intelligence-ep15-roseram.mp3",
    },
    ep16: {
      relPath: "assets/super-intelligence-ep16-roseram.mp3",
      downloadName: "super-intelligence-ep16-roseram.mp3",
    },
  };

  app.get("/api/audio/stream/:episodeId", async (req, res) => {
    const entry = PREBUILT_AUDIO[req.params.episodeId];
    if (!entry) {
      return res.status(404).json({ error: "Episode audio not found." });
    }
    const candidates = [
      path.resolve(__dirname, "public", entry.relPath),
      path.resolve(__dirname, "dist", entry.relPath),
    ];
    const filePath = candidates.find((p) => existsSync(p));
    if (!filePath) {
      return res.status(404).json({ error: "Episode MP3 asset not found." });
    }
    return streamMediaWithRanges(req, res, filePath, "audio/mpeg");
  });

  app.get("/api/audio/download/:episodeId", async (req, res) => {
    const entry = PREBUILT_AUDIO[req.params.episodeId];
    if (!entry) {
      return res.status(404).json({ error: "Episode audio not found." });
    }
    const candidates = [
      path.resolve(__dirname, "public", entry.relPath),
      path.resolve(__dirname, "dist", entry.relPath),
    ];
    const filePath = candidates.find((p) => existsSync(p));
    if (!filePath) {
      return res.status(404).json({ error: "Episode MP3 asset not found." });
    }
    return streamMediaWithRanges(
      req,
      res,
      filePath,
      "audio/mpeg",
      entry.downloadName
    );
  });

  // =========================================================================
  // ROSERAM TRAINING STUDIO ROUTES (/api/training/*)
  // =========================================================================
  const PREBUILT_TRAINING_SLUGS = new Set([
    "choose-one-goal",
    "find-your-first-audience",
    "shape-a-simple-offer",
    "how-models-work",
    "workspace-first-plan",
    "build-a-small-routine",
  ]);

  const resolveTrainingAsset = (slug: string, ext: "mp4" | "mp3") => {
    if (!PREBUILT_TRAINING_SLUGS.has(slug)) return null;
    const filename = `training-${slug}.${ext}`;
    const candidates = [
      path.resolve(__dirname, "public/assets", filename),
      path.resolve(__dirname, "dist/assets", filename),
    ];
    const filePath = candidates.find((p) => existsSync(p));
    return filePath ? { filePath, filename } : null;
  };

  app.get("/api/training/video/stream/:slug", async (req, res) => {
    const found = resolveTrainingAsset(req.params.slug, "mp4");
    if (!found) {
      return res.status(404).json({ error: "Training video not found." });
    }
    return streamMediaWithRanges(req, res, found.filePath, "video/mp4");
  });

  app.get("/api/training/video/download/:slug", async (req, res) => {
    const found = resolveTrainingAsset(req.params.slug, "mp4");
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
    const found = resolveTrainingAsset(req.params.slug, "mp3");
    if (!found) {
      return res.status(404).json({ error: "Training voiceover not found." });
    }
    return streamMediaWithRanges(req, res, found.filePath, "audio/mpeg");
  });

  app.get("/api/training/audio/download/:slug", async (req, res) => {
    const found = resolveTrainingAsset(req.params.slug, "mp3");
    if (!found) {
      return res.status(404).json({ error: "Training voiceover not found." });
    }
    return streamMediaWithRanges(
      req,
      res,
      found.filePath,
      "audio/mpeg",
      `roseram-${found.filename}`
    );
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
          const prebuilt = resolveTrainingAsset(safeSlug, "mp3");
          if (prebuilt) audioPath = prebuilt.filePath;
        }

        const outputPath = path.join(tempDir, "output.mp4");
        await renderTrainingFluidMp4({
          episodeNumber: Number(episodeNumber) || 1,
          chapterTitle: String(chapterTitle).slice(0, 120),
          lessonTitle: String(lessonTitle).slice(0, 160),
          scenes,
          captions: Array.isArray(captions) ? captions : [],
          totalDurationSec: safeDur,
          audioPath,
          outputPath,
          width: 1920,
          height: 1080,
          fps: 20,
          crf: 21,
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

  // Fast cached waveform peaks extraction via local FFmpeg (avoids 600MB+ browser decodeAudioData RAM spikes on 30-min MP3s)
  const peaksCache = new Map<string, { durationSec: number; peaks: number[] }>();
  app.get("/api/audio/peaks/:episodeId", async (req, res) => {
    const epId = req.params.episodeId;
    const entry = PREBUILT_AUDIO[epId];
    if (!entry) {
      return res.status(404).json({ error: "Episode audio not found." });
    }
    const cached = peaksCache.get(epId);
    if (cached) {
      return res.json(cached);
    }
    const candidates = [
      path.resolve(__dirname, "public", entry.relPath),
      path.resolve(__dirname, "dist", entry.relPath),
    ];
    const filePath = candidates.find((p) => existsSync(p));
    if (!filePath) {
      return res.status(404).json({ error: "Episode MP3 asset not found." });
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
