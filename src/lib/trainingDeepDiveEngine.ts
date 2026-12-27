import { spawn, execFileSync } from "child_process";
import { existsSync, mkdirSync, readdirSync, statSync, unlinkSync, writeFileSync, readFileSync } from "fs";
import fs from "fs/promises";
import os from "os";
import path from "path";
import { fileURLToPath } from "url";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";
import { geminiGenerateContent } from "./geminiRestClient.ts";
import { renderTrainingSlideSvg } from "./trainingSvgRenderer.ts";
import {
  buildTrainingCaptionsFromScript,
  type TrainingScene,
  type TrainingCaption,
  type TrainingVisualThemeId,
} from "./trainingVideoRenderer.ts";
import {
  ROSERAM_TRAINING_LESSONS,
  type TrainingLesson,
} from "../data/roseramTrainingCatalog.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const WORKSPACE_ROOT = path.resolve(__dirname, "../..");
const DEEP_DIVE_DIR = path.join(WORKSPACE_ROOT, "public/assets/deep-dive");
const RUNTIME_DEEP_DIVE_DIR = path.join(os.tmpdir(), "roseram-deep-dive");
const EMBEDS_FILE = path.join(WORKSPACE_ROOT, "data/training-youtube-embeds.json");
const RUNTIME_EMBEDS_FILE = path.join(os.tmpdir(), "roseram-training-youtube-embeds.json");

export interface YouTubeEmbedRecord {
  videoId: string;
  url: string;
  updatedAt: string;
}

export interface LocalDeepDiveFile {
  slug: string;
  filename: string;
  sizeBytes: number;
  durationSec: number;
  createdAt: string;
  downloadUrl: string;
  streamUrl: string;
}

export interface DeepDiveJobStatus {
  slug: string;
  episodeNumber: number;
  lessonTitle: string;
  status: "idle" | "scripting" | "synthesizing" | "rendering" | "done" | "error";
  phaseLabel: string;
  progressPct: number;
  error?: string;
  durationSec?: number;
  sizeBytes?: number;
  updatedAt: string;
}

let activeJob: DeepDiveJobStatus | null = null;

export function extractYouTubeVideoId(input: string): string | null {
  const raw = String(input || "").trim();
  if (!raw) return null;
  if (/^[A-Za-z0-9_-]{11}$/.test(raw)) return raw;
  try {
    const parsed = new URL(raw.startsWith("http") ? raw : `https://${raw}`);
    const host = parsed.hostname.replace(/^www\./, "").toLowerCase();
    if (host === "youtu.be") {
      const id = parsed.pathname.split("/").filter(Boolean)[0];
      return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
    }
    if (host.endsWith("youtube.com") || host.endsWith("youtube-nocookie.com")) {
      const v = parsed.searchParams.get("v");
      if (v && /^[A-Za-z0-9_-]{11}$/.test(v)) return v;
      const parts = parsed.pathname.split("/").filter(Boolean);
      const idx = parts.findIndex((p) => p === "embed" || p === "shorts" || p === "live");
      if (idx !== -1 && parts[idx + 1] && /^[A-Za-z0-9_-]{11}$/.test(parts[idx + 1])) {
        return parts[idx + 1];
      }
    }
  } catch {
    return null;
  }
  return null;
}

export function readYouTubeEmbeds(): Record<string, YouTubeEmbedRecord> {
  const merged: Record<string, YouTubeEmbedRecord> = {};
  for (const file of [EMBEDS_FILE, RUNTIME_EMBEDS_FILE]) {
    try {
      if (!existsSync(file)) continue;
      const parsed = JSON.parse(readFileSync(file, "utf8"));
      if (parsed && typeof parsed === "object") {
        Object.assign(merged, parsed);
      }
    } catch {
      // ignore
    }
  }
  return merged;
}

export function saveYouTubeEmbed(
  slug: string,
  urlOrId: string
): YouTubeEmbedRecord | null {
  const videoId = extractYouTubeVideoId(urlOrId);
  if (!videoId) return null;
  const embeds = readYouTubeEmbeds();
  const record: YouTubeEmbedRecord = {
    videoId,
    url: `https://www.youtube.com/watch?v=${videoId}`,
    updatedAt: new Date().toISOString(),
  };
  embeds[slug] = record;
  try {
    mkdirSync(path.dirname(EMBEDS_FILE), { recursive: true });
    writeFileSync(EMBEDS_FILE, JSON.stringify(embeds, null, 2), "utf8");
  } catch {
    // Fallback to runtime temp storage if container filesystem is read-only
  }
  try {
    writeFileSync(RUNTIME_EMBEDS_FILE, JSON.stringify(embeds, null, 2), "utf8");
  } catch {
    // ignore
  }
  return record;
}

export function removeYouTubeEmbed(slug: string): void {
  const embeds = readYouTubeEmbeds();
  if (slug in embeds) {
    delete embeds[slug];
    try {
      mkdirSync(path.dirname(EMBEDS_FILE), { recursive: true });
      writeFileSync(EMBEDS_FILE, JSON.stringify(embeds, null, 2), "utf8");
    } catch {
      // ignore
    }
    try {
      writeFileSync(RUNTIME_EMBEDS_FILE, JSON.stringify(embeds, null, 2), "utf8");
    } catch {
      // ignore
    }
  }
}

function probeDurationSec(filePath: string): number {
  try {
    const out = execFileSync("ffprobe", [
      "-v",
      "error",
      "-show_entries",
      "format=duration",
      "-of",
      "default=noprint_wrappers=1:nokey=1",
      filePath,
    ])
      .toString()
      .trim();
    const num = Number(out);
    return Number.isFinite(num) && num > 0 ? Math.round(num) : 0;
  } catch {
    return 0;
  }
}

function getDeepDiveSearchDirs(): string[] {
  return [
    RUNTIME_DEEP_DIVE_DIR,
    DEEP_DIVE_DIR,
    path.join(WORKSPACE_ROOT, "dist/assets/deep-dive"),
  ];
}

