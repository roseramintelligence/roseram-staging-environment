import express from "express";
import path from "path";
import os from "os";
import fs from "fs/promises";
import { createReadStream, existsSync } from "fs";
import { spawn } from "child_process";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { geminiGenerateContent } from "./src/lib/geminiRestClient.ts";
import { renderTrainingFluidMp4 } from "./src/lib/trainingServerRenderer.ts";
import type { TrainingVisualThemeId } from "./src/lib/trainingVideoRenderer.ts";
import { ROSERAM_SUITE_EPISODES } from "./src/data/roseramSuiteCatalog.ts";
import {
  getSuiteMastersState,
  resolveSuiteMasterFilePath,
  enqueueSuite60MinBuilds,
  enqueueDrivePublishBuilds,
  cancelSuite60MinQueue,
  clearRuntimeSuiteMasters,
  getStudioChaptersManifest,
  ensureStudioChapterAudioMp3,
  getStudioChapterScript,
} from "./src/lib/suiteMasterEngine.ts";
import {
  getDeepDiveStudioState,
  startOneHourDeepDiveBuild,
  getLocalDeepDiveFilePath,
  clearLocalDeepDiveFile,
  saveYouTubeEmbed,
  removeYouTubeEmbed,
} from "./src/lib/trainingDeepDiveEngine.ts";
import {
  extractBearerToken,
  readPublishedDriveEmbeds,
  listGoogleDriveLessonLibrary,
  uploadMp4ToGoogleDrive,
  deleteFileFromGoogleDrive,
  saveManualDriveEmbedLink,
} from "./src/lib/googleDriveServer.ts";

dotenv.config();

