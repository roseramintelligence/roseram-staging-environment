import { spawn, execFileSync } from "child_process";
import { existsSync, mkdirSync, readdirSync, statSync, unlinkSync } from "fs";
import fs from "fs/promises";
import os from "os";
import path from "path";
import { fileURLToPath } from "url";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";
import { geminiGenerateContent } from "./geminiRestClient.ts";
import type { TrainingScene } from "./trainingVideoRenderer.ts";
import {
  buildUniqueVisualStoryboard,
  renderDynamicSuiteFrameSvg,
} from "./suiteVisualDirector.ts";
import {
  renderExplainerFilmMp4,
  renderExplainerPosterJpg,
} from "./explainerFilmExporter.ts";
import {
  ROSERAM_SUITE_EPISODES,
  ROSERAM_SUITE_TIERS,
  type SuiteEpisode,
} from "../data/roseramSuiteCatalog.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const WORKSPACE_ROOT = path.resolve(__dirname, "../..");
const PUBLIC_ASSETS_DIR = path.join(WORKSPACE_ROOT, "public/assets");
const DIST_ASSETS_DIR = path.join(WORKSPACE_ROOT, "dist/assets");
const RUNTIME_SUITE_60M_DIR = path.join(os.tmpdir(), "roseram-suite-60m");

export interface SuiteMasterRecord {
  slug: string;
  filename: string;
  sizeBytes: number;
  durationSec: number;
  is60MinMaster: boolean;
  storage: "bundled" | "runtime";
  updatedAt: string;
  streamUrl: string;
  downloadUrl: string;
}

export interface SuiteMasterJobStatus {
  slug: string;
  episodeNumber: number;
  tierName: string;
  lessonTitle: string;
  status: "idle" | "scripting" | "synthesizing" | "rendering" | "done" | "error";
  phaseLabel: string;
  progressPct: number;
  error?: string;
  durationSec?: number;
  sizeBytes?: number;
  updatedAt: string;
}

let activeSuiteJob: SuiteMasterJobStatus | null = null;
let pendingQueue: string[] = [];
let isProcessingQueue = false;
let cancelRequested = false;

// Cache ffprobe duration lookups by path+mtime so status polling stays instant (<1ms)
const durationCache = new Map<string, number>();

export function probeMediaDurationSec(filePath: string): number {
  try {
    const st = statSync(filePath);
    const cacheKey = `${filePath}:${st.size}:${st.mtimeMs}`;
    const cached = durationCache.get(cacheKey);
    if (cached !== undefined) return cached;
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
    const dur = Number.isFinite(num) && num > 0 ? Math.round(num) : 0;
    durationCache.set(cacheKey, dur);
    return dur;
  } catch {
    return 0;
  }
}

function getTierForEpisode(episode: SuiteEpisode) {
  return (
    ROSERAM_SUITE_TIERS.find((t) => t.id === episode.tierId) ?? ROSERAM_SUITE_TIERS[0]
  );
}

function resolveCoverImagePath(tierId: string): string | null {
  const candidates = [
    path.join(PUBLIC_ASSETS_DIR, "suite-covers", `${tierId}-cover.jpg`),
    path.join(DIST_ASSETS_DIR, "suite-covers", `${tierId}-cover.jpg`),
  ];
  return candidates.find((p) => existsSync(p)) ?? null;
}

export function resolveSuiteMasterFilePath(slug: string): {
  filePath: string;
  filename: string;
  storage: "bundled" | "runtime";
} | null {
  const safeSlug = slug.replace(/[^a-z0-9-]+/gi, "");
  const runtimeName = `suite-${safeSlug}-60m.mp4`;
  const runtimePath = path.join(RUNTIME_SUITE_60M_DIR, runtimeName);
  if (existsSync(runtimePath) && statSync(runtimePath).size > 50_000) {
    return { filePath: runtimePath, filename: runtimeName, storage: "runtime" };
  }

  const bundledName = `suite-${safeSlug}.mp4`;
  for (const dir of [PUBLIC_ASSETS_DIR, DIST_ASSETS_DIR]) {
    const p = path.join(dir, bundledName);
    if (existsSync(p) && statSync(p).size > 50_000) {
      return { filePath: p, filename: bundledName, storage: "bundled" };
    }
  }
  return null;
}

export function getSuiteMasterRecord(slug: string): SuiteMasterRecord | null {
  const found = resolveSuiteMasterFilePath(slug);
  if (!found) return null;
  const st = statSync(found.filePath);
  const dur = probeMediaDurationSec(found.filePath);
  return {
    slug,
    filename: found.filename,
    sizeBytes: st.size,
    durationSec: dur,
    is60MinMaster: dur >= 3540,
    storage: found.storage,
    updatedAt: st.mtime.toISOString(),
    streamUrl: `/api/suite/video/stream/${slug}`,
    downloadUrl: `/api/suite/video/download/${slug}`,
  };
}

export function getSuiteMastersState() {
  const records: Record<string, SuiteMasterRecord> = {};
  let ready60MinCount = 0;
  let readyPreviewCount = 0;
  let runtimeBytes = 0;

  for (const ep of ROSERAM_SUITE_EPISODES) {
    const rec = getSuiteMasterRecord(ep.id);
    if (rec) {
      records[ep.id] = rec;
      if (rec.is60MinMaster) ready60MinCount++;
      else readyPreviewCount++;
      if (rec.storage === "runtime") runtimeBytes += rec.sizeBytes;
    }
  }

  return {
    totalEpisodes: ROSERAM_SUITE_EPISODES.length,
    ready60MinCount,
    readyPreviewCount,
    runtimeBytes,
    records,
    activeJob: activeSuiteJob,
    queue: [...pendingQueue],
  };
}