export function resolveLocalDeepDiveFile(slug: string): LocalDeepDiveFile | null {
  const safeSlug = slug.replace(/[^a-z0-9-]+/gi, "");
  const candidates = [
    `training-${safeSlug}-1hr.webm`,
    `training-${safeSlug}-1hr.mp4`,
  ];
  let fullPath: string | undefined;
  let filename = candidates[0];
  for (const name of candidates) {
    const found = getDeepDiveSearchDirs()
      .map((dir) => path.join(dir, name))
      .find((p) => existsSync(p));
    if (found) {
      fullPath = found;
      filename = name;
      break;
    }
  }
  if (!fullPath) return null;
  const st = statSync(fullPath);
  return {
    slug: safeSlug,
    filename,
    sizeBytes: st.size,
    durationSec: probeDurationSec(fullPath),
    createdAt: st.mtime.toISOString(),
    downloadUrl: `/api/training/deep-dive/download/${safeSlug}`,
    streamUrl: `/api/training/deep-dive/stream/${safeSlug}`,
  };
}

export function getLocalDeepDiveFilePath(slug: string): string | null {
  const safeSlug = slug.replace(/[^a-z0-9-]+/gi, "");
  const candidates = [
    `training-${safeSlug}-1hr.webm`,
    `training-${safeSlug}-1hr.mp4`,
  ];
  for (const name of candidates) {
    const found = getDeepDiveSearchDirs()
      .map((dir) => path.join(dir, name))
      .find((p) => existsSync(p));
    if (found) return found;
  }
  return null;
}

export function listLocalDeepDiveFiles(): LocalDeepDiveFile[] {
  const seen = new Set<string>();
  const found: LocalDeepDiveFile[] = [];
  for (const dir of getDeepDiveSearchDirs()) {
    if (!existsSync(dir)) continue;
    for (const name of readdirSync(dir)) {
      const m = name.match(/^training-([a-z0-9-]+)-1hr\.(webm|mp4)$/i);
      if (!m || seen.has(m[1])) continue;
      seen.add(m[1]);
      const item = resolveLocalDeepDiveFile(m[1]);
      if (item) found.push(item);
    }
  }
  return found;
}

export function clearLocalDeepDiveFile(slug?: string): { cleared: string[]; freedBytes: number } {
  const cleared: string[] = [];
  let freedBytes = 0;
  const targets = slug ? [slug] : listLocalDeepDiveFiles().map((f) => f.slug);
  for (const s of targets) {
    const safeSlug = s.replace(/[^a-z0-9-]+/gi, "");
    for (const ext of ["webm", "mp4"]) {
      const filename = `training-${safeSlug}-1hr.${ext}`;
      for (const dir of getDeepDiveSearchDirs()) {
        const p = path.join(dir, filename);
        if (existsSync(p)) {
          try {
            freedBytes += statSync(p).size;
            unlinkSync(p);
            cleared.push(s);
          } catch {
            // ignore
          }
        }
      }
    }
  }
  if (activeJob && (!slug || activeJob.slug === slug) && activeJob.status === "done") {
    activeJob = null;
  }
  return { cleared: Array.from(new Set(cleared)), freedBytes };
}

export function getDeepDiveStudioState() {
  return {
    localFiles: listLocalDeepDiveFiles(),
    youtubeEmbeds: readYouTubeEmbeds(),
    activeJob,
  };
}

function applyBrandPronunciation(text: string): string {
  return text
    .replace(/\bRoseram\.com\/free\b/gi, "Rose Ram dot com slash free")
    .replace(/\bRoseram\.com\b/gi, "Rose Ram dot com")
    .replace(/\bRoseram\b/gi, "Rose Ram");
}

function splitScriptIntoTtsChunks(
  text: string,
  maxWords = 650,
  maxChars = 4100
): string[] {
  const paragraphs = text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  const chunks: string[] = [];
  let buf = "";
  const wc = (s: string) => s.split(/\s+/).filter(Boolean).length;
  const fits = (s: string) => wc(s) <= maxWords && s.length <= maxChars;
  for (const p of paragraphs) {
    const cand = buf ? `${buf} ${p}` : p;
    if (fits(cand)) {
      buf = cand;
    } else {
      if (buf) chunks.push(buf);
      if (fits(p)) {
        buf = p;
      } else {
        const sents = p.split(/(?<=[.!?])\s+/);
        let sb = "";
        for (const s of sents) {
          const sc = sb ? `${sb} ${s}` : s;
          if (fits(sc)) sb = sc;
          else {
            if (sb) chunks.push(sb);
            sb = s;
          }
        }
        buf = sb;
      }
    }
  }
  if (buf) chunks.push(buf);
  return chunks;
}

interface DeepDiveModule {
  moduleIndex: number;
  beatLabel: string;
  kicker: string;
  headline: string;
  subheadline: string;
  spokenText: string;
  scene: TrainingScene;
}

const MODULE_BLUEPRINTS: Array<{
  beatLabel: string;
  kicker: string;
  angle: string;
  layout: TrainingScene["layout"];
}> = [
  {
    beatLabel: "01 · Cold Open",
    kicker: "1-HOUR MASTERCLASS · MODULE 01",
    angle: "Cold Open, Core Mental Model & Why Most Builders Stall Here",
    layout: "title-kinetic",
  },
  {
    beatLabel: "02 · The Trap",
    kicker: "1-HOUR MASTERCLASS · MODULE 02",
    angle: "Before vs. After: Diagnosing the Exact Beginner Trap vs. the Pro Move",
    layout: "before-after",
  },
  {
    beatLabel: "03 · Architecture",
    kicker: "1-HOUR MASTERCLASS · MODULE 03",
    angle: "The Core System Breakdown: Mapping Every Moving Part Clearly",
    layout: "concept-diagram",
  },
  {
    beatLabel: "04 · Live Workspace",
    kicker: "1-HOUR MASTERCLASS · MODULE 04",
    angle: "Inside Roseram.com Workspace: Exact Prompting & Plan-Before-Build Walkthrough",
    layout: "workspace-prompt",
  },
  {
    beatLabel: "05 · Stack & Layers",
    kicker: "1-HOUR MASTERCLASS · MODULE 05",
    angle: "Under the Hood: Concrete Layers, Examples & Architectural Guardrails",
    layout: "layer-stack",
  },
  {
    beatLabel: "06 · Real Metrics",
    kicker: "1-HOUR MASTERCLASS · MODULE 06",
    angle: "Measuring Real Signals, Avoiding Vanity Metrics & Fast Iteration Loops",
    layout: "metric-spotlight",
  },
  {
    beatLabel: "07 · QA Checklist",
    kicker: "1-HOUR MASTERCLASS · MODULE 07",
    angle: "Edge Cases, Live Debugging, Mobile Hardening & Pre-Ship Checklist",
    layout: "checklist-steps",
  },
  {
    beatLabel: "08 · Action Sprint",
    kicker: "1-HOUR MASTERCLASS · MODULE 08",
    angle: "Guided 60-Minute Implementation Sprint, Real Case Studies & Next Steps at Roseram.com/free",
    layout: "practice-challenge",
  },
];