const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: "v1beta",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_VOICES = new Set(["Charon", "Fenrir", "Puck", "Kore", "Zephyr"]);
const ALLOWED_MODELS = new Set([
  "gemini-3.8-flash-lite-tts",
  "gemini-3.8-flash-tts",
]);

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

      const response = await geminiGenerateContent({
        model,
        apiVersion: "v1beta",
        userAgent: "aistudio-build",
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

  app.post("/api/tts/dual-host", async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({
          error:
            "GEMINI_API_KEY is not configured. Please check your API key in Settings > Secrets.",
        });
      }

      const {
        dialogue = [],
        hostAVoice = "Fenrir",
        hostBVoice = "Puck",
      } = req.body ?? {};

      if (!Array.isArray(dialogue) || dialogue.length === 0 || dialogue.length > 20) {
        return res.status(400).json({
          error: "Provide between 1 and 20 dialogue turns for dual-host synthesis.",
        });
      }

      const safeHostA = ALLOWED_VOICES.has(hostAVoice) ? hostAVoice : "Fenrir";
      const safeHostB = ALLOWED_VOICES.has(hostBVoice) ? hostBVoice : "Puck";

      const normalizedTurns = dialogue.map(
        (turn: { speaker?: string; style?: string; text?: string }) => {
          const speaker = turn.speaker === "Devon" ? "Devon" : "Marcus";
          const style =
            typeof turn.style === "string" && turn.style.trim()
              ? turn.style.trim().slice(0, 220)
              : speaker === "Marcus"
                ? "Crystal-clear studio condenser microphone, zero background noise, charismatic founder speaking with warm enthusiasm and high conviction"
                : "Crystal-clear studio condenser microphone, zero background noise, sharp charismatic co-host speaking with genuine excitement and bright energy";
          const spoken = applyBrandPronunciation(
            String(turn.text ?? "").trim().slice(0, 900)
          );
          return { speaker, style, spoken };
        }
      );

      const input = normalizedTurns.map(({ speaker, style, spoken }) => ({
        type: "text" as const,
        text: `${speaker}: ${spoken}`,
        annotations: [
          {
            type: "speech_metadata" as const,
            speaker,
            style,
          },
        ],
      }));

      try {
        const interaction = await audioAi.interactions.create({
          model: "gemini-3.8-flash-tts",
          input: input as never,
          response_format: { type: "audio" },
          generation_config: {
            speech_config: {
              speakers: [
                { speaker: "Marcus", voice: safeHostA },
                { speaker: "Devon", voice: safeHostB },
              ],
            } as never,
          },
          store: false,
        });

        const outputAudio = (
          interaction as unknown as {
            output_audio?: { data?: string; mime_type?: string };
          }
        ).output_audio;

        if (outputAudio?.data) {
          return res.json({
            audioBase64: outputAudio.data,
            mimeType: outputAudio.mime_type || "audio/wav",
          });
        }
      } catch (primaryErr) {
        console.warn(
          "[Dual-Host TTS] Primary gemini-3.8-flash-tts failed, falling back to gemini-3.8-flash-lite-tts turn-by-turn:",
          primaryErr instanceof Error ? primaryErr.message : primaryErr
        );
      }

      // Fallback: synthesize each speaker turn on gemini-3.8-flash-lite-tts and stitch cleanly via FFmpeg
      const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "roseram-dual-"));
      try {
        const turnFiles: string[] = [];
        for (let i = 0; i < normalizedTurns.length; i++) {
          const { speaker, style, spoken } = normalizedTurns[i];
          const voice = speaker === "Devon" ? safeHostB : safeHostA;
          const cleanSpoken = spoken.replace(/\|[^|]+\|/g, "").trim();
          const turnRes = await audioAi.interactions.create({
            model: "gemini-3.8-flash-lite-tts",
            input: [
              {
                type: "text" as const,
                text: cleanSpoken,
                annotations: [
                  {
                    type: "speech_metadata" as const,
                    style,
                  },
                ],
              },
            ] as never,
            response_format: { type: "audio" },
            generation_config: {
              speech_config: [
                {
                  language: "en-US",
                  voice,
                },
              ] as never,
            },
            store: false,
          });

          const turnAudio = (
            turnRes as unknown as {
              output_audio?: { data?: string; mime_type?: string };
            }
          ).output_audio;

          if (!turnAudio?.data) {
            throw new Error(`Fallback TTS returned empty audio on turn ${i + 1}`);
          }

          const ext = turnAudio.mime_type?.includes("mp3") ? "mp3" : "wav";
          const turnPath = path.join(tmpDir, `turn-${String(i).padStart(2, "0")}.${ext}`);
          await fs.writeFile(turnPath, Buffer.from(turnAudio.data, "base64"));
          turnFiles.push(turnPath);
        }

        const outWav = path.join(tmpDir, "merged.wav");
        const ffmpegArgs: string[] = [];
        for (const f of turnFiles) {
          ffmpegArgs.push("-i", f);
        }
        const filterInputs = turnFiles
          .map((_, idx) => `[${idx}:a]aresample=48000,aformat=channel_layouts=stereo[a${idx}]`)
          .join(";");
        const concatRefs = turnFiles.map((_, idx) => `[a${idx}]`).join("");
        const filterComplex = `${filterInputs};${concatRefs}concat=n=${turnFiles.length}:v=0:a=1,aresample=resampler=soxr:precision=28:osr=48000,highpass=f=55[out]`;

        await new Promise<void>((resolve, reject) => {
          const proc = spawn(
            "ffmpeg",
            [
              "-y",
              ...ffmpegArgs,
              "-filter_complex",
              filterComplex,
              "-map",
              "[out]",
              "-ar",
              "48000",
              "-ac",
              "2",
              outWav,
            ],
            { stdio: ["ignore", "ignore", "pipe"] }
          );
          let stderr = "";
          proc.stderr.on("data", (chunk) => {
            stderr += chunk.toString();
          });
          proc.on("error", reject);
          proc.on("close", (code) => {
            if (code === 0) resolve();
            else reject(new Error(`FFmpeg stitch failed (${code}): ${stderr.slice(-240)}`));
          });
        });

        const mergedBuf = await fs.readFile(outWav);
        return res.json({
          audioBase64: mergedBuf.toString("base64"),
          mimeType: "audio/wav",
        });
      } finally {
        await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
      }
    } catch (err: unknown) {
      console.error("[Dual-Host TTS Error]", err);
      const message =
        err instanceof Error ? err.message : "Dual-host synthesis failed.";
      return res.status(500).json({ error: message });
    }
  });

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
            "128k",
            "-ar",
            "44100",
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

  // =========================================================================
  // ROSERAM TRAINING STUDIO ROUTES (/api/training/*)
  // =========================================================================
  const PREBUILT_TRAINING_SLUGS = new Set([
    // Chapter 4: Earn attention. Build trust. (#24–#25)
    "partner-launch-checklist",
    "scale-what-works",
  ]);

  const ALLOWED_TRAINING_THEMES = new Set<string>([
    "volcanic-ember",
    "editorial-ivory",
    "emerald-atelier",
    "blueprint-cobalt",
    "studio-sand",
    "midnight-plum",
    "arctic-slate",
    "graphite-gold",
    "spark-navy",
    "neural-forest",
    "agentic-burgundy",
    "hyper-obsidian",
    "apex-sovereign",
  ]);

  // =========================================================================
  // ROSERAM 5-TIER PRODUCT SUITE ROUTES (/api/suite/*)
  // =========================================================================
  const SUITE_EPISODE_SLUGS = new Set(ROSERAM_SUITE_EPISODES.map((e) => e.id));

  const resolveSuiteVideoAsset = (slug: string) => {
    if (!SUITE_EPISODE_SLUGS.has(slug)) return null;
    const found = resolveSuiteMasterFilePath(slug);
    if (found) {
      const ep = ROSERAM_SUITE_EPISODES.find((e) => e.id === slug);
      const epTag = ep ? `ep${String(ep.number).padStart(2, "0")}-` : "";
      const downloadName = `roseram-${epTag}${slug}-hd.mp4`;
      return {
        filePath: found.filePath,
        filename: found.filename,
        downloadName,
        contentType: "video/mp4",
      };
    }
    const filename = `suite-${slug}.mp4`;
    const filePath = resolvePublicAsset(filename);
    return filePath
      ? {
          filePath,
          filename,
          downloadName: `roseram-${filename}`,
          contentType: "video/mp4",
        }
      : null;
  };

  app.get("/api/suite/masters/status", (_req, res) => {
    return res.json(getSuiteMastersState());
  });

  app.post("/api/suite/masters/build/:slug", (req, res) => {
    const slug = req.params.slug;
    if (!SUITE_EPISODE_SLUGS.has(slug)) {
      return res.status(404).json({ error: "Product suite lesson not found." });
    }
    try {
      const state = enqueueSuite60MinBuilds([slug]);
      return res.status(202).json({ ok: true, state });
    } catch (err: unknown) {
      return res.status(400).json({
        error: err instanceof Error ? err.message : "Could not queue 60-min master build.",
      });
    }
  });

  app.post("/api/suite/masters/queue", (req, res) => {
    const rawSlugs = Array.isArray(req.body?.slugs) ? req.body.slugs : [];
    const slugs = rawSlugs.map((s: unknown) => String(s)).filter((s: string) => SUITE_EPISODE_SLUGS.has(s));
    if (slugs.length === 0) {
      return res.status(400).json({ error: "Provide at least one valid episode slug to queue." });
    }
    try {
      const state = enqueueSuite60MinBuilds(slugs);
      return res.status(202).json({ ok: true, queuedCount: slugs.length, state });
    } catch (err: unknown) {
      return res.status(400).json({
        error: err instanceof Error ? err.message : "Could not start batch render queue.",
      });
    }
  });

  app.post("/api/suite/masters/cancel", (_req, res) => {
    return res.json({ ok: true, state: cancelSuite60MinQueue() });
  });

  app.delete("/api/suite/masters/cache/:slug", (req, res) => {
    const slug = req.params.slug;
    if (slug !== "all" && !SUITE_EPISODE_SLUGS.has(slug)) {
      return res.status(404).json({ error: "Product suite lesson not found." });
    }
    const result = clearRuntimeSuiteMasters(slug === "all" ? undefined : slug);
    return res.json({ ...result, state: getSuiteMastersState() });
  });

  // =========================================================================
  // GOOGLE DRIVE 1080P HOSTING & EMBEDDED STREAMING API (Bearer Token Auth)
  // =========================================================================
  app.get("/api/drive/embeds", (_req, res) => {
    return res.json({ files: readPublishedDriveEmbeds() });
  });

  app.get("/api/drive/library", async (req, res) => {
    const token = extractBearerToken(req.headers.authorization);
    if (!token) {
      return res.status(401).json({ error: "Sign in with Google to access Google Drive." });
    }
    try {
      const library = await listGoogleDriveLessonLibrary(token);
      return res.json(library);
    } catch (err: unknown) {
      const status =
        typeof (err as { status?: number })?.status === "number"
          ? (err as { status: number }).status
          : 500;
      return res.status(status).json({
        error: err instanceof Error ? err.message : "Could not list Google Drive library.",
      });
    }
  });

  app.post("/api/drive/upload/:slug", async (req, res) => {
    const token = extractBearerToken(req.headers.authorization);
    if (!token) {
      return res.status(401).json({ error: "Sign in with Google to upload to Google Drive." });
    }
    const slug = req.params.slug;
    if (!SUITE_EPISODE_SLUGS.has(slug)) {
      return res.status(404).json({ error: "Product suite lesson not found." });
    }
    const found = resolveSuiteVideoAsset(slug);
    if (!found) {
      return res.status(404).json({
        error: "Render the 1080p 60-min .MP4 master first before uploading to Google Drive.",
      });
    }
    try {
      const mastersState = getSuiteMastersState();
      const rec = mastersState.records[slug];
      const overwriteFileId =
        typeof req.body?.overwriteFileId === "string" && req.body.overwriteFileId.trim()
          ? req.body.overwriteFileId.trim()
          : undefined;
      const clearLocalAfterUpload = Boolean(req.body?.clearLocalAfterUpload);

      const uploaded = await uploadMp4ToGoogleDrive({
        token,
        slug,
        filePath: found.filePath,
        durationSec: rec?.durationSec || 3660,
        overwriteFileId,
      });

      if (clearLocalAfterUpload) {
        clearRuntimeSuiteMasters(slug);
      }

      return res.json({
        ok: true,
        ...uploaded,
        mastersState: getSuiteMastersState(),
      });
    } catch (err: unknown) {
      const status =
        typeof (err as { status?: number })?.status === "number"
          ? (err as { status: number }).status
          : 500;
      return res.status(status).json({
        error: err instanceof Error ? err.message : "Google Drive upload failed.",
      });
    }
  });

  app.post("/api/drive/publish-queue", (req, res) => {
    const token = extractBearerToken(req.headers.authorization);
    if (!token) {
      return res.status(401).json({ error: "Sign in with Google to publish lessons to Google Drive." });
    }
    const rawSlugs = Array.isArray(req.body?.slugs) ? req.body.slugs : [];
    const slugs = rawSlugs
      .map((s: unknown) => String(s))
      .filter((s: string) => SUITE_EPISODE_SLUGS.has(s));
    if (slugs.length === 0) {
      return res.status(400).json({ error: "Provide at least one lesson to publish to Google Drive." });
    }
    try {
      const clearLocalAfterUpload = req.body?.clearLocalAfterUpload !== false;
      const state = enqueueDrivePublishBuilds(slugs, token, { clearLocalAfterUpload });
      return res.status(202).json({ ok: true, queuedCount: slugs.length, state });
    } catch (err: unknown) {
      return res.status(400).json({
        error:
          err instanceof Error
            ? err.message
            : "Could not start Google Drive publish pipeline.",
      });
    }
  });

  app.post("/api/drive/link/:slug", async (req, res) => {
    const slug = req.params.slug;
    const fileId = typeof req.body?.fileId === "string" ? req.body.fileId : "";
    if (!SUITE_EPISODE_SLUGS.has(slug)) {
      return res.status(404).json({ error: "Product suite lesson not found." });
    }
    try {
      const record = await saveManualDriveEmbedLink({ slug, fileId });
      return res.json({ ok: true, record, files: readPublishedDriveEmbeds() });
    } catch (err: unknown) {
      const status =
        typeof (err as { status?: number })?.status === "number"
          ? (err as { status: number }).status
          : 400;
      return res.status(status).json({
        error: err instanceof Error ? err.message : "Could not save Google Drive link.",
      });
    }
  });

  app.delete("/api/drive/file/:fileId", async (req, res) => {
    const token = extractBearerToken(req.headers.authorization);
    if (!token) {
      return res.status(401).json({ error: "Sign in with Google to delete files from Google Drive." });
    }
    const fileId = req.params.fileId;
    const slug = typeof req.query.slug === "string" ? req.query.slug : undefined;
    try {
      await deleteFileFromGoogleDrive({ token, fileId, slug });
      return res.json({ ok: true, files: readPublishedDriveEmbeds() });
    } catch (err: unknown) {
      const status =
        typeof (err as { status?: number })?.status === "number"
          ? (err as { status: number }).status
          : 500;
      return res.status(status).json({
        error: err instanceof Error ? err.message : "Could not delete file from Google Drive.",
      });
    }
  });

  app.get("/api/suite/video/stream/:slug", async (req, res) => {
    const found = resolveSuiteVideoAsset(req.params.slug);
    if (!found) {
      return res.status(404).json({
        error: "60-minute HD master not rendered yet. Click 'Render 60-Min HD .MP4' to produce it.",
      });
    }
    return streamMediaWithRanges(req, res, found.filePath, found.contentType);
  });

  app.get("/api/suite/video/download/:slug", async (req, res) => {
    const found = resolveSuiteVideoAsset(req.params.slug);
    if (!found) {
      return res.status(404).json({
        error: "60-minute HD master not rendered yet. Click 'Render 60-Min HD .MP4' to produce it.",
      });
    }
    return streamMediaWithRanges(
      req,
      res,
      found.filePath,
      found.contentType,
      found.downloadName
    );
  });

  // On-demand, zero-static charismatic Marcus & Devon studio voiceovers cached in os.tmpdir()
  const voiceoverCacheDir = path.join(os.tmpdir(), "roseram-studio-voiceovers");
  const voiceoverInFlight = new Map<string, Promise<string>>();

  const ensureStudioVoiceoverMp3 = async (slug: string): Promise<string> => {
    const ep = ROSERAM_SUITE_EPISODES.find((e) => e.id === slug);
    if (!ep) {
      throw new Error("Lesson not found.");
    }
    const safeKey = `studio-v4-${slug.replace(/[^a-zA-Z0-9_-]+/g, "-")}`;
    const targetPath = path.join(voiceoverCacheDir, `${safeKey}.mp3`);
    if (existsSync(targetPath)) return targetPath;

    const existing = voiceoverInFlight.get(safeKey);
    if (existing) return existing;

    const job = (async () => {
      await fs.mkdir(voiceoverCacheDir, { recursive: true });
      const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "roseram-vo-"));
      try {
        const charismaticInput = ep.dialogue.map((turn, idx) => {
          const speaker = turn.speaker === "Devon" ? "Devon" : "Marcus";
          const baseStyle = (turn.style?.trim() || "").replace(/\b(loud|booming|shouting)\b/gi, "enthusiastic");
          const boostedStyle =
            speaker === "Marcus"
              ? `Crystal-clear studio condenser microphone, zero background noise, charismatic founder radiating warm enthusiasm, humor, and magnetic conviction — ${baseStyle}`
              : `Crystal-clear studio condenser microphone, zero background noise, sharp charismatic co-host speaking with genuine excitement, bright personality, and crisp diction — ${baseStyle}`;
          const spoken = applyBrandPronunciation(turn.text.trim());
          const withBreath =
            idx === 0 && !spoken.includes("<breath>") ? `<breath> ${spoken}` : spoken;
          return {
            type: "text" as const,
            text: `${speaker}: ${withBreath}`,
            annotations: [
              {
                type: "speech_metadata" as const,
                speaker,
                style: boostedStyle.slice(0, 260),
              },
            ],
          };
        });

        let rawWavPath: string | null = null;

        // 1. Primary: Flagship Gemini 3.8 Flash TTS (genuine dual-host charisma, laughter & backchanneling)
        if (process.env.GEMINI_API_KEY) {
          try {
            const interaction = await audioAi.interactions.create({
              model: "gemini-3.8-flash-tts",
              input: charismaticInput as never,
              response_format: { type: "audio" },
              generation_config: {
                speech_config: {
                  speakers: [
                    { speaker: "Marcus", voice: "Fenrir" },
                    { speaker: "Devon", voice: "Puck" },
                  ],
                } as never,
              },
              store: false,
            });
            const outAudio = (
              interaction as unknown as { output_audio?: { data?: string } }
            ).output_audio;
            if (outAudio?.data) {
              const wavBuf = Buffer.from(outAudio.data, "base64");
              if (wavBuf.length > 4000) {
                rawWavPath = path.join(tmpDir, "dual_host.wav");
                await fs.writeFile(rawWavPath, wavBuf);
              }
            }
          } catch (primaryErr) {
            console.warn(
              `[Studio Voiceover] Primary gemini-3.8-flash-tts fallback for ${slug}:`,
              primaryErr instanceof Error ? primaryErr.message : primaryErr
            );
          }

          // 2. Fallback: Turn-by-turn Gemini 3.8 Flash Lite TTS with vibrant charismatic styles
          if (!rawWavPath) {
            const turnFiles: string[] = [];
            for (let i = 0; i < ep.dialogue.length; i++) {
              const turn = ep.dialogue[i];
              const speaker = turn.speaker === "Devon" ? "Devon" : "Marcus";
              const voice = speaker === "Devon" ? "Puck" : "Fenrir";
              const style =
                speaker === "Marcus"
                  ? "Crystal-clear studio condenser microphone, zero background noise, charismatic founder speaking with contagious enthusiasm, warm humor, and crisp diction"
                  : "Crystal-clear studio condenser microphone, zero background noise, witty charismatic co-host speaking with genuine excitement and bright delivery";
              const cleanSpoken = applyBrandPronunciation(turn.text)
                .replace(/<[^>]+>/g, " ")
                .replace(/\|[^|]+\|/g, " ")
                .replace(/\s+/g, " ")
                .trim();
              const turnRes = await audioAi.interactions.create({
                model: "gemini-3.8-flash-lite-tts",
                input: [
                  {
                    type: "text" as const,
                    text: cleanSpoken,
                    annotations: [{ type: "speech_metadata" as const, style }],
                  },
                ] as never,
                response_format: { type: "audio" },
                generation_config: {
                  speech_config: [{ language: "en-US", voice }] as never,
                },
                store: false,
              });
              const turnAudio = (
                turnRes as unknown as { output_audio?: { data?: string } }
              ).output_audio;
              if (turnAudio?.data) {
                const p = path.join(tmpDir, `turn-${String(i).padStart(2, "0")}.wav`);
                await fs.writeFile(p, Buffer.from(turnAudio.data, "base64"));
                turnFiles.push(p);
              }
            }

            if (turnFiles.length > 0) {
              rawWavPath = path.join(tmpDir, "stitched.wav");
              const ffInputs: string[] = [];
              for (const f of turnFiles) ffInputs.push("-i", f);
              const fMap = turnFiles
                .map((_, idx) => `[${idx}:a]aresample=48000,aformat=channel_layouts=stereo[a${idx}]`)
                .join(";");
              const refs = turnFiles.map((_, idx) => `[a${idx}]`).join("");
              await new Promise<void>((resolve, reject) => {
                const proc = spawn(
                  "ffmpeg",
                  [
                    "-y",
                    "-v",
                    "error",
                    ...ffInputs,
                    "-filter_complex",
                    `${fMap};${refs}concat=n=${turnFiles.length}:v=0:a=1[out]`,
                    "-map",
                    "[out]",
                    "-ar",
                    "48000",
                    "-ac",
                    "2",
                    rawWavPath!,
                  ],
                  { stdio: ["ignore", "ignore", "pipe"] }
                );
                let stderr = "";
                proc.stderr.on("data", (d: Buffer) => {
                  stderr = (stderr + d.toString()).slice(-500);
                });
                proc.on("error", reject);
                proc.on("close", (code) =>
                  code === 0 ? resolve() : reject(new Error(`Voiceover stitch failed (${code}): ${stderr}`))
                );
              });
            }
          }
        }

        if (!rawWavPath) {
          throw new Error(
            "GEMINI_API_KEY is required to produce studio voiceovers. Please configure your API key in Settings > Secrets."
          );
        }

        // Pure zero-static studio mastering to crisp 48kHz stereo 192kbps MP3 (NO afftdn, NO single-pass loudnorm!)
        const tmpOut = path.join(voiceoverCacheDir, `${safeKey}.${Date.now()}.tmp.mp3`);
        await new Promise<void>((resolve, reject) => {
          const proc = spawn(
            "ffmpeg",
            [
              "-y",
              "-v",
              "error",
              "-i",
              rawWavPath!,
              "-af",
              "aresample=resampler=soxr:precision=28:osr=48000,highpass=f=55",
              "-c:a",
              "libmp3lame",
              "-b:a",
              "192k",
              "-ar",
              "48000",
              "-ac",
              "2",
              tmpOut,
            ],
            { stdio: ["ignore", "ignore", "pipe"] }
          );
          let stderr = "";
          proc.stderr.on("data", (d: Buffer) => {
            stderr = (stderr + d.toString()).slice(-500);
          });
          proc.on("error", reject);
          proc.on("close", (code) =>
            code === 0 ? resolve() : reject(new Error(`Voiceover master failed (${code}): ${stderr}`))
          );
        });

        await fs.rename(tmpOut, targetPath);
        return targetPath;
      } finally {
        await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
      }
    })();

    voiceoverInFlight.set(safeKey, job);
    try {
      return await job;
    } finally {
      voiceoverInFlight.delete(safeKey);
    }
  };

  app.get("/api/suite/chapters/:slug", (req, res) => {
    const slug = req.params.slug;
    if (!SUITE_EPISODE_SLUGS.has(slug)) {
      return res.status(404).json({ error: "Lesson not found." });
    }
    try {
      return res.json(getStudioChaptersManifest(slug));
    } catch (err: unknown) {
      return res.status(500).json({
        error: err instanceof Error ? err.message : "Could not load lesson chapters.",
      });
    }
  });

  app.get("/api/suite/chapter-audio/:slug/:chapterIndex", async (req, res) => {
    const slug = req.params.slug;
    const chapterIndex = Number(req.params.chapterIndex);
    if (!SUITE_EPISODE_SLUGS.has(slug)) {
      return res.status(404).json({ error: "Lesson not found." });
    }
    if (!Number.isInteger(chapterIndex) || chapterIndex < 0 || chapterIndex > 11) {
      return res.status(400).json({ error: "Chapter index must be between 0 and 11." });
    }
    try {
      const { mp3Path } = await ensureStudioChapterAudioMp3(slug, chapterIndex);
      return streamMediaWithRanges(req, res, mp3Path, "audio/mpeg");
    } catch (err: unknown) {
      console.error(`[Studio Chapter Audio Error] ${slug} ch=${chapterIndex}:`, err);
      return res.status(500).json({
        error:
          err instanceof Error
            ? err.message
            : "Could not produce studio chapter voiceover.",
      });
    }
  });

  app.get("/api/suite/chapter-script/:slug/:chapterIndex", async (req, res) => {
    const slug = req.params.slug;
    const chapterIndex = Number(req.params.chapterIndex);
    if (!SUITE_EPISODE_SLUGS.has(slug)) {
      return res.status(404).json({ error: "Lesson not found." });
    }
    if (!Number.isInteger(chapterIndex) || chapterIndex < 0 || chapterIndex > 11) {
      return res.status(400).json({ error: "Chapter index must be between 0 and 11." });
    }
    try {
      const script = await getStudioChapterScript(slug, chapterIndex);
      if (!script) {
        return res.status(404).json({ error: "Chapter script not generated yet." });
      }
      return res.json(script);
    } catch (err: unknown) {
      return res.status(500).json({
        error: err instanceof Error ? err.message : "Could not load chapter script.",
      });
    }
  });

  app.get("/api/suite/voiceover/:slug", async (req, res) => {
    const slug = req.params.slug;
    if (!SUITE_EPISODE_SLUGS.has(slug)) {
      return res.status(404).json({ error: "Lesson not found." });
    }
    try {
      const mp3Path = await ensureStudioVoiceoverMp3(slug);
      return streamMediaWithRanges(req, res, mp3Path, "audio/mpeg");
    } catch (err: unknown) {
      console.error("[Studio Voiceover Error]", err);
      return res.status(500).json({
        error:
          err instanceof Error
            ? err.message
            : "Could not produce studio voiceover.",
      });
    }
  });

  app.get("/api/suite/audio/stream/:slug", async (req, res) => {
    const slug = req.params.slug;
    if (!SUITE_EPISODE_SLUGS.has(slug)) {
      return res.status(404).json({ error: "Product suite episode audio not found." });
    }
    const found = resolveSuiteVideoAsset(slug);
    try {
      const mp3Path = found
        ? await ensureExtractedMp3(`suite-v3-${slug}-${found.filename}`, found.filePath)
        : await ensureStudioVoiceoverMp3(slug);
      return streamMediaWithRanges(req, res, mp3Path, "audio/mpeg");
    } catch (err) {
      console.error("[Suite Audio Extract Error]", err);
      return res.status(500).json({ error: "Could not prepare episode audio." });
    }
  });

  app.get("/api/suite/audio/download/:slug", async (req, res) => {
    const slug = req.params.slug;
    const found = resolveSuiteVideoAsset(slug);
    if (!found) {
      return res.status(404).json({ error: "Product suite episode audio not found." });
    }
    try {
      const mp3Path = await ensureExtractedMp3(`suite-v2-${slug}-${found.filename}`, found.filePath);
      return streamMediaWithRanges(
        req,
        res,
        mp3Path,
        "audio/mpeg",
        `roseram-suite-${slug}.mp3`
      );
    } catch (err) {
      console.error("[Suite Audio Download Error]", err);
      return res.status(500).json({ error: "Could not prepare episode MP3." });
    }
  });

  const resolveTrainingVideoAsset = (slug: string) => {
    if (!PREBUILT_TRAINING_SLUGS.has(slug)) return null;
    const deepDivePath = getLocalDeepDiveFilePath(slug);
    if (deepDivePath) {
      const isWebm = deepDivePath.endsWith(".webm");
      return {
        filePath: deepDivePath,
        filename: `training-${slug}-1hr-1080p.${isWebm ? "webm" : "mp4"}`,
        contentType: isWebm ? "video/webm" : "video/mp4",
      };
    }
    const fallbackName = `training-${slug}.mp4`;
    const fallbackPath = resolvePublicAsset(fallbackName);
    return fallbackPath
      ? { filePath: fallbackPath, filename: fallbackName, contentType: "video/mp4" }
      : null;
  };

  app.get("/assets/training-:slug.:ext(mp4|webm)", async (req, res, next) => {
    const slug = req.params.slug.replace(/-1hr$/, "");
    const found = resolveTrainingVideoAsset(slug);
    if (!found) return next();
    return streamMediaWithRanges(req, res, found.filePath, found.contentType);
  });

  app.get("/api/training/video/stream/:slug", async (req, res) => {
    const found = resolveTrainingVideoAsset(req.params.slug);
    if (!found) {
      return res.status(404).json({ error: "Training video not found." });
    }
    return streamMediaWithRanges(req, res, found.filePath, found.contentType);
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
      found.contentType,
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
    const contentType = filePath.endsWith(".webm") ? "video/webm" : "video/mp4";
    return streamMediaWithRanges(req, res, filePath, contentType);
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
    const isWebm = filePath.endsWith(".webm");
    return streamMediaWithRanges(
      req,
      res,
      filePath,
      isWebm ? "video/webm" : "video/mp4",
      `roseram-training-${slug}-1hr-1080p.${isWebm ? "webm" : "mp4"}`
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
        const safeThemeId: TrainingVisualThemeId = ALLOWED_TRAINING_THEMES.has(
          String(themeId)
        )
          ? (String(themeId) as TrainingVisualThemeId)
          : "spark-navy";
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