export function clearRuntimeSuiteMasters(slug?: string): {
  cleared: string[];
  freedBytes: number;
} {
  const cleared: string[] = [];
  let freedBytes = 0;
  if (!existsSync(RUNTIME_SUITE_60M_DIR)) {
    return { cleared, freedBytes };
  }

  const files = readdirSync(RUNTIME_SUITE_60M_DIR);
  for (const name of files) {
    const m = name.match(/^suite-([a-z0-9-]+)-60m\.mp4$/i);
    if (!m) continue;
    if (slug && m[1] !== slug) continue;
    const p = path.join(RUNTIME_SUITE_60M_DIR, name);
    try {
      freedBytes += statSync(p).size;
      unlinkSync(p);
      cleared.push(m[1]);
    } catch {
      // ignore
    }
  }
  return { cleared, freedBytes };
}

function applyBrandPronunciation(text: string): string {
  return text
    .replace(/\bRoseram\.com\/products\/roseram-([a-z]+)\b/gi, "Rose Ram dot com slash products slash Rose Ram $1")
    .replace(/\bRoseram\.com\/free\b/gi, "Rose Ram dot com slash free")
    .replace(/\bRoseram\.com\b/gi, "Rose Ram dot com")
    .replace(/\bRoseram\b/gi, "Rose Ram");
}

function sanitizeSpokenText(text: string): string {
  return applyBrandPronunciation(text)
    .replace(/<[^>]+>/g, " ")
    .replace(/\|[^|]+\|/g, " ")
    .replace(/\[[^\]]+\]/g, " ")
    .replace(/&/g, " and ")
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function runCommandAsync(cmd: string, args: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    const proc = spawn(cmd, args, { stdio: ["ignore", "ignore", "pipe"] });
    let stderr = "";
    proc.stderr.on("data", (d: Buffer) => {
      stderr = (stderr + d.toString()).slice(-1800);
    });
    proc.on("error", reject);
    proc.on("close", (code) =>
      code === 0
        ? resolve()
        : reject(new Error(`${cmd} exited ${code}: ${stderr.slice(-400)}`))
    );
  });
}