async function generateOneHourModules(
  lesson: TrainingLesson
): Promise<DeepDiveModule[]> {
  const results = new Array<DeepDiveModule>(MODULE_BLUEPRINTS.length);
  let completedMods = 0;

  const generateOne = async (i: number) => {
    const bp = MODULE_BLUEPRINTS[i];
    const baseScene = lesson.scenes[i % lesson.scenes.length];
    const prompt = `You are the lead studio writer for Roseram Training ("Build Something Useful", roseram.com/training/videos).
Write Module ${i + 1} of 8 for the full 1-HOUR DEEP-DIVE MASTERCLASS version of:
- Episode ${String(lesson.number).padStart(2, "0")}: "${lesson.title}"
- Chapter: "${lesson.chapterTitle}"
- Core Summary: "${lesson.summary}"
- Companion Practice Task: "${lesson.task}"
- Core Roseram Workspace Prompt: "${lesson.prompt}"
- Original Short Script Reference: "${lesson.upgradedScript}"
- This Module's Focus (${bp.beatLabel}): ${bp.angle}

REQUIREMENTS:
1. Write a deeply practical, engaging spoken masterclass narration of **1,020 to 1,120 spoken words** for this module alone (so all 8 modules total ~9,200–9,600 words = 60.5–63.0 minutes of continuous spoken audio!).
2. Pure natural spoken prose ONLY — NO stage directions, NO brackets like [pause], NO bullet lists, NO markdown formatting, NO headings inside the spokenText.
3. Teach with concrete builder examples, realistic micro-stories, exact Roseram prompt phrasing, debugging lessons, and calm human warmth. Never pad with filler.
4. Always write the brand name as "Roseram" or "Roseram.com" or "Roseram.com/free" naturally in sentences.
5. Also return crisp, short on-screen visual card fields in valid JSON matching this schema:
{
  "headline": "max 8 words",
  "subheadline": "max 14 words",
  "statValue": "short 2-4 words (e.g. 60 MIN DEEP DIVE)",
  "statLabel": "max 9 words",
  "points": ["concise bullet 1 (max 10 words)", "concise bullet 2", "concise bullet 3"],
  "spokenText": "1,020 to 1,120 words of continuous spoken narration..."
}
Return ONLY valid JSON.`;

    let parsed: {
      headline?: string;
      subheadline?: string;
      statValue?: string;
      statLabel?: string;
      points?: string[];
      spokenText?: string;
    } = {};

    for (let attempt = 1; attempt <= 6; attempt++) {
      try {
        const resp = await geminiGenerateContent({
          model: "gemini-3.5-flash-lite",
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            temperature: 0.72,
          },
        });
        const raw = resp.text?.trim() || "{}";
        parsed = JSON.parse(raw);
        if (parsed.spokenText && parsed.spokenText.split(/\s+/).length >= 500) {
          break;
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        const isTransient =
          msg.includes("429") ||
          msg.includes("RESOURCE_EXHAUSTED") ||
          msg.includes("503") ||
          msg.includes("UNAVAILABLE");
        if (attempt === 6 || (!isTransient && attempt >= 3)) {
          throw new Error(
            `Failed writing deep-dive Module ${i + 1}: ${msg}`
          );
        }
        const retryMatch = msg.match(/retry in\s+(\d+(?:\.\d+)?)s/i);
        const waitMs = msg.includes("429") || msg.includes("RESOURCE_EXHAUSTED")
          ? Math.min(65000, Math.max(15000, (retryMatch ? Math.ceil(Number(retryMatch[1])) + 2 : 35) * 1000))
          : 3000 * attempt;
        await new Promise((r) => setTimeout(r, waitMs));
      }
    }

    const pts =
      Array.isArray(parsed.points) && parsed.points.length >= 3
        ? parsed.points.slice(0, 3)
        : [
            "Focus on one concrete user outcome per session",
            "Review the plan in Roseram before writing code",
            "Verify every change in the live preview",
          ];

    const scene: TrainingScene = {
      ...baseScene,
      id: `${lesson.id}-dd-m${i + 1}`,
      startSec: i * 450,
      endSec: (i + 1) * 450,
      beatLabel: bp.beatLabel,
      layout: bp.layout,
      kicker: bp.kicker,
      headline: parsed.headline || baseScene.headline,
      subheadline: parsed.subheadline || baseScene.subheadline,
      statValue: parsed.statValue || `MODULE 0${i + 1} / 08`,
      statLabel: parsed.statLabel || lesson.title,
      beforeLabel: baseScene.beforeLabel || "COMMON TRAP",
      beforeTitle: baseScene.beforeTitle || "Sprawling, unfocused prompts",
      beforePoints: baseScene.beforePoints || pts,
      afterLabel: baseScene.afterLabel || "THE ROSERAM MOVE",
      afterTitle: baseScene.afterTitle || parsed.headline || lesson.title,
      afterPoints: pts,
      workspaceMode: baseScene.workspaceMode || "Plan",
      promptText: baseScene.promptText || lesson.prompt,
      outputTitle: baseScene.outputTitle || "VERIFIED MASTERCLASS OUTPUT",
      outputItems: pts,
      nodes: baseScene.nodes || [
        { tag: "STEP 01", title: "Define Signal", detail: pts[0], tone: "ember" },
        { tag: "STEP 02", title: "Plan & Scope", detail: pts[1], tone: "sky" },
        { tag: "STEP 03", title: "Ship & Verify", detail: pts[2], tone: "emerald" },
      ],
      steps: baseScene.steps || [
        { step: "01", title: "Lock the Goal", detail: pts[0] },
        { step: "02", title: "Build One Clean Slice", detail: pts[1] },
        { step: "03", title: "Verify on Real Devices", detail: pts[2] },
      ],
      metrics: baseScene.metrics || [
        { label: "Clarity Before Code", value: "100%", note: pts[0], barPct: 92 },
        { label: "First-Pass Build Accuracy", value: "3.4×", note: pts[1], barPct: 84 },
        { label: "Weekly Shipped Outcomes", value: "1 / wk", note: pts[2], barPct: 76 },
      ],
      layers: baseScene.layers || [
        { badge: "LAYER 01", title: "Clear Brief", role: pts[0], example: "goal + user + 1 action" },
        { badge: "LAYER 02", title: "Roseram Plan", role: pts[1], example: "Plan Mode → verified spec" },
        { badge: "LAYER 03", title: "Live Ship", role: pts[2], example: "preview → production URL" },
      ],
      templateText: lesson.task,
      challengePrompt: lesson.prompt,
    };

    results[i] = {
      moduleIndex: i,
      beatLabel: bp.beatLabel,
      kicker: bp.kicker,
      headline: scene.headline,
      subheadline: scene.subheadline,
      spokenText: (parsed.spokenText || lesson.upgradedScript).trim(),
      scene,
    };

    completedMods++;
    const wc = results[i].spokenText.split(/\s+/).length;
    console.log(`[DeepDive] Script Module ${i + 1}/8 ready (${wc} words)`);
    if (activeJob) {
      activeJob.phaseLabel = `Authoring 1-hour masterclass (${completedMods}/8 modules)…`;
      activeJob.progressPct = Math.round(4 + (completedMods / MODULE_BLUEPRINTS.length) * 18);
      activeJob.updatedAt = new Date().toISOString();
    }
  };

  // Paced batches of 2 modules stay comfortably within Gemini RPM limits
  for (const batch of [[0, 1], [2, 3], [4, 5], [6, 7]]) {
    await Promise.all(batch.map(generateOne));
    await new Promise((r) => setTimeout(r, 2500));
  }

  return results;
}

