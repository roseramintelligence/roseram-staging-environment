import type {
  TrainingScene,
  TrainingVisualThemeId,
} from "../lib/trainingVideoRenderer.ts";

export type TrainingChapterId = "business" | "growth";
export type TrainingVoiceId = "Charon" | "Kore" | "Zephyr" | "Fenrir";

export interface TrainingLesson {
  id: string;
  number: number;
  title: string;
  chapter: TrainingChapterId;
  chapterTitle: string;
  level: "Beginner" | "Applied";
  summary: string;
  task: string;
  prompt: string;
  themeId: TrainingVisualThemeId;
  themeLabel: string;
  voiceId: TrainingVoiceId;
  // Forensic audit of the existing live asset at roseram.com/training/videos
  legacyVideoUrl: string;
  legacyDurationSec: number;
  legacyBytes: number;
  legacySpecs: string;
  legacyIssues: string[];
  // Rebuilt Studio Production
  prebuiltReady: boolean;
  posterUrl?: string;
  prebuiltVideoUrl?: string;
  prebuiltDownloadUrl?: string;
  prebuiltAudioUrl?: string;
  prebuiltAudioDownloadUrl?: string;
  prebuiltDurationSec?: number;
  prebuiltVoice?: string;
  prebuiltSpecs?: string;
  // Upgraded human-mentor script (clean Roseram.com branding, zero robotic boilerplate)
  upgradedScript: string;
  scenes: TrainingScene[];
}

export const TRAINING_CHAPTERS: Array<{
  id: TrainingChapterId;
  index: string;
  title: string;
  subtitle: string;
}> = [
  {
    id: "growth",
    index: "04",
    title: "Earn Attention. Build Trust.",
    subtitle: "Accountable launch checklists and repeatable 30-day scaling",
  },
];

const DEFAULT_LEGACY_ISSUES = [
  "Monotone computational TTS ('Computer-generated English narration', 24 kHz mono)",
  "Choppy 12 fps 720p low-bitrate stream (~87 kbps) with static bare text cards",
  "Repetitive robotic legal boilerplate & awkward phrasing at the end of every lesson",
];

const VOICE_DESCRIPTIONS: Record<TrainingVoiceId, string> = {
  Charon: "Charon (Warm Studio Mentor)",
  Kore: "Kore (Crisp Editorial Instructor)",
  Zephyr: "Zephyr (Bright Modern Coach)",
  Fenrir: "Fenrir & Puck (Dual-Host Genuine Human Studio Audio)",
};

const THEME_LABELS: Record<TrainingVisualThemeId, string> = {
  "volcanic-ember": "Volcanic Ember",
  "editorial-ivory": "Editorial Ivory",
  "emerald-atelier": "Emerald Atelier",
  "blueprint-cobalt": "Blueprint Cobalt",
  "studio-sand": "Studio Terracotta",
  "midnight-plum": "Midnight Plum",
  "arctic-slate": "Arctic Indigo",
  "graphite-gold": "Graphite & Gold",
  "spark-navy": "Spark · Midnight Navy & Silver",
  "neural-forest": "Neural · Forest Green & Brass",
  "agentic-burgundy": "Agentic · Burgundy & Gold",
  "hyper-obsidian": "Hyper · Matte Black & Laurel Gold",
  "apex-sovereign": "Apex · Obsidian, Ivory & Crown Gold",
};