async function synthesizeDualHostTurnMp3(
  speaker: "Marcus" | "Devon",
  text: string
): Promise<Buffer> {
  const spoken = sanitizeSpokenText(text);
  if (!spoken) {
    throw new Error("Empty turn text");
  }
  // Marcus: Bold, commanding, energetic founder (AndrewNeural -> GuyNeural fallback)
  // Devon: Ultra-natural, sharp, energetic co-host (BrianMultilingualNeural -> SteffanNeural fallback)
  const candidates =
    speaker === "Devon"
      ? [
          { voice: "en-US-BrianMultilingualNeural", opts: { volume: "+10%" } },
          { voice: "en-US-SteffanNeural", opts: { volume: "+10%" } },
          { voice: "en-US-GuyNeural", opts: { volume: "+10%" } },
        ]
      : [
          { voice: "en-US-AndrewNeural", opts: { volume: "+10%" } },
          { voice: "en-US-GuyNeural", opts: { volume: "+10%" } },
          { voice: "en-US-ChristopherNeural", opts: { volume: "+10%" } },
        ];

  for (let attempt = 0; attempt < 6; attempt++) {
    const { voice, opts } = candidates[attempt % candidates.length];
    const tts = new MsEdgeTTS();
    try {
      await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3);
      const buf = await new Promise<Buffer>((resolve, reject) => {
        const { audioStream } = tts.toStream(spoken, opts);
        const parts: Buffer[] = [];
        const timer = setTimeout(() => {
          reject(new Error(`Neural TTS timeout (${voice})`));
        }, 90_000);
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
      if (buf.length < 1000) {
        throw new Error(`Short TTS buffer (${buf.length} bytes)`);
      }
      return buf;
    } catch (err) {
      if (attempt === 5) throw err;
      await new Promise((r) => setTimeout(r, 700 * (attempt + 1)));
    } finally {
      try {
        tts.close();
      } catch {
        // ignore
      }
    }
  }
  throw new Error("Dual-host neural synthesis failed");
}

interface DualHostTurn {
  speaker: "Marcus" | "Devon";
  text: string;
}

interface Suite60MinModule {
  moduleIndex: number;
  beatLabel: string;
  kicker: string;
  headline: string;
  subheadline: string;
  turns: DualHostTurn[];
  scene: TrainingScene;
}

const SUITE_MODULE_BLUEPRINTS: Array<{
  beatLabel: string;
  kicker: string;
  angle: string;
  layout: TrainingScene["layout"];
}> = [
  {
    beatLabel: "01 · Cold Open",
    kicker: "60-MIN MASTERCLASS · MODULE 01 OF 12",
    angle:
      "Blunt Cold Open, Core Identity Thesis (Anyone can code an app; almost nobody develops the person worthy of real income), and Why This Exact Lesson Separates Winners From Spectators",
    layout: "title-kinetic",
  },
  {
    beatLabel: "02 · Excuse vs Standard",
    kicker: "60-MIN MASTERCLASS · MODULE 02 OF 12",
    angle:
      "Brutal Before vs After Breakdown: Tearing Apart Amateur Excuses, Procrastination, and Low-Status Habits vs. the High-Ticket Operator Standard",
    layout: "before-after",
  },
  {
    beatLabel: "03 · Core Architecture",
    kicker: "60-MIN MASTERCLASS · MODULE 03 OF 12",
    angle:
      "Deep System Architecture: Mapping All 3 Moving Parts Step-by-Step and Showing Why Structure Beats Random Hustle",
    layout: "concept-diagram",
  },
  {
    beatLabel: "04 · Buyer Psychology",
    kicker: "60-MIN MASTERCLASS · MODULE 04 OF 12",
    angle:
      "Inside the High-Ticket Buyer's Mind: Why Decision-Makers Gladly Pay $100 to $3,000 for Conviction, Clarity, and Leadership While Ignoring Begging Marketers",
    layout: "before-after",
  },
  {
    beatLabel: "05 · Live Playbook",
    kicker: "60-MIN MASTERCLASS · MODULE 05 OF 12",
    angle:
      "Word-for-Word Scripts, Live Roseram Workspace Prompts, High-Conviction Hooks, and Real Conversations You Can Deploy Today",
    layout: "workspace-prompt",
  },
  {
    beatLabel: "06 · Real Case Teardowns",
    kicker: "60-MIN MASTERCLASS · MODULE 06 OF 12",
    angle:
      "Concrete Real-World Case Studies & Teardowns: Comparing an Operator Who Closed Clean High-Ticket Deals vs. Someone Who Talked Themselves Out of the Sale",
    layout: "concept-diagram",
  },
  {
    beatLabel: "07 · Mastery Stack",
    kicker: "60-MIN MASTERCLASS · MODULE 07 OF 12",
    angle:
      "The Deep Mastery Stack: Self-Development, Personal Discipline, Communication Authority, and Delivery Standards Compounding Together",
    layout: "layer-stack",
  },
  {
    beatLabel: "08 · 75% Commission Math",
    kicker: "60-MIN MASTERCLASS · MODULE 08 OF 12",
    angle:
      "Unfiltered Business & 75% Eligible Net Commission Economics: Exact Monthly Income Models Across Spark ($18.75), Neural ($75), Agentic ($375), Hyper ($750), and Apex ($2,250)",
    layout: "metric-spotlight",
  },
  {
    beatLabel: "09 · Objection Clinic",
    kicker: "60-MIN MASTERCLASS · MODULE 09 OF 12",
    angle:
      "Live Objection Destruction Clinic: Handling 'Too Expensive', 'No Time', 'Not Technical', and 'Need to Think' With Ice-Cold High-Status Composure",
    layout: "checklist-steps",
  },
  {
    beatLabel: "10 · Daily Self-Mastery",
    kicker: "60-MIN MASTERCLASS · MODULE 10 OF 12",
    angle:
      "Building the Person Behind the Business: Morning Standards, Physical Energy, Emotional Control in Dry Weeks, and Ignoring Anonymous Critics",
    layout: "layer-stack",
  },
  {
    beatLabel: "11 · Ascension & Scale",
    kicker: "60-MIN MASTERCLASS · MODULE 11 OF 12",
    angle:
      "Compounding Customer Trust & Ascending Buyers Across the Complete 5-Tier Roseram Ecosystem Without Burning Your Name or Audience",
    layout: "metric-spotlight",
  },
  {
    beatLabel: "12 · 60-Min Action Sprint",
    kicker: "60-MIN MASTERCLASS · MODULE 12 OF 12",
    angle:
      "Non-Negotiable Field Drill, 30-Day Execution Blueprint, Accountability Standards, and High-Energy Closing Challenge",
    layout: "practice-challenge",
  },
];

function splitLongTurn(turn: DualHostTurn, maxWords = 190): DualHostTurn[] {
  const words = turn.text.trim().split(/\s+/).filter(Boolean);
  if (words.length <= maxWords) return [turn];
  const sents = turn.text.split(/(?<=[.!?])\s+/);
  const out: DualHostTurn[] = [];
  let buf = "";
  for (const s of sents) {
    const cand = buf ? `${buf} ${s}` : s;
    if (cand.split(/\s+/).length <= maxWords) {
      buf = cand;
    } else {
      if (buf) out.push({ speaker: turn.speaker, text: buf.trim() });
      buf = s;
    }
  }
  if (buf) out.push({ speaker: turn.speaker, text: buf.trim() });
  return out;
}

async function generateOneModule(
  episode: SuiteEpisode,
  moduleIdx: number,
  bp: (typeof SUITE_MODULE_BLUEPRINTS)[number],
  targetWords = 1220
): Promise<Suite60MinModule> {
  const tier = getTierForEpisode(episode);
  const baseScene = episode.scenes[moduleIdx % episode.scenes.length];

  const prompt = `You are the executive showrunner for Roseram Academy — a bold, high-energy, personality-driven dual-host masterclass podcast & video training studio for the 5-tier Roseram Product Suite:
- Spark ($25 one-time, 75% = $18.75 commission) — Basic: The AI Starter OS
- Neural ($100 one-time, 75% = $75 commission) — Pro: Content, SEO & Media Engine
- Agentic ($500 one-time, 75% = $375 commission) — Elite: Builder & Coding Studio
- Hyper ($1,000 one-time, 75% = $750 commission) — Masters: Scale & Audience Matrix
- Apex ($3,000 one-time, 75% = $2,250 commission) — Leadership: Leadership & Super Intelligence Suite

CORE BRAND THESIS: "Anyone can create an app and write software now, but almost nobody develops themselves into a person worthy of owning a business, generating high-ticket online income, and building a real life."

LESSON DETAILS:
- Lesson ${String(episode.number).padStart(2, "0")} of 36 · Tier: ${tier.name} ($${tier.priceUsd.toLocaleString()} · $${tier.commissionUsd.toLocaleString()} commission)
- Title: "${episode.title}"
- Hook: "${episode.hook}"
- Core Truth: "${episode.coreTruth}"
- Summary: "${episode.summary}"
- Action Drill: "${episode.actionDrill}"
- Workspace Prompt: "${episode.prompt}"
- THIS MODULE (${bp.beatLabel}): ${bp.angle}

HOSTS & VOICE ENERGY (CRITICAL — NEVER BORING OR MONOTONE!):
- **Marcus**: Loud, unapologetic, charismatic, sharp, occasionally cocky high-ticket founder who calls out excuses brutally, drops unforgettable analogies, and pushes listeners to raise their standards immediately.
- **Devon**: Fired-up, energetic, laughing, razor-sharp co-host who reacts with genuine excitement, challenges weak thinking, walks through exact dollar math, real-world sales stories, and concrete step-by-step moves.

STRICT REQUIREMENTS:
1. Write **${targetWords} to ${targetWords + 180} TOTAL SPOKEN WORDS** across **10 to 14 rapid-fire alternating dialogue turns** between Marcus and Devon (each turn ~85–135 words, lively back-and-forth conversational energy!).
2. Pure natural spoken prose ONLY inside each turn's "text" — NO stage directions, NO brackets like [laughs], NO angle tags, NO markdown asterisks, NO bullet lists. Use natural spoken rhythm, rhetorical questions, exclamation marks, concrete stories, exact scripts, and real dollar math!
3. Never repeat filler or pad artificially — pack every single turn with real coaching, vivid buyer stories, sales psychology, self-development toughness, and actionable scripts worthy of a $${tier.priceUsd.toLocaleString()} flagship product!
4. Always write the brand name as "Roseram" or "Roseram.com" naturally.
5. Return ONLY valid JSON matching this exact schema:
{
  "headline": "punchy 5-9 word slide headline",
  "subheadline": "crisp 8-15 word slide subheadline",
  "statValue": "bold 2-4 word stat (e.g. $2,250 NET or 60-MIN MASTER)",
  "statLabel": "short 5-9 word stat caption",
  "points": ["crisp takeaway 1 (max 10 words)", "crisp takeaway 2 (max 10 words)", "crisp takeaway 3 (max 10 words)"],
  "turns": [
    { "speaker": "Marcus", "text": "..." },
    { "speaker": "Devon", "text": "..." }
  ]
}`;

  let parsed: {
    headline?: string;
    subheadline?: string;
    statValue?: string;
    statLabel?: string;
    points?: string[];
    turns?: Array<{ speaker?: string; text?: string }>;
  } = {};

  const scriptModels = [
    "gemini-3.5-flash-lite",
    "gemini-3.5-flash",
    "gemini-3-flash-preview",
  ];

  for (let attempt = 1; attempt <= 10; attempt++) {
    const model = scriptModels[(moduleIdx + attempt - 1) % scriptModels.length];
    try {
      const resp = await geminiGenerateContent({
        model,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          temperature: 0.82,
        },
      });
      const raw = resp.text?.trim() || "{}";
      parsed = JSON.parse(raw);
      const wc = (parsed.turns ?? []).reduce(
        (sum, t) => sum + String(t.text || "").split(/\s+/).filter(Boolean).length,
        0
      );
      if (Array.isArray(parsed.turns) && parsed.turns.length >= 4 && wc >= Math.round(targetWords * 0.55)) {
        break;
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (attempt === 10) {
        throw new Error(`Module ${moduleIdx + 1} script generation failed: ${msg}`);
      }
      const is429 = msg.includes("429") || msg.includes("RESOURCE_EXHAUSTED");
      const waitMs = is429 ? 8000 + attempt * 2000 : 2000 * attempt;
      await new Promise((r) => setTimeout(r, waitMs));
    }
  }

  const rawTurns: DualHostTurn[] = (parsed.turns ?? [])
    .map((t, idx) => ({
      speaker: (t.speaker === "Devon" ? "Devon" : t.speaker === "Marcus" ? "Marcus" : idx % 2 === 0 ? "Marcus" : "Devon") as
        | "Marcus"
        | "Devon",
      text: sanitizeSpokenText(String(t.text ?? "")),
    }))
    .filter((t) => t.text.length > 15);

  const normalizedTurns = rawTurns.flatMap((t) => splitLongTurn(t, 190));

  const pts =
    Array.isArray(parsed.points) && parsed.points.length >= 3
      ? parsed.points.slice(0, 3)
      : [
          episode.coreTruth.slice(0, 68),
          `75% eligible net commission ($${tier.commissionUsd.toLocaleString()} per ${tier.shortName} sale)`,
          "Execute the daily builder standard with zero excuses",
        ];

  const scene: TrainingScene = {
    ...baseScene,
    id: `${episode.id}-60m-m${moduleIdx + 1}`,
    startSec: moduleIdx * 450,
    endSec: (moduleIdx + 1) * 450,
    beatLabel: bp.beatLabel,
    layout: bp.layout,
    kicker: `${tier.name} · ${bp.kicker}`,
    headline: parsed.headline || baseScene.headline || episode.title,
    subheadline: parsed.subheadline || baseScene.subheadline || episode.hook,
    statValue: parsed.statValue || `$${tier.commissionUsd.toLocaleString()} NET`,
    statLabel: parsed.statLabel || `${tier.name} · 75% eligible net commission`,
    beforeLabel: baseScene.beforeLabel || "AMATEUR EXCUSE",
    beforeTitle: baseScene.beforeTitle || "Consumes endlessly and fears charging real value",
    beforePoints: baseScene.beforePoints || [
      "Hides behind tools instead of building real conviction",
      "Quits the moment sales or discipline feels uncomfortable",
    ],
    afterLabel: baseScene.afterLabel || `${tier.name.toUpperCase()} STANDARD`,
    afterTitle: baseScene.afterTitle || parsed.headline || episode.title,
    afterPoints: pts,
    workspaceMode: "Plan",
    promptText: episode.prompt,
    outputTitle: baseScene.outputTitle || `${tier.name} Execution Blueprint`,
    outputItems: pts,
    nodes: baseScene.nodes || [
      { tag: "01 · SELF", title: "Raise Your Standard", detail: pts[0], tone: "ember" },
      { tag: "02 · CRAFT", title: "Communicate Value", detail: pts[1], tone: "sky" },
      { tag: "03 · CLOSE", title: "Collect 75% Margin", detail: pts[2], tone: "emerald" },
    ],
    steps: [
      { step: "01", title: "Eliminate Excuses", detail: pts[0] },
      { step: "02", title: "Deploy the Playbook", detail: pts[1] },
      { step: "03", title: "Compound Daily Proof", detail: pts[2] },
    ],
    metrics: [
      { label: `${tier.name} ($${tier.priceUsd.toLocaleString()})`, value: `$${tier.commissionUsd.toLocaleString()}`, note: "75% eligible net commission per sale", barPct: 55 },
      { label: "5 Monthly Decisions", value: `$${(tier.commissionUsd * 5).toLocaleString()}/mo`, note: "Disciplined high-conviction pipeline", barPct: 78 },
      { label: "10 Monthly Decisions", value: `$${(tier.commissionUsd * 10).toLocaleString()}/mo`, note: "Full tier authority + buyer ascension", barPct: 100 },
    ],
    layers: [
      { badge: "LAYER 01", title: "Personal Character", role: pts[0], example: "Discipline, standards, follow-through" },
      { badge: "LAYER 02", title: "High-Conviction Voice", role: pts[1], example: "Clear value + unapologetic leadership" },
      { badge: "LAYER 03", title: "5-Tier Revenue Engine", role: pts[2], example: "Spark $25 → Apex $3,000 ascension" },
    ],
    templateText: episode.actionDrill,
    challengePrompt: episode.prompt,
  };

  return {
    moduleIndex: moduleIdx,
    beatLabel: bp.beatLabel,
    kicker: bp.kicker,
    headline: scene.headline,
    subheadline: scene.subheadline,
    turns: normalizedTurns,
    scene,
  };
}

/**
 * Renders a crisp 1280x720 HD Cinema poster JPG for any Suite Lesson directly via
 * the Skia Cinema Motion-Graphics Engine with the lesson's unique VFX world,
 * levitating book-cloth cover, and "LESSON XX" HUD.
 */
export async function renderSuiteEpisodePoster(
  episode: SuiteEpisode,
  outputJpgPath: string
): Promise<void> {
  await renderExplainerPosterJpg(episode, outputJpgPath);
}

/**
 * Renders the complete 12-layout, zero-duplicate kinetic visual stack (60–72+ unique
 * progressive beats + silky 3-step optical cross-dissolve transitions between every
 * beat + continuous frame-by-frame live progress sweep) and muxes with audio.
 */
async function renderAnimatedSuiteVideoMp4(params: {
  episode: SuiteEpisode;
  audioPath: string;
  totalDurationSec: number;
  outputMp4Path: string;
  tmpDir: string;
  moduleHeads?: Array<{
    beatLabel: string;
    kicker: string;
    headline: string;
    subheadline: string;
    statValue: string;
    statLabel: string;
    points: string[];
    captionSnippets?: string[];
  }>;
  audioBitrate?: string;
  onProgress?: (pct: number, label: string) => void;
}): Promise<void> {
  const { episode, audioPath, totalDurationSec, outputMp4Path, tmpDir, moduleHeads, audioBitrate, onProgress } =
    params;
  const tier = getTierForEpisode(episode);
  const coverPath = resolveCoverImagePath(tier.id);

  // 1. Build 60–72 completely unique progressive beats across all 12 layouts
  const beats = buildUniqueVisualStoryboard(episode, totalDurationSec, moduleHeads);
  const beatPngs: string[] = new Array(beats.length);

  // 2. Render all unique beat SVGs -> 1280x720 PNGs in parallel (6 workers)
  let renderedCount = 0;
  let cursor = 0;
  const renderWorker = async () => {
    while (cursor < beats.length) {
      const idx = cursor++;
      const beat = beats[idx];
      const svgPath = path.join(tmpDir, `b_${String(idx).padStart(3, "0")}.svg`);
      const rawPng = path.join(tmpDir, `b_raw_${String(idx).padStart(3, "0")}.png`);
      const finalName = `b_${String(idx).padStart(3, "0")}.png`;
      const finalPng = path.join(tmpDir, finalName);

      const svg = renderDynamicSuiteFrameSvg(episode, beat);
      await fs.writeFile(svgPath, svg, "utf8");
      await runCommandAsync("ffmpeg", ["-y", "-v", "error", "-i", svgPath, rawPng]);

      if (beat.layout === "editorial-cover-stage" && coverPath) {
        await runCommandAsync("ffmpeg", [
          "-y",
          "-v",
          "error",
          "-i",
          rawPng,
          "-i",
          coverPath,
          "-filter_complex",
          "[1:v]scale=424:238:force_original_aspect_ratio=increase,crop=424:238,format=rgba,drawbox=x=0:y=0:w=424:h=238:color=white@0.22:t=2[cov];[0:v][cov]overlay=56:340",
          finalPng,
        ]);
      } else {
        await fs.rename(rawPng, finalPng);
      }

      beatPngs[idx] = finalName;
      renderedCount++;
      if (onProgress && (renderedCount % 8 === 0 || renderedCount === beats.length)) {
        onProgress(
          Math.round(85 + (renderedCount / beats.length) * 5),
          `Rendering 12-layout kinetic scenes (${renderedCount}/${beats.length})…`
        );
      }
    }
  };
  await Promise.all(Array.from({ length: 6 }, () => renderWorker()));

  // 3. Synthesize silky 3-step optical cross-dissolve frames (25% / 50% / 75%) between
  // every consecutive pair of beats so every slide change flows smoothly!
  const transStepSec = 0.14; // 3 steps = 0.42s smooth optical dissolve per beat change
  const transCount = Math.max(0, beats.length - 1);
  const transFiles: Array<[string, string, string]> = new Array(transCount);

  let tCursor = 0;
  const transWorker = async () => {
    while (tCursor < transCount) {
      const i = tCursor++;
      const aPath = path.join(tmpDir, beatPngs[i]);
      const bPath = path.join(tmpDir, beatPngs[i + 1]);
      const f25 = `t_${String(i).padStart(3, "0")}_25.png`;
      const f50 = `t_${String(i).padStart(3, "0")}_50.png`;
      const f75 = `t_${String(i).padStart(3, "0")}_75.png`;

      await runCommandAsync("ffmpeg", [
        "-y",
        "-v",
        "error",
        "-i",
        aPath,
        "-i",
        bPath,
        "-filter_complex",
        "[0:v]split=3[a1][a2][a3];[1:v]split=3[b1][b2][b3];" +
          "[a1][b1]blend=all_expr='A*0.75+B*0.25'[o1];" +
          "[a2][b2]blend=all_expr='A*0.50+B*0.50'[o2];" +
          "[a3][b3]blend=all_expr='A*0.25+B*0.75'[o3]",
        "-map",
        "[o1]",
        "-frames:v",
        "1",
        path.join(tmpDir, f25),
        "-map",
        "[o2]",
        "-frames:v",
        "1",
        path.join(tmpDir, f50),
        "-map",
        "[o3]",
        "-frames:v",
        "1",
        path.join(tmpDir, f75),
      ]);
      transFiles[i] = [f25, f50, f75];
    }
  };
  await Promise.all(Array.from({ length: 6 }, () => transWorker()));

  // 4. Build concat manifest with smooth transitions timed cleanly across totalDurationSec
  const concatLines: string[] = [];
  const baseBeatDur = totalDurationSec / beats.length;
  const totalTransDur = transStepSec * 3;
  for (let i = 0; i < beats.length; i++) {
    const isLast = i === beats.length - 1;
    const holdDur = Math.max(0.8, isLast ? baseBeatDur : baseBeatDur - totalTransDur);
    concatLines.push(`file '${beatPngs[i]}'`);
    concatLines.push(`duration ${holdDur.toFixed(3)}`);
    if (!isLast && transFiles[i]) {
      for (const tf of transFiles[i]) {
        concatLines.push(`file '${tf}'`);
        concatLines.push(`duration ${transStepSec.toFixed(3)}`);
      }
    }
  }
  concatLines.push(`file '${beatPngs[beatPngs.length - 1]}'`);
  const framesTxt = path.join(tmpDir, "frames.txt");
  await fs.writeFile(framesTxt, concatLines.join("\n"), "utf8");

  // 5. Encode universal 1280x720 H.264 Main (.mp4) with silky 3-step optical cross-dissolves
  // at 6 fps (~16-18 MB per 65-75 min master, ultra-crisp text & graphics, fast seek!)
  onProgress?.(94, "Encoding animated 1280×720 HD master with smooth transitions…");
  const audioArgs = audioBitrate
    ? ["-c:a", "aac", "-b:a", audioBitrate, "-ar", "22050", "-ac", "1"]
    : ["-c:a", "copy"];

  await runCommandAsync("ffmpeg", [
    "-y",
    "-threads",
    "2",
    "-v",
    "error",
    "-f",
    "concat",
    "-safe",
    "0",
    "-i",
    framesTxt,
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
    "-r",
    "4",
    "-g",
    "240",
    "-crf",
    "31",
    "-preset",
    "veryfast",
    ...audioArgs,
    "-shortest",
    "-movflags",
    "+faststart",
    outputMp4Path,
  ]);
}

/**
 * Fast audio-preserving visual upgrade: replaces the video track of an existing
 * 60+ minute .mp4 master with the new 12-layout, 60-72 beat animated visual stack
 * while preserving the full broadcast-mastered Marcus & Devon audio intact.
 */
export async function revisualExistingSuiteMaster(
  slug: string,
  mp4Path: string,
  options?: { audioBitrate?: string; onLog?: (msg: string) => void }
): Promise<{ durationSec: number; sizeBytes: number }> {
  const episode = ROSERAM_SUITE_EPISODES.find((e) => e.id === slug);
  if (!episode) throw new Error(`Suite episode not found: ${slug}`);
  const log = options?.onLog ?? ((m: string) => console.log(`[Revisual] ${m}`));

  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), `roseram-revis-${slug.slice(0, 14)}-`));
  try {
    const extractedAudio = path.join(tmpDir, "orig_audio.m4a");
    await runCommandAsync("ffmpeg", [
      "-y",
      "-v",
      "error",
      "-i",
      mp4Path,
      "-vn",
      "-c:a",
      "copy",
      extractedAudio,
    ]);
    const dur = probeMediaDurationSec(extractedAudio) || probeMediaDurationSec(mp4Path) || 3600;
    const outTmp = path.join(tmpDir, "upgraded.mp4");
    log(`Ep ${String(episode.number).padStart(2, "0")} (${slug}): rendering 12-layout animated HD visuals over ${(dur / 60).toFixed(1)}m audio…`);

    await renderAnimatedSuiteVideoMp4({
      episode,
      audioPath: extractedAudio,
      totalDurationSec: dur,
      outputMp4Path: outTmp,
      tmpDir,
      audioBitrate: options?.audioBitrate,
    });

    await fs.copyFile(outTmp, mp4Path);
    const st = statSync(mp4Path);
    const finalDur = probeMediaDurationSec(mp4Path) || dur;
    log(`UPGRADED Ep ${String(episode.number).padStart(2, "0")}: ${(finalDur / 60).toFixed(1)} min · ${(st.size / (1024 * 1024)).toFixed(2)} MB`);
    return { durationSec: finalDur, sizeBytes: st.size };
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
  }
}