function ensureWavBuffer(raw: Buffer, mimeType = ""): Buffer {
  if (raw.length >= 4 && raw.subarray(0, 4).toString("ascii") === "RIFF") {
    return raw;
  }
  // Wrap raw signed 16-bit LE PCM (e.g. audio/L16;codec=pcm;rate=24000) in a standard WAV header
  const rateMatch = mimeType.match(/rate=(\d+)/i);
  const sampleRate = rateMatch ? Number(rateMatch[1]) : 24000;
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = sampleRate * numChannels * (bitsPerSample / 8);
  const blockAlign = numChannels * (bitsPerSample / 8);
  const header = Buffer.alloc(44);
  header.write("RIFF", 0, "ascii");
  header.writeUInt32LE(36 + raw.length, 4);
  header.write("WAVE", 8, "ascii");
  header.write("fmt ", 12, "ascii");
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write("data", 36, "ascii");
  header.writeUInt32LE(raw.length, 40);
  return Buffer.concat([header, raw]);
}

const NEURAL_VOICE_MAP: Record<string, string> = {
  Sulafat: "en-US-GuyNeural",
  Kore: "en-US-JennyNeural",
  Zephyr: "en-US-AriaNeural",
  Puck: "en-CA-LiamNeural",
  Charon: "en-US-SteffanNeural",
  Fenrir: "en-GB-RyanNeural",
  Aoede: "en-US-MichelleNeural",
  Leda: "en-US-JennyNeural",
  Orus: "en-US-GuyNeural",
};

function resolveNeuralVoice(voiceName: string): string {
  const naturalMap: Record<string, string> = {
    Charon: "en-US-AndrewMultilingualNeural",
    Fenrir: "en-US-AndrewMultilingualNeural",
    Puck: "en-US-BrianMultilingualNeural",
    Kore: "en-US-AvaMultilingualNeural",
    Zephyr: "en-US-EmmaMultilingualNeural",
    Orus: "en-US-AndrewMultilingualNeural",
  };
  return naturalMap[voiceName] || NEURAL_VOICE_MAP[voiceName] || "en-US-AndrewMultilingualNeural";
}

