import type {
  TrainingScene,
  TrainingVisualThemeId,
} from "../lib/trainingVideoRenderer";

export type TrainingChapterId = "direction" | "build" | "business" | "growth";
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
    id: "direction",
    index: "01",
    title: "Find Your Unfair Advantage",
    subtitle: "Direction, audience clarity, crisp offers, and agentic planning",
  },
  {
    id: "build",
    index: "02",
    title: "From Blank Page to Working Parts",
    subtitle: "Web foundations, lean stacks, safe tool connections, and hosting",
  },
  {
    id: "business",
    index: "03",
    title: "Make the Work Worth Doing",
    subtitle: "Launches, revenue models, honest tool benchmarks, and iteration",
  },
  {
    id: "growth",
    index: "04",
    title: "Earn Attention. Build Trust.",
    subtitle: "Partner links, high-signal creative, schedules, and attribution",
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
  Fenrir: "Fenrir (Grounded Senior Architect)",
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
};

function prebuiltMeta(
  id: string,
  themeId: TrainingVisualThemeId,
  voiceId: TrainingVoiceId,
  durationSec: number
) {
  return {
    themeId,
    themeLabel: THEME_LABELS[themeId],
    voiceId,
    prebuiltReady: true,
    prebuiltVideoUrl: `/api/training/video/stream/${id}`,
    prebuiltDownloadUrl: `/api/training/video/download/${id}`,
    prebuiltAudioUrl: `/api/training/audio/stream/${id}`,
    prebuiltAudioDownloadUrl: `/api/training/audio/download/${id}`,
    prebuiltDurationSec: durationSec,
    prebuiltVoice: VOICE_DESCRIPTIONS[voiceId],
    prebuiltSpecs: `1920×1080 Full HD · ${Math.round(durationSec / 60)} Min Deep-Dive Master · ${THEME_LABELS[themeId]} · ${voiceId} Studio Voice`,
  };
}

