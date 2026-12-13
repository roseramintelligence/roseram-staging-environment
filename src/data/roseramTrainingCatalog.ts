import type { TrainingScene } from "../lib/trainingVideoRenderer";

export type TrainingChapterId = "direction" | "build" | "business" | "growth";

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

function buildStandardUpgradedScenes(
  number: number,
  title: string,
  chapterTitle: string,
  summary: string,
  task: string,
  prompt: string,
  accent: string,
  workspaceMode: "Chat" | "Plan" | "Build" = "Plan",
  beforeTitle = "Guessing in the dark without a clear frame",
  afterTitle = title
): TrainingScene[] {
  return [
    {
      id: `tr-${number}-s1`,
      startSec: 0,
      endSec: 18,
      beatLabel: "01 · Hook",
      layout: "title-kinetic",
      kicker: `Build Something Useful · Episode ${String(number).padStart(2, "0")}`,
      headline: title,
      subheadline: summary,
      accentColor: accent,
      statValue: "1080P · 20 FPS",
      statLabel: `${chapterTitle} · Rebuilt Studio Edition`,
    },
    {
      id: `tr-${number}-s2`,
      startSec: 18,
      endSec: 42,
      beatLabel: "02 · The Shift",
      layout: "before-after",
      kicker: "Break the Old Pattern",
      headline: "What holds builders back vs. what actually ships",
      subheadline: summary,
      accentColor: accent,
      beforeLabel: "Common Trap",
      beforeTitle,
      beforePoints: [
        "Over-complicating step one before getting real feedback",
        "Treating vague notes or unverified AI replies as finished work",
        "Waiting for perfect conditions instead of testing a small slice",
      ],
      afterLabel: "The Roseram Move",
      afterTitle,
      afterPoints: [
        "Scope one concrete outcome you can inspect today",
        "Use Chat to think, Plan to map, and Build to ship cleanly",
        "Verify the live result with real evidence before expanding",
      ],
    },
    {
      id: `tr-${number}-s3`,
      startSec: 42,
      endSec: 68,
      beatLabel: "03 · Core Model",
      layout: "concept-diagram",
      kicker: "Mental Framework",
      headline: "Three moving parts that keep your build clean",
      subheadline: "Every reliable result follows a tight define, execute, and verify loop.",
      accentColor: accent,
      nodes: [
        {
          tag: "01 · Define",
          title: "State the Constraint",
          detail: "Name the exact user, the job to be done, and what stays out of version one.",
          tone: "ember",
        },
        {
          tag: "02 · Execute",
          title: "Build One Slice",
          detail: "Use Roseram.com Workspace to generate one focused, inspectable artifact.",
          tone: "sky",
        },
        {
          tag: "03 · Verify",
          title: "Test Real Behavior",
          detail: "Check every link, input, and edge case before sharing with real people.",
          tone: "emerald",
        },
      ],
    },
    {
      id: `tr-${number}-s4`,
      startSec: 68,
      endSec: 94,
      beatLabel: "04 · Live Workspace",
      layout: "workspace-prompt",
      kicker: "Inside Roseram.com Workspace",
      headline: `Run this exact ${workspaceMode} prompt live`,
      subheadline: prompt,
      accentColor: accent,
      workspaceMode,
      promptText: prompt,
      outputTitle: "Structured Workspace Response",
      outputItems: [
        "Clear step-by-step execution scope bounded to version one",
        "Exact files, checks, and assumptions flagged up front",
        "Concrete verification checklist before you publish",
      ],
    },
    {
      id: `tr-${number}-s5`,
      startSec: 94,
      endSec: 118,
      beatLabel: "05 · Action Plan",
      layout: "practice-challenge",
      kicker: "Your Turn · 5-Minute Practice",
      headline: "Put this lesson to work right now",
      subheadline: task,
      accentColor: accent,
      templateText: task,
      challengePrompt: prompt,
    },
  ];
}