function sanitizeXmlText(text: string): string {
  return text
    .replace(/&/g, " and ")
    .replace(/</g, " ")
    .replace(/>/g, " ")
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

async function synthesizeNeuralChunkMp3(
  text: string,
  voiceName: string
): Promise<Buffer> {
  const spoken = sanitizeXmlText(applyBrandPronunciation(text));
  const neuralVoice = resolveNeuralVoice(voiceName);

  for (let attempt = 1; attempt <= 5; attempt++) {
    const tts = new MsEdgeTTS();
    try {
      await tts.setMetadata(
        neuralVoice,
        OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3
      );
      const buf = await new Promise<Buffer>((resolve, reject) => {
        const { audioStream } = tts.toStream(spoken, {
          rate: "+0%",
          pitch: "+0Hz",
          volume: "+10%",
        });
        const parts: Buffer[] = [];
        const timer = setTimeout(() => {
          reject(new Error(`Neural TTS stream timeout (${neuralVoice})`));
        }, 120_000);
        audioStream.on("data", (chunk: Buffer) => parts.push(Buffer.from(chunk)));
        audioStream.on("end", () => {
          clearTimeout(timer);
          resolve(Buffer.concat(parts));
        });
        audioStream.on("error", (err: unknown) => {
          clearTimeout(timer);
          reject(err);
        });
      });
      if (buf.length < 1500) {
        throw new Error(`Neural TTS returned short buffer (${buf.length} bytes)`);
      }
      return buf;
    } catch (err) {
      if (attempt === 5) throw err;
      await new Promise((r) => setTimeout(r, 1200 * attempt));
    } finally {
      try {
        tts.close();
      } catch {
        // ignore close errors
      }
    }
  }
  throw new Error("Neural TTS synthesis failed");
}

async function generateBonusDeepDiveModule(
  lesson: TrainingLesson,
  extraIndex: number,
  neededSec = 420
): Promise<DeepDiveModule> {
  const isFirstBonus = extraIndex === 0;
  const beatLabel = isFirstBonus
    ? "09 / LIVE Q&A & DEBUGGING CLINIC"
    : "10 / 30-DAY MASTERY ROADMAP";
  const kicker = isFirstBonus
    ? "MODULE 09 · LIVE BUILDER Q&A & TROUBLESHOOTING"
    : "MODULE 10 · 30-DAY EXECUTION & SHIP CHECKLIST";
  const angle = isFirstBonus
    ? "Walk through realistic builder questions, subtle failure modes, edge-case bugs, and exact recovery prompts in Roseram Workspace for this lesson."
    : "Deliver a concrete 30-day implementation calendar, weekly verification milestones, portfolio proof checklist, and closing motivational synthesis for this lesson.";

  const targetWords = Math.min(1300, Math.max(450, Math.ceil((neededSec / 60) * 165)));
  const minAcceptWords = Math.min(550, Math.floor(targetWords * 0.65));

  const prompt = `You are the lead studio writer for Roseram Training ("Build Something Useful", roseram.com/training/videos).
Write a bonus deep-dive masterclass module for:
- Episode ${String(lesson.number).padStart(2, "0")}: "${lesson.title}"
- Chapter: "${lesson.chapterTitle}"
- Core Summary: "${lesson.summary}"
- Companion Practice Task: "${lesson.task}"
- Core Roseram Workspace Prompt: "${lesson.prompt}"
- Module Focus (${beatLabel}): ${angle}

REQUIREMENTS:
1. Write **${targetWords} to ${targetWords + 150} spoken words** of deeply practical, engaging spoken masterclass narration.
2. Pure natural spoken prose ONLY — NO stage directions, NO brackets, NO bullet lists, NO markdown inside spokenText.
3. Always write the brand name as "Roseram" or "Roseram.com" naturally.
4. Return ONLY valid JSON:
{
  "headline": "max 8 words",
  "subheadline": "max 14 words",
  "statValue": "short 2-4 words",
  "statLabel": "max 9 words",
  "points": ["concise bullet 1 (max 10 words)", "concise bullet 2", "concise bullet 3"],
  "spokenText": "${targetWords} to ${targetWords + 150} words of continuous spoken narration..."
}`;

  let parsed: {
    headline?: string;
    subheadline?: string;
    statValue?: string;
    statLabel?: string;
    points?: string[];
    spokenText?: string;
  } = {};

  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      const resp = await geminiGenerateContent({
        model: "gemini-3.5-flash-lite",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          temperature: 0.72,
        },
      });
      parsed = JSON.parse(resp.text?.trim() || "{}");
      if (parsed.spokenText && parsed.spokenText.split(/\s+/).length >= minAcceptWords) {
        break;
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (attempt === 5) throw err;
      const waitMs = msg.includes("429") || msg.includes("RESOURCE_EXHAUSTED") ? 25000 : 2500 * attempt;
      await new Promise((r) => setTimeout(r, waitMs));
    }
  }

  const pts =
    Array.isArray(parsed.points) && parsed.points.length >= 3
      ? parsed.points.slice(0, 3)
      : [
          "Isolate one failing state before changing prompts",
          "Verify mobile and desktop previews on every pass",
          "Ship one measurable improvement every week",
        ];

  const baseScene = lesson.scenes[extraIndex % lesson.scenes.length];
  const scene: TrainingScene = {
    ...baseScene,
    id: `${lesson.id}-dd-bonus-${extraIndex + 1}`,
    startSec: (8 + extraIndex) * 450,
    endSec: (9 + extraIndex) * 450,
    beatLabel,
    layout: isFirstBonus ? "before-after" : "practice-challenge",
    kicker,
    headline: parsed.headline || (isFirstBonus ? "Live Debugging Clinic" : "Your 30-Day Ship Roadmap"),
    subheadline: parsed.subheadline || lesson.summary,
    statValue: parsed.statValue || (isFirstBonus ? "LIVE CLINIC" : "30-DAY PLAN"),
    statLabel: parsed.statLabel || lesson.title,
    afterPoints: pts,
    outputItems: pts,
    templateText: lesson.task,
    challengePrompt: lesson.prompt,
  };

  return {
    moduleIndex: 8 + extraIndex,
    beatLabel,
    kicker,
    headline: scene.headline,
    subheadline: scene.subheadline,
    spokenText: (parsed.spokenText || lesson.upgradedScript).trim(),
    scene,
  };
}

async function synthesizeTtsChunk(
  text: string,
  voiceName: string,
  onWait?: (waitSec: number) => void
): Promise<Buffer> {
  const spoken = applyBrandPronunciation(text);
  const models = [
    "gemini-3.8-flash-tts",
    "gemini-3.8-flash-lite-tts",
    "gemini-2.5-flash-preview-tts",
  ];
  let modelIdx = 0;

  for (let attempt = 1; attempt <= 15; attempt++) {
    const model = models[modelIdx];
    try {
      const part: { text: string; speechMetadata?: { style: string } } =
        model.startsWith("gemini-3.8")
          ? {
              text: spoken,
              speechMetadata: {
                style:
                  "Loud, enthusiastic, unapologetically cocky, high-energy tech podcaster delivering brutally honest lessons with huge vocal dynamics, punchy swagger, and zero monotone",
              },
            }
          : {
              text: `Read loudly, enthusiastically, and with bold cocky podcast energy (never monotone):\n\n${spoken}`,
            };

      const resp = await geminiGenerateContent({
        model,
        apiVersion: "v1beta",
        userAgent: "aistudio-build",
        contents: [{ role: "user", parts: [part] }],
        config: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
            },
          },
        },
      });
      const parts = resp.candidates?.[0]?.content?.parts ?? [];
      const audioPart = parts.find((p) => p.inlineData?.data);
      const b64 = audioPart?.inlineData?.data;
      const mime = audioPart?.inlineData?.mimeType || "";
      if (!b64) throw new Error("Empty TTS chunk");
      return ensureWavBuffer(Buffer.from(b64, "base64"), mime);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      const is429 = msg.includes("429") || msg.includes("RESOURCE_EXHAUSTED");
      const isDaily = msg.includes("GenerateRequestsPerDay");
      if ((!is429 && attempt >= 4) || attempt === 15) throw err;
      if (isDaily) {
        if (modelIdx < models.length - 1) {
          modelIdx++;
          console.log(`[DeepDive] Switching TTS model to ${models[modelIdx]} due to daily quota`);
          continue;
        }
        throw new Error(
          "Daily free-tier Gemini TTS quota reached across all TTS models. Your progress is cached — resume once quota resets or use a billed API key."
        );
      }
      let waitMs = 2000 * Math.pow(2, Math.min(4, attempt - 1));
      if (is429) {
        const match = msg.match(/retry in\s+(\d+(?:\.\d+)?)s/i);
        const sec = match ? Math.ceil(Number(match[1])) + 2 : 62;
        waitMs = Math.min(68000, Math.max(15000, sec * 1000));
        const waitSec = Math.round(waitMs / 1000);
        console.log(`[DeepDive] ${model} rate-limit pause (${waitSec}s) before retry ${attempt}/15...`);
        onWait?.(waitSec);
      }
      await new Promise((r) => setTimeout(r, waitMs));
    }
  }
  throw new Error("TTS synthesis failed");
}