function formatClock(sec: number): string {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.floor(sec % 60);
  return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function prebuiltMeta(
  id: string,
  themeId: TrainingVisualThemeId,
  voiceId: TrainingVoiceId,
  durationSec: number,
  options?: { ready?: boolean; posterUrl?: string }
) {
  const ready = options?.ready !== false;
  return {
    themeId,
    themeLabel: THEME_LABELS[themeId],
    voiceId,
    prebuiltReady: ready,
    posterUrl: options?.posterUrl,
    prebuiltVideoUrl: ready ? `/api/training/video/stream/${id}` : undefined,
    prebuiltDownloadUrl: ready ? `/api/training/video/download/${id}` : undefined,
    prebuiltAudioUrl: ready ? `/api/training/audio/stream/${id}` : undefined,
    prebuiltAudioDownloadUrl: ready ? `/api/training/audio/download/${id}` : undefined,
    prebuiltDurationSec: durationSec,
    prebuiltVoice: VOICE_DESCRIPTIONS[voiceId],
    prebuiltSpecs: ready
      ? `1280×720 HD · ${formatClock(durationSec)} Dual-Host Master · ${THEME_LABELS[themeId]} · Genuine Human Studio Audio`
      : `1280×720 HD · On-Demand 1-Hour Studio Build or YouTube Embed · ${THEME_LABELS[themeId]}`,
  };
}

export const ROSERAM_TRAINING_LESSONS: TrainingLesson[] = [
  // =========================================================================
  // CHAPTER 4 — EARN ATTENTION. BUILD TRUST. (#24–#25)
  // =========================================================================
  {
    id: "partner-launch-checklist",
    number: 24,
    title: "Keep the ambition. Ship the evidence.",
    chapter: "growth",
    chapterTitle: "Earn attention. Build trust.",
    level: "Applied",
    summary:
      "Bring your link, creative, schedule and follow-up checks into one plan.",
    task: "Complete a launch checklist for one post and name the person responsible for checking its live status.",
    prompt:
      "Turn this reviewed campaign brief into a final checklist: [brief]. Include link, offer, disclosure, media, approvals, time zone, optional paid budget, publication verification and a pause plan. Do not run the campaign.",
    legacyVideoUrl:
      "https://roseram.com/training-videos/partner-launch-checklist.mp4",
    legacyDurationSec: 205,
    legacyBytes: 2360274,
    legacySpecs: "720p · 12 fps · 92 kbps · 24 kHz mono robotic TTS",
    legacyIssues: DEFAULT_LEGACY_ISSUES,
    ...prebuiltMeta("partner-launch-checklist", "graphite-gold", "Fenrir", 3774, {
      ready: false,
      posterUrl: "/assets/ep24-poster.jpg",
    }),
    upgradedScript: `Episode Twenty-Four — keep the ambition, ship the evidence.

Maya began Episode One with a messy garden-design enquiry process. Across all twenty-four lessons of Build Something Useful, she built a clear brief, a calm daily habit, lean tested code, an honest offer, and a measured growth system.

Now bring the entire sequence into one repeatable launch checklist. Open the exact link a reader will click — including any profile-link route — and read the destination like a brand-new visitor. Confirm your personal attribution, visible disclosure, mobile-checked media, caption, authorized channel, local time zone, optional budget cap, and a clear pause plan if anything looks off.

Most importantly, write one person's name beside Live Verification so someone inspects the real published post five minutes after launch. Open Roseram.com/free, complete your final launch sheet, keep your ambition high — and ship the evidence.`,
    scenes: [
      {
        id: "tr-24-s1",
        startSec: 0,
        endSec: 14,
        beatLabel: "01 · Finale",
        layout: "title-kinetic",
        kicker: "Chapter 04 · Episode 24 · Series Finale",
        headline: "Keep the ambition. Ship the evidence.",
        subheadline:
          "Pull your link, creative, disclosure, schedule, and live check into one accountable launch sheet.",
        statValue: "24 / 24",
        statLabel: "Complete Roseram Builder Playbook",
      },
      {
        id: "tr-24-s2",
        startSec: 14,
        endSec: 37,
        beatLabel: "02 · Full Stack",
        layout: "layer-stack",
        kicker: "The Complete 4-Chapter System",
        headline: "How all 24 lessons connect into one engine",
        subheadline: "Direction → Working Parts → Real Business → Earned Trust.",
        layers: [
          {
            badge: "CH 01–02",
            title: "Clarity & Lean Code",
            role: "Small goal, crisp 4-line brief, tested components & safe env",
            example: "Preview verified → real production URL live",
          },
          {
            badge: "CH 03",
            title: "Evidence & Economics",
            role: "Complete user journey, honest model, 5-column test log",
            example: "Decisions driven by real user actions, not hype",
          },
          {
            badge: "CH 04",
            title: "High-Trust Growth",
            role: "Verified links, useful creative, audited calendar & pause plan",
            example: "Named owner checks every release live",
          },
        ],
      },
      {
        id: "tr-24-s3",
        startSec: 37,
        endSec: 53,
        beatLabel: "03 · Final Gate",
        layout: "checklist-steps",
        kicker: "Accountable Pre-Flight",
        headline: "Every launch needs one named owner",
        subheadline: "Verify live status within 5 minutes and keep a pause plan ready.",
        steps: [
          {
            step: "01",
            title: "Link, offer, disclosure & mobile crop signed off",
            detail: "Clicked personally today; zero unverified claims or clipped media.",
          },
          {
            step: "02",
            title: "Time zone, budget cap & pause plan documented",
            detail: "Know the exact button to pause immediately if a link or offer breaks.",
          },
          {
            step: "03",
            title: "Named owner verifies live post & logs Day-7 learnings",
            detail: "Turn every launch into cleaner evidence for next week's build.",
          },
        ],
      },
      {
        id: "tr-24-s4",
        startSec: 53,
        endSec: 67,
        beatLabel: "04 · Prompt Demo",
        layout: "workspace-prompt",
        kicker: "Inside Roseram.com Workspace",
        headline: "Compile your final pre-flight checklist",
        subheadline: "Keep human control — generate the checklist without auto-publishing.",
        workspaceMode: "Plan",
        promptText:
          "Turn this reviewed campaign brief into a final checklist. Include link, offer, disclosure, media, approvals, time zone, optional paid budget, publication verification and a pause plan. Do not run the campaign.",
        outputTitle: "Final Pre-Flight Launch Sheet",
        outputItems: [
          "Verified: Personal URL, Roseram.com/free terms, visible disclosure",
          "Scheduled: Local time zone locked + $0 organic spend cap",
          "Accountability: Named owner checks live post at T+5m + pause steps",
        ],
      },
      {
        id: "tr-24-s5",
        startSec: 67,
        endSec: 80,
        beatLabel: "05 · Ship Now",
        layout: "practice-challenge",
        kicker: "Your Final Launch Action",
        headline: "Complete one checklist & ship something real",
        subheadline: "You've got the complete playbook — put it to work at Roseram.com/free.",
        templateText:
          "Sign off your 1-post launch checklist, write the owner's name beside Live Check, and ship your next useful build.",
        challengePrompt:
          "Turn this reviewed campaign brief into a final checklist: [brief]. Include link, offer, disclosure, media, approvals, time zone, optional paid budget, publication verification and a pause plan. Do not run the campaign.",
      },
    ],
  },
  {
    id: "scale-what-works",
    number: 25,
    title: "Scale what works without losing your edge",
    chapter: "growth",
    chapterTitle: "Earn attention. Build trust.",
    level: "Applied",
    summary:
      "Turn one proven campaign or workflow into a repeatable weekly growth engine without drowning in noise.",
    task: "Document your top winning asset, your weekly review cadence, and one guardrail that protects quality as you scale.",
    prompt:
      "Turn my verified campaign results [results] into a repeatable 30-day scaling playbook. Keep only proven winners, set weekly quality guardrails, and flag any assumptions before recommending paid spend.",
    legacyVideoUrl:
      "https://roseram.com/training-videos/scale-what-works.mp4",
    legacyDurationSec: 210,
    legacyBytes: 2410000,
    legacySpecs: "720p · 12 fps · 92 kbps · 24 kHz mono robotic TTS",
    legacyIssues: DEFAULT_LEGACY_ISSUES,
    ...prebuiltMeta("scale-what-works", "emerald-atelier", "Fenrir", 3767, {
      ready: false,
      posterUrl: "/assets/ep25-poster.jpg",
    }),
    upgradedScript: `Episode Twenty-Five — scale what works without losing your edge.

Once you have a verified offer, clean attribution, and at least one campaign that consistently earns trust and real signups, the worst mistake you can make is chasing ten brand-new channels at once. Scaling isn't about being louder everywhere — it's about doubling down on the exact proof-backed loop that already converts.

Start by locking in your Repeatable Winner Playbook: archive your top-performing hook, your cleanest visual template, and the exact landing-page alignment that drove real conversions. Then expand one dimension at a time — either one extra weekly post, one fresh audience angle, or one tightly capped test budget — while keeping your weekly Friday review ritual non-negotiable.

Build your 30-day scaling cadence inside Roseram.com/free, protect your signal-to-noise ratio ruthlessly, and compound the real evidence you have already shipped.`,
    scenes: [
      {
        id: "tr-25-s1",
        startSec: 0,
        endSec: 14,
        beatLabel: "01 · Opening",
        layout: "title-kinetic",
        kicker: "Chapter 04 · Episode 25",
        headline: "Scale what works without losing your edge",
        subheadline:
          "Double down on verified winners one lever at a time while protecting trust and craft.",
        statValue: "30-DAY LOOP",
        statLabel: "Compound proven winners — cut the rest",
      },
      {
        id: "tr-25-s2",
        startSec: 14,
        endSec: 36,
        beatLabel: "02 · Scaling Ladder",
        layout: "layer-stack",
        kicker: "Disciplined Expansion",
        headline: "Three stages of calm, evidence-backed scaling",
        subheadline: "Never amplify a leaky funnel — scale only verified alignment.",
        layers: [
          {
            badge: "STAGE 01",
            title: "Archive the Proven Core",
            role: "Lock in your winning hook, verified link, and cleanest creative template",
            example: "Top-converting post saved as reusable baseline spec",
          },
          {
            badge: "STAGE 02",
            title: "Expand One Dimension Only",
            role: "Add cadence OR a second channel OR a capped test budget — never all 3",
            example: "Move from 2 posts/week to 3 posts/week on your proven channel",
          },
          {
            badge: "STAGE 03",
            title: "Weekly Quality Guardrail",
            role: "Audit signup quality, audience replies, and link integrity every Friday",
            example: "Pause immediately if conversion rate drops below baseline",
          },
        ],
      },
      {
        id: "tr-25-s3",
        startSec: 36,
        endSec: 52,
        beatLabel: "03 · Signal vs Noise",
        layout: "before-after",
        kicker: "Protecting Your Edge",
        headline: "High-signal repetition beats frantic channel sprawl",
        subheadline: "Your audience trusts consistency, not volume for volume's sake.",
        beforeLabel: "Noisy Over-Scaling",
        beforeTitle: "Blasting 7 platforms daily with recycled generic AI copy",
        beforePoints: [
          "Engagement collapses as authenticity disappears",
          "Zero bandwidth left to read reports or reply to real buyers",
        ],
        afterLabel: "Compounding Playbook",
        afterTitle: "2 proven channels · weekly evidence audit · sharp human voice",
        afterPoints: [
          "Every post reinforces real proof and verified outcomes",
          "Repeatable weekly system you can sustain all year",
        ],
      },
      {
        id: "tr-25-s4",
        startSec: 52,
        endSec: 66,
        beatLabel: "04 · Prompt Demo",
        layout: "workspace-prompt",
        kicker: "Inside Roseram.com Workspace",
        headline: "Build your 30-day scaling spec",
        subheadline: "Keep only proven winners and enforce clear weekly guardrails.",
        workspaceMode: "Plan",
        promptText:
          "Turn my verified campaign results into a repeatable 30-day scaling playbook. Keep only proven winners, set weekly quality guardrails, and flag any assumptions before recommending paid spend.",
        outputTitle: "30-Day Scaling Playbook",
        outputItems: [
          "Core Engine: 3 weekly proof-backed posts built from top-2 hooks",
          "Guardrail: Minimum 10% click-to-signup floor · Friday live link check",
          "Paid Gate: Zero ad spend until 4 consecutive organic weeks beat target",
        ],
      },
      {
        id: "tr-25-s5",
        startSec: 66,
        endSec: 80,
        beatLabel: "05 · Your Turn",
        layout: "practice-challenge",
        kicker: "Episode 25 Capstone",
        headline: "Lock in your 30-day winner loop",
        subheadline: "Document your best performer, weekly audit day, and quality floor.",
        templateText:
          "Proven Winner: [___] · Weekly Review Day: [___] · Quality Floor Guardrail: [___].",
        challengePrompt:
          "Turn my verified campaign results [results] into a repeatable 30-day scaling playbook. Keep only proven winners, set weekly quality guardrails, and flag any assumptions before recommending paid spend.",
      },
    ],
  },
];