export async function buildSuite60MinMaster(
  slug: string,
  options?: {
    targetDir?: string;
    outputFilename?: string;
    onLog?: (msg: string) => void;
  }
): Promise<SuiteMasterRecord> {
  const episode = ROSERAM_SUITE_EPISODES.find((e) => e.id === slug);
  if (!episode) {
    throw new Error(`Suite episode not found: ${slug}`);
  }
  const log = options?.onLog ?? ((m: string) => console.log(`[Suite60m] ${m}`));

  const updateJob = (patch: Partial<SuiteMasterJobStatus>) => {
    if (activeSuiteJob && activeSuiteJob.slug === slug) {
      activeSuiteJob = {
        ...activeSuiteJob,
        ...patch,
        updatedAt: new Date().toISOString(),
      };
    }
  };

  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), `roseram-s60-${slug.slice(0, 18)}-`));
  try {
    // 1. Author 12 high-energy dual-host modules (~11,200+ words = 61–67 minutes!)
    updateJob({
      status: "scripting",
      phaseLabel: "Writing 12-module dual-host masterclass screenplay (~11,200 words)…",
      progressPct: 6,
    });

    const modules: Suite60MinModule[] = new Array(SUITE_MODULE_BLUEPRINTS.length);
    let modsDone = 0;
    const totalBaseMods = SUITE_MODULE_BLUEPRINTS.length;
    for (const batch of [[0, 1, 2, 3], [4, 5, 6, 7], [8, 9, 10, 11]]) {
      await Promise.all(
        batch.map(async (idx) => {
          const mod = await generateOneModule(episode, idx, SUITE_MODULE_BLUEPRINTS[idx], 1080);
          modules[idx] = mod;
          modsDone++;
          const wc = mod.turns.reduce((s, t) => s + t.text.split(/\s+/).length, 0);
          log(`Ep ${String(episode.number).padStart(2, "0")} Module ${idx + 1}/${totalBaseMods} scripted (${wc} words, ${mod.turns.length} turns)`);
          updateJob({
            phaseLabel: `Authoring dual-host screenplay (${modsDone}/${totalBaseMods} modules)…`,
            progressPct: Math.round(6 + (modsDone / totalBaseMods) * 18),
          });
        })
      );
    }

    // 2. Synthesize all Marcus & Devon turns in parallel (8 workers)
    updateJob({
      status: "synthesizing",
      phaseLabel: "Recording Marcus & Devon dual-host broadcast audio…",
      progressPct: 26,
    });

    interface TurnTask {
      moduleIdx: number;
      globalIdx: number;
      speaker: "Marcus" | "Devon";
      text: string;
    }

    const tasks: TurnTask[] = [];
    const turnFiles: string[] = [];
    const turnDurations: number[] = [];

    const synthBatch = async (startModIdx: number) => {
      const startTaskIdx = tasks.length;
      for (let m = startModIdx; m < modules.length; m++) {
        for (const t of modules[m].turns) {
          tasks.push({
            moduleIdx: m,
            globalIdx: tasks.length,
            speaker: t.speaker,
            text: t.text,
          });
        }
      }

      let cursor = startTaskIdx;
      let done = startTaskIdx;
      const worker = async () => {
        while (cursor < tasks.length) {
          const idx = cursor++;
          const task = tasks[idx];
          const outMp3 = path.join(tmpDir, `turn_${String(idx).padStart(4, "0")}.mp3`);
          const buf = await synthesizeDualHostTurnMp3(task.speaker, task.text);
          await fs.writeFile(outMp3, buf);
          turnFiles[idx] = outMp3;
          turnDurations[idx] = probeMediaDurationSec(outMp3) || 32;
          done++;
          if (done % 6 === 0 || done === tasks.length) {
            updateJob({
              phaseLabel: `Recording Marcus & Devon (${done}/${tasks.length} vocal turns)…`,
              progressPct: Math.round(26 + (done / tasks.length) * 52),
            });
          }
        }
      };
      await Promise.all(Array.from({ length: 8 }, () => worker()));
    };

    await synthBatch(0);

    // Guarantee minimum 60+ minutes (3,620s+) by adding bonus live clinic module(s) if needed
    let rawAudioSec = turnDurations.reduce((a, b) => a + b, 0);
    let bonusCount = 0;
    while (rawAudioSec < 3620 && bonusCount < 6) {
      const deficitSec = Math.max(240, 3690 - rawAudioSec);
      const neededWords = Math.min(1600, Math.max(600, Math.round((deficitSec / 60) * 165)));
      log(`Ep ${episode.number} at ${Math.round(rawAudioSec)}s (< 3620s) — authoring Bonus Clinic #${bonusCount + 1} (~${neededWords} words)…`);
      updateJob({
        phaseLabel: `Adding Bonus Live Coaching Clinic to guarantee 60+ min…`,
        progressPct: 79,
      });
      const bonusBp = {
        beatLabel: `0${modules.length + 1} · Bonus Clinic`,
        kicker: `60-MIN MASTERCLASS · BONUS CLINIC ${bonusCount + 1}`,
        angle:
          bonusCount === 0
            ? "Live Hot-Seat Coaching Clinic: Real Student Case Studies, High-Ticket Call Teardowns, and Turning Excuses Into Immediate Revenue"
            : "Final Accountability Summit: Exact 90-Day Milestones, Daily Energy Rituals, and Refusing to Settle for an Average Life",
        layout: (bonusCount === 0 ? "before-after" : "practice-challenge") as TrainingScene["layout"],
      };
      const startMod = modules.length;
      const bonusMod = await generateOneModule(episode, startMod, bonusBp, neededWords);
      modules.push(bonusMod);
      await synthBatch(startMod);
      rawAudioSec = turnDurations.reduce((a, b) => a + b, 0);
      bonusCount++;
    }

    log(
      `Ep ${String(episode.number).padStart(2, "0")} audio synthesized: ${tasks.length} dual-host turns, ${Math.round(rawAudioSec)}s (${(rawAudioSec / 60).toFixed(1)} min)`
    );

    // 3. Concatenate + broadcast master audio to compact 22.05kHz 20k AAC-LC (~9 MB/hr, ultra-clear speech)
    updateJob({
      status: "rendering",
      phaseLabel: "Mastering 60+ minute dual-host broadcast audio…",
      progressPct: 82,
    });

    // Generate a 0.16s silence spacer for crisp natural turn transitions
    const spacerPath = path.join(tmpDir, "spacer.mp3");
    await runCommandAsync("ffmpeg", [
      "-y",
      "-v",
      "error",
      "-f",
      "lavfi",
      "-i",
      "anullsrc=r=24000:cl=mono",
      "-t",
      "0.16",
      "-c:a",
      "libmp3lame",
      "-b:a",
      "96k",
      spacerPath,
    ]);

    const concatAudioEntries: string[] = [];
    for (let i = 0; i < turnFiles.length; i++) {
      concatAudioEntries.push(`file '${turnFiles[i].replace(/'/g, "'\\''")}'`);
      if (i < turnFiles.length - 1) {
        concatAudioEntries.push(`file '${spacerPath.replace(/'/g, "'\\''")}'`);
      }
    }
    const audioListPath = path.join(tmpDir, "audio_list.txt");
    await fs.writeFile(audioListPath, concatAudioEntries.join("\n"), "utf8");

    const masteredAudioPath = path.join(tmpDir, "mastered_audio.m4a");
    await runCommandAsync("ffmpeg", [
      "-y",
      "-threads",
      "2",
      "-v",
      "error",
      "-f",
      "concat",
      "-safe",
      "0",
      "-i",
      audioListPath,
      "-af",
      "highpass=f=65,equalizer=f=220:t=q:w=1.2:g=2,equalizer=f=3200:t=q:w=1.0:g=2.5,dynaudnorm=f=140:g=13:p=0.92:m=6,alimiter=limit=0.95",
      "-c:a",
      "aac",
      "-b:a",
      "20k",
      "-ar",
      "22050",
      "-ac",
      "1",
      "-movflags",
      "+faststart",
      masteredAudioPath,
    ]);

    const totalDurationSec = probeMediaDurationSec(masteredAudioPath) || Math.round(rawAudioSec);

    // 4 & 5. Render full frame-by-frame Cinema Motion-Graphics HD .MP4 (12 unique VFX worlds,
    // 8 animated transitions, real voice-reactive RMS spectrum & karaoke captions!)
    updateJob({
      phaseLabel: "Rendering frame-by-frame Cinema VFX & voice-reactive visuals…",
      progressPct: 86,
    });

    const outDir = options?.targetDir ?? RUNTIME_SUITE_60M_DIR;
    mkdirSync(outDir, { recursive: true });
    const outName = options?.outputFilename ?? `suite-${slug}-60m.mp4`;
    const tmpMp4 = path.join(tmpDir, outName);
    const finalMp4 = path.join(outDir, outName);

    await renderExplainerFilmMp4({
      episode,
      audioPath: masteredAudioPath,
      totalDurationSec,
      outputMp4Path: tmpMp4,
      onProgress: (pct, label) => updateJob({ progressPct: pct, phaseLabel: label }),
    });

    await fs.copyFile(tmpMp4, finalMp4);
    const st = statSync(finalMp4);
    const finalDur = probeMediaDurationSec(finalMp4) || totalDurationSec;
    const storage: "bundled" | "runtime" = outDir === PUBLIC_ASSETS_DIR ? "bundled" : "runtime";

    log(
      `DONE Lesson ${String(episode.number).padStart(2, "0")} (${slug}): ${(finalDur / 60).toFixed(1)} min · ${(st.size / (1024 * 1024)).toFixed(1)} MB`
    );

    updateJob({
      status: "done",
      phaseLabel: `60+ Min HD Master Ready (${Math.round(finalDur / 60)} min · ${(st.size / (1024 * 1024)).toFixed(1)} MB)`,
      progressPct: 100,
      durationSec: finalDur,
      sizeBytes: st.size,
    });

    return {
      slug,
      filename: outName,
      sizeBytes: st.size,
      durationSec: finalDur,
      is60MinMaster: finalDur >= 3540,
      storage,
      updatedAt: st.mtime.toISOString(),
      streamUrl: `/api/suite/video/stream/${slug}`,
      downloadUrl: `/api/suite/video/download/${slug}`,
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "60-minute master build failed.";
    updateJob({
      status: "error",
      error: msg,
      phaseLabel: msg,
    });
    throw err;
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
  }
}