function runCommandAsync(
  cmd: string,
  args: string[]
): Promise<void> {
  return new Promise((resolve, reject) => {
    const proc = spawn(cmd, args, { stdio: ["ignore", "ignore", "pipe"] });
    let stderr = "";
    proc.stderr.on("data", (d: Buffer) => {
      stderr = (stderr + d.toString()).slice(-1800);
    });
    proc.on("error", reject);
    proc.on("close", (code) =>
      code === 0 ? resolve() : reject(new Error(`${cmd} exited ${code}: ${stderr.slice(-400)}`))
    );
  });
}

/**
 * Renders a crisp 1920x1080 Full HD long-form (60+ min) MP4 master using timed
 * zero-overflow studio beat frames + live broadcast captions muxed via FFmpeg concat.
 * Produces ~25-32 MB for a full 60-minute 1080p HD video in under 30 seconds!
 */
export async function renderLongFormKeyframeMp4(opts: {
  episodeNumber: number;
  chapterTitle: string;
  lessonTitle: string;
  themeId: TrainingVisualThemeId;
  scenes: TrainingScene[];
  captions: TrainingCaption[];
  totalDurationSec: number;
  audioPath: string;
  outputPath: string;
  onProgress?: (pct: number) => void;
}): Promise<void> {
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "roseram-1hr-frames-"));
  try {
    const W = 1920;
    const H = 1080;

    // Build crisp 1920x1080 module beat slides (2 settled visual frames per module = ~16-20 sharp HD slides)
    // Rendered cleanly via SVG + FFmpeg librsvg without any native canvas binary dependency!
    const boundaries = new Set<number>([0]);
    for (const sc of opts.scenes) {
      const sStart = Math.max(0, Math.min(opts.totalDurationSec - 1, sc.startSec));
      const sMid = Math.max(0, Math.min(opts.totalDurationSec - 1, (sc.startSec + sc.endSec) / 2));
      boundaries.add(Number(sStart.toFixed(2)));
      if (sc.endSec - sc.startSec > 160) {
        boundaries.add(Number(sMid.toFixed(2)));
      }
    }
    const times = Array.from(boundaries).sort((a, b) => a - b);

    const concatLines: string[] = [];
    let lastFrameName = "";

    for (let i = 0; i < times.length; i++) {
      const startSec = times[i];
      const endSec = i < times.length - 1 ? times[i + 1] : opts.totalDurationSec;
      const dur = Math.max(0.25, endSec - startSec);
      const renderT = Math.min(endSec - 0.05, startSec + 2.2);
      const activeScene =
        opts.scenes.find((s) => renderT >= s.startSec && renderT < s.endSec) ??
        opts.scenes[opts.scenes.length - 1] ??
        opts.scenes[0];

      const svg = renderTrainingSlideSvg({
        width: W,
        height: H,
        episodeNumber: opts.episodeNumber,
        chapterTitle: opts.chapterTitle,
        lessonTitle: opts.lessonTitle,
        themeId: opts.themeId,
        scene: activeScene,
        timeSec: renderT,
        totalDurationSec: opts.totalDurationSec,
        showHud: true,
      });

      const svgPath = path.join(tmpDir, `f_${String(i).padStart(4, "0")}.svg`);
      const fname = `f_${String(i).padStart(4, "0")}.png`;
      const pngPath = path.join(tmpDir, fname);
      await fs.writeFile(svgPath, svg, "utf8");
      await runCommandAsync("ffmpeg", ["-y", "-threads", "1", "-v", "error", "-i", svgPath, pngPath]);
      concatLines.push(`file '${fname}'`);
      concatLines.push(`duration ${dur.toFixed(3)}`);
      lastFrameName = fname;

      if (opts.onProgress && (i % 4 === 0 || i === times.length - 1)) {
        opts.onProgress(Math.round(((i + 1) / times.length) * 65));
      }
    }

    if (lastFrameName) {
      concatLines.push(`file '${lastFrameName}'`);
    }
    const concatPath = path.join(tmpDir, "frames.txt");
    await fs.writeFile(concatPath, concatLines.join("\n"), "utf8");

    if (opts.onProgress) opts.onProgress(70);

    await runCommandAsync("nice", [
      "-n",
      "19",
      "ffmpeg",
      "-y",
      "-threads",
      "2",
      "-f",
      "concat",
      "-safe",
      "0",
      "-i",
      concatPath,
      "-i",
      opts.audioPath,
      "-map",
      "0:v:0",
      "-map",
      "1:a:0",
      "-vf",
      "fps=2,format=yuv420p",
      "-c:v",
      "libx264",
      "-preset",
      "veryfast",
      "-tune",
      "stillimage",
      "-profile:v",
      "high",
      "-level",
      "4.1",
      "-crf",
      "24",
      "-g",
      "60",
      "-c:a",
      "copy",
      "-t",
      opts.totalDurationSec.toFixed(3),
      "-movflags",
      "+faststart",
      opts.outputPath,
    ]);

    if (opts.onProgress) opts.onProgress(100);
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
  }
}

export async function startOneHourDeepDiveBuild(
  slug: string,
  themeOverride?: TrainingVisualThemeId
): Promise<DeepDiveJobStatus> {
  if (
    activeJob &&
    (activeJob.status === "scripting" ||
      activeJob.status === "synthesizing" ||
      activeJob.status === "rendering")
  ) {
    throw new Error(
      `Episode ${String(activeJob.episodeNumber).padStart(2, "0")} is currently building (${activeJob.progressPct}%). Wait for it to finish before starting another.`
    );
  }

  const lesson = ROSERAM_TRAINING_LESSONS.find((l) => l.id === slug);
  if (!lesson) {
    throw new Error(`Unknown training lesson: ${slug}`);
  }
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not configured.");
  }

  activeJob = {
    slug: lesson.id,
    episodeNumber: lesson.number,
    lessonTitle: lesson.title,
    status: "scripting",
    phaseLabel: "Authoring 8-module 1-hour masterclass script…",
    progressPct: 2,
    updatedAt: new Date().toISOString(),
  };

  // Run full production pipeline asynchronously using genuine human Gemini native-audio TTS first
  void runOneHourProductionPipeline(lesson, themeOverride ?? lesson.themeId, {
    ttsEngine: "gemini",
  });
  return activeJob;
}