export const ROSERAM_TRAINING_LESSONS: TrainingLesson[] = [
  // =========================================================================
  // CHAPTER 1 — FIND YOUR UNFAIR ADVANTAGE (#01–#06)
  // =========================================================================
  {
    id: "choose-one-goal",
    number: 1,
    title: "Your idea deserves a real first step",
    chapter: "direction",
    chapterTitle: "Find your unfair advantage",
    level: "Beginner",
    summary: "Find what matters to you. Turn a big wish into a small next step.",
    task: "Write: “By ___, I will make ___ for ___.” Keep it small enough to start today.",
    prompt:
      "Ask me one question at a time. Help me turn my goal into a small task for this week. Keep the plan within my time and budget.",
    legacyVideoUrl: "https://roseram.com/training-videos/choose-one-goal.mp4",
    legacyDurationSec: 181,
    legacyBytes: 1988956,
    legacySpecs: "720p · 12 fps · 87 kbps · 24 kHz mono robotic TTS",
    legacyIssues: DEFAULT_LEGACY_ISSUES,
    ...prebuiltMeta("choose-one-goal", "volcanic-ember", "Charon", 3760),
    upgradedScript: `Welcome to Roseram Training: Build Something Useful. Episode One — your idea deserves a real first step.

Almost every builder starts in the same place: a notebook packed with big ambitions, and zero momentum. Think about Maya, who wants to make it effortless for neighbours in her town to book a garden consultation. She doesn't need a ten-page business plan or a year of planning. She needs one real, shippable first step.

Here is the shift that changes everything. Saying "I want to start a business" or "I want to earn more" is a wish. A wish gives you nowhere to put your hands. Saying "By Friday, I will build one clean pricing page and show it to three local dog walkers" — that is a goal you can act on today. A great goal isn't a stick to beat yourself with; it's a compass that tells you what to build next.

Inside Roseram.com, the workflow stays refreshingly simple. Open Chat when you want to think through an angle. Switch to Plan when you're ready to shape the structure. And move to Build the moment you want real working files you can inspect yourself.

So before you click to Episode Two, take sixty seconds and fill in this one sentence: By this date, I will make this specific thing, for this specific person. Keep it small enough to start today. If you get stuck narrowing it down, open Roseram.com/free and paste the prompt on screen. Keep the ambition — and make the next step real.`,
    scenes: [
      {
        id: "tr-1-s1",
        startSec: 0,
        endSec: 16,
        beatLabel: "01 · Opening",
        layout: "title-kinetic",
        kicker: "Build Something Useful · Episode 01",
        headline: "Your idea deserves a real first step",
        subheadline:
          "Trade notebooks full of vague wishes for one small, shippable milestone you can finish this week.",
        statValue: "STEP 01",
        statLabel: "From vague wish to shippable goal",
      },
      {
        id: "tr-1-s2",
        startSec: 16,
        endSec: 39,
        beatLabel: "02 · Wish vs Goal",
        layout: "before-after",
        kicker: "The First Mental Shift",
        headline: "Stop chasing wishes. Commit to one action.",
        subheadline:
          "A wish sounds inspiring but stalls you. A bounded goal tells you exactly what to open and build today.",
        beforeLabel: "Vague Wish",
        beforeTitle: "“I want to start a business and earn more.”",
        beforePoints: [
          "Too broad to start in a single focused session",
          "No clear person to show your first draft to",
          "Creates guilt instead of weekly momentum",
        ],
        afterLabel: "Actionable First Goal",
        afterTitle: "“Show 3 local dog walkers a sample price page by Friday.”",
        afterPoints: [
          "Fits your real time, energy, and zero-dollar budget",
          "Produces real-world feedback within days, not months",
          "Gives you an immediate next move when you sit down",
        ],
      },
      {
        id: "tr-1-s3",
        startSec: 39,
        endSec: 59,
        beatLabel: "03 · Three Modes",
        layout: "concept-diagram",
        kicker: "The Roseram Rhythm",
        headline: "How to move cleanly inside Roseram.com",
        subheadline:
          "Pick the right mode for the moment so ideas turn into inspectable software without chaos.",
        nodes: [
          {
            tag: "Mode 01",
            title: "Chat",
            detail: "Explore the problem, sharpen your angle, and pressure-test assumptions.",
            tone: "sky",
          },
          {
            tag: "Mode 02",
            title: "Plan",
            detail: "Lock in the structure, scope version one, and list what stays out.",
            tone: "amber",
          },
          {
            tag: "Mode 03",
            title: "Build",
            detail: "Generate clean working files and inspect the real result yourself.",
            tone: "emerald",
          },
        ],
      },
      {
        id: "tr-1-s4",
        startSec: 59,
        endSec: 78,
        beatLabel: "04 · Prompt Demo",
        layout: "workspace-prompt",
        kicker: "Live Roseram Workspace Demo",
        headline: "Narrow your idea in under two minutes",
        subheadline: "Let the workspace interview you one focused question at a time.",
        workspaceMode: "Chat",
        promptText:
          "Ask me one question at a time. Help me turn my goal into a small task for this week. Keep the plan within my time and budget.",
        outputTitle: "Scoped Weekly Goal Output",
        outputItems: [
          "Target audience: Local pet owners needing weekly walks",
          "Version 1 deliverable: Single mobile-ready pricing & booking page",
          "Friday check: Send preview link to 3 real neighbours for feedback",
        ],
      },
      {
        id: "tr-1-s5",
        startSec: 78,
        endSec: 96,
        beatLabel: "05 · Your Turn",
        layout: "practice-challenge",
        kicker: "Your 60-Second Action Step",
        headline: "Write your commitment before Episode Two",
        subheadline: "Keep it small enough to start today.",
        templateText:
          "“By [Friday], I will make [one clear first asset] for [one real person].”",
        challengePrompt:
          "Ask me one question at a time. Help me turn my goal into a small task for this week. Keep the plan within my time and budget.",
      },
    ],
  },
  {
    id: "find-your-first-audience",
    number: 2,
    title: "Stop building for everyone",
    chapter: "direction",
    chapterTitle: "Find your unfair advantage",
    level: "Beginner",
    summary: "Test your idea with free, focused steps instead of chasing everyone.",
    task: "List three places where your audience spends time. Write one question you could ask there.",
    prompt:
      "My idea is ___ for ___. Suggest three small places to learn about this need. Help me write a polite feedback request that follows group rules and makes no sales claim.",
    legacyVideoUrl:
      "https://roseram.com/training-videos/find-your-first-audience.mp4",
    legacyDurationSec: 183,
    legacyBytes: 2020849,
    legacySpecs: "720p · 12 fps · 88 kbps · 24 kHz mono robotic TTS",
    legacyIssues: DEFAULT_LEGACY_ISSUES,
    ...prebuiltMeta("find-your-first-audience", "editorial-ivory", "Kore", 3869),
    upgradedScript: `Welcome back to Roseram Training: Build Something Useful. Episode Two — stop building for everyone.

Once you pick a clear goal, the next temptation is to aim it at the entire internet. That's the fastest way to get ignored. When you build for everyone, your message lands with no one.

Think about the difference. "Busy people online" is a fog. "Local dog walkers who still book appointments over messy text messages" — now you can see them, hear the exact words they use, and find where they already gather. Precision beats reach every single time.

Here is how to listen before you pitch. Find three small, active places where your real audience already talks — a niche forum, a local community board, or a focused group. Read the rules first. Notice the recurring frustrations people bring up in their own words. Be genuinely helpful before you ever ask for attention, and never spam strangers with cold links.

When you do ask a question, skip "Do you think my idea is cool?" Instead ask: What are you using right now? Where does it slow you down? What have you tried that didn't stick? Let people say no — honest friction is pure gold.

Here's your quick challenge: write down three real places your audience spends time, plus one honest question you can ask there. Drop the prompt on screen into Roseram.com/free to draft a respectful message in seconds.`,
    scenes: [
      {
        id: "tr-2-s1",
        startSec: 0,
        endSec: 15,
        beatLabel: "01 · Opening",
        layout: "title-kinetic",
        kicker: "Build Something Useful · Episode 02",
        headline: "Stop building for everyone",
        subheadline:
          "Find one specific group with a shared frustration before you write a line of copy or code.",
        statValue: "PRECISION > REACH",
        statLabel: "Specific audiences give you real answers fast",
      },
      {
        id: "tr-2-s2",
        startSec: 15,
        endSec: 38,
        beatLabel: "02 · Narrow the Lens",
        layout: "before-after",
        kicker: "Audience Definition",
        headline: "Foggy audiences create invisible products",
        subheadline: "Specificity tells you where to look, what to ask, and how to speak.",
        beforeLabel: "Too Broad",
        beforeTitle: "“Everyone online who wants to save time”",
        beforePoints: [
          "Impossible to find where they actually hang out",
          "Generic headlines blend into the background noise",
          "Polite compliments instead of real buyer signals",
        ],
        afterLabel: "Sharp First Audience",
        afterTitle: "“Local dog walkers booking clients over messy texts”",
        afterPoints: [
          "Clear forums, local boards, and groups you can read today",
          "Real vocabulary borrowed straight from their complaints",
          "Concrete workflow pain you can solve in one clean page",
        ],
      },
      {
        id: "tr-2-s3",
        startSec: 38,
        endSec: 59,
        beatLabel: "03 · Listen First",
        layout: "checklist-steps",
        kicker: "Zero-Spam Discovery Loop",
        headline: "Ask better questions, get honest clues",
        subheadline: "Skip 'is my idea cool?' and uncover how people solve the problem today.",
        steps: [
          {
            step: "01",
            title: "Read 3 niche communities first",
            detail: "Follow group rules and note the exact phrasing people use for their pain.",
          },
          {
            step: "02",
            title: "Ask about current friction, not opinions",
            detail: "What do you use today? What feels slow? What have you already tried?",
          },
          {
            step: "03",
            title: "Test with one focused landing page",
            detail: "Show one clear outcome and one simple next step — treat early replies as clues.",
          },
        ],
      },
      {
        id: "tr-2-s4",
        startSec: 59,
        endSec: 76,
        beatLabel: "04 · Prompt Demo",
        layout: "workspace-prompt",
        kicker: "Inside Roseram.com Workspace",
        headline: "Draft a respectful feedback request in seconds",
        subheadline: "Use Chat mode to pinpoint 3 communities and write a non-salesy question.",
        workspaceMode: "Chat",
        promptText:
          "My idea is a simple booking page for local dog walkers. Suggest three small places to learn about this need and write a polite feedback request with no sales pitch.",
        outputTitle: "Community Discovery Brief",
        outputItems: [
          "3 targeted groups: Local pet-sitter boards, neighbourhood forums, small-business meetups",
          "Rule-friendly question focused purely on scheduling headaches",
          "Clear opt-in invitation to see a free sample layout if helpful",
        ],
      },
      {
        id: "tr-2-s5",
        startSec: 76,
        endSec: 92,
        beatLabel: "05 · Your Turn",
        layout: "practice-challenge",
        kicker: "Your 5-Minute Action Step",
        headline: "Name three real places and one real question",
        subheadline: "Listen where your future users already gather.",
        templateText:
          "List 3 specific communities where your audience spends time — and write 1 honest question about what feels slow or broken today.",
        challengePrompt:
          "My idea is ___ for ___. Suggest three small places to learn about this need. Help me write a polite feedback request that follows group rules and makes no sales claim.",
      },
    ],
  },
  {
    id: "shape-a-simple-offer",
    number: 3,
    title: "Make the offer click",
    chapter: "direction",
    chapterTitle: "Find your unfair advantage",
    level: "Beginner",
    summary: "Explain what you sell, who it helps, and what they get.",
    task: "Write your offer in one sentence. Add a short list of what is included.",
    prompt:
      "Help me explain this offer in simple words: ___. Ask what is included, who it helps, price, delivery time, and what buyers should not expect.",
    legacyVideoUrl:
      "https://roseram.com/training-videos/shape-a-simple-offer.mp4",
    legacyDurationSec: 183,
    legacyBytes: 2005999,
    legacySpecs: "720p · 12 fps · 88 kbps · 24 kHz mono robotic TTS",
    legacyIssues: DEFAULT_LEGACY_ISSUES,
    ...prebuiltMeta("shape-a-simple-offer", "emerald-atelier", "Zephyr", 4134),
    upgradedScript: `Welcome back to Roseram Training. Episode Three — make the offer click.

Picture Maya showing her very first headline to a neighbour. It reads: "Innovative Digital Solutions." Her neighbour pauses and asks, "Okay... what does that actually mean?" Clever buzzwords lose buyers. Plain clarity wins them.

Whether you're selling a digital product or a focused service, a great offer answers five simple questions in one breath: Who is it for? What concrete result do they get? What is included? How much does it cost, and when is it delivered? And just as important — what is not included?

Look how crisp that becomes in practice: "One clean mobile-ready booking page for a local dog walker. Includes your services, transparent pricing, a contact form, and one round of edits — delivered in forty-eight hours. Does not include paid ads or guaranteed new clients." Every reader instantly knows if it fits them.

Trust is built on honesty, not hype. Show a real sample of your own work so people can inspect your quality before paying, and never invent fake testimonials.

Now it's your turn. Write your offer in one plain sentence, followed by three bullets of what's included and one clear boundary of what isn't. Paste the prompt on screen into Roseram.com/free and trim the jargon until a neighbour gets it in five seconds.`,
    scenes: [
      {
        id: "tr-3-s1",
        startSec: 0,
        endSec: 15,
        beatLabel: "01 · Opening",
        layout: "title-kinetic",
        kicker: "Build Something Useful · Episode 03",
        headline: "Make the offer click",
        subheadline:
          "Replace foggy buzzwords with a plain-English invitation a buyer understands in five seconds.",
        statValue: "5 SECONDS",
        statLabel: "How fast a visitor should grasp your offer",
      },
      {
        id: "tr-3-s2",
        startSec: 15,
        endSec: 39,
        beatLabel: "02 · Jargon vs Clarity",
        layout: "before-after",
        kicker: "Copy Transformation",
        headline: "Clever buzzwords confuse. Concrete scope converts.",
        subheadline: "Spell out what's in, what's out, the price, and the delivery date.",
        beforeLabel: "Buzzword Fog",
        beforeTitle: "“Innovative digital growth solutions for modern brands.”",
        beforePoints: [
          "Visitors have no idea what they actually receive",
          "Hidden scope leads to awkward misunderstandings later",
          "Sounds identical to a thousand forgettable templates",
        ],
        afterLabel: "Crystal-Clear Offer",
        afterTitle: "“One booking page for dog walkers — delivered in 48 hours.”",
        afterPoints: [
          "Included: service list, clear prices, enquiry form, 1 edit round",
          "Excluded: paid ad management or guaranteed client volume",
          "Backed by a real sample preview people can inspect first",
        ],
      },
      {
        id: "tr-3-s3",
        startSec: 39,
        endSec: 59,
        beatLabel: "03 · Offer Anatomy",
        layout: "concept-diagram",
        kicker: "The Four Pillars of Trust",
        headline: "Every clear offer answers four questions up front",
        subheadline: "Clarity removes hesitation without resorting to hype or fake urgency.",
        nodes: [
          {
            tag: "01 · Result",
            title: "Who & What",
            detail: "Name the exact person and the tangible deliverable they walk away with.",
            tone: "emerald",
          },
          {
            tag: "02 · Boundaries",
            title: "In & Out",
            detail: "List what is included—and explicitly name what is outside scope.",
            tone: "sky",
          },
          {
            tag: "03 · Proof",
            title: "Real Sample",
            detail: "Show real work you created. Zero fake reviews, zero inflated claims.",
            tone: "ember",
          },
        ],
      },
      {
        id: "tr-3-s4",
        startSec: 59,
        endSec: 76,
        beatLabel: "04 · Prompt Demo",
        layout: "workspace-prompt",
        kicker: "Inside Roseram.com Workspace",
        headline: "Strip the jargon from your offer copy",
        subheadline: "Have Plan mode interview you on price, timeline, and clear boundaries.",
        workspaceMode: "Plan",
        promptText:
          "Help me explain this offer in simple words: a one-page booking site for local dog walkers. Ask what is included, who it helps, price, delivery time, and what buyers should not expect.",
        outputTitle: "Plain-English Offer Card",
        outputItems: [
          "One-line headline anyone grasps in a single breath",
          "Bulletproof scope checklist + explicit 'not included' boundary",
          "Honest pre-payment checklist (refunds, privacy, delivery window)",
        ],
      },
      {
        id: "tr-3-s5",
        startSec: 76,
        endSec: 92,
        beatLabel: "05 · Your Turn",
        layout: "practice-challenge",
        kicker: "Your 5-Minute Action Step",
        headline: "Write your one-sentence offer today",
        subheadline: "Add three things included and one boundary that stays out.",
        templateText:
          "Write your offer in one plain sentence — then list 3 items included, your delivery date, and 1 thing buyers should not expect.",
        challengePrompt:
          "Help me explain this offer in simple words: ___. Ask what is included, who it helps, price, delivery time, and what buyers should not expect.",
      },
    ],
  },
  {
    id: "how-models-work",
    number: 4,
    title: "A confident answer is not a test result",
    chapter: "direction",
    chapterTitle: "Find your unfair advantage",
    level: "Beginner",
    summary:
      "Understand prediction, context and tool use before trusting a confident answer.",
    task: "Create a three-column note: model suggestion, evidence, and check still needed.",
    prompt:
      "Explain [task] using [supplied context]. Separate verified facts, assumptions and suggested tests. Do not claim to have run tools you cannot access.",
    legacyVideoUrl: "https://roseram.com/training-videos/how-models-work.mp4",
    legacyDurationSec: 203,
    legacyBytes: 2358276,
    legacySpecs: "720p · 12 fps · 93 kbps · 24 kHz mono robotic TTS",
    legacyIssues: DEFAULT_LEGACY_ISSUES,
    ...prebuiltMeta("how-models-work", "blueprint-cobalt", "Fenrir", 4052),
    upgradedScript: `Welcome back to Roseram Training. Episode Four — a confident answer is not a test result.

If you want to build real software with AI, one mental model immediately separates pros from beginners: knowing what a language model actually produces, and what still requires proof.

Under the hood, a language model predicts patterns of tokens from the context you give it. That makes it astonishingly fast at drafting code, structuring plans, and explaining tricky concepts. But fluency is not verification. A model can write "validation complete" in crisp, confident prose without ever clicking submit on your form.

That brings us to context. More context isn't automatically better. One clean, up-to-date source file beats a messy mountain of outdated notes every single time.

In an agentic workflow like Roseram.com, the model can inspect files, propose edits, and request tools — while the workspace itself controls permissions and shows you what actually ran. Always watch the real execution. When the model writes form validation, submit an empty form and type a broken email address yourself.

Here's your practice move: keep a three-column verification note — Model Suggestion, Real Evidence, and Check Still Needed. Use the prompt on screen inside Roseram.com/free to force every answer to separate verified facts from assumptions.`,
    scenes: [
      {
        id: "tr-4-s1",
        startSec: 0,
        endSec: 15,
        beatLabel: "01 · Opening",
        layout: "title-kinetic",
        kicker: "Build Something Useful · Episode 04",
        headline: "A confident answer is not a test result",
        subheadline:
          "Master prediction, lean context, and real verification so AI accelerates your work instead of hiding bugs.",
        statValue: "VERIFY FIRST",
        statLabel: "Fluency in prose ≠ verified working code",
      },
      {
        id: "tr-4-s2",
        startSec: 15,
        endSec: 38,
        beatLabel: "02 · Model Mechanics",
        layout: "concept-diagram",
        kicker: "How Agentic Workflows Actually Run",
        headline: "Clean context in. Verified evidence out.",
        subheadline:
          "The model drafts and proposes; the surrounding workspace enforces permissions and real tests.",
        nodes: [
          {
            tag: "01 · Context",
            title: "Small & Current",
            detail: "One accurate source file beats a cluttered pile of stale notes.",
            tone: "sky",
          },
          {
            tag: "02 · Prediction",
            title: "Fast First Draft",
            detail: "Models predict likely tokens—brilliant for speed, never self-verifying.",
            tone: "amber",
          },
          {
            tag: "03 · Evidence",
            title: "Real Edge Tests",
            detail: "Test empty inputs, bad emails, and live execution before trusting output.",
            tone: "emerald",
          },
        ],
      },
      {
        id: "tr-4-s3",
        startSec: 38,
        endSec: 58,
        beatLabel: "03 · Trust vs Proof",
        layout: "before-after",
        kicker: "Concrete Example · Enquiry Form",
        headline: "Don't accept 'validation complete' at face value",
        subheadline: "Thirty seconds of real testing catches hours of silent failures.",
        beforeLabel: "Blind Trust",
        beforeTitle: "Model says: “Form validation is now complete.”",
        beforePoints: [
          "Never tried submitting an empty form in the preview",
          "Assumes the model ran tools it didn't actually invoke",
          "Mistakes a local preview for a live deployed release",
        ],
        afterLabel: "Evidence-First Check",
        afterTitle: "Maya tests empty submit + malformed email live",
        afterPoints: [
          "Confirms clear inline error states appear on screen",
          "Separates verified facts from model assumptions",
          "Reviews real workspace diagnostics before shipping",
        ],
      },
      {
        id: "tr-4-s4",
        startSec: 58,
        endSec: 74,
        beatLabel: "04 · Prompt Demo",
        layout: "workspace-prompt",
        kicker: "Inside Roseram.com Workspace",
        headline: "Force assumptions and tests into the open",
        subheadline: "Ask for a clean separation between facts, guesses, and checks.",
        workspaceMode: "Chat",
        promptText:
          "Explain form validation using this file context. Separate verified facts, assumptions, and suggested tests. Do not claim to have run tools you cannot access.",
        outputTitle: "Transparent Verification Report",
        outputItems: [
          "Verified Facts: Email regex & required fields present in handler",
          "Assumptions: Server endpoint accepts JSON POST payload",
          "Tests Needed: Submit blank form, test invalid email, inspect HTTP status",
        ],
      },
      {
        id: "tr-4-s5",
        startSec: 74,
        endSec: 88,
        beatLabel: "05 · Your Turn",
        layout: "practice-challenge",
        kicker: "Your 5-Minute Action Step",
        headline: "Build your three-column proof log",
        subheadline: "Turn every AI suggestion into verifiable evidence.",
        templateText:
          "Create a 3-column note:  [1] Model Suggestion  |  [2] Real Evidence Observed  |  [3] Check Still Needed.",
        challengePrompt:
          "Explain [task] using [supplied context]. Separate verified facts, assumptions and suggested tests. Do not claim to have run tools you cannot access.",
      },
    ],
  },
  {
    id: "workspace-first-plan",
    number: 5,
    title: "Give the agent a map",
    chapter: "direction",
    chapterTitle: "Find your unfair advantage",
    level: "Beginner",
    summary: "Bring a small idea into Workspace without getting lost.",
    task: "Write your project brief. Include one thing that is outside the first version.",
    prompt:
      "Plan a small page for ___. Use these facts: ___. Tell me which files you will change, what I need to provide, and how I can test the result.",
    legacyVideoUrl:
      "https://roseram.com/training-videos/workspace-first-plan.mp4",
    legacyDurationSec: 184,
    legacyBytes: 2010734,
    legacySpecs: "720p · 12 fps · 87 kbps · 24 kHz mono robotic TTS",
    legacyIssues: DEFAULT_LEGACY_ISSUES,
    ...prebuiltMeta("workspace-first-plan", "studio-sand", "Charon", 4094),
    upgradedScript: `Welcome back to Roseram Training. Episode Five — give the agent a map.

You're ready to open Roseram.com Workspace. Here is the difference between a messy AI session that spirals out of control and one that nails it on the first pass: a one-sentence prompt tells an agent what to build, while a crisp brief tells it what must work, what must stay untouched, and how you will verify it.

A great first brief fits on an index card. Name who the page is for, supply the exact real facts the agent should use, list what it must do — and crucially, state one thing it must not build yet. For example: "Build a mobile-friendly price page for a local dog walker. Use these three services and prices. Add one contact button. Do not add online checkout yet."

Inside Roseram.com, pair that brief with the right mode. Use Chat to ask questions. Use Plan to see which files will change before a single edit happens. And switch to Build when you're ready to apply focused changes and inspect the diff.

Your action step right now: write your four-line project brief and explicitly name one feature that stays outside version one. Then paste the prompt on screen into Roseram.com/free Plan mode before editing a single file.`,
    scenes: [
      {
        id: "tr-5-s1",
        startSec: 0,
        endSec: 15,
        beatLabel: "01 · Opening",
        layout: "title-kinetic",
        kicker: "Build Something Useful · Episode 05",
        headline: "Give the agent a map",
        subheadline:
          "A crisp four-line brief prevents drift, protects working code, and makes every change easy to check.",
        statValue: "4-LINE BRIEF",
        statLabel: "Who · Facts · Must Do · Out of Scope",
      },
      {
        id: "tr-5-s2",
        startSec: 15,
        endSec: 38,
        beatLabel: "02 · Prompt vs Brief",
        layout: "before-after",
        kicker: "Controlling Scope",
        headline: "Vague prompts invite chaos. Bounded briefs ship.",
        subheadline: "Saying what NOT to build is your strongest guardrail.",
        beforeLabel: "One-Line Guess",
        beforeTitle: "“Make me a cool website for my dog walking business.”",
        beforePoints: [
          "Agent invents fake prices, bloated checkout flows, and filler text",
          "Hard to review what changed or what broke",
          "You spend an hour undoing features you never asked for",
        ],
        afterLabel: "Mapped First Brief",
        afterTitle: "“Mobile price page · 3 real services · 1 contact button · No checkout.”",
        afterPoints: [
          "Real facts supplied up front — zero invented claims",
          "Explicit 'do not build yet' boundary keeps version 1 tiny",
          "Instant checklist to inspect the live preview cleanly",
        ],
      },
      {
        id: "tr-5-s3",
        startSec: 38,
        endSec: 58,
        beatLabel: "03 · Safe Workspace",
        layout: "checklist-steps",
        kicker: "Pre-Build Hygiene",
        headline: "Three checks before you hit Build",
        subheadline: "Stay oriented across fresh projects, folders, and Git branches.",
        steps: [
          {
            step: "01",
            title: "Confirm your starting point & branch",
            detail: "Know whether you're in a fresh workspace, local folder, or active Git branch.",
          },
          {
            step: "02",
            title: "Run Plan before Build on larger edits",
            detail: "Inspect which files will be touched and commit a checkpoint first.",
          },
          {
            step: "03",
            title: "Read diagnostics when previews stall",
            detail: "Check missing packages or runtime logs — remember preview ≠ live launch.",
          },
        ],
      },
      {
        id: "tr-5-s4",
        startSec: 58,
        endSec: 75,
        beatLabel: "04 · Prompt Demo",
        layout: "workspace-prompt",
        kicker: "Inside Roseram.com Workspace",
        headline: "Ask for a file map before editing a single line",
        subheadline: "Plan mode exposes files, inputs needed, and exact test checks.",
        workspaceMode: "Plan",
        promptText:
          "Plan a small mobile price page for a local dog walker. Use these three services and prices. Tell me which files you will change, what I need to provide, and how I can test it.",
        outputTitle: "Proposed Execution Map",
        outputItems: [
          "Files to create: index.html + styles.css (zero extra dependencies)",
          "Inputs needed: Business name, 3 real rates, preferred contact email",
          "Verification test: Check mobile width 375px + click contact button",
        ],
      },
      {
        id: "tr-5-s5",
        startSec: 75,
        endSec: 90,
        beatLabel: "05 · Your Turn",
        layout: "practice-challenge",
        kicker: "Your 5-Minute Action Step",
        headline: "Write your four-line Workspace brief",
        subheadline: "Always name one thing that stays outside version one.",
        templateText:
          "Write: [1] Who it's for · [2] Exact facts · [3] One action it must do · [4] One feature strictly excluded from v1.",
        challengePrompt:
          "Plan a small page for ___. Use these facts: ___. Tell me which files you will change, what I need to provide, and how I can test the result.",
      },
    ],
  },
  {
    id: "build-a-small-routine",
    number: 6,
    title: "Momentum beats the marathon",
    chapter: "direction",
    chapterTitle: "Find your unfair advantage",
    level: "Beginner",
    summary: "Build a calm work habit. Learn to reset after a missed day.",
    task: "Pick your work cue: “After ___, I will ___ for ten minutes.”",
    prompt:
      "Help me make a simple work routine. I have ___ minutes on ___. Give me one small task for each day and a way to restart after a missed day.",
    legacyVideoUrl:
      "https://roseram.com/training-videos/build-a-small-routine.mp4",
    legacyDurationSec: 179,
    legacyBytes: 1943884,
    legacySpecs: "720p · 12 fps · 87 kbps · 24 kHz mono robotic TTS",
    legacyIssues: DEFAULT_LEGACY_ISSUES,
    ...prebuiltMeta("build-a-small-routine", "midnight-plum", "Kore", 4304),
    upgradedScript: `Welcome back to Roseram Training. Episode Six — momentum beats the marathon.

Your brief is written, and right now you've got twenty minutes before your next obligation. Most people look at a twenty-minute window and say, "I'll wait until I have a whole free weekend." That magical weekend almost never arrives. Builders who ship win with small, repeatable sessions.

A durable routine doesn't rely on willpower — it anchors onto something you already do every day. After your morning coffee, open Roseram.com for ten minutes. Close stray tabs, set a short timer, and touch only one task. And before closing your laptop, leave tomorrow's version of you a one-line breadcrumb telling you the exact next step.

Look how fast small sessions compound. Monday: write the headline. Tuesday: add three real prices. Wednesday: test the contact button on your phone. Three calm fifteen-minute sessions move a real product further than one exhausting midnight marathon.

And when you miss a day? Zero guilt. Ask whether the task was too big or the slot was wrong, shrink the next step by half, and step right back in. Lock in your cue today — and let's open Chapter Two inside Roseram.com/free.`,
    scenes: [
      {
        id: "tr-6-s1",
        startSec: 0,
        endSec: 15,
        beatLabel: "01 · Opening",
        layout: "title-kinetic",
        kicker: "Build Something Useful · Episode 06",
        headline: "Momentum beats the marathon",
        subheadline:
          "Trade mythical free weekends for calm, ten-minute sessions that ship real work every week.",
        statValue: "10 MIN / DAY",
        statLabel: "Small repeatable sessions outship burnout sprints",
      },
      {
        id: "tr-6-s2",
        startSec: 15,
        endSec: 38,
        beatLabel: "02 · Cadence Shift",
        layout: "before-after",
        kicker: "Sustainable Shipping",
        headline: "Stop waiting for a magical free weekend",
        subheadline: "Three tiny focused blocks beat one exhausting midnight sprint.",
        beforeLabel: "Marathon Trap",
        beforeTitle: "“I'll build the whole thing this Saturday night.”",
        beforePoints: [
          "Life interrupts — and nothing moves for three weeks",
          "Late-night fatigue leads to sloppy decisions and burnout",
          "One missed session turns into quitting completely",
        ],
        afterLabel: "Compounding Micro-Sessions",
        afterTitle: "“Mon: headline · Tue: prices · Wed: phone test.”",
        afterPoints: [
          "Anchored to a daily habit you already never skip",
          "One single tab, short timer, one clear breadcrumb for tomorrow",
          "Missed a day? Shrink the step by half and restart calmly",
        ],
      },
      {
        id: "tr-6-s3",
        startSec: 38,
        endSec: 58,
        beatLabel: "03 · Routine Loop",
        layout: "concept-diagram",
        kicker: "The Calm Builder Loop",
        headline: "How a 15-minute session actually works",
        subheadline: "Eliminate startup friction so your hands are moving within 30 seconds.",
        nodes: [
          {
            tag: "01 · Cue",
            title: "Anchor Habit",
            detail: "Pair your build block right after coffee, lunch, or a walk.",
            tone: "ember",
          },
          {
            tag: "02 · Focus",
            title: "Single Slice",
            detail: "Close stray tabs, set a 10–20 min timer, finish one tiny win.",
            tone: "sky",
          },
          {
            tag: "03 · Breadcrumb",
            title: "Next-Start Note",
            detail: "Write one line for tomorrow so you never stare at a blank screen.",
            tone: "emerald",
          },
        ],
      },
      {
        id: "tr-6-s4",
        startSec: 58,
        endSec: 73,
        beatLabel: "04 · Prompt Demo",
        layout: "workspace-prompt",
        kicker: "Inside Roseram.com Workspace",
        headline: "Generate a realistic week + missed-day reset",
        subheadline: "Match your schedule to your real calendar, not fantasy energy.",
        workspaceMode: "Plan",
        promptText:
          "Help me make a simple work routine. I have 15 minutes on Mon, Wed, Fri mornings. Give me one small task for each day and a calm way to restart after a missed day.",
        outputTitle: "Weekly Builder Cadence",
        outputItems: [
          "Mon (15m): Finalize headline & 3-line offer in Workspace",
          "Wed (15m): Build & inspect mobile pricing block",
          "Reset Rule: If skipped, do a 5-minute breadcrumb check next cue",
        ],
      },
      {
        id: "tr-6-s5",
        startSec: 73,
        endSec: 88,
        beatLabel: "05 · Your Turn",
        layout: "practice-challenge",
        kicker: "Your 30-Second Action Step",
        headline: "Lock in your daily work cue",
        subheadline: "Chapter One complete — Chapter Two starts building live code.",
        templateText:
          "“After [my existing daily habit], I will work on [one tiny slice] for 10 minutes.”",
        challengePrompt:
          "Help me make a simple work routine. I have ___ minutes on ___. Give me one small task for each day and a way to restart after a missed day.",
      },
    ],
  },

  // =========================================================================
  // CHAPTER 2 — FROM BLANK PAGE TO WORKING PARTS (#07–#12)
  // =========================================================================
  {
    id: "html-css-javascript",
    number: 7,
    title: "Meet your website’s three-part band",
    chapter: "build",
    chapterTitle: "From blank page to working parts",
    level: "Beginner",
    summary: "Learn the three parts of a simple web page.",
    task: "In the lab, make a clear title and press the button three times. Explain what changed.",
    prompt:
      "Show me a tiny HTML page with a heading and a button. Explain the HTML, CSS, and JavaScript in simple words. Keep the example small.",
    legacyVideoUrl: "https://roseram.com/training-videos/html-css-javascript.mp4",
    legacyDurationSec: 179,
    legacyBytes: 1947166,
    legacySpecs: "720p · 12 fps · 87 kbps · 24 kHz mono robotic TTS",
    legacyIssues: DEFAULT_LEGACY_ISSUES,
    ...prebuiltMeta("html-css-javascript", "arctic-slate", "Zephyr", 4002),
    upgradedScript: `Welcome to Chapter Two of Roseram Training. Episode Seven — meet your website's three-part band.

Every web page you have ever visited — from a one-page portfolio to a billion-dollar app — runs on three simple instruments playing in sync. HTML is the skeleton: it holds your headings, paragraphs, images, and buttons. CSS is the stylist: it controls spacing, color palettes, typography, and how your layout adapts on a phone. And JavaScript is the reflexes: it listens for clicks, validates forms, and updates what is on screen without reloading the page.

Here is why this matters when building with AI inside Roseram.com. You don't need to memorize syntax from scratch. You just need to know which instrument to point at when something feels off. Wrong words or missing section? Ask to edit HTML. Cramped spacing or unreadable contrast? Point to CSS. Button doesn't respond when tapped? Inspect the JavaScript handler.

Open Roseram.com/free right now, run the prompt on screen to build a tiny page with one heading and one interactive counter button, press it three times, and trace which layer just changed.`,
    scenes: [
      {
        id: "tr-7-s1",
        startSec: 0,
        endSec: 13,
        beatLabel: "01 · Opening",
        layout: "title-kinetic",
        kicker: "Chapter 02 · Episode 07",
        headline: "Meet your website’s three-part band",
        subheadline:
          "HTML provides structure, CSS shapes visual design, and JavaScript powers every click and state change.",
        statValue: "3 LAYERS",
        statLabel: "Structure · Style · Behavior",
      },
      {
        id: "tr-7-s2",
        startSec: 13,
        endSec: 36,
        beatLabel: "02 · The Stack",
        layout: "layer-stack",
        kicker: "Anatomy of Every Web Page",
        headline: "Three distinct layers, one live page",
        subheadline: "Point your AI edits at the right layer for instant, surgical fixes.",
        layers: [
          {
            badge: "HTML",
            title: "Structure & Meaning",
            role: "Headings, text, buttons, forms, links",
            example: "<button id='cta'>Book Walk</button>",
          },
          {
            badge: "CSS",
            title: "Layout & Typography",
            role: "Colors, spacing, fonts, responsive grids",
            example: "padding: 14px 24px; border-radius: 8px;",
          },
          {
            badge: "JS",
            title: "Interaction & State",
            role: "Click handlers, counters, validation, API calls",
            example: "btn.addEventListener('click', () => count++)",
          },
        ],
      },
      {
        id: "tr-7-s3",
        startSec: 36,
        endSec: 51,
        beatLabel: "03 · Debugging Lens",
        layout: "before-after",
        kicker: "Directing Your AI Builder",
        headline: "Name the layer, get a cleaner edit",
        subheadline: "Targeted instructions stop the agent from rewriting code that already works.",
        beforeLabel: "Vague Direction",
        beforeTitle: "“The button looks weird and doesn't work, redo the page.”",
        beforePoints: [
          "Agent rewrites layout, copy, and styles all at once",
          "Breaks spacing elsewhere while guessing what you meant",
        ],
        afterLabel: "Layer-Aware Direction",
        afterTitle: "“Keep HTML & CSS. Fix the JS click handler on #cta.”",
        afterPoints: [
          "Tiny, clean 5-line diff you can understand immediately",
          "Zero visual regressions on the rest of your page",
        ],
      },
      {
        id: "tr-7-s4",
        startSec: 51,
        endSec: 65,
        beatLabel: "04 · Prompt Demo",
        layout: "workspace-prompt",
        kicker: "Inside Roseram.com Workspace",
        headline: "Inspect all three layers in one tiny lab",
        subheadline: "Build a heading + click counter and trace every change live.",
        workspaceMode: "Build",
        promptText:
          "Show me a tiny HTML page with a heading and a button. Explain the HTML, CSS, and JavaScript in simple words. Keep the example small.",
        outputTitle: "Interactive 3-Layer Sandbox",
        outputItems: [
          "index.html: Semantic <h1> heading and <button> element",
          "styles.css: Clean centered card with clear focus ring",
          "app.js: Live click counter updating the button label on press",
        ],
      },
      {
        id: "tr-7-s5",
        startSec: 65,
        endSec: 76,
        beatLabel: "05 · Your Turn",
        layout: "practice-challenge",
        kicker: "Your 3-Minute Lab",
        headline: "Press the button 3 times & explain why",
        subheadline: "Point to what changed in HTML, CSS, and JavaScript.",
        templateText:
          "Click your button 3 times: which file held the button, which styled its color, and which updated the number?",
        challengePrompt:
          "Show me a tiny HTML page with a heading and a button. Explain the HTML, CSS, and JavaScript in simple words. Keep the example small.",
      },
    ],
  },
  {
    id: "choose-a-stack",
    number: 8,
    title: "The smallest stack that does the job",
    chapter: "build",
    chapterTitle: "From blank page to working parts",
    level: "Beginner",
    summary: "Learn what a framework, package, and stack do.",
    task: "Write the job of each tool in your project. If you cannot explain one, ask before adding more.",
    prompt:
      "Read this project setup: ___. Explain its stack, start command, and required packages. Suggest only tools needed for my first version: ___.",
    legacyVideoUrl: "https://roseram.com/training-videos/choose-a-stack.mp4",
    legacyDurationSec: 185,
    legacyBytes: 2032491,
    legacySpecs: "720p · 12 fps · 88 kbps · 24 kHz mono robotic TTS",
    legacyIssues: DEFAULT_LEGACY_ISSUES,
    ...prebuiltMeta("choose-a-stack", "graphite-gold", "Fenrir", 4112),
    upgradedScript: `Episode Eight — the smallest stack that does the job.

When builders start a new project, it is tempting to install every shiny framework, state library, and database plugin on day one. That is like buying an eighteen-wheel truck just to pick up groceries. Every extra dependency is rent you have to pay in build speed, version conflicts, and debugging time.

Let's demystify three terms quickly. A framework gives your app a repeatable blueprint so you don't wire routing and rendering by hand. A package is a focused helper library that solves one specific job, like formatting dates or icons. And your stack is simply the full set of tools powering your frontend, backend, and storage together.

Here is the golden rule for version one inside Roseram.com: every package must earn its seat. If you only need a fast static landing page, skip the database entirely. If you can't explain in one plain sentence what a tool in your package file does, pause and ask Roseram.com/free Plan mode before adding anything else.`,
    scenes: [
      {
        id: "tr-8-s1",
        startSec: 0,
        endSec: 13,
        beatLabel: "01 · Opening",
        layout: "title-kinetic",
        kicker: "Chapter 02 · Episode 08",
        headline: "The smallest stack that does the job",
        subheadline:
          "Complexity is rent. Only install tools that clearly earn their keep in version one.",
        statValue: "LEAN V1",
        statLabel: "Fewer packages · Faster builds · Less breakage",
      },
      {
        id: "tr-8-s2",
        startSec: 13,
        endSec: 34,
        beatLabel: "02 · Stack Layers",
        layout: "layer-stack",
        kicker: "Core Vocabulary Demystified",
        headline: "Framework, Package, and Stack in plain English",
        subheadline: "Know what each layer buys you — and what you can leave out.",
        layers: [
          {
            badge: "FRAMEWORK",
            title: "Project Blueprint",
            role: "Handles UI components, routing & builds",
            example: "React + Vite (fast, minimal setup)",
          },
          {
            badge: "PACKAGES",
            title: "Focused Helpers",
            role: "Solves one concrete task cleanly",
            example: "Icons, form validation, date formatting",
          },
          {
            badge: "DATA / API",
            title: "Only When Needed",
            role: "Add a server or DB only for real saved state",
            example: "Skip for static landing or info pages",
          },
        ],
      },
      {
        id: "tr-8-s3",
        startSec: 34,
        endSec: 50,
        beatLabel: "03 · Weight Audit",
        layout: "metric-spotlight",
        kicker: "Why Lean Stacks Ship Faster",
        headline: "Trimming bloat multiplies shipping speed",
        subheadline: "Compare a bloated template against a purpose-built v1 stack.",
        metrics: [
          {
            label: "Setup & Install Speed",
            value: "4× Faster",
            barPct: 92,
            note: "Lean dependencies install and preview in seconds.",
          },
          {
            label: "Code You Can Understand",
            value: "100% Clear",
            barPct: 96,
            note: "Every package has a single documented job.",
          },
          {
            label: "Version Conflict Risk",
            value: "Minimal",
            barPct: 18,
            note: "Far fewer breaking upgrades across libraries.",
          },
        ],
      },
      {
        id: "tr-8-s4",
        startSec: 50,
        endSec: 63,
        beatLabel: "04 · Prompt Demo",
        layout: "workspace-prompt",
        kicker: "Inside Roseram.com Workspace",
        headline: "Audit your package list before adding more",
        subheadline: "Have Plan mode explain your start script and cut unnecessary libraries.",
        workspaceMode: "Plan",
        promptText:
          "Read this project setup: package.json. Explain its stack, start command, and required packages. Suggest only tools needed for my first version: a local booking site.",
        outputTitle: "Lean Stack Audit",
        outputItems: [
          "Keep: Vite + React + Tailwind (UI & fast build)",
          "Remove: Unused ORM & heavy animation suites not needed in v1",
          "Start Command: npm run dev → verify preview on port 3000",
        ],
      },
      {
        id: "tr-8-s5",
        startSec: 63,
        endSec: 74,
        beatLabel: "05 · Your Turn",
        layout: "practice-challenge",
        kicker: "Your 5-Minute Stack Audit",
        headline: "Name the job of every tool you use",
        subheadline: "If you can't explain it in one line, question whether v1 needs it.",
        templateText:
          "List every tool in your project + its 1-sentence job. Cross out anything you don't need for this week's launch.",
        challengePrompt:
          "Read this project setup: ___. Explain its stack, start command, and required packages. Suggest only tools needed for my first version: ___.",
      },
    ],
  },
  {
    id: "build-one-component",
    number: 9,
    title: "One component. One visible win.",
    chapter: "build",
    chapterTitle: "From blank page to working parts",
    level: "Beginner",
    summary: "Use components and small edits to keep control of your work.",
    task: "Break your page into three parts. Choose the smallest one to build first.",
    prompt:
      "Build only this part: ___. Reuse the page’s current styles. Show changed files and a short test plan. Do not change other features.",
    legacyVideoUrl: "https://roseram.com/training-videos/build-one-component.mp4",
    legacyDurationSec: 179,
    legacyBytes: 1947116,
    legacySpecs: "720p · 12 fps · 87 kbps · 24 kHz mono robotic TTS",
    legacyIssues: DEFAULT_LEGACY_ISSUES,
    ...prebuiltMeta("build-one-component", "editorial-ivory", "Charon", 4016),
    upgradedScript: `Episode Nine — one component, one visible win.

Ask an AI agent to build an entire six-section website in one massive prompt, and here is what happens: five hundred lines change at once, a subtle bug sneaks into the header, and you have no idea where to begin reviewing.

Experienced builders slice the screen into independent Lego bricks called components. A hero banner is one component. A pricing card is one component. A contact form is one component. When you build one small block at a time inside Roseram.com, every change stays tiny, readable, and easy to verify in thirty seconds.

Look at the guardrail that keeps your codebase rock-solid: tell the agent explicitly, "Build only this single component, reuse our existing design tokens, show me which files changed, and do not touch any other feature." You see one crisp win appear on screen, confirm it works on mobile, and lock it in.

Take two minutes now: divide your page into three parts, pick the smallest one first, and run the scoped Build prompt inside Roseram.com/free.`,
    scenes: [
      {
        id: "tr-9-s1",
        startSec: 0,
        endSec: 13,
        beatLabel: "01 · Opening",
        layout: "title-kinetic",
        kicker: "Chapter 02 · Episode 09",
        headline: "One component. One visible win.",
        subheadline:
          "Slice big screens into small, inspectable building blocks so every AI edit stays under your control.",
        statValue: "1 BLOCK",
        statLabel: "Small scoped edits eliminate mystery bugs",
      },
      {
        id: "tr-9-s2",
        startSec: 13,
        endSec: 34,
        beatLabel: "02 · Mega vs Sliced",
        layout: "before-after",
        kicker: "How Pros Steer AI Builds",
        headline: "Giant rewrites hide bugs. Single slices stay crystal clear.",
        subheadline: "Reviewing 40 lines takes 20 seconds. Reviewing 900 lines invites blind guesses.",
        beforeLabel: "All-At-Once Prompt",
        beforeTitle: "“Build the entire site, nav, pricing, FAQ, and checkout.”",
        beforePoints: [
          "Dozens of files rewritten simultaneously",
          "Styling drifts away from your brand palette",
          "Hard to spot where a broken button originated",
        ],
        afterLabel: "Component-First Build",
        afterTitle: "“Build only the 3-tier PricingCard using current styles.”",
        afterPoints: [
          "Single clean component file + one surgical import",
          "Instant visual check on desktop and mobile widths",
          "Easy checkpoint before building the next block",
        ],
      },
      {
        id: "tr-9-s3",
        startSec: 34,
        endSec: 51,
        beatLabel: "03 · Slice Playbook",
        layout: "checklist-steps",
        kicker: "The 3-Step Component Loop",
        headline: "Ship one clean piece before starting the next",
        subheadline: "Repeat this rhythm across your whole interface.",
        steps: [
          {
            step: "01",
            title: "Split your screen into 3 clear blocks",
            detail: "Example: Hero headline, Service price list, Contact card.",
          },
          {
            step: "02",
            title: "Build the smallest visible piece first",
            detail: "Require the agent to reuse existing fonts, spacing, and colors.",
          },
          {
            step: "03",
            title: "Inspect the diff & freeze what works",
            detail: "Verify live behavior, then explicitly forbid editing finished blocks.",
          },
        ],
      },
      {
        id: "tr-9-s4",
        startSec: 51,
        endSec: 64,
        beatLabel: "04 · Prompt Demo",
        layout: "workspace-prompt",
        kicker: "Inside Roseram.com Workspace",
        headline: "Keep your Build prompt laser-scoped",
        subheadline: "Protect finished sections with a one-sentence boundary.",
        workspaceMode: "Build",
        promptText:
          "Build only this part: the 3-service pricing card. Reuse the page’s current styles. Show changed files and a short test plan. Do not change other features.",
        outputTitle: "Surgical Component Delivery",
        outputItems: [
          "Created: src/components/PricingCard.tsx (48 clean lines)",
          "Updated: src/App.tsx (mounted card below hero)",
          "Test Plan: Verify 3 rates align cleanly at 375px and 1280px",
        ],
      },
      {
        id: "tr-9-s5",
        startSec: 64,
        endSec: 75,
        beatLabel: "05 · Your Turn",
        layout: "practice-challenge",
        kicker: "Your 3-Minute Slice",
        headline: "Pick your smallest visible block today",
        subheadline: "Ship one crisp component before touching the next.",
        templateText:
          "Divide your page into 3 components — circle the smallest one, and build only that piece first.",
        challengePrompt:
          "Build only this part: ___. Reuse the page’s current styles. Show changed files and a short test plan. Do not change other features.",
      },
    ],
  },
  {
    id: "test-and-fix",
    number: 10,
    title: "Break it before a visitor does",
    chapter: "build",
    chapterTitle: "From blank page to working parts",
    level: "Beginner",
    summary: "Learn a calm way to deal with bugs and preview errors.",
    task: "Make a five-point test list for your page, including phone and keyboard checks.",
    prompt:
      "Expected: ___. Actual: ___. Steps: ___. Error: ___. Find the cause and propose the smallest safe fix. Tell me how to check it.",
    legacyVideoUrl: "https://roseram.com/training-videos/test-and-fix.mp4",
    legacyDurationSec: 187,
    legacyBytes: 2044720,
    legacySpecs: "720p · 12 fps · 87 kbps · 24 kHz mono robotic TTS",
    legacyIssues: DEFAULT_LEGACY_ISSUES,
    ...prebuiltMeta("test-and-fix", "volcanic-ember", "Kore", 4656),
    upgradedScript: `Episode Ten — break it before a visitor does.

Every real piece of software hits bugs. The difference between panicked trial-and-error and calm engineering comes down to how you report the problem. Typing "it's broken, fix it" forces your AI agent to guess blindly — often breaking two other things while chasing a ghost.

Instead, hand the workspace four crisp facts every time: Expected — what should have happened. Actual — what really happened. Steps — the exact two or three clicks that trigger it. And Error — the verbatim message from your preview or console. With those four lines, Roseram.com pinpoints the root cause in seconds and proposes the smallest safe patch.

Before sharing any page with real users, try to break it yourself first. Run a five-point pre-flight check: click every link, submit an empty form, resize to a narrow phone screen, press Tab to verify keyboard focus, and reload the page from scratch. Catching friction early feels ten times better than hearing about it from your first customer.`,
    scenes: [
      {
        id: "tr-10-s1",
        startSec: 0,
        endSec: 13,
        beatLabel: "01 · Opening",
        layout: "title-kinetic",
        kicker: "Chapter 02 · Episode 10",
        headline: "Break it before a visitor does",
        subheadline:
          "Turn preview errors into calm, surgical fixes with a four-line bug report and five-point check.",
        statValue: "5 CHECKS",
        statLabel: "Reproduce · Isolate · Patch · Verify",
      },
      {
        id: "tr-10-s2",
        startSec: 13,
        endSec: 34,
        beatLabel: "02 · 4-Line Report",
        layout: "concept-diagram",
        kicker: "Zero-Panic Debugging",
        headline: "Give the agent evidence, not frustration",
        subheadline: "Four exact facts turn wild guesses into one-shot root-cause fixes.",
        nodes: [
          {
            tag: "01 · Contrast",
            title: "Expected vs Actual",
            detail: "State what should happen alongside what you actually saw on screen.",
            tone: "ember",
          },
          {
            tag: "02 · Repro",
            title: "Exact Click Steps",
            detail: "List the 2–3 inputs or taps that trigger the bug every single time.",
            tone: "sky",
          },
          {
            tag: "03 · Trace",
            title: "Verbatim Error",
            detail: "Paste the exact console or build error line — never paraphrase it.",
            tone: "emerald",
          },
        ],
      },
      {
        id: "tr-10-s3",
        startSec: 34,
        endSec: 51,
        beatLabel: "03 · Pre-Flight List",
        layout: "checklist-steps",
        kicker: "5-Point Self-Test",
        headline: "Try to break your own page in 90 seconds",
        subheadline: "Spot layout overflow, dead buttons, and keyboard traps before launch.",
        steps: [
          {
            step: "01",
            title: "Phone width (375px) & desktop check",
            detail: "Confirm zero horizontal scrollbars, clipped headlines, or overlapping cards.",
          },
          {
            step: "02",
            title: "Empty & invalid form submissions",
            detail: "Ensure clear, helpful validation errors appear instead of silent crashes.",
          },
          {
            step: "03",
            title: "Keyboard Tab order + hard refresh",
            detail: "Tab through every button and reload the URL to confirm clean recovery.",
          },
        ],
      },
      {
        id: "tr-10-s4",
        startSec: 51,
        endSec: 65,
        beatLabel: "04 · Prompt Demo",
        layout: "workspace-prompt",
        kicker: "Inside Roseram.com Workspace",
        headline: "Request the smallest safe fix",
        subheadline: "Prevent sprawling rewrites by demanding root cause + verification steps.",
        workspaceMode: "Build",
        promptText:
          "Expected: Submit shows 'Request sent'. Actual: Page reloads blank. Steps: Click Send on empty form. Error: TypeError email is undefined. Find the cause and propose the smallest safe fix.",
        outputTitle: "Root-Cause Diagnosis & Patch",
        outputItems: [
          "Cause: Missing e.preventDefault() and null check on form submit",
          "Smallest Fix: Guard handler in 4 lines inside ContactForm.tsx",
          "Verify: Submit empty form → inline message renders without reload",
        ],
      },
      {
        id: "tr-10-s5",
        startSec: 65,
        endSec: 76,
        beatLabel: "05 · Your Turn",
        layout: "practice-challenge",
        kicker: "Your 5-Point Test Sheet",
        headline: "Write your page's pre-flight checklist",
        subheadline: "Include both phone-width and keyboard checks before sharing.",
        templateText:
          "Test: [1] Every link · [2] Blank form · [3] 375px phone screen · [4] Keyboard Tab · [5] Hard page reload.",
        challengePrompt:
          "Expected: ___. Actual: ___. Steps: ___. Error: ___. Find the cause and propose the smallest safe fix. Tell me how to check it.",
      },
    ],
  },
  {
    id: "connect-tools-safely",
    number: 11,
    title: "Connect the stack without leaking the keys",
    chapter: "build",
    chapterTitle: "From blank page to working parts",
    level: "Beginner",
    summary: "Learn what APIs, plugins, and MCP connections can do.",
    task: "List what your tool can read, change, and send. Mark which actions need your review.",
    prompt:
      "I need to connect ___ to ___ for this job: ___. Explain the setup, least access needed, test steps, and how to remove access. Keep sending actions off.",
    legacyVideoUrl:
      "https://roseram.com/training-videos/connect-tools-safely.mp4",
    legacyDurationSec: 186,
    legacyBytes: 2071695,
    legacySpecs: "720p · 12 fps · 89 kbps · 24 kHz mono robotic TTS",
    legacyIssues: DEFAULT_LEGACY_ISSUES,
    ...prebuiltMeta("connect-tools-safely", "blueprint-cobalt", "Fenrir", 4202),
    upgradedScript: `Episode Eleven — connect the stack without leaking the keys.

APIs, webhooks, and MCP connections let your app pull live data, sync calendars, or trigger automations automatically. That leverage is awesome — as long as your keys and permissions stay locked down from minute one.

Three safety habits protect every builder. First, never paste a live secret API key into a chat prompt, a screenshot, or frontend browser JavaScript. Secrets belong exclusively in server-side environment variables. Second, practice least-privilege access: if an integration only needs to read a list of bookings, never grant it full delete or billing permissions. Third, separate reading from sending. Always test read-only queries first, and keep irreversible actions — like emailing customers or charging cards — behind an explicit human confirmation gate until verified.

Before connecting any external service inside Roseram.com, map three columns: what it can read, what it can change, and what it can send — plus exactly how to revoke access in one click if you ever stop using it.`,
    scenes: [
      {
        id: "tr-11-s1",
        startSec: 0,
        endSec: 13,
        beatLabel: "01 · Opening",
        layout: "title-kinetic",
        kicker: "Chapter 02 · Episode 11",
        headline: "Connect the stack without leaking the keys",
        subheadline:
          "Use least-privilege tokens, server-only secrets, and human approval gates on every API or MCP tool.",
        statValue: "LEAST ACCESS",
        statLabel: "Keep secrets off the browser & out of chat",
      },
      {
        id: "tr-11-s2",
        startSec: 13,
        endSec: 36,
        beatLabel: "02 · Security Zones",
        layout: "layer-stack",
        kicker: "Permission Boundaries",
        headline: "Separate what a tool can read, write, and send",
        subheadline: "Start read-only, verify behavior, and gate outbound side effects.",
        layers: [
          {
            badge: "READ",
            title: "Safe First Test",
            role: "Fetch records, check status, inspect schemas",
            example: "GET /bookings (read-only scoped token)",
          },
          {
            badge: "WRITE",
            title: "Scoped State Edits",
            role: "Create drafts or update test rows only",
            example: "Test sandbox workspace before production",
          },
          {
            badge: "SEND",
            title: "Human Review Gate",
            role: "Emails, messages, charges, or deletes",
            example: "Keep disabled until previewed & approved",
          },
        ],
      },
      {
        id: "tr-11-s3",
        startSec: 36,
        endSec: 52,
        beatLabel: "03 · Key Hygiene",
        layout: "before-after",
        kicker: "Protecting Credentials",
        headline: "Never ship private keys to the browser",
        subheadline: "Browser code is public to every visitor who opens DevTools.",
        beforeLabel: "Leaked Secret Trap",
        beforeTitle: "Pasting sk_live_... into chat prompts or client React code",
        beforePoints: [
          "Anyone inspecting Network tab steals your account quota",
          "Hardcoded keys get committed permanently to Git history",
        ],
        afterLabel: "Server-Side Vault",
        afterTitle: "Store keys in server .env & proxy requests via /api/*",
        afterPoints: [
          "Browser talks only to your backend route — zero exposed secrets",
          "One-click token rotation & clean revocation plan ready",
        ],
      },
      {
        id: "tr-11-s4",
        startSec: 52,
        endSec: 66,
        beatLabel: "04 · Prompt Demo",
        layout: "workspace-prompt",
        kicker: "Inside Roseram.com Workspace",
        headline: "Design a safe integration plan first",
        subheadline: "Spell out least access, test mode, and revocation before writing glue code.",
        workspaceMode: "Plan",
        promptText:
          "I need to connect my booking form to Google Calendar for reading open slots. Explain the setup, least access needed, test steps, and how to remove access. Keep sending actions off.",
        outputTitle: "Safe Integration Blueprint",
        outputItems: [
          "Scope: calendar.readonly only — zero write or email permissions",
          "Secrets: Server-side environment variable + .env.example template",
          "Revoke Plan: Remove token from provider security settings anytime",
        ],
      },
      {
        id: "tr-11-s5",
        startSec: 66,
        endSec: 77,
        beatLabel: "05 · Your Turn",
        layout: "practice-challenge",
        kicker: "Your 3-Column Permission Map",
        headline: "Audit every tool before turning it on",
        subheadline: "Mark which actions require your explicit review.",
        templateText:
          "For your next integration, list: [1] Can Read · [2] Can Change · [3] Can Send (mark Review Required).",
        challengePrompt:
          "I need to connect ___ to ___ for this job: ___. Explain the setup, least access needed, test steps, and how to remove access. Keep sending actions off.",
      },
    ],
  },
  {
    id: "hosting-and-env",
    number: 12,
    title: "Your preview is not your launch",
    chapter: "build",
    chapterTitle: "From blank page to working parts",
    level: "Beginner",
    summary: "Understand hosting, domains, runtimes, and private settings.",
    task: "Draw your setup: browser → hosted page → server → data store. Remove boxes your app does not need.",
    prompt:
      "Explain how this project can be hosted: ___. List the build command, runtime, public settings, and secret settings. Do not print secret values.",
    legacyVideoUrl: "https://roseram.com/training-videos/hosting-and-env.mp4",
    legacyDurationSec: 197,
    legacyBytes: 2181995,
    legacySpecs: "720p · 12 fps · 88 kbps · 24 kHz mono robotic TTS",
    legacyIssues: DEFAULT_LEGACY_ISSUES,
    ...prebuiltMeta("hosting-and-env", "studio-sand", "Zephyr", 4576),
    upgradedScript: `Episode Twelve — your preview is not your launch.

Seeing your app light up inside a workspace preview is a huge milestone — and it's also where many first-time builders accidentally stop. A local preview lives only for you while your development server is running. A real launch puts a compiled production build on a reliable host, behind a clean domain, with HTTPS enabled.

Every live web project uses up to four simple boxes: the visitor's Browser, your Hosted Frontend page, an optional Server runtime for private logic, and an optional Data Store for saving records. Notice the word "optional." If your first project is a crisp booking brochure or portfolio, you only need the first two boxes. Drop the rest!

Finally, split your settings cleanly into two buckets: Public settings — like your site title or analytics ID — and Secret settings — like payment or AI keys — loaded exclusively from your host's private environment vault. Sketch your four-box diagram today, erase what you don't need, and wrap Chapter Two ready to ship live.`,
    scenes: [
      {
        id: "tr-12-s1",
        startSec: 0,
        endSec: 13,
        beatLabel: "01 · Opening",
        layout: "title-kinetic",
        kicker: "Chapter 02 · Episode 12",
        headline: "Your preview is not your launch",
        subheadline:
          "Understand builds, runtimes, domains, and environment secrets so your app runs reliably for real visitors.",
        statValue: "GO LIVE",
        statLabel: "From local preview to production URL",
      },
      {
        id: "tr-12-s2",
        startSec: 13,
        endSec: 36,
        beatLabel: "02 · 4-Box Map",
        layout: "layer-stack",
        kicker: "Production Architecture",
        headline: "Four boxes — keep only the ones v1 actually needs",
        subheadline: "Static pages only need boxes 1 & 2. Add servers and databases only when state demands it.",
        layers: [
          {
            badge: "01 · CLIENT",
            title: "Visitor Browser + Domain",
            role: "HTTPS URL loading your compiled UI bundle",
            example: "https://yourbrand.com (fast CDN assets)",
          },
          {
            badge: "02 · SERVER",
            title: "Runtime & Private Routes",
            role: "Runs /api/* endpoints using private env secrets",
            example: "Node.js server listening on PORT=3000",
          },
          {
            badge: "03 · STORE",
            title: "Persistent Database",
            role: "Saves user accounts, orders, or bookings",
            example: "Skip completely for pure informational sites",
          },
        ],
      },
      {
        id: "tr-12-s3",
        startSec: 36,
        endSec: 51,
        beatLabel: "03 · Env Split",
        layout: "before-after",
        kicker: "Configuration Discipline",
        headline: "Separate public config from private secrets",
        subheadline: "One clean .env.example keeps deployments reproducible without leaks.",
        beforeLabel: "Preview-Only Habit",
        beforeTitle: "Running dev mode locally with hardcoded keys",
        beforePoints: [
          "URL breaks the moment your laptop sleeps",
          "Missing build step hides production TypeScript errors",
        ],
        afterLabel: "Production Ready",
        afterTitle: "Verified npm run build + host environment vault",
        afterPoints: [
          "Public vars prefixed cleanly; private secrets server-only",
          "Always-on HTTPS domain anyone can open on their phone",
        ],
      },
      {
        id: "tr-12-s4",
        startSec: 51,
        endSec: 64,
        beatLabel: "04 · Prompt Demo",
        layout: "workspace-prompt",
        kicker: "Inside Roseram.com Workspace",
        headline: "Generate your hosting & env checklist",
        subheadline: "Confirm build command, runtime, and secret names before deploying.",
        workspaceMode: "Plan",
        promptText:
          "Explain how this project can be hosted: my booking app. List the build command, runtime, public settings, and secret settings. Do not print secret values.",
        outputTitle: "Production Deployment Spec",
        outputItems: [
          "Build: npm run build · Start: node server.ts (Node 22)",
          "Public Settings: VITE_SITE_URL, business hours, pricing",
          "Secret Vault: API_KEY (server env only, never bundled to client)",
        ],
      },
      {
        id: "tr-12-s5",
        startSec: 64,
        endSec: 75,
        beatLabel: "05 · Your Turn",
        layout: "practice-challenge",
        kicker: "Chapter 02 Capstone",
        headline: "Draw your 4-box map & trim the excess",
        subheadline: "Browser → Hosted Page → Server → Data Store.",
        templateText:
          "Sketch all 4 boxes for your project — then cross out every box your first launch does not strictly need.",
        challengePrompt:
          "Explain how this project can be hosted: ___. List the build command, runtime, public settings, and secret settings. Do not print secret values.",
      },
    ],
  },

  // =========================================================================
  // CHAPTER 3 — MAKE THE WORK WORTH DOING (#13–#18)
  // =========================================================================
  {
    id: "launch-a-small-site",
    number: 13,
    title: "Launch the journey, not just the page",
    chapter: "business",
    chapterTitle: "Make the work worth doing",
    level: "Applied",
    summary: "Put the pieces together: a page, payments, feedback, and care.",
    task: "Write a launch checklist and one week of small follow-up checks.",
    prompt:
      "Make a launch checklist for ___. Include live links, forms, test payments if needed, privacy, phone layout, error checks, costs, and a rollback plan.",
    legacyVideoUrl: "https://roseram.com/training-videos/launch-a-small-site.mp4",
    legacyDurationSec: 186,
    legacyBytes: 2088075,
    legacySpecs: "720p · 12 fps · 90 kbps · 24 kHz mono robotic TTS",
    legacyIssues: DEFAULT_LEGACY_ISSUES,
    ...prebuiltMeta("launch-a-small-site", "emerald-atelier", "Charon", 4070),
    upgradedScript: `Welcome to Chapter Three: Make the Work Worth Doing. Episode Thirteen — launch the journey, not just the page.

Hitting deploy is a thrilling moment, yet it's only the halfway point. A visitor doesn't experience your code — they experience a complete journey. They tap your link on their phone, read your headline, click your form or payment button, wait for a confirmation reply, and decide whether they trust you.

Walk that entire journey yourself on day one. Open your live URL on cellular data, not just office Wi-Fi. Submit your own contact form and check where the message actually lands. If you accept payments, run a real sandbox test and verify refund and privacy notes are crystal clear. And always know your rollback plan — how to revert in sixty seconds if something breaks.

Then schedule seven days of light, five-minute care checks: check for broken links on day two, reply personally to early feedback on day four, and review hosting costs on day seven. Use the prompt inside Roseram.com/free to build your complete launch sheet.`,
    scenes: [
      {
        id: "tr-13-s1",
        startSec: 0,
        endSec: 13,
        beatLabel: "01 · Opening",
        layout: "title-kinetic",
        kicker: "Chapter 03 · Episode 13",
        headline: "Launch the journey, not just the page",
        subheadline:
          "Deploying a URL is step one. Real craft verifies every click, confirmation, and follow-up touchpoint.",
        statValue: "DAY 1 → 7",
        statLabel: "End-to-end live testing + calm aftercare",
      },
      {
        id: "tr-13-s2",
        startSec: 13,
        endSec: 35,
        beatLabel: "02 · Full Journey",
        layout: "concept-diagram",
        kicker: "Through the Visitor's Eyes",
        headline: "Verify every link in the customer chain",
        subheadline: "One broken confirmation step silently erases all your hard work.",
        nodes: [
          {
            tag: "01 · Arrive",
            title: "Live Mobile Load",
            detail: "Open the real HTTPS link on a phone over cellular data.",
            tone: "sky",
          },
          {
            tag: "02 · Act",
            title: "Form & Checkout",
            detail: "Submit a live test entry and verify confirmation & privacy notice.",
            tone: "emerald",
          },
          {
            tag: "03 · Care",
            title: "7-Day Follow-Up",
            detail: "Inspect logs, answer early questions fast, keep a rollback ready.",
            tone: "amber",
          },
        ],
      },
      {
        id: "tr-13-s3",
        startSec: 35,
        endSec: 52,
        beatLabel: "03 · Launch Sheet",
        layout: "checklist-steps",
        kicker: "Non-Negotiable Pre-Flight",
        headline: "Three safety checks before sharing your link",
        subheadline: "Launch calmly knowing your edge cases and costs are covered.",
        steps: [
          {
            step: "01",
            title: "Test live forms & payment sandboxes",
            detail: "Confirm submissions arrive in your inbox with clear user feedback.",
          },
          {
            step: "02",
            title: "Check privacy, pricing & mobile layout",
            detail: "Zero placeholder lorem ipsum, clear refund/contact info visible.",
          },
          {
            step: "03",
            title: "Confirm cost cap & 1-click rollback",
            detail: "Know your monthly hosting ceiling and how to revert a bad deploy.",
          },
        ],
      },
      {
        id: "tr-13-s4",
        startSec: 52,
        endSec: 65,
        beatLabel: "04 · Prompt Demo",
        layout: "workspace-prompt",
        kicker: "Inside Roseram.com Workspace",
        headline: "Generate a tailored launch & Day-7 care plan",
        subheadline: "Turn your app brief into a concrete verification checklist.",
        workspaceMode: "Plan",
        promptText:
          "Make a launch checklist for my local dog-walking booking page. Include live links, forms, privacy, phone layout, error checks, costs, and a rollback plan.",
        outputTitle: "Launch & Week-1 Care Plan",
        outputItems: [
          "Pre-launch: Cellular phone check + real enquiry delivery test",
          "Day 2–4: Verify zero 404 errors + respond to first 5 user replies",
          "Safety Net: Tagged Git release ready for instant rollback",
        ],
      },
      {
        id: "tr-13-s5",
        startSec: 65,
        endSec: 76,
        beatLabel: "05 · Your Turn",
        layout: "practice-challenge",
        kicker: "Your Launch Checklist",
        headline: "Write your Day-1 to Day-7 care rhythm",
        subheadline: "Great launches earn trust after the deploy button is pressed.",
        templateText:
          "Write 5 live launch checks + 3 tiny follow-up checks scheduled across your first 7 days live.",
        challengePrompt:
          "Make a launch checklist for ___. Include live links, forms, test payments if needed, privacy, phone layout, error checks, costs, and a rollback plan.",
      },
    ],
  },
  {
    id: "choose-your-work-path",
    number: 14,
    title: "Turn a useful skill into visible work",
    chapter: "business",
    chapterTitle: "Make the work worth doing",
    level: "Applied",
    summary: "Try a small job before you pick a new job title.",
    task: "Pick one skill for this week. Name a small sample you will make.",
    prompt:
      "I want to try being a ___. Give me one beginner task that takes less than an hour. Explain the main skill and how I can check my work.",
    legacyVideoUrl:
      "https://roseram.com/training-videos/choose-your-work-path.mp4",
    legacyDurationSec: 181,
    legacyBytes: 1979365,
    legacySpecs: "720p · 12 fps · 87 kbps · 24 kHz mono robotic TTS",
    legacyIssues: DEFAULT_LEGACY_ISSUES,
    ...prebuiltMeta("choose-your-work-path", "arctic-slate", "Kore", 4146),
    upgradedScript: `Episode Fourteen — turn a useful skill into visible work.

People spend months debating what title to put in their bio — "AI builder," "automation consultant," "product designer," "indie founder" — without ever feeling the real daily craft in their hands. A job title is a label. A finished sample is proof.

Flip the order completely. Before committing to a new career direction or freelance lane, run a sixty-minute test drive. Curious about landing-page design? Redesign one real local café's menu page in under an hour inside Roseram.com. Curious about workflow automation? Build one clean invoice tracker from a messy spreadsheet.

One visible sample teaches you two priceless things immediately: first, whether you actually enjoy doing the work when nobody is watching; and second, it gives clients or hiring teams real proof of your judgment and taste. Pick one practical skill this week, build one tiny inspectable sample inside Roseram.com/free, and let your work introduce you.`,
    scenes: [
      {
        id: "tr-14-s1",
        startSec: 0,
        endSec: 13,
        beatLabel: "01 · Opening",
        layout: "title-kinetic",
        kicker: "Chapter 03 · Episode 14",
        headline: "Turn a useful skill into visible work",
        subheadline:
          "Test-drive a craft with a real 60-minute sample before agonizing over a new job title.",
        statValue: "60 MIN",
        statLabel: "Visible proof outranks every résumé label",
      },
      {
        id: "tr-14-s2",
        startSec: 13,
        endSec: 34,
        beatLabel: "02 · Label vs Proof",
        layout: "before-after",
        kicker: "Show, Don't Claim",
        headline: "A real link beats ten bullet points on a bio",
        subheadline: "Small finished samples prove skill and reveal if you enjoy the craft.",
        beforeLabel: "Title-First Trap",
        beforeTitle: "Updating LinkedIn bios & taking 6 courses before shipping",
        beforePoints: [
          "Still unsure if you enjoy the day-to-day craft",
          "Nothing tangible to show a potential client or team",
        ],
        afterLabel: "Sample-First Proof",
        afterTitle: "Shipping 1 sharp 60-minute artifact you can link today",
        afterPoints: [
          "Immediate clarity on what excites you vs drains you",
          "Live proof of taste, speed, and reliability",
        ],
      },
      {
        id: "tr-14-s3",
        startSec: 34,
        endSec: 50,
        beatLabel: "03 · Proof Flywheel",
        layout: "concept-diagram",
        kicker: "How Credibility Compounds",
        headline: "From one-hour test drive to real opportunities",
        subheadline: "Every tiny artifact sharpens your craft and expands your portfolio.",
        nodes: [
          {
            tag: "01 · Pick",
            title: "One Concrete Craft",
            detail: "Choose UI polish, micro-tools, copy cleanup, or workflow glue.",
            tone: "sky",
          },
          {
            tag: "02 · Build",
            title: "Under-1-Hour Sample",
            detail: "Solve one realistic problem cleanly inside Roseram Workspace.",
            tone: "ember",
          },
          {
            tag: "03 · Verify",
            title: "Publish & Reflect",
            detail: "Check quality against a rubric and ask: would I love doing 10 more?",
            tone: "emerald",
          },
        ],
      },
      {
        id: "tr-14-s4",
        startSec: 50,
        endSec: 62,
        beatLabel: "04 · Prompt Demo",
        layout: "workspace-prompt",
        kicker: "Inside Roseram.com Workspace",
        headline: "Design your 60-minute craft test drive",
        subheadline: "Get a scoped beginner brief plus a concrete self-review rubric.",
        workspaceMode: "Chat",
        promptText:
          "I want to try being a landing-page builder for local shops. Give me one beginner task that takes less than an hour. Explain the main skill and how I can check my work.",
        outputTitle: "60-Minute Craft Challenge",
        outputItems: [
          "Task: Build a mobile menu & hours page for a neighbourhood bakery",
          "Core Skill: Visual hierarchy, scannable typography, clear CTA",
          "Self-Check: Can a visitor find hours & address in 3 seconds on mobile?",
        ],
      },
      {
        id: "tr-14-s5",
        startSec: 62,
        endSec: 73,
        beatLabel: "05 · Your Turn",
        layout: "practice-challenge",
        kicker: "This Week's Proof Piece",
        headline: "Name one skill and one 60-minute sample",
        subheadline: "Build the work first; pick the label second.",
        templateText:
          "Skill I want to test this week: [___]  →  1-hour sample I will ship: [___].",
        challengePrompt:
          "I want to try being a ___. Give me one beginner task that takes less than an hour. Explain the main skill and how I can check my work.",
      },
    ],
  },
  {
    id: "choose-a-business-type",
    number: 15,
    title: "Choose the business before the feature list",
    chapter: "business",
    chapterTitle: "Make the work worth doing",
    level: "Applied",
    summary:
      "Learn the difference between an affiliate, a product, and a service.",
    task: "Draw three boxes: find a buyer → deliver the offer → help after the sale.",
    prompt:
      "Compare a product, service, and affiliate path for this idea: ___. Keep it simple. Show the work, costs, rules, and one low-cost test for each.",
    legacyVideoUrl:
      "https://roseram.com/training-videos/choose-a-business-type.mp4",
    legacyDurationSec: 186,
    legacyBytes: 2049542,
    legacySpecs: "720p · 12 fps · 88 kbps · 24 kHz mono robotic TTS",
    legacyIssues: DEFAULT_LEGACY_ISSUES,
    ...prebuiltMeta("choose-a-business-type", "midnight-plum", "Fenrir", 4458),
    upgradedScript: `Episode Fifteen — choose the business before the feature list.

Before writing another feature spec, decide how value and money actually move through your business. Most independent online work falls into three clean models — and each trades time, risk, and leverage differently.

A Service gets you paid fastest and teaches you real customer pain immediately, because you deliver a custom outcome directly for one buyer. A Product — like a template, course, or micro-SaaS — takes more upfront craft, yet once demand is proven, it scales cleanly without trading every hour. And an Affiliate or Partner model skips product fulfillment altogether, earning commissions when your honest recommendation connects an audience with a tool they genuinely need.

Notice what all three share: every healthy business runs on the exact same three-box loop — find a buyer, deliver the promise, and care for them after the sale. Sketch those three boxes for your idea today, and run the side-by-side comparison prompt in Roseram.com/free before building another feature.`,
    scenes: [
      {
        id: "tr-15-s1",
        startSec: 0,
        endSec: 13,
        beatLabel: "01 · Opening",
        layout: "title-kinetic",
        kicker: "Chapter 03 · Episode 15",
        headline: "Choose the business before the feature list",
        subheadline:
          "Understand Service, Product, and Partner economics before investing weeks into code.",
        statValue: "3 MODELS",
        statLabel: "Service · Product · Partner",
      },
      {
        id: "tr-15-s2",
        startSec: 13,
        endSec: 36,
        beatLabel: "02 · Model Tradeoffs",
        layout: "metric-spotlight",
        kicker: "Speed to First Revenue vs Scale",
        headline: "Pick the path that fits your current stage",
        subheadline: "Every model has a clear strength — none is magic.",
        metrics: [
          {
            label: "Service (Fastest Cash & Learning)",
            value: "Days to $1",
            barPct: 94,
            note: "Direct client delivery; high insight, lower passive scale.",
          },
          {
            label: "Digital Product / Micro-SaaS",
            value: "High Scale",
            barPct: 86,
            note: "Build once, sell repeatedly; requires proven demand & support.",
          },
          {
            label: "Partner / Affiliate Curation",
            value: "Zero Fulfillment",
            barPct: 78,
            note: "Earn by guiding an audience honestly; requires real trust & disclosure.",
          },
        ],
      },
      {
        id: "tr-15-s3",
        startSec: 36,
        endSec: 52,
        beatLabel: "03 · Universal Loop",
        layout: "concept-diagram",
        kicker: "Every Real Business Needs All Three",
        headline: "Code is only one-third of the engine",
        subheadline: "Map buyer discovery, delivery, and aftercare before adding features.",
        nodes: [
          {
            tag: "Box 01",
            title: "Find a Buyer",
            detail: "Where do real people discover you without burning ad cash?",
            tone: "sky",
          },
          {
            tag: "Box 02",
            title: "Deliver the Offer",
            detail: "How does the buyer receive the exact promised outcome?",
            tone: "emerald",
          },
          {
            tag: "Box 03",
            title: "Help After Sale",
            detail: "How do you answer questions, handle refunds, and earn referrals?",
            tone: "amber",
          },
        ],
      },
      {
        id: "tr-15-s4",
        startSec: 52,
        endSec: 65,
        beatLabel: "04 · Prompt Demo",
        layout: "workspace-prompt",
        kicker: "Inside Roseram.com Workspace",
        headline: "Compare all three paths for your exact idea",
        subheadline: "Spot work required, rules, and one cheap validation test for each.",
        workspaceMode: "Chat",
        promptText:
          "Compare a product, service, and affiliate path for this idea: helping local trainers manage client check-ins. Show the work, costs, rules, and one low-cost test for each.",
        outputTitle: "3-Path Economics Snapshot",
        outputItems: [
          "Service: Build 3 trainers' check-in sheets this week for $150 each",
          "Product: Package the winning template into a $29 self-serve web app",
          "Partner: Recommend trusted scheduling software with clear disclosure",
        ],
      },
      {
        id: "tr-15-s5",
        startSec: 65,
        endSec: 77,
        beatLabel: "05 · Your Turn",
        layout: "practice-challenge",
        kicker: "Your 3-Box Business Sketch",
        headline: "Map money and care before writing code",
        subheadline: "Pick the simplest path to test this week.",
        templateText:
          "Draw 3 boxes for your idea: [1] Find a buyer → [2] Deliver the offer → [3] Help after the sale.",
        challengePrompt:
          "Compare a product, service, and affiliate path for this idea: ___. Keep it simple. Show the work, costs, rules, and one low-cost test for each.",
      },
    ],
  },
  {
    id: "measure-and-improve",
    number: 16,
    title: "Busy is not the same as profitable",
    chapter: "business",
    chapterTitle: "Make the work worth doing",
    level: "Applied",
    summary: "Use simple numbers to find your next change.",
    task: "Make a test log with five columns: date, change, visits, useful actions, and what I learned.",
    prompt:
      "Help me plan a small test for ___. Choose one goal, one metric, a time limit, a cost limit, and a rule for what I will do next.",
    legacyVideoUrl: "https://roseram.com/training-videos/measure-and-improve.mp4",
    legacyDurationSec: 200,
    legacyBytes: 2202422,
    legacySpecs: "720p · 12 fps · 88 kbps · 24 kHz mono robotic TTS",
    legacyIssues: DEFAULT_LEGACY_ISSUES,
    ...prebuiltMeta("measure-and-improve", "editorial-ivory", "Zephyr", 5192),
    upgradedScript: `Episode Sixteen — busy is not the same as profitable.

It is dangerously easy to spend ten hours polishing button gradients, reorganizing folders, and tweaking animations — and finish the week with zero proof that visitors noticed. Motion feels productive. Evidence actually moves the needle.

You don't need an enterprise analytics suite to learn fast. You need one simple five-column test log: Date, the Single Change you made, Visits received, Useful Actions taken — like form submissions or bookings — and one plain line of What You Learned.

Here is the discipline that makes numbers honest: change one clear lever at a time, set a firm time window and cost limit before starting, and decide your rule in advance. For instance: "If clarifying my hero headline raises enquiries above five percent this week, I keep it; if not, I test a clearer price table next." Set up your five-column log today and design your next bounded test inside Roseram.com/free.`,
    scenes: [
      {
        id: "tr-16-s1",
        startSec: 0,
        endSec: 13,
        beatLabel: "01 · Opening",
        layout: "title-kinetic",
        kicker: "Chapter 03 · Episode 16",
        headline: "Busy is not the same as profitable",
        subheadline:
          "Replace endless aesthetic tinkering with small, bounded tests and one honest five-column log.",
        statValue: "1 METRIC",
        statLabel: "Measure useful actions, not vanity hours",
      },
      {
        id: "tr-16-s2",
        startSec: 13,
        endSec: 36,
        beatLabel: "02 · Signal vs Noise",
        layout: "metric-spotlight",
        kicker: "What Actually Matters",
        headline: "Track actions that prove real user value",
        subheadline: "A tiny, clear funnel tells you exactly where to focus next week.",
        metrics: [
          {
            label: "1. Real Visits (Qualified Traffic)",
            value: "120",
            barPct: 100,
            note: "People from your target niche landing on the page.",
          },
          {
            label: "2. Engaged Scrolls / Pricing Views",
            value: "54 (45%)",
            barPct: 45,
            note: "Proves your headline hooked the right visitor.",
          },
          {
            label: "3. Useful Actions (Enquiries / Bookings)",
            value: "8 (6.7%)",
            barPct: 26,
            note: "The number that decides whether a change worked.",
          },
        ],
      },
      {
        id: "tr-16-s3",
        startSec: 36,
        endSec: 51,
        beatLabel: "03 · Clean Tests",
        layout: "before-after",
        kicker: "Experiment Discipline",
        headline: "One change + one rule = real learning",
        subheadline: "Changing five things at once makes success impossible to repeat.",
        beforeLabel: "Guesswork Chaos",
        beforeTitle: "Rewriting headline, colors, pricing, and layout all Monday",
        beforePoints: [
          "No idea which change helped or hurt conversions",
          "No stop date — endless tweaking with zero verdict",
        ],
        afterLabel: "Bounded 7-Day Test",
        afterTitle: "Clarify hero headline only · 7-day window · $0 spend",
        afterPoints: [
          "Pre-written rule: keep if enquiry rate beats baseline",
          "Every week compounds documented, repeatable wins",
        ],
      },
      {
        id: "tr-16-s4",
        startSec: 51,
        endSec: 64,
        beatLabel: "04 · Prompt Demo",
        layout: "workspace-prompt",
        kicker: "Inside Roseram.com Workspace",
        headline: "Plan your next small test in 60 seconds",
        subheadline: "Define goal, single metric, time box, and next-step rule up front.",
        workspaceMode: "Plan",
        promptText:
          "Help me plan a small test for my booking page headline. Choose one goal, one metric, a time limit, a cost limit, and a rule for what I will do next.",
        outputTitle: "Bounded Experiment Card",
        outputItems: [
          "Single Change: Replace vague headline with '48-Hr Dog-Walk Booking'",
          "Metric & Window: Contact clicks / visits over 7 days ($0 budget)",
          "Decision Rule: Keep if >5%; otherwise test adding sample pricing",
        ],
      },
      {
        id: "tr-16-s5",
        startSec: 64,
        endSec: 75,
        beatLabel: "05 · Your Turn",
        layout: "practice-challenge",
        kicker: "Your 5-Column Test Log",
        headline: "Start logging real weekly evidence",
        subheadline: "One simple spreadsheet beats ten complex dashboards.",
        templateText:
          "Create 5 columns: [Date] · [Single Change] · [Visits] · [Useful Actions] · [What I Learned].",
        challengePrompt:
          "Help me plan a small test for ___. Choose one goal, one metric, a time limit, a cost limit, and a rule for what I will do next.",
      },
    ],
  },
  {
    id: "compare-agentic-tools",
    number: 17,
    title: "A fair tool comparison beats a hype contest",
    chapter: "business",
    chapterTitle: "Make the work worth doing",
    level: "Applied",
    summary:
      "Evaluate Roseram, Cursor, Replit and Lovable on the same brief and checks.",
    task: "Run one bounded test in the tool you already have access to. Record evidence rather than inventing a winner.",
    prompt:
      "Create a neutral comparison scorecard for [brief]. Include correctness, review time, permissions, data ownership, portability, total cost and deployment evidence. Leave untested results blank.",
    legacyVideoUrl:
      "https://roseram.com/training-videos/compare-agentic-tools.mp4",
    legacyDurationSec: 208,
    legacyBytes: 2382395,
    legacySpecs: "720p · 12 fps · 92 kbps · 24 kHz mono robotic TTS",
    legacyIssues: DEFAULT_LEGACY_ISSUES,
    ...prebuiltMeta("compare-agentic-tools", "graphite-gold", "Charon", 3806),
    upgradedScript: `Episode Seventeen — a fair tool comparison beats a hype contest.

Open any tech feed today and you'll see ten loud threads declaring a brand-new winner between Roseram.com, Cursor, Replit, and Lovable every forty-eight hours. Most of those posts are demos stitched together for clicks — not real engineering benchmarks.

Smart builders evaluate tools the same way they evaluate code: with one identical brief and a neutral scorecard. Give the exact same bounded project to whatever tool you're testing, and record six concrete facts: Did it produce correct working behavior? How many minutes did review and debugging take? Are permissions clear? Do you own clean portable code you can export to Git? What is the true monthly cost? And did it actually deploy live?

Never fill in cells for tools you haven't tested personally — leave untested columns blank! Run one honest benchmark in the workspace you already have today, and use the neutral scorecard prompt inside Roseram.com/free to judge tools by shipped proof, not hype.`,
    scenes: [
      {
        id: "tr-17-s1",
        startSec: 0,
        endSec: 13,
        beatLabel: "01 · Opening",
        layout: "title-kinetic",
        kicker: "Chapter 03 · Episode 17",
        headline: "A fair tool comparison beats a hype contest",
        subheadline:
          "Evaluate Roseram, Cursor, Replit, and Lovable on the exact same brief, rubric, and deploy check.",
        statValue: "6 CRITERIA",
        statLabel: "Shipped evidence beats viral demo threads",
      },
      {
        id: "tr-17-s2",
        startSec: 13,
        endSec: 36,
        beatLabel: "02 · Scorecard Rubric",
        layout: "metric-spotlight",
        kicker: "Neutral Evaluation Matrix",
        headline: "What separates real tools from flashy demos",
        subheadline: "Score what you actually observe — leave untested tools blank.",
        metrics: [
          {
            label: "Correctness & Live Deploy Proof",
            value: "Weight 35%",
            barPct: 95,
            note: "Does the real app build, pass edge checks, and run live?",
          },
          {
            label: "Code Ownership & Git Portability",
            value: "Weight 30%",
            barPct: 85,
            note: "Can you export clean source code with zero vendor lock-in?",
          },
          {
            label: "Review Speed, Permissions & Total Cost",
            value: "Weight 35%",
            barPct: 90,
            note: "Minutes to verify diffs, safe key handling, predictable bills.",
          },
        ],
      },
      {
        id: "tr-17-s3",
        startSec: 36,
        endSec: 52,
        beatLabel: "03 · Fair Test Rules",
        layout: "checklist-steps",
        kicker: "Running an Honest Benchmark",
        headline: "Three rules for comparing AI coding tools",
        subheadline: "Keep your test identical so results actually mean something.",
        steps: [
          {
            step: "01",
            title: "Use the exact same 4-line brief",
            detail: "Same inputs, same constraints, same excluded features across tools.",
          },
          {
            step: "02",
            title: "Time review & fixes, not just first draft",
            detail: "A fast messy draft that takes 2 hours to debug loses to a clean 10-min build.",
          },
          {
            step: "03",
            title: "Leave untested cells strictly blank",
            detail: "Record only firsthand evidence — never repeat hearsay from social feeds.",
          },
        ],
      },
      {
        id: "tr-17-s4",
        startSec: 52,
        endSec: 66,
        beatLabel: "04 · Prompt Demo",
        layout: "workspace-prompt",
        kicker: "Inside Roseram.com Workspace",
        headline: "Generate your neutral comparison sheet",
        subheadline: "Build an evidence table before switching your workflow.",
        workspaceMode: "Chat",
        promptText:
          "Create a neutral comparison scorecard for a 1-page booking app. Include correctness, review time, permissions, data ownership, portability, total cost and deployment evidence. Leave untested results blank.",
        outputTitle: "Evidence-First Scorecard",
        outputItems: [
          "Rows: Correctness · Review mins · Portability · Cost · Live URL",
          "Columns: Roseram · Cursor · Replit · Lovable (blank until tested)",
          "Pass Gate: Must pass 5-point mobile + form test on a real URL",
        ],
      },
      {
        id: "tr-17-s5",
        startSec: 66,
        endSec: 78,
        beatLabel: "05 · Your Turn",
        layout: "practice-challenge",
        kicker: "Your Bounded Benchmark",
        headline: "Test one real brief — record real evidence",
        subheadline: "Ignore hype cycles; trust your own stopwatch and live checks.",
        templateText:
          "Run 1 bounded brief in the tool you already have — log review minutes, portability, cost, and whether it deployed cleanly.",
        challengePrompt:
          "Create a neutral comparison scorecard for [brief]. Include correctness, review time, permissions, data ownership, portability, total cost and deployment evidence. Leave untested results blank.",
      },
    ],
  },
  {
    id: "make-your-first-ai-project",
    number: 18,
    title: "Your next useful build starts here",
    chapter: "business",
    chapterTitle: "Make the work worth doing",
    level: "Applied",
    summary: "Use AI for words, pictures, voice, video, or a small app.",
    task: "Write a four-line brief: person, problem, output, and what a good result would do.",
    prompt:
      "Help me make a first draft of ___ for ___. Use only these facts: ___. Do not invent claims. List what I must check before I share it.",
    legacyVideoUrl:
      "https://roseram.com/training-videos/make-your-first-ai-project.mp4",
    legacyDurationSec: 190,
    legacyBytes: 2144611,
    legacySpecs: "720p · 12 fps · 90 kbps · 24 kHz mono robotic TTS",
    legacyIssues: DEFAULT_LEGACY_ISSUES,
    ...prebuiltMeta("make-your-first-ai-project", "volcanic-ember", "Kore", 4126),
    upgradedScript: `Episode Eighteen — your next useful build starts here.

Modern AI isn't limited to code. Inside Roseram.com, the exact same disciplined habits power clear writing, bespoke visual assets, studio voiceovers, training videos, and interactive micro-apps. What makes an AI project genuinely useful — instead of generic filler — is never the flashiest prompt trick. It's the four-line brief you write before hitting generate.

Line one: the exact Person you're serving. Line two: their specific Problem. Line three: the concrete Output format — a one-page calculator, a sixty-second voiceover, or a clean product checklist. And line four: what a Good Result actually accomplishes in the real world.

Always feed only real facts, explicitly forbid invented claims, and ask the workspace for a short pre-share verification list so you inspect accuracy, tone, and rights before publishing. That wraps Chapter Three — write your four-line brief right now in Roseram.com/free, and let's head into Chapter Four to earn real attention and trust.`,
    scenes: [
      {
        id: "tr-18-s1",
        startSec: 0,
        endSec: 13,
        beatLabel: "01 · Opening",
        layout: "title-kinetic",
        kicker: "Chapter 03 · Episode 18",
        headline: "Your next useful build starts here",
        subheadline:
          "Apply the same four-line brief across words, visuals, voiceovers, videos, and working apps.",
        statValue: "4 LINES",
        statLabel: "Person · Problem · Output · Good Result",
      },
      {
        id: "tr-18-s2",
        startSec: 13,
        endSec: 35,
        beatLabel: "02 · Brief Stack",
        layout: "layer-stack",
        kicker: "Universal AI Project Blueprint",
        headline: "Four lines that turn any medium into useful work",
        subheadline: "Works identically for apps, scripts, images, audio, and workflows.",
        layers: [
          {
            badge: "01 · WHO",
            title: "Person + Problem",
            role: "Anchor every output to one real human bottleneck",
            example: "New dog walkers losing bookings in messy texts",
          },
          {
            badge: "02 · WHAT",
            title: "Concrete Output + Facts",
            role: "Supply real data; forbid invented stats or reviews",
            example: "60s explainer script + 1-page interactive rate sheet",
          },
          {
            badge: "03 · CHECK",
            title: "Definition of Good",
            role: "Verify accuracy, tone, and rights before sharing",
            example: "Clear in 5 seconds, zero hallucinations, tested live",
          },
        ],
      },
      {
        id: "tr-18-s3",
        startSec: 35,
        endSec: 51,
        beatLabel: "03 · Quality Filter",
        layout: "before-after",
        kicker: "Rising Above Generic AI Slop",
        headline: "Grounded facts beat synthetic fluff every time",
        subheadline: "Your real details are what make AI output unmistakably yours.",
        beforeLabel: "Blank-Prompt Slop",
        beforeTitle: "“Write me a viral post and build an app about fitness.”",
        beforePoints: [
          "Generic clichés and made-up statistics nobody trusts",
          "No way to judge whether the result is ready to ship",
        ],
        afterLabel: "Fact-Grounded Build",
        afterTitle: "4-line brief + supplied real facts + pre-share check list",
        afterPoints: [
          "Specific, truthful output aligned to a real audience",
          "Every claim inspected by you before going public",
        ],
      },
      {
        id: "tr-18-s4",
        startSec: 51,
        endSec: 64,
        beatLabel: "04 · Prompt Demo",
        layout: "workspace-prompt",
        kicker: "Inside Roseram.com Workspace",
        headline: "Draft cleanly with zero invented claims",
        subheadline: "Ask for a review checklist alongside your first draft.",
        workspaceMode: "Build",
        promptText:
          "Help me make a first draft of a 60-second welcome script for first-time clients. Use only these facts: 48-hr turnaround, transparent $49 rate. Do not invent claims. List what I must check before sharing.",
        outputTitle: "Fact-Locked Draft + Check List",
        outputItems: [
          "Draft uses strictly supplied $49 rate & 48-hr promise",
          "Zero fabricated testimonials or guaranteed results",
          "Pre-share check: Verify active link, tone, and contact email",
        ],
      },
      {
        id: "tr-18-s5",
        startSec: 64,
        endSec: 75,
        beatLabel: "05 · Your Turn",
        layout: "practice-challenge",
        kicker: "Chapter 03 Capstone",
        headline: "Write your four-line AI project brief",
        subheadline: "Ready for Chapter Four: earning attention and building trust.",
        templateText:
          "Line 1: Person · Line 2: Problem · Line 3: Exact Output · Line 4: What a genuinely good result does.",
        challengePrompt:
          "Help me make a first draft of ___ for ___. Use only these facts: ___. Do not invent claims. List what I must check before I share it.",
      },
    ],
  },

  // =========================================================================
  // CHAPTER 4 — EARN ATTENTION. BUILD TRUST. (#19–#24)
  // =========================================================================
  {
    id: "partner-link-and-offer",
    number: 19,
    title: "Give your recommendation a clear destination",
    chapter: "growth",
    chapterTitle: "Earn attention. Build trust.",
    level: "Applied",
    summary:
      "Choose one audience, check the destination and create your own referral link.",
    task: "Write your audience, current offer, one next action and the date you checked your personal referral destination.",
    prompt:
      "Help me write a truthful partner brief for [audience] with [problem]. The destination currently offers [offer]. Give me one next action and a checklist of claims to verify. Do not invent features or earnings.",
    legacyVideoUrl:
      "https://roseram.com/training-videos/partner-link-and-offer.mp4",
    legacyDurationSec: 197,
    legacyBytes: 2284436,
    legacySpecs: "720p · 12 fps · 92 kbps · 24 kHz mono robotic TTS",
    legacyIssues: DEFAULT_LEGACY_ISSUES,
    ...prebuiltMeta("partner-link-and-offer", "studio-sand", "Fenrir", 4182),
    upgradedScript: `Welcome to Chapter Four of Build Something Useful: Earn Attention, Build Trust. Episode Nineteen — give your recommendation a clear destination.

Maya wants to share what she has been building with Roseram.com. Instead of blasting a cold link to "everyone who wants AI," she starts with one specific audience whose problem she truly understands — like a local shop owner who needs a clearer opening-hours page.

Before writing a single word of copy, Maya checks the live destination herself, confirms the current offer at Roseram.com/free, and generates her own personal partner link. A trustworthy recommendation starts with an accurate invitation and one unmistakable next action — whether that's exploring a free workspace, reading a guide, or trying a tool. Never promote a destination from memory or invent features that aren't on the live page.

Take two minutes now: write down your exact audience, the verified current offer, one clear next action, and today's date when you clicked and checked your personal referral link. Then shape a truthful partner brief inside Roseram.com/free.`,
    scenes: [
      {
        id: "tr-19-s1",
        startSec: 0,
        endSec: 13,
        beatLabel: "01 · Opening",
        layout: "title-kinetic",
        kicker: "Chapter 04 · Episode 19",
        headline: "Give your recommendation a clear destination",
        subheadline:
          "Your reputation rides on every link you share. Verify the live page and current offer first.",
        statValue: "VERIFIED",
        statLabel: "1 Audience · 1 Current Offer · 1 Clear Link",
      },
      {
        id: "tr-19-s2",
        startSec: 13,
        endSec: 35,
        beatLabel: "02 · Link Audit",
        layout: "checklist-steps",
        kicker: "Before You Share Any Referral",
        headline: "Three checks that protect your audience's trust",
        subheadline: "Never share a link from memory or outdated screenshots.",
        steps: [
          {
            step: "01",
            title: "Click your own personal referral link live",
            detail: "Confirm it loads fast on mobile and routes to the right page without errors.",
          },
          {
            step: "02",
            title: "Verify current offer details & free-tier terms",
            detail: "Log today's date so your copy matches what visitors actually see.",
          },
          {
            step: "03",
            title: "Give one single next step",
            detail: "One clear destination beats a cluttered menu of five competing links.",
          },
        ],
      },
      {
        id: "tr-19-s3",
        startSec: 35,
        endSec: 51,
        beatLabel: "03 · Hype vs Truth",
        layout: "before-after",
        kicker: "Partner Integrity",
        headline: "Honest utility converts better than hype",
        subheadline: "Zero fabricated earnings claims, zero outdated promises.",
        beforeLabel: "Trust-Breaking Share",
        beforeTitle: "Dropping an unchecked link promising 'instant passive riches'",
        beforePoints: [
          "Visitors bounce immediately when the landing page doesn't match",
          "Damages your credibility permanently across every future post",
        ],
        afterLabel: "High-Trust Brief",
        afterTitle: "Matching local shop owners directly to Roseram.com/free",
        afterPoints: [
          "Every feature mentioned is confirmed live on the destination page",
          "Clear, honest disclosure builds long-term audience loyalty",
        ],
      },
      {
        id: "tr-19-s4",
        startSec: 51,
        endSec: 64,
        beatLabel: "04 · Prompt Demo",
        layout: "workspace-prompt",
        kicker: "Inside Roseram.com Workspace",
        headline: "Draft a fact-checked partner brief",
        subheadline: "Lock in your verified offer and flag every claim to double-check.",
        workspaceMode: "Plan",
        promptText:
          "Help me write a truthful partner brief for local shop owners needing a clear hours page. The destination currently offers Roseram.com/free workspace access. Give me one next action and a checklist of claims to verify.",
        outputTitle: "Verified Partner Brief",
        outputItems: [
          "Audience + Pain: Local shop owners struggling with outdated sites",
          "Next Action: Open Roseram.com/free & build one clear hours page",
          "Verify Checklist: Free tier limits, link parameter, visible disclosure",
        ],
      },
      {
        id: "tr-19-s5",
        startSec: 64,
        endSec: 75,
        beatLabel: "05 · Your Turn",
        layout: "practice-challenge",
        kicker: "Your Destination Log",
        headline: "Date-stamp your live link check today",
        subheadline: "Never publish a partner link without clicking it yourself.",
        templateText:
          "Record: [Audience] · [Current Verified Offer] · [1 Next Action] · [Date I Clicked & Checked Link].",
        challengePrompt:
          "Help me write a truthful partner brief for [audience] with [problem]. The destination currently offers [offer]. Give me one next action and a checklist of claims to verify. Do not invent features or earnings.",
      },
    ],
  },
  {
    id: "partner-creative-and-caption",
    number: 20,
    title: "Make the creative earn its place",
    chapter: "growth",
    chapterTitle: "Earn attention. Build trust.",
    level: "Applied",
    summary:
      "Pair a shared image or video with clear words and your personal link.",
    task: "Choose one asset, write one caption and record the result of a mobile placement and link check.",
    prompt:
      "Draft three short captions for [verified offer] aimed at [audience]. Each needs one useful idea, a visible affiliate disclosure and [my referral link]. Flag unsupported claims instead of filling gaps.",
    legacyVideoUrl:
      "https://roseram.com/training-videos/partner-creative-and-caption.mp4",
    legacyDurationSec: 199,
    legacyBytes: 2287687,
    legacySpecs: "720p · 12 fps · 92 kbps · 24 kHz mono robotic TTS",
    legacyIssues: DEFAULT_LEGACY_ISSUES,
    ...prebuiltMeta("partner-creative-and-caption", "midnight-plum", "Zephyr", 4524),
    upgradedScript: `Episode Twenty — make the creative earn its place.

Now that Maya has verified her destination, she opens the shared creative library and picks one clear message for one audience. A strong visual starts the conversation, and an honest caption carries it forward.

Start with the exact placement where your audience will see the post. Square artwork fits standard feed cards cleanly, while vertical framing shines in Stories and short-form video. Never assume one file looks good everywhere. Watch every video clip with sound off as well as sound on, check whether key text gets hidden behind platform controls, and verify readability on a real phone screen.

Pair that asset with one genuinely useful takeaway, a visible upfront affiliate disclosure, and your tested personal link. Use the prompt on screen inside Roseram.com/free to draft three short caption options and flag any unsupported claims before you publish.`,
    scenes: [
      {
        id: "tr-20-s1",
        startSec: 0,
        endSec: 13,
        beatLabel: "01 · Opening",
        layout: "title-kinetic",
        kicker: "Chapter 04 · Episode 20",
        headline: "Make the creative earn its place",
        subheadline:
          "Match artwork to the placement, test sound-off readability on mobile, and keep disclosure crystal clear.",
        statValue: "2 SECONDS",
        statLabel: "Earn the stop with real value, not hype",
      },
      {
        id: "tr-20-s2",
        startSec: 13,
        endSec: 34,
        beatLabel: "02 · Feed Upgrade",
        layout: "before-after",
        kicker: "Caption & Visual Craft",
        headline: "Give value inside the post before asking for a click",
        subheadline: "Respect your reader's feed and watch engagement climb.",
        beforeLabel: "Scroll-Past Promo",
        beforeTitle: "“Check out this crazy AI tool!! Link in bio!!”",
        beforePoints: [
          "Zero useful takeaway — feels like an interruption",
          "One-size-fits-all crop clipped by mobile platform icons",
          "Hidden or missing affiliate disclosure erodes trust",
        ],
        afterLabel: "Placement-Ready Creative",
        afterTitle: "Square feed card or vertical Story + 1 useful tip + link",
        afterPoints: [
          "Tested sound-off and sound-on on a real mobile screen",
          "Key text sits safely inside clear margins away from buttons",
          "Visible upfront disclosure paired with your verified personal link",
        ],
      },
      {
        id: "tr-20-s3",
        startSec: 34,
        endSec: 50,
        beatLabel: "03 · Mobile Check",
        layout: "metric-spotlight",
        kicker: "Phone-First Quality Gate",
        headline: "Most clicks happen on a six-inch screen",
        subheadline: "Inspect legibility, safe margins, and link tap targets on mobile.",
        metrics: [
          {
            label: "Sound-Off Caption Clarity",
            value: "100% Readable",
            barPct: 96,
            note: "Short punchy lines survive silent autoplay feeds.",
          },
          {
            label: "Square vs Vertical Safe Margins",
            value: "No Clipped Text",
            barPct: 90,
            note: "Keep headlines clear of bottom captions & right-side icons.",
          },
          {
            label: "Visible Disclosure + Link Tap",
            value: "Verified Live",
            barPct: 100,
            note: "Clear #partner note and tested mobile URL redirect.",
          },
        ],
      },
      {
        id: "tr-20-s4",
        startSec: 50,
        endSec: 63,
        beatLabel: "04 · Prompt Demo",
        layout: "workspace-prompt",
        kicker: "Inside Roseram.com Workspace",
        headline: "Generate 3 honest captions & flag weak claims",
        subheadline: "Keep your voice human and every fact verifiable.",
        workspaceMode: "Chat",
        promptText:
          "Draft three short captions for Roseram.com/free aimed at first-time builders. Each needs one useful idea, a visible affiliate disclosure and my referral link. Flag unsupported claims instead of filling gaps.",
        outputTitle: "3 Ready-to-Review Captions",
        outputItems: [
          "Option A: 4-line Workspace brief tip + clear Partner disclosure",
          "Option B: Before/after debugging habit + verified link",
          "Claim Check: Zero invented speed or revenue promises",
        ],
      },
      {
        id: "tr-20-s5",
        startSec: 63,
        endSec: 75,
        beatLabel: "05 · Your Turn",
        layout: "practice-challenge",
        kicker: "Your Mobile Creative Check",
        headline: "Pair one asset with one high-signal caption",
        subheadline: "Inspect the placement and link on your actual phone before posting.",
        templateText:
          "Pick 1 visual asset → write 1 useful caption with disclosure → confirm mobile crop, sound-off check & live link.",
        challengePrompt:
          "Draft three short captions for [verified offer] aimed at [audience]. Each needs one useful idea, a visible affiliate disclosure and [my referral link]. Flag unsupported claims instead of filling gaps.",
      },
    ],
  },
  {
    id: "partner-publish-and-schedule",
    number: 21,
    title: "A calendar is a promise to review",
    chapter: "growth",
    chapterTitle: "Earn attention. Build trust.",
    level: "Applied",
    summary:
      "Review destinations, approvals and time zones before you run a campaign.",
    task: "Prepare a two-post calendar with destination, local time zone, approval status and a way to verify publication.",
    prompt:
      "Review this draft campaign schedule: [schedule]. Check destinations, time zone, approvals, offer accuracy and duplicate risks. Return questions and a launch checklist; do not publish or connect accounts.",
    legacyVideoUrl:
      "https://roseram.com/training-videos/partner-publish-and-schedule.mp4",
    legacyDurationSec: 196,
    legacyBytes: 2288829,
    legacySpecs: "720p · 12 fps · 93 kbps · 24 kHz mono robotic TTS",
    legacyIssues: DEFAULT_LEGACY_ISSUES,
    ...prebuiltMeta("partner-publish-and-schedule", "arctic-slate", "Charon", 4466),
    upgradedScript: `Episode Twenty-One — a calendar is a promise to review.

Maya has her visual asset and honest caption ready. The next move isn't a blind burst of automated posts — it is a clean, short schedule verified across the right account, channel, local time zone, and approval gate.

Start before connecting anything: use only accounts and Pages you own or are explicitly authorized to manage, and verify your role permits publishing there. Remember that connecting an account and approving content are two completely separate steps — and a connected channel still needs a real check to confirm scheduled publishing actually works.

Even a lean two-post week should list four clear items: the exact destination, explicit local time zone, approval status, and who checks the live post five minutes after launch. Draft your two-post calendar today and audit it for risks inside Roseram.com/free.`,
    scenes: [
      {
        id: "tr-21-s1",
        startSec: 0,
        endSec: 13,
        beatLabel: "01 · Opening",
        layout: "title-kinetic",
        kicker: "Chapter 04 · Episode 21",
        headline: "A calendar is a promise to review",
        subheadline:
          "Verify authorized accounts, channel capabilities, local time zones, and approvals before scheduling.",
        statValue: "2 POSTS",
        statLabel: "Audited schedule beats 'set and forget'",
      },
      {
        id: "tr-21-s2",
        startSec: 13,
        endSec: 35,
        beatLabel: "02 · Schedule Audit",
        layout: "checklist-steps",
        kicker: "Pre-Queue Review",
        headline: "Three checks before any campaign goes on the calendar",
        subheadline: "Separate account connection from content approval every time.",
        steps: [
          {
            step: "01",
            title: "Authorized channel + explicit local time zone",
            detail: "Confirm your role permits publishing on that exact Page and lock the IANA time zone.",
          },
          {
            step: "02",
            title: "Content approval & duplicate spacing check",
            detail: "Verify offer accuracy, distinct angles, and zero back-to-back repeats.",
          },
          {
            step: "03",
            title: "T+5 minute live publication verification",
            detail: "Open the real live post 5 minutes after publishing and tap the link yourself.",
          },
        ],
      },
      {
        id: "tr-21-s3",
        startSec: 35,
        endSec: 50,
        beatLabel: "03 · Queue Control",
        layout: "before-after",
        kicker: "Calm Operations",
        headline: "Reviewing ahead keeps launches stress-free",
        subheadline: "Spot overlap and broken assets while edits still take seconds.",
        beforeLabel: "Blind Auto-Queue",
        beforeTitle: "Connecting an account and firing 30 unreviewed posts",
        beforePoints: [
          "Wrong Page, expired offer, or 3 a.m. UTC time-zone misfire",
          "Zero human replies to early audience questions",
        ],
        afterLabel: "Reviewed 2-Post Rhythm",
        afterTitle: "Audited schedule + 5-minute live check per post",
        afterPoints: [
          "Account role, time zone, link, and disclosure confirmed fresh",
          "Owner replies promptly to real comments after launch",
        ],
      },
      {
        id: "tr-21-s4",
        startSec: 50,
        endSec: 63,
        beatLabel: "04 · Prompt Demo",
        layout: "workspace-prompt",
        kicker: "Inside Roseram.com Workspace",
        headline: "Have Plan mode audit your draft schedule",
        subheadline: "Catch conflicts, missing approvals, and time-zone traps early.",
        workspaceMode: "Plan",
        promptText:
          "Review this draft campaign schedule: Post 1 Tue 9am, Post 2 Thu 9am. Check destinations, time zone, approvals, offer accuracy and duplicate risks. Return questions and a launch checklist.",
        outputTitle: "Schedule Risk Audit",
        outputItems: [
          "Missing Detail: Specify exact IANA time zone & authorized Page",
          "Approval Gate: Confirm mobile preview + affiliate disclosure sign-off",
          "Live Check: Assign owner to verify published link at 9:05 AM",
        ],
      },
      {
        id: "tr-21-s5",
        startSec: 63,
        endSec: 74,
        beatLabel: "05 · Your Turn",
        layout: "practice-challenge",
        kicker: "Your 2-Post Calendar",
        headline: "Draft a clean two-post week",
        subheadline: "Include destination, local time zone, approval status, and live check.",
        templateText:
          "Post 1 & Post 2: [Date + Time Zone] · [Verified URL] · [Approved Y/N] · [Who checks it 5 mins live].",
        challengePrompt:
          "Review this draft campaign schedule: [schedule]. Check destinations, time zone, approvals, offer accuracy and duplicate risks. Return questions and a launch checklist; do not publish or connect accounts.",
      },
    ],
  },
  {
    id: "partner-understand-reports",
    number: 22,
    title: "Read the result, not the fantasy",
    chapter: "growth",
    chapterTitle: "Earn attention. Build trust.",
    level: "Applied",
    summary:
      "Read visits, leads, purchases and commissions as separate results.",
    task: "Write a small glossary for your report and one question you would investigate before changing a campaign.",
    prompt:
      "Explain these aggregate partner metrics: [counts, definitions, window and update time]. Separate traffic, signups, purchases and eligible commissions. Identify missing evidence and avoid guessing about individual visitors.",
    legacyVideoUrl:
      "https://roseram.com/training-videos/partner-understand-reports.mp4",
    legacyDurationSec: 209,
    legacyBytes: 2402800,
    legacySpecs: "720p · 12 fps · 92 kbps · 24 kHz mono robotic TTS",
    legacyIssues: DEFAULT_LEGACY_ISSUES,
    ...prebuiltMeta("partner-understand-reports", "blueprint-cobalt", "Kore", 4624),
    upgradedScript: `Episode Twenty-Two — read the result, not the fantasy.

Maya's post is live, and now she opens her partner reports. Her first rule is simple: give every single number its own strict definition. Visits measure traffic. Accepted signups measure a later action. Paid customers and eligible commissions each follow their own verification rules. Never add numbers from different stages together and call the total "customers."

Always inspect the date range and last-updated timestamp before drawing any conclusion. And remember a crucial distinction: a zero is a real recorded value, while an unavailable report is missing evidence. Keep those two states strictly separate, and never invent stories about individual visitors from aggregate totals.

Write a four-line glossary for your own partner dashboard today, note one sharp diagnostic question you would investigate before changing a campaign, and test your metrics cleanly inside Roseram.com/free.`,
    scenes: [
      {
        id: "tr-22-s1",
        startSec: 0,
        endSec: 13,
        beatLabel: "01 · Opening",
        layout: "title-kinetic",
        kicker: "Chapter 04 · Episode 22",
        headline: "Read the result, not the fantasy",
        subheadline:
          "Separate visits, accepted signups, purchases, and eligible commissions — and never confuse zero with missing data.",
        statValue: "4 STAGES",
        statLabel: "Clicks ≠ Signups ≠ Eligible Commissions",
      },
      {
        id: "tr-22-s2",
        startSec: 13,
        endSec: 37,
        beatLabel: "02 · Funnel Clarity",
        layout: "metric-spotlight",
        kicker: "Reading Aggregate Reports Cleanly",
        headline: "Each stage diagnoses a different part of your funnel",
        subheadline: "Check date window & update timestamp before drawing conclusions.",
        metrics: [
          {
            label: "1. Visits / Clicks (Traffic Signal)",
            value: "480",
            barPct: 100,
            note: "Measures whether your post earned curiosity.",
          },
          {
            label: "2. Accepted Signups (Offer Match)",
            value: "62 (12.9%)",
            barPct: 54,
            note: "Measures whether the destination matched your promise.",
          },
          {
            label: "3. Purchases → Eligible Commissions",
            value: "9 → 7 Cleared",
            barPct: 24,
            note: "Subject to refund windows & partner eligibility rules.",
          },
        ],
      },
      {
        id: "tr-22-s3",
        startSec: 37,
        endSec: 52,
        beatLabel: "03 · Honest Reading",
        layout: "concept-diagram",
        kicker: "Ask One Sharp Question First",
        headline: "Zero is recorded data. Unavailable is missing proof.",
        subheadline: "Read aggregate evidence objectively without guessing individual intent.",
        nodes: [
          {
            tag: "Check 01",
            title: "Window & Lag",
            detail: "Confirm date range & update timestamp before judging results.",
            tone: "sky",
          },
          {
            tag: "Check 02",
            title: "Separate Stages",
            detail: "Never blend clicks, leads, and commissions into one inflated sum.",
            tone: "amber",
          },
          {
            tag: "Check 03",
            title: "Zero vs Missing",
            detail: "Treat unavailable metrics as unknown — never guess visitor motives.",
            tone: "emerald",
          },
        ],
      },
      {
        id: "tr-22-s4",
        startSec: 52,
        endSec: 65,
        beatLabel: "04 · Prompt Demo",
        layout: "workspace-prompt",
        kicker: "Inside Roseram.com Workspace",
        headline: "Interpret your partner report objectively",
        subheadline: "Separate each metric stage and surface missing context cleanly.",
        workspaceMode: "Chat",
        promptText:
          "Explain these aggregate partner metrics: 480 clicks, 62 signups, 9 purchases, 7 eligible commissions (30-day window, 24h lag). Separate each stage and identify missing evidence.",
        outputTitle: "Objective Metric Readout",
        outputItems: [
          "Click-to-Signup: 12.9% — strong creative-to-page alignment",
          "Pending Gap: 2 purchases still inside refund/verification window",
          "Next Question: Which single post drove the highest signup quality?",
        ],
      },
      {
        id: "tr-22-s5",
        startSec: 65,
        endSec: 77,
        beatLabel: "05 · Your Turn",
        layout: "practice-challenge",
        kicker: "Your Report Glossary",
        headline: "Define your 4 numbers & 1 diagnostic question",
        subheadline: "Read what the data proves — nothing more, nothing less.",
        templateText:
          "Define in 1 line each: [Visits] · [Signups] · [Purchases] · [Eligible Commissions] + 1 question to check next.",
        challengePrompt:
          "Explain these aggregate partner metrics: [counts, definitions, window and update time]. Separate traffic, signups, purchases and eligible commissions. Identify missing evidence and avoid guessing about individual visitors.",
      },
    ],
  },
  {
    id: "partner-improve-campaign",
    number: 23,
    title: "Make one change you can learn from",
    chapter: "growth",
    chapterTitle: "Earn attention. Build trust.",
    level: "Applied",
    summary:
      "Make a small comparison and decide what evidence would justify a change.",
    task: "Write one test question, the single change, the outcome, the cost ceiling if any and your review date.",
    prompt:
      "Help me plan a bounded comparison for [campaign goal]. Change only [variable]. Define an outcome, cost limit, review date and stop rule. Explain what would make the result inconclusive.",
    legacyVideoUrl:
      "https://roseram.com/training-videos/partner-improve-campaign.mp4",
    legacyDurationSec: 199,
    legacyBytes: 2291959,
    legacySpecs: "720p · 12 fps · 92 kbps · 24 kHz mono robotic TTS",
    legacyIssues: DEFAULT_LEGACY_ISSUES,
    ...prebuiltMeta("partner-improve-campaign", "emerald-atelier", "Fenrir", 4666),
    upgradedScript: `Episode Twenty-Three — make one change you can learn from.

Maya now has a clean report and a sharp question: is a practical website example clearer for her audience than a broad AI message? Instead of overhauling everything at once, she changes one single variable, saves copies of both versions side by side, and sets a clear spend ceiling before launching.

We are building judgment, not chasing a guaranteed winner. Pick your target outcome before looking at results — clicks reveal curiosity, while qualified signups or eligible purchases reveal real alignment. Lock in a calendar review date, and define up front what counts as an inconclusive tie so you never overreact to tiny sample noise.

Write down your five-part comparison card today — question, single change, outcome, cost ceiling, and review date — and sharpen your stop rule inside Roseram.com/free.`,
    scenes: [
      {
        id: "tr-23-s1",
        startSec: 0,
        endSec: 13,
        beatLabel: "01 · Opening",
        layout: "title-kinetic",
        kicker: "Chapter 04 · Episode 23",
        headline: "Make one change you can learn from",
        subheadline:
          "Isolate one variable, archive both versions, lock in a review date, and build real marketing judgment.",
        statValue: "1 VARIABLE",
        statLabel: "Clean comparisons beat chaotic overhauls",
      },
      {
        id: "tr-23-s2",
        startSec: 13,
        endSec: 35,
        beatLabel: "02 · Clean Split",
        layout: "before-after",
        kicker: "Controlled Iteration",
        headline: "Hold everything steady except the one lever you test",
        subheadline: "Save copies of both versions so every future review has real proof.",
        beforeLabel: "Everything-At-Once Swap",
        beforeTitle: "New hook + new image + new channel + new time slot",
        beforePoints: [
          "Impossible to tell which change moved the needle",
          "Easy to throw away a winning piece by accident",
        ],
        afterLabel: "Single-Variable Test",
        afterTitle: "Practical website example vs broad AI message (all else equal)",
        afterPoints: [
          "Both versions saved side-by-side with exact dates",
          "Clear keep, revert, or inconclusive verdict on review day",
        ],
      },
      {
        id: "tr-23-s3",
        startSec: 35,
        endSec: 51,
        beatLabel: "03 · Stop Rules",
        layout: "concept-diagram",
        kicker: "Disciplined Experiment Design",
        headline: "Decide your verdict criteria before launching",
        subheadline: "Pre-committed rules protect your budget and focus.",
        nodes: [
          {
            tag: "01 · Lever",
            title: "One Single Change",
            detail: "Test hook OR visual OR format — keep everything else locked.",
            tone: "sky",
          },
          {
            tag: "02 · Cap",
            title: "Cost & Time Ceiling",
            detail: "Set a firm spend cap ($0 organic) and exact calendar review date.",
            tone: "amber",
          },
          {
            tag: "03 · Verdict",
            title: "Inconclusive Rule",
            detail: "If sample size is too small to judge, call it a tie honestly.",
            tone: "emerald",
          },
        ],
      },
      {
        id: "tr-23-s4",
        startSec: 51,
        endSec: 64,
        beatLabel: "04 · Prompt Demo",
        layout: "workspace-prompt",
        kicker: "Inside Roseram.com Workspace",
        headline: "Lock in a crisp bounded test plan",
        subheadline: "Define stop rules and inconclusive thresholds up front.",
        workspaceMode: "Plan",
        promptText:
          "Help me plan a bounded comparison for driving Roseram.com/free signups. Change only message angle (practical website example vs broad AI pitch). Define an outcome, cost limit, review date and stop rule.",
        outputTitle: "Bounded Comparison Spec",
        outputItems: [
          "Single Variable: Concrete website walkthrough vs broad AI claim",
          "Guardrails: $0 ad spend · 7-day review window · both versions archived",
          "Inconclusive Threshold: Under 100 total clicks → extend 1 more week",
        ],
      },
      {
        id: "tr-23-s5",
        startSec: 64,
        endSec: 75,
        beatLabel: "05 · Your Turn",
        layout: "practice-challenge",
        kicker: "Your Next Clean Experiment",
        headline: "Write your 5-part comparison card",
        subheadline: "Question · Single Change · Outcome · Cost Cap · Review Date.",
        templateText:
          "Question: [___] · Change ONLY: [___] · Target Outcome: [___] · Cost Cap: [___] · Review Date: [___].",
        challengePrompt:
          "Help me plan a bounded comparison for [campaign goal]. Change only [variable]. Define an outcome, cost limit, review date and stop rule. Explain what would make the result inconclusive.",
      },
    ],
  },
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
    ...prebuiltMeta("partner-launch-checklist", "graphite-gold", "Zephyr", 4234),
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
];