export const ROSERAM_TRAINING_LESSONS: TrainingLesson[] = [
  // =========================================================================
  // CHAPTER 1 — FIND YOUR UNFAIR ADVANTAGE (ALL 6 PRE-PRODUCED IN FULL HD!)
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
    prebuiltReady: true,
    prebuiltVideoUrl: "/api/training/video/stream/choose-one-goal",
    prebuiltDownloadUrl: "/api/training/video/download/choose-one-goal",
    prebuiltAudioUrl: "/api/training/audio/stream/choose-one-goal",
    prebuiltAudioDownloadUrl: "/api/training/audio/download/choose-one-goal",
    prebuiltDurationSec: 109.01,
    prebuiltVoice: "Charon (Warm Studio Mentor)",
    prebuiltSpecs: "1920×1080 Full HD · 20 fps Fluid Motion · 48 kHz Stereo Studio Voice",
    upgradedScript: `Welcome to Roseram Training: Build Something Useful. Episode One — your idea deserves a real first step.

Almost every builder starts in the same place: a notebook packed with big ambitions, and zero momentum. Think about Maya, who wants to make it effortless for neighbours in her town to book a garden design consultation. She doesn't need a ten-page business plan or a year of planning. She needs one real, shippable first step.

Here is the shift that changes everything. Saying "I want to start a business" or "I want to earn more" is a wish. A wish gives you nowhere to put your hands. Saying "By Friday, I will build one clean pricing page and show it to three local dog walkers" — that is a goal you can act on today. A great goal isn't a stick to beat yourself with; it's a compass that tells you what to build next.

You can't control every outcome — timing, luck, or how fast someone says yes. What you completely own is your focus, your craft, and the very next move. Good software and real businesses grow from small, honest actions shipped consistently.

Inside Roseram.com, the workflow stays refreshingly simple. Open Chat when you want to think through an angle. Switch to Plan when you're ready to shape the structure. And move to Build the moment you want real working files you can inspect yourself.

So before you click to Episode Two, take sixty seconds and fill in this one sentence: By this date, I will make this specific thing, for this specific person. Keep it small enough to start today. And if you get stuck narrowing it down, open Roseram.com/free and paste the prompt on screen: ask me one question at a time, and help me turn my idea into a small task I can finish this week. Keep the ambition — and make the next step real. I'll see you in Episode Two.`,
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
        accentColor: "#F97316",
        statValue: "STEP 01",
        statLabel: "From vague wish to shippable goal",
      },
      {
        id: "tr-1-s2",
        startSec: 16,
        endSec: 40,
        beatLabel: "02 · Wish vs Goal",
        layout: "before-after",
        kicker: "The First Mental Shift",
        headline: "Stop chasing wishes. Commit to one action.",
        subheadline:
          "A wish sounds inspiring but stalls you. A bounded goal tells you exactly what to open and build today.",
        accentColor: "#F97316",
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
        startSec: 40,
        endSec: 60,
        beatLabel: "03 · Roseram Move",
        layout: "concept-diagram",
        kicker: "The Three-Mode Rhythm",
        headline: "How to move cleanly inside Roseram.com",
        subheadline:
          "Pick the right mode for the moment so ideas turn into inspectable software without chaos.",
        accentColor: "#F97316",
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
        startSec: 60,
        endSec: 80,
        beatLabel: "04 · Prompt Demo",
        layout: "workspace-prompt",
        kicker: "Live Roseram Workspace Demo",
        headline: "Narrow your idea in under two minutes",
        subheadline: "Let the workspace interview you one focused question at a time.",
        accentColor: "#F97316",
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
        startSec: 80,
        endSec: 96,
        beatLabel: "05 · Your Turn",
        layout: "practice-challenge",
        kicker: "Your 60-Second Action Step",
        headline: "Write your commitment before Episode Two",
        subheadline: "Keep it small enough to start today.",
        accentColor: "#F97316",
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
    prebuiltReady: true,
    prebuiltVideoUrl: "/api/training/video/stream/find-your-first-audience",
    prebuiltDownloadUrl: "/api/training/video/download/find-your-first-audience",
    prebuiltAudioUrl: "/api/training/audio/stream/find-your-first-audience",
    prebuiltAudioDownloadUrl:
      "/api/training/audio/download/find-your-first-audience",
    prebuiltDurationSec: 107.47,
    prebuiltVoice: "Charon (Warm Studio Mentor)",
    prebuiltSpecs: "1920×1080 Full HD · 20 fps Fluid Motion · 48 kHz Stereo Studio Voice",
    upgradedScript: `Welcome back to Roseram Training: Build Something Useful. Episode Two — stop building for everyone.

Once you pick a clear goal, the next temptation is to aim it at the entire internet. That's the fastest way to get ignored. When you build for everyone, your message lands with no one.

Think about the difference. "Busy people online" is a fog. "Local dog walkers who still book appointments over messy text messages" — now you can see them, hear the exact words they use, and find where they already gather. A piano teacher tests a practice planner inside a music-teacher community. A cook tests a weekly meal list with busy parents. Precision beats reach every single time.

Here is how to listen before you pitch. Find three small, active places where your real audience already talks — a niche forum, a local community board, or a focused group. Read the rules first. Notice the recurring frustrations people bring up in their own words. Be genuinely helpful before you ever ask for attention, and never spam strangers with cold links.

When you do ask a question, skip "Do you think my idea is cool?" People will just be polite. Instead ask: What are you using right now? Where does it slow you down? What have you tried that didn't stick? Let people say no — honest friction is pure gold.

Then put one crisp landing page in front of them with a single clear next step. Remember, a handful of replies are early clues, not proof of a massive market — and clues are exactly what you need to sharpen version one.

Here's your quick challenge: write down three real places your audience spends time, plus one honest question you can ask there. Need help drafting it politely? Drop the prompt on screen into Roseram.com/free and shape a respectful message in seconds. Next up, we turn that real need into an offer people understand in one breath.`,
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
        accentColor: "#38BDF8",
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
        accentColor: "#38BDF8",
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
        endSec: 60,
        beatLabel: "03 · Listen First",
        layout: "checklist-steps",
        kicker: "Zero-Spam Discovery Loop",
        headline: "Ask better questions, get honest clues",
        subheadline: "Skip 'is my idea cool?' and uncover how people solve the problem today.",
        accentColor: "#38BDF8",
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
        startSec: 60,
        endSec: 78,
        beatLabel: "04 · Prompt Demo",
        layout: "workspace-prompt",
        kicker: "Inside Roseram.com Workspace",
        headline: "Draft a respectful feedback request in seconds",
        subheadline: "Use Chat mode to pinpoint 3 communities and write a non-salesy question.",
        accentColor: "#38BDF8",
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
        startSec: 78,
        endSec: 94,
        beatLabel: "05 · Your Turn",
        layout: "practice-challenge",
        kicker: "Your 5-Minute Action Step",
        headline: "Name three real places and one real question",
        subheadline: "Listen where your future users already gather.",
        accentColor: "#38BDF8",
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
    prebuiltReady: true,
    prebuiltVideoUrl: "/api/training/video/stream/shape-a-simple-offer",
    prebuiltDownloadUrl: "/api/training/video/download/shape-a-simple-offer",
    prebuiltAudioUrl: "/api/training/audio/stream/shape-a-simple-offer",
    prebuiltAudioDownloadUrl:
      "/api/training/audio/download/shape-a-simple-offer",
    prebuiltDurationSec: 109.8,
    prebuiltVoice: "Charon (Warm Studio Mentor)",
    prebuiltSpecs: "1920×1080 Full HD · 20 fps Fluid Motion · 48 kHz Stereo Studio Voice",
    upgradedScript: `Welcome back to Roseram Training. Episode Three — make the offer click.

Picture Maya showing her very first headline to a neighbour. It reads: "Innovative Digital Solutions." Her neighbour pauses and asks, "Okay... what does that actually mean?" That single question is the best feedback you can ever get. Clever buzzwords lose buyers. Plain clarity wins them.

Whether you're selling a digital product like a template or small app, or a focused service you deliver yourself, a great offer answers five simple questions in one breath: Who is it for? What concrete result do they get? What is included? How much does it cost, and when is it delivered? And just as important — what is not included?

Look how crisp that becomes in practice. Instead of vague promises, try this: "One clean mobile-ready booking page for a local dog walker. Includes your services, transparent pricing, a contact form, and one round of edits — delivered in forty-eight hours. Does not include paid ads or guaranteed new clients." Every reader instantly knows if it fits them.

Trust is built on honesty, not hype. Show a real sample of your own work so people can see your quality before paying. Never invent fake testimonials or inflated results, and always be transparent about fees, privacy, and local business rules before taking payments.

Now it's your turn. Write your offer in one plain sentence, followed by three bullets of what's included and one clear boundary of what isn't. If it still feels wordy, paste the prompt on screen into Roseram.com/free and let the workspace trim the jargon until a neighbour gets it in five seconds. In Episode Four, we look under the hood at how AI models actually work — so you never mistake confidence for proof.`,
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
        accentColor: "#10B981",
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
        accentColor: "#10B981",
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
        endSec: 60,
        beatLabel: "03 · Offer Anatomy",
        layout: "concept-diagram",
        kicker: "The Four Pillars of Trust",
        headline: "Every clear offer answers four questions up front",
        subheadline: "Clarity removes hesitation without resorting to hype or fake urgency.",
        accentColor: "#10B981",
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
        startSec: 60,
        endSec: 77,
        beatLabel: "04 · Prompt Demo",
        layout: "workspace-prompt",
        kicker: "Inside Roseram.com Workspace",
        headline: "Strip the jargon from your offer copy",
        subheadline: "Have Plan mode interview you on price, timeline, and clear boundaries.",
        accentColor: "#10B981",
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
        startSec: 77,
        endSec: 93,
        beatLabel: "05 · Your Turn",
        layout: "practice-challenge",
        kicker: "Your 5-Minute Action Step",
        headline: "Write your one-sentence offer today",
        subheadline: "Add three things included and one boundary that stays out.",
        accentColor: "#10B981",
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
    prebuiltReady: true,
    prebuiltVideoUrl: "/api/training/video/stream/how-models-work",
    prebuiltDownloadUrl: "/api/training/video/download/how-models-work",
    prebuiltAudioUrl: "/api/training/audio/stream/how-models-work",
    prebuiltAudioDownloadUrl: "/api/training/audio/download/how-models-work",
    prebuiltDurationSec: 87.65,
    prebuiltVoice: "Charon (Warm Studio Mentor)",
    prebuiltSpecs: "1920×1080 Full HD · 20 fps Fluid Motion · 48 kHz Stereo Studio Voice",
    upgradedScript: `Welcome back to Roseram Training. Episode Four — a confident answer is not a test result.

If you want to build real software with AI, there is one mental model that immediately separates pros from beginners: knowing what a language model actually produces, and what still requires proof.

Under the hood, a language model predicts patterns of tokens from the context you give it. That makes it astonishingly fast at drafting code, structuring plans, and explaining tricky concepts. But fluency is not verification. A model can write "validation complete" in crisp, confident prose without ever clicking submit on your form.

That brings us to context. Context is everything in the request — your instructions, your current files, and your examples. More context isn't automatically better. One clean, up-to-date source file beats a messy mountain of outdated notes every single time.

In an agentic workflow like Roseram.com, the model can inspect files, propose edits, and request tools — while the workspace itself controls permissions and shows you what actually ran. Always watch the real execution and inspect the real output. A preview screen is where you test, not proof that your live site is deployed.

Look at how Maya applies this on her enquiry form. The model writes a validation check and says it works. Instead of trusting the sentence, Maya submits an empty form and types a broken email address. She verifies behavior with her own eyes.

Here's your practice move: keep a simple three-column verification note — Model Suggestion, Real Evidence, and Check Still Needed. Use the prompt on screen inside Roseram.com/free to force every answer to separate verified facts from assumptions. Next, in Episode Five, we'll hand the agent a crystal-clear map inside Workspace.`,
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
        accentColor: "#F59E0B",
        statValue: "VERIFY FIRST",
        statLabel: "Fluency in prose ≠ verified working code",
      },
      {
        id: "tr-4-s2",
        startSec: 15,
        endSec: 41,
        beatLabel: "02 · Model Mechanics",
        layout: "concept-diagram",
        kicker: "How Agentic Workflows Actually Run",
        headline: "Clean context in. Verified evidence out.",
        subheadline:
          "The model drafts and proposes; the surrounding workspace enforces permissions and real tests.",
        accentColor: "#F59E0B",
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
        startSec: 41,
        endSec: 63,
        beatLabel: "03 · Trust vs Proof",
        layout: "before-after",
        kicker: "Concrete Example · Enquiry Form",
        headline: "Don't accept 'validation complete' at face value",
        subheadline: "Thirty seconds of real testing catches hours of silent failures.",
        accentColor: "#F59E0B",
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
        startSec: 63,
        endSec: 81,
        beatLabel: "04 · Prompt Demo",
        layout: "workspace-prompt",
        kicker: "Inside Roseram.com Workspace",
        headline: "Force assumptions and tests into the open",
        subheadline: "Ask for a clean separation between facts, guesses, and checks.",
        accentColor: "#F59E0B",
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
        startSec: 81,
        endSec: 98,
        beatLabel: "05 · Your Turn",
        layout: "practice-challenge",
        kicker: "Your 5-Minute Action Step",
        headline: "Build your three-column proof log",
        subheadline: "Turn every AI suggestion into verifiable evidence.",
        accentColor: "#F59E0B",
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
    prebuiltReady: true,
    prebuiltVideoUrl: "/api/training/video/stream/workspace-first-plan",
    prebuiltDownloadUrl: "/api/training/video/download/workspace-first-plan",
    prebuiltAudioUrl: "/api/training/audio/stream/workspace-first-plan",
    prebuiltAudioDownloadUrl:
      "/api/training/audio/download/workspace-first-plan",
    prebuiltDurationSec: 101.95,
    prebuiltVoice: "Charon (Warm Studio Mentor)",
    prebuiltSpecs: "1920×1080 Full HD · 20 fps Fluid Motion · 48 kHz Stereo Studio Voice",
    upgradedScript: `Welcome back to Roseram Training. Episode Five — give the agent a map.

You're ready to open Roseram.com Workspace. Now here is the difference between a messy AI session that spirals out of control and one that nails it on the first pass: a one-sentence prompt tells an agent what to build, while a crisp brief tells it what must work, what must stay untouched, and how you will verify it.

A great first brief fits on an index card. Name who the page is for, supply the exact real facts the agent should use, list what it must do — and crucially, state one thing it must not build yet. Look how clean this example is: "Build a mobile-friendly price page for a local dog walker. Use these three services and prices. Add one contact button. Do not add online checkout yet."

Inside Roseram.com, pair that brief with the right mode. Use Chat when you're learning or asking questions. Use Plan to see which files will change before a single edit happens. And switch to Build when you're ready to apply focused changes and review the diff.

Before making a big edit, always know your starting point — whether you opened a fresh project, a local folder, or a Git repository branch — and save a clean checkpoint first. If a preview fails, don't panic: read the exact status and diagnostics, check missing packages or settings, and fix one thing at a time.

Your action step right now: write your four-line project brief and explicitly name one feature that stays outside version one. Then paste the prompt on screen into Roseram.com/free Plan mode so the agent maps the exact files and test steps before building. In Episode Six, we'll lock in a calm, repeatable daily routine that actually survives a busy week.`,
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
        accentColor: "#8B5CF6",
        statValue: "4-LINE BRIEF",
        statLabel: "Who · Facts · Must Do · Out of Scope",
      },
      {
        id: "tr-5-s2",
        startSec: 15,
        endSec: 39,
        beatLabel: "02 · Prompt vs Brief",
        layout: "before-after",
        kicker: "Controlling Scope",
        headline: "Vague prompts invite chaos. Bounded briefs ship.",
        subheadline: "Saying what NOT to build is your strongest guardrail.",
        accentColor: "#8B5CF6",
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
        startSec: 39,
        endSec: 60,
        beatLabel: "03 · Safe Workspace",
        layout: "checklist-steps",
        kicker: "Pre-Build Hygiene",
        headline: "Three checks before you hit Build",
        subheadline: "Stay oriented across fresh projects, folders, and Git branches.",
        accentColor: "#8B5CF6",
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
        startSec: 60,
        endSec: 79,
        beatLabel: "04 · Prompt Demo",
        layout: "workspace-prompt",
        kicker: "Inside Roseram.com Workspace",
        headline: "Ask for a file map before editing a single line",
        subheadline: "Plan mode exposes files, inputs needed, and exact test checks.",
        accentColor: "#8B5CF6",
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
        startSec: 79,
        endSec: 95,
        beatLabel: "05 · Your Turn",
        layout: "practice-challenge",
        kicker: "Your 5-Minute Action Step",
        headline: "Write your four-line Workspace brief",
        subheadline: "Always name one thing that stays outside version one.",
        accentColor: "#8B5CF6",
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
    prebuiltReady: true,
    prebuiltVideoUrl: "/api/training/video/stream/build-a-small-routine",
    prebuiltDownloadUrl: "/api/training/video/download/build-a-small-routine",
    prebuiltAudioUrl: "/api/training/audio/stream/build-a-small-routine",
    prebuiltAudioDownloadUrl:
      "/api/training/audio/download/build-a-small-routine",
    prebuiltDurationSec: 101.28,
    prebuiltVoice: "Charon (Warm Studio Mentor)",
    prebuiltSpecs: "1920×1080 Full HD · 20 fps Fluid Motion · 48 kHz Stereo Studio Voice",
    upgradedScript: `Welcome back to Roseram Training. Episode Six — momentum beats the marathon.

Your brief is written, and right now you've got twenty minutes before your next obligation. Most people look at a twenty-minute window and say, "I'll wait until I have a whole free weekend." That magical weekend almost never arrives. Builders who actually ship win with small, repeatable sessions.

A durable routine doesn't rely on willpower — it anchors onto something you already do every day. After your morning coffee, open Roseram.com for ten minutes. After dinner, test one component. Close the extra tabs, set a short timer, and touch only one task. And here is the pro move: before you close your laptop, leave yourself a one-line breadcrumb telling tomorrow's version of you the exact next button to click.

Look how fast small sessions compound. Monday: write the headline. Tuesday: add your three real prices. Wednesday: test the contact button on your phone. Three calm fifteen-minute sessions move a real product further than one exhausting midnight marathon of worry.

And when you inevitably miss a day? Zero guilt. A missed day isn't failure — it's data. Ask why it slipped: was the task too big, or was the time slot wrong? Shrink the next step by half, protect your sleep, and step right back in.

Take thirty seconds right now and lock in your cue: "After this daily habit, I will work on my project for ten minutes." Paste the prompt on screen into Roseram.com/free to map a calm weekly cadence — complete with a frictionless reset plan. That wraps Chapter One. In Chapter Two, we open the hood and meet the three building blocks powering every page on the web.`,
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
        accentColor: "#EC4899",
        statValue: "10 MIN / DAY",
        statLabel: "Small repeatable sessions outship burnout sprints",
      },
      {
        id: "tr-6-s2",
        startSec: 15,
        endSec: 39,
        beatLabel: "02 · Cadence Shift",
        layout: "before-after",
        kicker: "Sustainable Shipping",
        headline: "Stop waiting for a magical free weekend",
        subheadline: "Three tiny focused blocks beat one exhausting midnight sprint.",
        accentColor: "#EC4899",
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
        startSec: 39,
        endSec: 60,
        beatLabel: "03 · Routine Loop",
        layout: "concept-diagram",
        kicker: "The Calm Builder Loop",
        headline: "How a 15-minute session actually works",
        subheadline: "Eliminate startup friction so your hands are moving within 30 seconds.",
        accentColor: "#EC4899",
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
        startSec: 60,
        endSec: 77,
        beatLabel: "04 · Prompt Demo",
        layout: "workspace-prompt",
        kicker: "Inside Roseram.com Workspace",
        headline: "Generate a realistic week + missed-day reset",
        subheadline: "Match your schedule to your real calendar, not fantasy energy.",
        accentColor: "#EC4899",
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
        startSec: 77,
        endSec: 93,
        beatLabel: "05 · Your Turn",
        layout: "practice-challenge",
        kicker: "Your 30-Second Action Step",
        headline: "Lock in your daily work cue",
        subheadline: "Chapter One complete — Chapter Two starts building live code.",
        accentColor: "#EC4899",
        templateText:
          "“After [my existing daily habit], I will work on [one tiny slice] for 10 minutes.”",
        challengePrompt:
          "Help me make a simple work routine. I have ___ minutes on ___. Give me one small task for each day and a way to restart after a missed day.",
      },
    ],
  },

  // =========================================================================
  // CHAPTER 2 — FROM BLANK PAGE TO WORKING PARTS (#07–#12, ON-DEMAND STUDIO RENDER)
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
    prebuiltReady: false,
    upgradedScript: `Welcome to Chapter Two of Roseram Training. Episode Seven — meet your website's three-part band. Every web page you've ever visited runs on three simple partners working in harmony: HTML gives the page its structure and words, CSS shapes the layout, typography, and color, and JavaScript handles interaction whenever someone clicks a button or submits a form. You don't need to memorize syntax to guide an AI builder — you just need to know which instrument to tune when something looks off or stops responding. Open Roseram.com/free, generate a tiny page with one heading and one interactive button, press it three times, and trace exactly which layer changed.`,
    scenes: buildStandardUpgradedScenes(
      7,
      "Meet your website’s three-part band",
      "From blank page to working parts",
      "HTML builds the structure, CSS shapes the look, and JavaScript powers every click.",
      "Make a tiny page with a clear title and press the button three times. Explain what changed.",
      "Show me a tiny HTML page with a heading and a button. Explain the HTML, CSS, and JavaScript in simple words. Keep the example small.",
      "#38BDF8",
      "Build",
      "Treating code as an unreadable black box",
      "Knowing whether a change belongs in HTML, CSS, or JS"
    ),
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
    prebuiltReady: false,
    upgradedScript: `Episode Eight — the smallest stack that does the job. Every extra framework, package, or database you bolt onto version one adds weight you have to maintain. A smart builder treats complexity like rent: only pay for tools that clearly earn their keep. Write down the exact job of each piece in your project — if you can't explain why a package is there in plain English, pause and ask Roseram.com Workspace before adding more.`,
    scenes: buildStandardUpgradedScenes(
      8,
      "The smallest stack that does the job",
      "From blank page to working parts",
      "Pick only the framework and packages your first version genuinely needs.",
      "Write the job of each tool in your project. If you cannot explain one, ask before adding more.",
      "Read this project setup: ___. Explain its stack, start command, and required packages. Suggest only tools needed for my first version: ___.",
      "#38BDF8",
      "Plan",
      "Installing ten libraries for a simple landing page",
      "Lean stack where every single dependency has a clear job"
    ),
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
    prebuiltReady: false,
    upgradedScript: `Episode Nine — one component, one visible win. When you ask an AI agent to rewrite an entire app in one giant prompt, bugs hide everywhere. Break your page into three clean parts, build the smallest visible component first, reuse your existing styles, and inspect the diff before moving to the next block. Small scoped edits keep you in total architectural control inside Roseram.com.`,
    scenes: buildStandardUpgradedScenes(
      9,
      "One component. One visible win.",
      "From blank page to working parts",
      "Slice pages into small reusable components so every edit stays easy to review.",
      "Break your page into three parts. Choose the smallest one to build first.",
      "Build only this part: ___. Reuse the page’s current styles. Show changed files and a short test plan. Do not change other features.",
      "#38BDF8",
      "Build",
      "Asking for a giant all-at-once page rewrite",
      "One clean, tested component shipped at a time"
    ),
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
    prebuiltReady: false,
    upgradedScript: `Episode Ten — break it before a visitor does. Bugs aren't emergencies; they're clues. Instead of telling your AI "it's broken, fix it," hand it four crisp facts: what you expected, what actually happened, the exact steps to reproduce it, and the error text. Run a quick five-point check across desktop, phone width, and keyboard navigation before anyone else sees your link.`,
    scenes: buildStandardUpgradedScenes(
      10,
      "Break it before a visitor does",
      "From blank page to working parts",
      "Reproduce bugs calmly with Expected, Actual, Steps, and exact Error logs.",
      "Make a five-point test list for your page, including phone and keyboard checks.",
      "Expected: ___. Actual: ___. Steps: ___. Error: ___. Find the cause and propose the smallest safe fix. Tell me how to check it.",
      "#38BDF8",
      "Build",
      "Pasting 'it broke fix it' with zero context",
      "Structured bug report leading to the smallest safe fix"
    ),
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
    legacyVideoUrl: "https://roseram.com/training-videos/connect-tools-safely.mp4",
    legacyDurationSec: 186,
    legacyBytes: 2071695,
    legacySpecs: "720p · 12 fps · 89 kbps · 24 kHz mono robotic TTS",
    legacyIssues: DEFAULT_LEGACY_ISSUES,
    prebuiltReady: false,
    upgradedScript: `Episode Eleven — connect the stack without leaking the keys. APIs, webhooks, and MCP tools give your software real superpowers, but permissions matter. Follow least-privilege access from day one: never paste secret API keys into prompts or browser code, map exactly what an integration can read versus change, and keep outbound sending actions gated behind human review while testing.`,
    scenes: buildStandardUpgradedScenes(
      11,
      "Connect the stack without leaking the keys",
      "From blank page to working parts",
      "Use least-privilege permissions, server-side secrets, and explicit human review gates.",
      "List what your tool can read, change, and send. Mark which actions need your review.",
      "I need to connect ___ to ___ for this job: ___. Explain the setup, least access needed, test steps, and how to remove access. Keep sending actions off.",
      "#38BDF8",
      "Plan",
      "Pasting live secrets into prompts or granting full admin tokens",
      "Scoped least-privilege keys with safe read-only first tests"
    ),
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
    prebuiltReady: false,
    upgradedScript: `Episode Twelve — your preview is not your launch. Seeing your project shine in a workspace preview feels great, but real users arrive through a live domain, production build, runtime environment, and properly separated public versus secret environment variables. Sketch your exact four-box architecture — browser, hosted app, server, and data store — and trim any box your first release doesn't truly need.`,
    scenes: buildStandardUpgradedScenes(
      12,
      "Your preview is not your launch",
      "From blank page to working parts",
      "Separate local previews from production hosting, domains, runtimes, and private env vars.",
      "Draw your setup: browser → hosted page → server → data store. Remove boxes your app does not need.",
      "Explain how this project can be hosted: ___. List the build command, runtime, public settings, and secret settings. Do not print secret values.",
      "#38BDF8",
      "Plan",
      "Assuming a local dev preview equals a production deployment",
      "Clean build command, runtime target, and separated env secrets"
    ),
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
    prebuiltReady: false,
    upgradedScript: `Welcome to Chapter Three. Episode Thirteen — launch the journey, not just the page. Clicking deploy is the starting gun, not the finish line. Walk the exact path a real visitor takes: open the live link on your own phone, submit your own form, verify confirmation messages, check privacy notices, and schedule seven days of light follow-up checks so early users feel genuinely cared for.`,
    scenes: buildStandardUpgradedScenes(
      13,
      "Launch the journey, not just the page",
      "Make the work worth doing",
      "Verify the entire visitor experience: live links, mobile UX, forms, payments, and rollback safety.",
      "Write a launch checklist and one week of small follow-up checks.",
      "Make a launch checklist for ___. Include live links, forms, test payments if needed, privacy, phone layout, error checks, costs, and a rollback plan.",
      "#10B981",
      "Plan",
      "Deploying a URL and walking away without testing end-to-end",
      "Verified live customer journey + 7-day calm follow-up plan"
    ),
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
    prebuiltReady: false,
    upgradedScript: `Episode Fourteen — turn a useful skill into visible work. Don't agonize over a new career label before you've actually felt the work in your hands. Pick one practical skill this week, build a crisp one-hour sample piece inside Roseram.com, and let real proof of craft speak louder than any bio or résumé line.`,
    scenes: buildStandardUpgradedScenes(
      14,
      "Turn a useful skill into visible work",
      "Make the work worth doing",
      "Test-drive a craft with one concrete under-an-hour sample before picking a label.",
      "Pick one skill for this week. Name a small sample you will make.",
      "I want to try being a ___. Give me one beginner task that takes less than an hour. Explain the main skill and how I can check my work.",
      "#10B981",
      "Chat",
      "Debating job titles without a single shipped sample",
      "One crisp, inspectable sample built in under an hour"
    ),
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
    prebuiltReady: false,
    upgradedScript: `Episode Fifteen — choose the business before the feature list. Services bring fast cash flow and deep customer insight; digital products scale once demand is proven; partner recommendations earn trust through curated distribution. Sketch three boxes — find a buyer, deliver the offer, support after the sale — before you build a single extra feature.`,
    scenes: buildStandardUpgradedScenes(
      15,
      "Choose the business before the feature list",
      "Make the work worth doing",
      "Compare product, service, and partner economics before over-building features.",
      "Draw three boxes: find a buyer → deliver the offer → help after the sale.",
      "Compare a product, service, and affiliate path for this idea: ___. Keep it simple. Show the work, costs, rules, and one low-cost test for each.",
      "#10B981",
      "Chat",
      "Coding features without knowing how money actually flows",
      "Clear buyer → delivery → after-care business loop"
    ),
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
    prebuiltReady: false,
    upgradedScript: `Episode Sixteen — busy is not the same as profitable. Tweaking button colors for six hours feels productive, but simple evidence tells the real story. Keep a lean five-column test log — date, single change made, visits, useful actions taken, and what you learned — so every week's update is driven by real signal instead of guesswork.`,
    scenes: buildStandardUpgradedScenes(
      16,
      "Busy is not the same as profitable",
      "Make the work worth doing",
      "Run bounded experiments with one metric, one change, and a clear decision rule.",
      "Make a test log with five columns: date, change, visits, useful actions, and what I learned.",
      "Help me plan a small test for ___. Choose one goal, one metric, a time limit, a cost limit, and a rule for what I will do next.",
      "#10B981",
      "Plan",
      "Changing five things at once and guessing what worked",
      "Five-column test log driving calm weekly improvements"
    ),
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
    prebuiltReady: false,
    upgradedScript: `Episode Seventeen — a fair tool comparison beats a hype contest. Social feeds love declaring an overnight winner between Roseram.com, Cursor, Replit, and Lovable. Real builders ignore the noise and run the exact same bounded brief on a neutral scorecard: correctness, review time, code portability, permissions, total cost, and real deployment proof.`,
    scenes: buildStandardUpgradedScenes(
      17,
      "A fair tool comparison beats a hype contest",
      "Make the work worth doing",
      "Benchmark Roseram, Cursor, Replit, and Lovable on the exact same brief and scorecard.",
      "Run one bounded test in the tool you already have access to. Record evidence rather than inventing a winner.",
      "Create a neutral comparison scorecard for [brief]. Include correctness, review time, permissions, data ownership, portability, total cost and deployment evidence. Leave untested results blank.",
      "#10B981",
      "Chat",
      "Chasing viral hype threads and switching tools weekly",
      "Evidence-based scorecard measuring speed, portability, and real deploys"
    ),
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
    prebuiltReady: false,
    upgradedScript: `Episode Eighteen — your next useful build starts here. Whether you're creating a sharp micro-app, studio voiceover, clean visual deck, or automated workflow, every strong AI project begins with the same four lines: the real person, the real bottleneck, the exact output format, and how you'll know it genuinely helped.`,
    scenes: buildStandardUpgradedScenes(
      18,
      "Your next useful build starts here",
      "Make the work worth doing",
      "Apply the four-line brief to apps, visuals, voiceovers, or workflows with zero invented claims.",
      "Write a four-line brief: person, problem, output, and what a good result would do.",
      "Help me make a first draft of ___ for ___. Use only these facts: ___. Do not invent claims. List what I must check before I share it.",
      "#10B981",
      "Build",
      "Starting from a blank prompt with no definition of success",
      "Four-line brief + explicit verification list before sharing"
    ),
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
    prebuiltReady: false,
    upgradedScript: `Welcome to Chapter Four: Earn Attention, Build Trust. Episode Nineteen — give your recommendation a clear destination. Never share a referral link you haven't personally clicked and verified today. Pair one specific audience with one truthful, current offer and a crystal-clear next step.`,
    scenes: buildStandardUpgradedScenes(
      19,
      "Give your recommendation a clear destination",
      "Earn attention. Build trust.",
      "Verify every live destination, current offer detail, and personal referral link before sharing.",
      "Write your audience, current offer, one next action and the date you checked your personal referral destination.",
      "Help me write a truthful partner brief for [audience] with [problem]. The destination currently offers [offer]. Give me one next action and a checklist of claims to verify.",
      "#F97316",
      "Plan",
      "Dropping unverified referral links with outdated claims",
      "Verified live destination matched to one audience's real need"
    ),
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
    prebuiltReady: false,
    upgradedScript: `Episode Twenty — make the creative earn its place. Every post competes in a crowded feed, so lead with one genuinely useful insight, include a clear visible disclosure, and check how both your visual asset and link render on a real phone screen before publishing.`,
    scenes: buildStandardUpgradedScenes(
      20,
      "Make the creative earn its place",
      "Earn attention. Build trust.",
      "Pair sharp visuals with one useful idea, honest disclosure, and a live mobile check.",
      "Choose one asset, write one caption and record the result of a mobile placement and link check.",
      "Draft three short captions for [verified offer] aimed at [audience]. Each needs one useful idea, a visible affiliate disclosure and [my referral link].",
      "#F97316",
      "Chat",
      "Generic hype captions with broken mobile crops",
      "Value-first creative with transparent disclosure & tested link"
    ),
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
    prebuiltReady: false,
    upgradedScript: `Episode Twenty-One — a calendar is a promise to review. Scheduling posts doesn't mean setting and forgetting. Confirm local time zones, verify approvals and active offer details, eliminate duplicate overlap, and check the live post right after it goes out.`,
    scenes: buildStandardUpgradedScenes(
      21,
      "A calendar is a promise to review",
      "Earn attention. Build trust.",
      "Verify time zones, live destinations, and approvals before scheduling any campaign.",
      "Prepare a two-post calendar with destination, local time zone, approval status and a way to verify publication.",
      "Review this draft campaign schedule: [schedule]. Check destinations, time zone, approvals, offer accuracy and duplicate risks.",
      "#F97316",
      "Plan",
      "Set-and-forget queues with wrong time zones or stale offers",
      "Audited 2-post schedule with live publication verification"
    ),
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
    prebuiltReady: false,
    upgradedScript: `Episode Twenty-Two — read the result, not the fantasy. Clicks are not signups, and signups are not eligible commissions. Separate every stage of your partner report cleanly, note the attribution window and update delay, and ask one sharp diagnostic question before touching a live campaign.`,
    scenes: buildStandardUpgradedScenes(
      22,
      "Read the result, not the fantasy",
      "Earn attention. Build trust.",
      "Keep visits, signups, purchases, and eligible commissions cleanly separated.",
      "Write a small glossary for your report and one question you would investigate before changing a campaign.",
      "Explain these aggregate partner metrics: [counts, definitions, window and update time]. Separate traffic, signups, purchases and eligible commissions.",
      "#F97316",
      "Chat",
      "Confusing vanity clicks with verified revenue outcomes",
      "Stage-by-stage metric clarity with honest attribution windows"
    ),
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
    prebuiltReady: false,
    upgradedScript: `Episode Twenty-Three — make one change you can learn from. If you change the headline, the visual, and the audience all on the same day, you learn nothing. Isolate one variable, set a firm cost ceiling and review date, and define up front what evidence earns a permanent swap.`,
    scenes: buildStandardUpgradedScenes(
      23,
      "Make one change you can learn from",
      "Earn attention. Build trust.",
      "Isolate one variable with a clear outcome, cost limit, and review date.",
      "Write one test question, the single change, the outcome, the cost ceiling if any and your review date.",
      "Help me plan a bounded comparison for [campaign goal]. Change only [variable]. Define an outcome, cost limit, review date and stop rule.",
      "#F97316",
      "Plan",
      "Randomly overhauling every variable mid-week",
      "Single-variable experiment with clear stop & keep rules"
    ),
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
    prebuiltReady: false,
    upgradedScript: `Episode Twenty-Four — keep the ambition, ship the evidence. Across all twenty-four lessons of Build Something Useful, one thread connects everything: clear goals, honest offers, lean builds, real tests, and calm iteration. Pull your link, creative, disclosure, schedule, and live verification check into one final launch sheet — and ship something real at Roseram.com.`,
    scenes: buildStandardUpgradedScenes(
      24,
      "Keep the ambition. Ship the evidence.",
      "Earn attention. Build trust.",
      "Bring link, creative, disclosure, schedule, and live checks into one accountable launch sheet.",
      "Complete a launch checklist for one post and name the person responsible for checking its live status.",
      "Turn this reviewed campaign brief into a final checklist: [brief]. Include link, offer, disclosure, media, approvals, time zone, publication verification and a pause plan.",
      "#F97316",
      "Plan",
      "Hoping everything works after hitting publish",
      "Accountable pre-flight checklist + live post verification"
    ),
  },
];