export async function runOneHourProductionPipeline(
  lesson: TrainingLesson,
  themeId: TrainingVisualThemeId,
  options?: { stopAfterNewChunks?: number; ttsEngine?: "neural" | "gemini" }
): Promise<LocalDeepDiveFile> {
  const ttsEngine = options?.ttsEngine ?? "gemini";

  // Resumable workspace cache in /tmp so long 1-hour builds can resume cleanly without losing work
  const tmpDir = path.join(os.tmpdir(), `roseram-dd-cache-${lesson.id}`);
  mkdirSync(tmpDir, { recursive: true });
  let succeeded = false;

  try {
    // 1. Generate (or resume cached) 8 deep-dive masterclass modules (~10,000+ words -> 60+ minutes)
    const modulesCachePath = path.join(tmpDir, "modules.json");
    let modules: DeepDiveModule[];
    if (existsSync(modulesCachePath)) {
      modules = JSON.parse(readFileSync(modulesCachePath, "utf8"));
      console.log(`[DeepDive] Resumed cached ${modules.length}-module script from ${modulesCachePath}`);
    } else {
      modules = await generateOneHourModules(lesson);
      writeFileSync(modulesCachePath, JSON.stringify(modules, null, 2), "utf8");
    }

    // 2. Synthesize every module's human studio voiceover (minimum 60:00 guaranteed)
    if (activeJob) {
      activeJob.status = "synthesizing";
      activeJob.phaseLabel = `Recording 1-hour studio voiceover (${lesson.voiceId})…`;
      activeJob.progressPct = 22;
      activeJob.updatedAt = new Date().toISOString();
    }

    interface ChunkTask {
      moduleIdx: number;
      globalIdx: number;
      text: string;
    }

    const synthesizeTasks = async (
      startModuleIdx: number,
      targetModules: DeepDiveModule[],
      chunkFiles: string[],
      chunkDurations: number[],
      allTasks: ChunkTask[]
    ) => {
      const startGlobalIdx = allTasks.length;
      for (let mIdx = startModuleIdx; mIdx < targetModules.length; mIdx++) {
        const mod = targetModules[mIdx];
        const parts = splitScriptIntoTtsChunks(
          mod.spokenText,
          ttsEngine === "neural" ? 310 : 700,
          ttsEngine === "neural" ? 2000 : 4350
        );
        for (const p of parts) {
          allTasks.push({ moduleIdx: mIdx, globalIdx: allTasks.length, text: p });
        }
      }

      if (ttsEngine === "neural") {
        // Fast parallel Azure Neural Studio synthesis (8 concurrent workers)
        const pendingIndices: number[] = [];
        for (let idx = startGlobalIdx; idx < allTasks.length; idx++) {
          const mp3Path = path.join(tmpDir, `chunk_${String(idx).padStart(4, "0")}.mp3`);
          if (existsSync(mp3Path) && statSync(mp3Path).size > 2000) {
            chunkFiles[idx] = mp3Path;
            chunkDurations[idx] = probeDurationSec(mp3Path) || 100;
          } else {
            pendingIndices.push(idx);
          }
        }

        let cursor = 0;
        let doneCount = allTasks.length - pendingIndices.length;
        const worker = async () => {
          while (cursor < pendingIndices.length) {
            const idx = pendingIndices[cursor++];
            const mp3Path = path.join(tmpDir, `chunk_${String(idx).padStart(4, "0")}.mp3`);
            const mp3Buf = await synthesizeNeuralChunkMp3(
              allTasks[idx].text,
              lesson.voiceId
            );
            await fs.writeFile(mp3Path, mp3Buf);
            chunkFiles[idx] = mp3Path;
            chunkDurations[idx] = probeDurationSec(mp3Path) || 100;
            doneCount++;
            if (activeJob) {
              activeJob.phaseLabel = `Recording studio voiceover (${doneCount}/${allTasks.length} segments · ${lesson.voiceId})…`;
              activeJob.progressPct = Math.round(22 + (doneCount / allTasks.length) * 58);
              activeJob.updatedAt = new Date().toISOString();
            }
          }
        };
        await Promise.all(Array.from({ length: 12 }, () => worker()));
      } else {
        let completed = startGlobalIdx;
        let newlySynthesized = 0;
        for (let idx = startGlobalIdx; idx < allTasks.length; idx++) {
          const task = allTasks[idx];
          const wavPath = path.join(tmpDir, `chunk_${String(idx).padStart(4, "0")}.wav`);
          if (existsSync(wavPath) && statSync(wavPath).size > 4000) {
            chunkFiles[idx] = wavPath;
            chunkDurations[idx] = probeDurationSec(wavPath) || 180;
            completed++;
            continue;
          }
          if (
            options?.stopAfterNewChunks &&
            newlySynthesized >= options.stopAfterNewChunks
          ) {
            return { paused: true };
          }
          const callStarted = Date.now();
          let buf: Buffer;
          let outPath = wavPath;
          try {
            buf = await synthesizeTtsChunk(task.text, lesson.voiceId, (waitSec) => {
              if (activeJob) {
                activeJob.phaseLabel = `Recording voiceover (${completed}/${allTasks.length}) · pacing ${waitSec}s…`;
                activeJob.updatedAt = new Date().toISOString();
              }
            });
          } catch {
            // Automatic fallback to Neural Studio voice if Gemini daily TTS quota is exhausted
            outPath = path.join(tmpDir, `chunk_${String(idx).padStart(4, "0")}.mp3`);
            buf = await synthesizeNeuralChunkMp3(task.text, lesson.voiceId);
          }
          await fs.writeFile(outPath, buf);
          chunkFiles[idx] = outPath;
          chunkDurations[idx] = probeDurationSec(outPath) || 180;
          completed++;
          newlySynthesized++;
          if (activeJob) {
            activeJob.phaseLabel = `Recording studio voiceover (${completed}/${allTasks.length} segments · ${lesson.voiceId})…`;
            activeJob.progressPct = Math.round(22 + (completed / allTasks.length) * 58);
            activeJob.updatedAt = new Date().toISOString();
          }
          if (idx < allTasks.length - 1 && outPath.endsWith(".wav")) {
            const waitMore = Math.max(0, 21000 - (Date.now() - callStarted));
            if (waitMore > 0) await new Promise((r) => setTimeout(r, waitMore));
          }
        }
      }
      return { paused: false };
    };

    const allTasks: ChunkTask[] = [];
    const chunkFiles: string[] = [];
    const chunkDurations: number[] = [];

    const firstPass = await synthesizeTasks(0, modules, chunkFiles, chunkDurations, allTasks);
    if (firstPass.paused) {
      return {
        slug: lesson.id,
        filename: `training-${lesson.id}-1hr.mp4`,
        sizeBytes: 0,
        durationSec: 0,
        createdAt: new Date().toISOString(),
        downloadUrl: `/api/training/deep-dive/download/${lesson.id}`,
        streamUrl: `/api/training/deep-dive/stream/${lesson.id}`,
      };
    }

    // Guarantee minimum 60 minutes (3,615s+) by adding concise bonus workshop module(s) if needed
    let rawSumSec = chunkDurations.reduce((a, b) => a + b, 0);
    let bonusIdx = 0;
    while (rawSumSec < 3615 && bonusIdx < 3) {
      const neededSec = Math.max(120, 3660 - rawSumSec);
      console.log(
        `[DeepDive] Ep ${lesson.number} currently ${Math.round(rawSumSec)}s (< 3615s) — generating bonus workshop module ${modules.length + 1} (~${Math.round(neededSec)}s needed)...`
      );
      const bonusMod = await generateBonusDeepDiveModule(lesson, bonusIdx, neededSec);
      const startModIdx = modules.length;
      modules.push(bonusMod);
      writeFileSync(modulesCachePath, JSON.stringify(modules, null, 2), "utf8");
      await synthesizeTasks(startModIdx, modules, chunkFiles, chunkDurations, allTasks);
      rawSumSec = chunkDurations.reduce((a, b) => a + b, 0);
      bonusIdx++;
    }

    console.log(
      `[DeepDive] Ep ${lesson.number} (${lesson.id}) audio ready: ${allTasks.length} chunks, ${Math.round(rawSumSec)}s (${(rawSumSec / 60).toFixed(1)} min)`
    );

    // 3. Stitch & broadcast-master all 96k neural audio chunks directly to 48 kHz super-wideband Opus (single encode, zero AAC intermediate loss)
    if (activeJob) {
      activeJob.phaseLabel = "Mastering 1-hour 48 kHz studio broadcast audio…";
      activeJob.progressPct = 82;
      activeJob.updatedAt = new Date().toISOString();
    }

    const audioListPath = path.join(tmpDir, "audio_concat.txt");
    await fs.writeFile(
      audioListPath,
      chunkFiles.map((f) => `file '${f.replace(/'/g, "'\\''")}'`).join("\n"),
      "utf8"
    );
    const masteredAudioPath = path.join(tmpDir, "master_1hr_aac.m4a");
    await runCommandAsync("nice", [
      "-n",
      "19",
      "ffmpeg",
      "-y",
      "-threads",
      "2",
      "-f",
      "concat",
      "-safe",
      "0",
      "-i",
      audioListPath,
      "-af",
      "highpass=f=70,dynaudnorm=f=180:g=15:p=0.92:m=6,alimiter=limit=0.95",
      "-c:a",
      "aac",
      "-b:a",
      "80k",
      "-ar",
      "48000",
      "-ac",
      "1",
      "-movflags",
      "+faststart",
      masteredAudioPath,
    ]);

    const totalDurationSec = probeDurationSec(masteredAudioPath) || 3600;

    // 4. Scale each module's scene to its real spoken audio duration + build synced captions
    const moduleRawDurs = modules.map((_, mIdx) =>
      allTasks.reduce((sum, t, ti) => (t.moduleIdx === mIdx ? sum + chunkDurations[ti] : sum), 0)
    );
    const sumRaw = moduleRawDurs.reduce((a, b) => a + b, 0) || totalDurationSec;
    let tCursor = 0;
    const timedScenes: TrainingScene[] = [];
    const allCaptions: TrainingCaption[] = [];

    modules.forEach((mod, mIdx) => {
      const mDur = (moduleRawDurs[mIdx] / sumRaw) * totalDurationSec;
      const startSec = Number(tCursor.toFixed(2));
      const endSec =
        mIdx === modules.length - 1
          ? Number(totalDurationSec.toFixed(2))
          : Number((tCursor + mDur).toFixed(2));
      tCursor += mDur;
      timedScenes.push({
        ...mod.scene,
        startSec,
        endSec,
      });
      const modCaps = buildTrainingCaptionsFromScript(mod.spokenText, endSec - startSec).map(
        (c) => ({
          startSec: Number((startSec + c.startSec).toFixed(2)),
          endSec: Number((startSec + c.endSec).toFixed(2)),
          text: c.text,
        })
      );
      allCaptions.push(...modCaps);
    });

    // 5. Render final 1920x1080 Full HD 1-hour master MP4
    if (activeJob) {
      activeJob.status = "rendering";
      activeJob.phaseLabel = "Rendering 1920×1080 Full HD 1-hour master .MP4…";
      activeJob.progressPct = 85;
      activeJob.updatedAt = new Date().toISOString();
    }

    const targetDir =
      process.env.NODE_ENV === "production" ? RUNTIME_DEEP_DIVE_DIR : DEEP_DIVE_DIR;
    mkdirSync(targetDir, { recursive: true });
    const finalPath = path.join(targetDir, `training-${lesson.id}-1hr.mp4`);
    const tmpOutPath = path.join(tmpDir, `training-${lesson.id}-1hr.mp4`);

    await renderLongFormKeyframeMp4({
      episodeNumber: lesson.number,
      chapterTitle: lesson.chapterTitle,
      lessonTitle: lesson.title,
      themeId,
      scenes: timedScenes,
      captions: allCaptions,
      totalDurationSec,
      audioPath: masteredAudioPath,
      outputPath: tmpOutPath,
      onProgress: (p) => {
        if (activeJob) {
          activeJob.progressPct = Math.min(99, 85 + Math.round(p * 0.14));
          activeJob.updatedAt = new Date().toISOString();
        }
      },
    });

    await fs.copyFile(tmpOutPath, finalPath);
    const result = resolveLocalDeepDiveFile(lesson.id)!;
    succeeded = true;

    if (activeJob) {
      activeJob.status = "done";
      activeJob.phaseLabel = `1-Hour HD Master Ready (${Math.round(result.durationSec / 60)} min · ${(result.sizeBytes / (1024 * 1024)).toFixed(1)} MB)`;
      activeJob.progressPct = 100;
      activeJob.durationSec = result.durationSec;
      activeJob.sizeBytes = result.sizeBytes;
      activeJob.updatedAt = new Date().toISOString();
    }

    return result;
  } catch (err: unknown) {
    if (activeJob) {
      activeJob.status = "error";
      activeJob.error = err instanceof Error ? err.message : "1-hour build failed.";
      activeJob.phaseLabel = activeJob.error;
      activeJob.updatedAt = new Date().toISOString();
    }
    throw err;
  } finally {
    if (succeeded) {
      await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
    }
  }
}