async function processQueueLoop() {
  if (isProcessingQueue) return;
  isProcessingQueue = true;
  cancelRequested = false;

  try {
    while (pendingQueue.length > 0 && !cancelRequested) {
      const nextSlug = pendingQueue.shift()!;
      const ep = ROSERAM_SUITE_EPISODES.find((e) => e.id === nextSlug);
      if (!ep) continue;

      activeSuiteJob = {
        slug: ep.id,
        episodeNumber: ep.number,
        tierName: ep.tierName,
        lessonTitle: ep.title,
        status: "scripting",
        phaseLabel: "Starting 60+ minute dual-host master build…",
        progressPct: 2,
        updatedAt: new Date().toISOString(),
      };

      try {
        await buildSuite60MinMaster(ep.id);
      } catch (err) {
        console.error(`[Suite60m Queue Error] ${ep.id}:`, err);
      }
    }
  } finally {
    isProcessingQueue = false;
    if (cancelRequested) {
      pendingQueue = [];
      cancelRequested = false;
    }
  }
}

export function enqueueSuite60MinBuilds(slugs: string[]) {
  const validSlugs = slugs.filter((s) => ROSERAM_SUITE_EPISODES.some((e) => e.id === s));
  if (validSlugs.length === 0) {
    throw new Error("No valid suite episode slugs provided.");
  }

  for (const s of validSlugs) {
    const alreadyActive =
      activeSuiteJob &&
      activeSuiteJob.slug === s &&
      (activeSuiteJob.status === "scripting" ||
        activeSuiteJob.status === "synthesizing" ||
        activeSuiteJob.status === "rendering");
    if (!alreadyActive && !pendingQueue.includes(s)) {
      pendingQueue.push(s);
    }
  }

  void processQueueLoop();
  return getSuiteMastersState();
}

export function cancelSuite60MinQueue() {
  cancelRequested = true;
  pendingQueue = [];
  return getSuiteMastersState();
}
