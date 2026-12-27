import type {
  TrainingScene,
  TrainingVisualThemeId,
} from "../lib/trainingVideoRenderer.ts";
import { EXPANDED_SUITE_SEEDS } from "./roseramSuiteExpansion.ts";

export type SuiteTierId = "spark" | "neural" | "agentic" | "hyper" | "apex";

export interface SuiteDialogueTurn {
  speaker: "Marcus" | "Devon";
  style: string;
  text: string;
}

export interface SuiteProductTier {
  id: SuiteTierId;
  index: string;
  name: string;
  shortName: string;
  level: string;
  tagline: string;
  subtitle: string;
  description: string;
  priceUsd: number;
  commissionRate: number;
  commissionUsd: number;
  productUrl: string;
  ctaLabel: string;
  editionFinish: string;
  themeId: TrainingVisualThemeId;
  accentHex: string;
  surfaceHex: string;
  coverAssetPath: string;
}

export interface SuiteEpisode {
  id: string;
  number: number;
  tierId: SuiteTierId;
  tierName: string;
  tierLevel: string;
  title: string;
  hook: string;
  summary: string;
  coreTruth: string;
  actionDrill: string;
  prompt: string;
  themeId: TrainingVisualThemeId;
  posterUrl: string;
  videoStreamUrl: string;
  videoDownloadUrl: string;
  audioStreamUrl: string;
  audioDownloadUrl: string;
  durationSec: number;
  hostLabel: string;
  specs: string;
  dialogue: SuiteDialogueTurn[];
  upgradedScript: string;
  scenes: TrainingScene[];
}

export const ROSERAM_SUITE_TIERS: SuiteProductTier[] = [
  {
    id: "spark",
    index: "01",
    name: "Roseram Spark",
    shortName: "Spark",
    level: "Basic level",
    tagline: "Build your foundation",
    subtitle: "The AI Starter OS",
    description:
      "Build the AI, writing and self-development foundations that help you communicate value. Spark is an accessible starting point for a business built around useful education and higher-value offers.",
    priceUsd: 25,
    commissionRate: 0.75,
    commissionUsd: 18.75,
    productUrl: "https://roseram.com/products/roseram-spark",
    ctaLabel: "Start with Spark",
    editionFinish: "Midnight navy book cloth with layered silver geometric lines",
    themeId: "spark-navy",
    accentHex: "#94A3B8",
    surfaceHex: "#0C1B33",
    coverAssetPath: "/assets/suite-covers/spark-cover.jpg",
  },
  {
    id: "neural",
    index: "02",
    name: "Roseram Neural",
    shortName: "Neural",
    level: "Pro level",
    tagline: "Create with direction",
    subtitle: "Pro Content, SEO & Media Engine",
    description:
      "Learn to create useful content, earn attention through SEO and explain why a well-matched premium product is worth its price. Build a repeatable audience and distribution system.",
    priceUsd: 100,
    commissionRate: 0.75,
    commissionUsd: 75,
    productUrl: "https://roseram.com/products/roseram-neural",
    ctaLabel: "Build your media engine",
    editionFinish: "Forest green cover with an elegant brass architectural framework",
    themeId: "neural-forest",
    accentHex: "#D4A359",
    surfaceHex: "#0B241B",
    coverAssetPath: "/assets/suite-covers/neural-cover.jpg",
  },
  {
    id: "agentic",
    index: "03",
    name: "Roseram Agentic",
    shortName: "Agentic",
    level: "Elite level",
    tagline: "Build with intelligence",
    subtitle: "Elite Builder & Coding Studio",
    description:
      "Develop the skills to build working AI applications and communicate the value of solving real business problems. Learn how to scope, demonstrate and deliver something worth paying for.",
    priceUsd: 500,
    commissionRate: 0.75,
    commissionUsd: 375,
    productUrl: "https://roseram.com/products/roseram-agentic",
    ctaLabel: "Build with Agentic",
    editionFinish: "Deep burgundy paper with a gold ascending staircase",
    themeId: "agentic-burgundy",
    accentHex: "#E2B45C",
    surfaceHex: "#2B0C16",
    coverAssetPath: "/assets/suite-covers/agentic-cover.jpg",
  },
  {
    id: "hyper",
    index: "04",
    name: "Roseram Hyper",
    shortName: "Hyper",
    level: "Masters level",
    tagline: "Scale with intention",
    subtitle: "Masters Scale & Audience Matrix",
    description:
      "Learn audience strategy, conversion, responsible automation and the economics of scaling. Focus on qualified demand and meaningful customer value rather than pursuing volume for its own sake.",
    priceUsd: 1000,
    commissionRate: 0.75,
    commissionUsd: 750,
    productUrl: "https://roseram.com/products/roseram-hyper",
    ctaLabel: "Scale with Hyper",
    editionFinish: "Matte black book cloth with a gold circular laurel emblem",
    themeId: "hyper-obsidian",
    accentHex: "#D9A74A",
    surfaceHex: "#121216",
    coverAssetPath: "/assets/suite-covers/hyper-cover.jpg",
  },
  {
    id: "apex",
    index: "05",
    name: "Roseram Apex",
    shortName: "Apex",
    level: "Leadership level",
    tagline: "Lead with distinction",
    subtitle: "Leadership & Super Intelligence Suite",
    description:
      "Develop executive leadership, AI strategy, governance and portfolio operating systems. Learn to articulate the value of sophisticated education to an audience with genuine leadership needs.",
    priceUsd: 3000,
    commissionRate: 0.75,
    commissionUsd: 2250,
    productUrl: "https://roseram.com/products/roseram-apex",
    ctaLabel: "Lead with Apex",
    editionFinish: "Obsidian charcoal linen & warm ivory spine with sculpted gold crest",
    themeId: "apex-sovereign",
    accentHex: "#E5C169",
    surfaceHex: "#171410",
    coverAssetPath: "/assets/suite-covers/apex-cover.jpg",
  },
];

function buildEpisode(
  cfg: Omit<
    SuiteEpisode,
    | "posterUrl"
    | "videoStreamUrl"
    | "videoDownloadUrl"
    | "audioStreamUrl"
    | "audioDownloadUrl"
    | "hostLabel"
    | "specs"
    | "upgradedScript"
  >
): SuiteEpisode {
  const epPad = String(cfg.number).padStart(2, "0");
  const hrs = Math.floor(cfg.durationSec / 3600);
  const mins = Math.floor((cfg.durationSec % 3600) / 60);
  const secs = cfg.durationSec % 60;
  const clock =
    hrs > 0
      ? `${hrs}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
      : `${mins}:${String(secs).padStart(2, "0")}`;
  const cleanScript = cfg.dialogue
    .map(
      (d) =>
        `${d.speaker.toUpperCase()}: ${d.text
          .replace(/<[^>]+>/g, "")
          .replace(/\|[^|]+\|/g, "")
          .replace(/\s+/g, " ")
          .trim()}`
    )
    .join("\n\n");

  return {
    ...cfg,
    posterUrl: `/assets/suite-ep${epPad}-poster.jpg`,
    videoStreamUrl: `/api/suite/video/stream/${cfg.id}`,
    videoDownloadUrl: `/api/suite/video/download/${cfg.id}`,
    audioStreamUrl: `/api/suite/audio/stream/${cfg.id}`,
    audioDownloadUrl: `/api/suite/audio/download/${cfg.id}`,
    hostLabel: "Marcus & Devon · Dual-Host Studio Master",
    specs: `1280×720 HD · ${clock} Dual-Host Master · ${cfg.tierName} Edition · Broadcast Studio Audio`,
    upgradedScript: cleanScript,
  };
}

/** 10 flagship 60+ minute HD masters pre-rendered on disk (2 per tier across all 5 tiers) */
export const FLAGSHIP_60MIN_SLUGS = new Set<string>([
  "spark-person-worthy-of-income",
  "spark-writing-value-that-moves-money",
  "neural-personality-content-seo-engine",
  "neural-defending-premium-value",
  "agentic-scoping-real-business-problems",
  "agentic-demo-like-a-closer",
  "hyper-high-ticket-thermostat",
  "hyper-qualified-demand-audience-matrix",
  "apex-executive-presence-3000-conviction",
  "apex-portfolio-operating-systems-governance",
]);

const BASE_ROSERAM_SUITE_EPISODES: SuiteEpisode[] = [
  // =========================================================================
  // TRACK 01 — ROSERAM SPARK ($25 · 75% = $18.75) — BUILD YOUR FOUNDATION
  // =========================================================================
  buildEpisode({
    id: "spark-person-worthy-of-income",
    number: 1,
    tierId: "spark",
    tierName: "Roseram Spark",
    tierLevel: "Basic level · $25",
    title: "Anyone Can Code an App — Almost Nobody Builds the Person Worthy of Income",
    hook: "Code is cheap now. Character, discipline, and conviction are what the market actually pays.",
    summary:
      "Confront the uncomfortable truth of the AI era: prompting an app takes ten minutes, but becoming the disciplined operator people trust with their money takes real personal transformation.",
    coreTruth:
      "Your income online will never outgrow your personal standards, emotional control, and follow-through.",
    actionDrill:
      "Audit the 3 habits currently leaking your focus every day, replace them with one non-negotiable 90-minute creation block, and write your personal Builder Standard.",
    prompt:
      "Act as a blunt executive mentor. Audit my current daily schedule [schedule] and identify every low-value distraction keeping me from becoming someone worthy of a real online business. Build a strict 90-day personal standard.",
    themeId: "spark-navy",
    durationSec: 90,
    dialogue: [
      {
        speaker: "Marcus",
        style: "Loud, bold, charismatic, high-conviction founder delivering an unforgettable wake-up call",
        text: "Welcome to Roseram Spark, Lesson One! <breath> Let me say the thing nobody in Silicon Valley wants to admit out loud: ANYONE can create an app today! A teenager on a ten-year-old laptop can prompt working software before lunch!",
      },
      {
        speaker: "Devon",
        style: "Sharp, energetic, irreverent co-host laughing with total agreement and punchy delivery",
        text: "|yeah| <laugh> And half of them are STILL completely broke six months later! Why? Because typing prompts into a box does NOT magically turn you into a person worthy of owning a business!",
      },
      {
        speaker: "Marcus",
        style: "Commanding, intense, passionate mentor hammering home personal standards",
        text: "BINGO! Listen closely, because this single idea is the backbone of the entire Roseram product suite. Software is a commodity now. Tools are everywhere. What is insanely rare? A human being who keeps their word, controls their impulses, communicates undeniable value, and refuses to fold the second things get uncomfortable!",
      },
      {
        speaker: "Devon",
        style: "Enthusiastic, straight-talking strategist challenging excuses",
        text: "People treat online income like a lottery ticket! They hop from shiny tool to shiny tool, praying an algorithm rescues them from their own lack of discipline. <breath> Meanwhile, the person who works on THEMSELVES — their posture, their clarity, their courage to make an offer — walks into the exact same market and prints real money!",
      },
      {
        speaker: "Marcus",
        style: "Warm yet fierce, proud founder inspiring action",
        text: "That is why Roseram Spark starts at twenty-five dollars with the AI Starter OS and a seventy-five percent commission structure. Before you chase thousand-dollar deals, you build the bedrock: personal standards, razor-sharp thinking, and daily proof that you execute when nobody is clapping. Stop worshipping apps — start building the person who deserves the life you want!",
      },
    ],
    scenes: [
      {
        id: "sp-01-s1",
        startSec: 0,
        endSec: 22,
        beatLabel: "01 · The Hard Truth",
        layout: "title-kinetic",
        kicker: "Roseram Spark · Lesson 01 · Self-Development",
        headline: "Anyone can ship code. Few build the person worthy of income.",
        subheadline: "Tools became free. Character, discipline, and personal standards became priceless.",
        statValue: "IDENTITY FIRST",
        statLabel: "Your income never permanently outgrows your standards",
      },
      {
        id: "sp-01-s2",
        startSec: 22,
        endSec: 46,
        beatLabel: "02 · Hobbyist vs Operator",
        layout: "before-after",
        kicker: "Why Most Builders Stay Broke",
        headline: "Shiny-tool tourists vs disciplined business owners",
        subheadline: "The market pays reliability and conviction, not half-finished side projects.",
        beforeLabel: "Tool-Obsessed Tourist",
        beforeTitle: "Builds 12 apps, finishes zero offers, hides behind perfectionism",
        beforePoints: [
          "Blames algorithms and saturation instead of daily discipline",
          "Waits to feel confident before taking visible commercial action",
        ],
        afterLabel: "Roseram Spark Operator",
        afterTitle: "Builds personal standards first, then ships focused value daily",
        afterPoints: [
          "Keeps promises to self — 90-minute creation block every morning",
          "Treats online income as a craft earned through real human value",
        ],
      },
      {
        id: "sp-01-s3",
        startSec: 46,
        endSec: 72,
        beatLabel: "03 · Foundation Stack",
        layout: "layer-stack",
        kicker: "The Spark Personal Operating System",
        headline: "Three pillars of a person the market trusts with money",
        subheadline: "Master these at $25 so you can command $3,000 later.",
        layers: [
          {
            badge: "01 · SELF",
            title: "Unbreakable Self-Respect",
            role: "Do what you said you would do long after the hype fades",
            example: "Zero missed publishing or outreach blocks for 30 days",
          },
          {
            badge: "02 · SIGNAL",
            title: "Clear Communication of Value",
            role: "Translate complex AI into plain outcomes humans actually want",
            example: "One crisp transformation statement anyone understands in 5 seconds",
          },
          {
            badge: "03 · COURAGE",
            title: "Willingness to Make an Offer",
            role: "Put your link and recommendation in public without apologizing",
            example: "Earn your first $18.75 Spark commission and prove the engine works",
          },
        ],
      },
      {
        id: "sp-01-s4",
        startSec: 72,
        endSec: 94,
        beatLabel: "04 · Standard Drill",
        layout: "workspace-prompt",
        kicker: "Inside Roseram Spark OS",
        headline: "Audit the habits sabotaging your business",
        subheadline: "Remove friction before adding more software.",
        workspaceMode: "Plan",
        promptText:
          "Audit my daily schedule and identify every distraction keeping me from becoming someone worthy of a real online business. Build a strict 90-day Builder Standard.",
        outputTitle: "Your 90-Day Builder Standard",
        outputItems: [
          "Non-Negotiable: 90 minutes of deep creation before opening social feeds",
          "Commercial Rule: Ship 1 valuable piece & 1 clear invitation daily",
          "Scorecard: Measure promises kept, not hours spent tweaking logos",
        ],
      },
      {
        id: "sp-01-s5",
        startSec: 94,
        endSec: 112,
        beatLabel: "05 · Your Standard",
        layout: "practice-challenge",
        kicker: "Spark Action Challenge",
        headline: "Write your non-negotiable Builder Standard today",
        subheadline: "Earn the right to run a real business before asking the internet to pay you.",
        templateText:
          "3 Distractions Cut · 1 Daily 90-Min Creation Block · 1 Public Offer Every Week.",
        challengePrompt:
          "Act as a blunt executive mentor. Audit my current daily schedule [schedule] and build a strict 90-day personal standard.",
      },
    ],
  }),

  buildEpisode({
    id: "spark-writing-value-that-moves-money",
    number: 2,
    tierId: "spark",
    tierName: "Roseram Spark",
    tierLevel: "Basic level · $25",
    title: "Writing Value That Moves Money: Clear Thinking Beats Clever Prompts",
    hook: "People do not buy AI features. They buy a sharper, wealthier, freer version of themselves.",
    summary:
      "Master persuasive, human-first writing inside Roseram Spark so every post, email, and landing page communicates undeniable value instead of hollow tech jargon.",
    coreTruth:
      "Confused minds never pull out a credit card. Clarity is the highest-paid writing skill on earth.",
    actionDrill:
      "Rewrite one boring product description into three razor-sharp lines: the real cost of staying stuck, the clear transformation, and the simple next step.",
    prompt:
      "Rewrite my offer copy [copy] using crisp, high-conviction human language. Cut every tech buzzword and focus squarely on the real-life outcome, cost of inaction, and one undeniable next step.",
    themeId: "spark-navy",
    durationSec: 75,
    dialogue: [
      {
        speaker: "Devon",
        style: "Fired-up, teasing, rapid-fire co-host calling out weak copywriting",
        text: "Marcus, I read twenty AI launch pages yesterday and I swear every single one of them sounded like a sleepy toaster wrote it! <laugh> 'Unlock synergistic workflow optimization!' Nobody wakes up at six AM craving workflow synergy!",
      },
      {
        speaker: "Marcus",
        style: "Booming, enthusiastic, razor-sharp sales teacher",
        text: "<laugh> THANK YOU! People wake up wanting freedom, status, time with their family, and an online income they actually control! That is why Roseram Spark puts writing and communication at the absolute center of your foundation!",
      },
      {
        speaker: "Devon",
        style: "Focused, energetic strategist breaking down the formula",
        text: "And here is the secret: writing well is really just THINKING clearly! If you cannot explain in three plain sentences why an education product or an AI system changes someone's life, |right| you do not have a marketing problem — you have a clarity problem!",
      },
      {
        speaker: "Marcus",
        style: "Passionate, commanding, high-conviction delivery",
        text: "Use the three-beat Spark Value Frame every single time you open your mouth or type a word. Beat one: name the painful reality they are sick of tolerating. Beat two: paint the concrete standard they step into. Beat three: show the exact bridge — zero fluff, zero begging! <breath> When your writing hits like a lightning bolt of truth, selling stops feeling pushy and starts feeling like leadership!",
      },
      {
        speaker: "Devon",
        style: "Upbeat, motivating closer",
        text: "Master that three-beat frame right now inside Roseram Spark. Because the person who can put real human value into unmistakable words will NEVER starve on the internet!",
      },
    ],
    scenes: [
      {
        id: "sp-02-s1",
        startSec: 0,
        endSec: 22,
        beatLabel: "01 · Clarity Wins",
        layout: "title-kinetic",
        kicker: "Roseram Spark · Lesson 02 · Value Communication",
        headline: "Clear thinking moves money. Tech jargon kills sales.",
        subheadline: "Speak to human freedom, competence, and results — never empty feature lists.",
        statValue: "3 BEATS",
        statLabel: "Painful Reality · Elevated Standard · Clear Bridge",
      },
      {
        id: "sp-02-s2",
        startSec: 22,
        endSec: 46,
        beatLabel: "02 · Feature vs Value",
        layout: "before-after",
        kicker: "Upgrading Your Message",
        headline: "Stop sounding like a brochure. Sound like a leader.",
        subheadline: "Buyers invest when they feel deeply understood.",
        beforeLabel: "Generic AI Brochure",
        beforeTitle: "“Leverage cutting-edge AI modules for next-gen productivity!”",
        beforePoints: [
          "Zero emotional pull, zero specificity, scrolled past in 0.4 seconds",
          "Sounds identical to ten thousand forgettable templates",
        ],
        afterLabel: "High-Conviction Value Frame",
        afterTitle: "“Stop dabbling in apps. Build the skills & offers that earn real commissions.”",
        afterPoints: [
          "Calls out the exact frustration your buyer felt this morning",
          "Makes the next step feel obvious, grounded, and urgent",
        ],
      },
      {
        id: "sp-02-s3",
        startSec: 46,
        endSec: 70,
        beatLabel: "03 · Writing Stack",
        layout: "checklist-steps",
        kicker: "The Spark 3-Beat Value Frame",
        headline: "How to write copy that earns attention and trust",
        subheadline: "Works across posts, videos, emails, and partner pages.",
        steps: [
          {
            step: "01",
            title: "Name the hidden cost of staying where they are",
            detail: "Wasted months consuming free tips without earning a single dollar online.",
          },
          {
            step: "02",
            title: "Articulate the upgraded identity & capability",
            detail: "Clear thinking, structured AI leverage, and a real commercial offer.",
          },
          {
            step: "03",
            title: "Extend one bold, unmistakable invitation",
            detail: "Direct them cleanly to Spark ($25) with zero apology or clutter.",
          },
        ],
      },
      {
        id: "sp-02-s4",
        startSec: 70,
        endSec: 90,
        beatLabel: "04 · Copy Rewrite",
        layout: "workspace-prompt",
        kicker: "Roseram Spark Writing Desk",
        headline: "Strip out weak buzzwords in 30 seconds",
        subheadline: "Turn abstract ideas into punchy commercial proof.",
        workspaceMode: "Build",
        promptText:
          "Rewrite my offer copy using crisp, high-conviction human language. Cut every buzzword and focus on real-life outcome, cost of inaction, and one clear next step.",
        outputTitle: "High-Conviction Rewrite Output",
        outputItems: [
          "Hook: Kills passive scrolling with an undeniable personal truth",
          "Body: Connects AI foundations directly to earning online income",
          "CTA: Clean invitation to start with Roseram Spark ($25 one-time)",
        ],
      },
      {
        id: "sp-02-s5",
        startSec: 90,
        endSec: 108,
        beatLabel: "05 · Your Rewrite",
        layout: "practice-challenge",
        kicker: "Spark Writing Drill",
        headline: "Write one 3-beat value statement right now",
        subheadline: "Read it out loud — if it sounds robotic, cut it in half.",
        templateText:
          "Line 1: Cost of Inaction · Line 2: Real Transformation · Line 3: Direct Next Step.",
        challengePrompt:
          "Rewrite my offer copy [copy] using crisp, high-conviction human language.",
      },
    ],
  }),

  buildEpisode({
    id: "spark-first-online-commission",
    number: 3,
    tierId: "spark",
    tierName: "Roseram Spark",
    tierLevel: "Basic level · $25",
    title: "Your First Online Commission: Turning $25 Spark Into Unstoppable Proof",
    hook: "The first $18.75 you earn on the internet rewires your brain forever.",
    summary:
      "Break through the psychological $0 barrier by understanding 75% eligible net commission economics and turning your first Spark sale into the momentum that unlocks higher tiers.",
    coreTruth:
      "Your first online dollar isn't about buying a yacht — it is proof that you can create income on command.",
    actionDrill:
      "Map your first 10 real conversations or content touchpoints introducing Roseram Spark, track every response, and celebrate closing your first $18.75 commission.",
    prompt:
      "Build a 7-day action sprint to earn my first 5 honest commissions recommending Roseram Spark ($25, $18.75 eligible net commission). Include daily outreach, content topics, and transparent disclosure.",
    themeId: "spark-navy",
    durationSec: 3680,
    dialogue: [
      {
        speaker: "Marcus",
        style: "Electrifying, enthusiastic founder celebrating the breakthrough moment",
        text: "Listen to me! Do you remember the very first dollar you EVER earned on the internet? <breath> Because I swear to you, that first eighteen dollars and seventy-five cents from a Roseram Spark commission hits harder than a ten-thousand-dollar paycheck from a boss!",
      },
      {
        speaker: "Devon",
        style: "Pumped, energetic co-host agreeing passionately",
        text: "|yeah| One hundred percent! People roll their eyes at twenty-five dollars because they are addicted to fantasy numbers! <laugh> Bro, you have made ZERO dollars online so far! Earning your first seventy-five percent commission breaks the spell inside your own head!",
      },
      {
        speaker: "Marcus",
        style: "Confident, punchy business mentor laying out the math",
        text: "Exactly! The second that first $18.75 hits, you stop wondering IF online business is real — you KNOW it is real! And look at the geometry of the Roseram Suite: Spark at $25 gets people off the sidelines with zero friction. When you actually help someone build their foundation, they naturally climb to Neural at $100, Agentic at $500, Hyper at $1,000, and Apex at $3,000!",
      },
      {
        speaker: "Devon",
        style: "Direct, no-nonsense closer giving actionable momentum",
        text: "You do not need a million followers to earn your first five Spark commissions this week. You need genuine enthusiasm, a clear message, an honest recommendation, and the guts to put your link in front of ten real people who are tired of spinning their wheels!",
      },
      {
        speaker: "Marcus",
        style: "Inspiring, bold sign-off for Track 1",
        text: "Break zero this week! Earn your proof, feel that momentum lock in, and then step straight into Track Two — Roseram Neural — where we turn that spark into a full-blown media engine!",
      },
    ],
    scenes: [
      {
        id: "sp-03-s1",
        startSec: 0,
        endSec: 20,
        beatLabel: "01 · Break Zero",
        layout: "title-kinetic",
        kicker: "Roseram Spark · Lesson 03 · First Commission",
        headline: "Your first $18.75 online rewires your entire belief system.",
        subheadline: "Stop daydreaming about $100k months before you prove you can close $25 with pride.",
        statValue: "75% COMM",
        statLabel: "$18.75 eligible net commission per $25 Spark sale",
      },
      {
        id: "sp-03-s2",
        startSec: 20,
        endSec: 46,
        beatLabel: "02 · Suite Ladder",
        layout: "metric-spotlight",
        kicker: "Why Spark Opens the Entire Ladder",
        headline: "Accessible entry fuels high-ticket trust",
        subheadline: "Every tier pays 75% eligible net commission as buyers ascend.",
        metrics: [
          { label: "Roseram Spark ($25)", value: "$18.75", note: "Low-friction entry · proves real online income", barPct: 25 },
          { label: "Roseram Neural ($100)", value: "$75.00", note: "Pro Content, SEO & Media Engine", barPct: 45 },
          { label: "Roseram Agentic ($500)", value: "$375.00", note: "Elite Builder & Coding Studio", barPct: 70 },
          { label: "Hyper & Apex ($1k–$3k)", value: "$750–$2,250", note: "High-ticket scale & leadership commissions", barPct: 100 },
        ],
      },
      {
        id: "sp-03-s3",
        startSec: 46,
        endSec: 70,
        beatLabel: "03 · 7-Day Sprint",
        layout: "checklist-steps",
        kicker: "Breaking the $0 Barrier",
        headline: "Three moves to close your first Spark commissions",
        subheadline: "Action cures doubt faster than another 40 hours of tutorials.",
        steps: [
          { step: "01", title: "Own your personal story & conviction", detail: "Share why self-development and AI literacy beat passive scrolling." },
          { step: "02", title: "Publish 5 sharp posts + 10 real conversations", detail: "Lead with real utility before ever dropping your verified partner link." },
          { step: "03", title: "Track proof & reinvest confidence upward", detail: "Once you prove $18.75 works, prepare to scale into Neural & Agentic." },
        ],
      },
      {
        id: "sp-03-s4",
        startSec: 70,
        endSec: 90,
        beatLabel: "04 · Sprint Plan",
        layout: "workspace-prompt",
        kicker: "Roseram Spark Launch Desk",
        headline: "Map your 7-day first-commission sprint",
        subheadline: "Concrete daily actions with zero spam and full transparency.",
        workspaceMode: "Plan",
        promptText:
          "Build a 7-day action sprint to earn my first 5 honest commissions recommending Roseram Spark ($25, $18.75 net commission). Include daily content topics and clear disclosure.",
        outputTitle: "7-Day Break-Zero Sprint",
        outputItems: [
          "Days 1–2: Publish your Builder Standard & value breakdown post",
          "Days 3–5: Share 3 practical AI wins + invite interested peers to Spark",
          "Days 6–7: Review clicks, refine hook, and log your first commission proof",
        ],
      },
      {
        id: "sp-03-s5",
        startSec: 90,
        endSec: 106,
        beatLabel: "05 · Ship Proof",
        layout: "practice-challenge",
        kicker: "Track 01 Capstone",
        headline: "Earn your first commission this week",
        subheadline: "Then step into Roseram Neural to engineer unstoppable attention.",
        templateText:
          "Goal: First 5 Spark Sales ($93.75) · Method: High-Signal Utility + Honest Recommendation.",
        challengePrompt:
          "Build a 7-day action sprint to earn my first 5 honest commissions recommending Roseram Spark.",
      },
    ],
  }),

  // =========================================================================
  // TRACK 02 — ROSERAM NEURAL ($100 · 75% = $75) — CREATE WITH DIRECTION
  // =========================================================================
  buildEpisode({
    id: "neural-personality-content-seo-engine",
    number: 4,
    tierId: "neural",
    tierName: "Roseram Neural",
    tierLevel: "Pro level · $100",
    title: "Stop Posting Forgettable Noise: Build a Personality-Driven Content & SEO Engine",
    hook: "Boring, safe, polite content dies on arrival. Conviction and search intent build empires.",
    summary:
      "Inside Roseram Neural, combine unmistakable human personality with evergreen SEO architecture so your ideas pull in high-intent buyers month after month.",
    coreTruth:
      "AI flooded the internet with polite gray sludge — which made bold, real human personality ten times more valuable.",
    actionDrill:
      "Pick 3 high-intent search questions your buyers type at midnight, and outline one loud, opinionated, genuinely useful cornerstone piece for each.",
    prompt:
      "Create a 30-day Roseram Neural Content & SEO plan around [niche]. Combine 5 evergreen search-intent pillar guides with 15 bold, personality-driven short videos that lead naturally to premium offers.",
    themeId: "neural-forest",
    durationSec: 75,
    dialogue: [
      {
        speaker: "Marcus",
        style: "High-energy, bold, almost defiant studio host firing up Track 2",
        text: "Welcome to Roseram Neural — Pro Content, SEO, and Media Engine! <breath> Let's bury one myth right now: posting generic AI carousels five times a day is NOT a media strategy — it is digital litter!",
      },
      {
        speaker: "Devon",
        style: "Laughing, sharp, unapologetic co-host",
        text: "<laugh> Oh, preach! People wonder why their posts get twelve likes from bots! Because they sound scared to offend anybody! In a world drowning in beige AI paragraphs, PERSONALITY and STRONG CONVICTION are your unfair advantage!",
      },
      {
        speaker: "Marcus",
        style: "Authoritative, energetic media architect",
        text: "Here is how Roseram Neural changes the game: we fuse TWO forces that almost nobody combines! Force one is raw, magnetic personality — real opinions, real stories, real standards that repel tire-kickers and magnetize serious buyers. Force two is disciplined SEO — answering the EXACT high-intent questions people search when they are ready to invest!",
      },
      {
        speaker: "Devon",
        style: "Excited strategist snapping together the flywheel",
        text: "|yeah| Think about that combo! Social content creates the spark of attention TODAY, while evergreen SEO articles and searchable videos work for you while you sleep for the next two years! Every single piece points with laser direction toward an offer worth buying!",
      },
      {
        speaker: "Marcus",
        style: "Commanding, inspiring closer",
        text: "Stop whispering in a noisy room. Speak with direction, build search assets that compound, and turn your ideas into a real media machine inside Roseram Neural!",
      },
    ],
    scenes: [
      {
        id: "ne-04-s1",
        startSec: 0,
        endSec: 22,
        beatLabel: "01 · Kill The Noise",
        layout: "title-kinetic",
        kicker: "Roseram Neural · Lesson 04 · Content & SEO",
        headline: "Boring AI filler dies. Personality plus SEO builds empires.",
        subheadline: "Combine unmistakable human conviction with evergreen search demand.",
        statValue: "2X ENGINE",
        statLabel: "Magnetic Personality + Evergreen Search Intent",
      },
      {
        id: "ne-04-s2",
        startSec: 22,
        endSec: 46,
        beatLabel: "02 · Noise vs Signal",
        layout: "before-after",
        kicker: "Why Most Creators Stay Invisible",
        headline: "Polite gray content vs category-of-one authority",
        subheadline: "If nobody disagrees with you, nobody remembers you.",
        beforeLabel: "Faceless AI Filler",
        beforeTitle: "“5 Tips to Boost Productivity With AI Today!”",
        beforePoints: [
          "Indistinguishable from 100,000 automated accounts",
          "Attracts passive freebie seekers who never buy anything",
        ],
        afterLabel: "Roseram Neural Media Engine",
        afterTitle: "Bold POV + deep search answers + clear product architecture",
        afterPoints: [
          "Repels excuses and attracts ambitious buyers ready to act",
          "Ranks in search & drives qualified traffic months after publishing",
        ],
      },
      {
        id: "ne-04-s3",
        startSec: 46,
        endSec: 72,
        beatLabel: "03 · Media Matrix",
        layout: "concept-diagram",
        kicker: "The Neural Distribution Triangle",
        headline: "Every piece of content has one clear job",
        subheadline: "Attention → Authority → Action.",
        nodes: [
          { tag: "01 · HOOK", title: "Personality & Conviction", detail: "Say the bold truth others tiptoe around to stop the scroll.", tone: "amber" },
          { tag: "02 · SEARCH", title: "Evergreen SEO Pillars", detail: "Capture buyers actively searching for real solutions & comparisons.", tone: "emerald" },
          { tag: "03 · BRIDGE", title: "Direct Product Path", detail: "Guide educated readers smoothly into Spark, Neural, or Agentic.", tone: "sky" },
        ],
      },
      {
        id: "ne-04-s4",
        startSec: 72,
        endSec: 94,
        beatLabel: "04 · SEO Blueprint",
        layout: "workspace-prompt",
        kicker: "Inside Roseram Neural Engine",
        headline: "Engineer your 30-day search & authority calendar",
        subheadline: "Publish less fluff, generate ten times more buyer intent.",
        workspaceMode: "Plan",
        promptText:
          "Create a 30-day Roseram Neural Content & SEO plan. Combine 5 evergreen buyer-intent search guides with 15 bold, personality-driven short videos.",
        outputTitle: "30-Day Neural Engine Spec",
        outputItems: [
          "5 Search Pillars: High-intent 'how-to' & honest comparison guides",
          "15 Bold Clips: Strong POV hooks challenging lazy online-business myths",
          "Conversion Bridge: Every asset routes to one clear Roseram tier offer",
        ],
      },
      {
        id: "ne-04-s5",
        startSec: 94,
        endSec: 112,
        beatLabel: "05 · Your Pillars",
        layout: "practice-challenge",
        kicker: "Neural Creation Drill",
        headline: "Lock in your first 3 buyer-intent pillar topics",
        subheadline: "Write with backbone — let your real voice lead every word.",
        templateText:
          "3 Buyer Search Queries · 3 Unapologetic Angles · 1 Clear Destination Link.",
        challengePrompt:
          "Create a 30-day Roseram Neural Content & SEO plan around [niche].",
      },
    ],
  }),

  buildEpisode({
    id: "neural-defending-premium-value",
    number: 5,
    tierId: "neural",
    tierName: "Roseram Neural",
    tierLevel: "Pro level · $100",
    title: "Defending Premium Value: Explaining Why Real Education Is Worth Its Price",
    hook: "If you secretly feel guilty about the price tag, your prospect can smell it in three seconds.",
    summary:
      "Learn how to articulate why a well-matched premium product beats scattered free YouTube chaos, and build unshakeable conviction when presenting $100 to $3,000 offers.",
    coreTruth:
      "Free information costs people years of their life. Structured education buys back time and compresses mastery.",
    actionDrill:
      "Write a crisp 60-second spoken explanation of why Roseram Neural ($100) saves someone months of trial-and-error, and record yourself delivering it with zero hesitation.",
    prompt:
      "Write a grounded, high-conviction value defense explaining why [Roseram product & price] is worth its one-time investment compared to months of fragmented free content. No hype — pure business logic.",
    themeId: "neural-forest",
    durationSec: 75,
    dialogue: [
      {
        speaker: "Devon",
        style: "Animated, playful, calling out a huge mental block",
        text: "Marcus, we have to talk about the apologetic seller! You know the type: <laugh> 'Hey guys, sorry to bother you, I know times are tough, it's $100, no pressure if you don't want it...' STOP IT! You just talked your own buyer OUT of changing their life!",
      },
      {
        speaker: "Marcus",
        style: "Deep, booming, fierce conviction",
        text: "OH, THAT DRIVES ME INSANE! Listen to me right now: if you genuinely believe a product solves a real problem, hiding the price or apologizing for it is COWARDICE! People drop $100 on a Friday dinner and three streaming subscriptions they don't even watch!",
      },
      {
        speaker: "Devon",
        style: "Sharp, logical, energetic explainer",
        text: "|right| And what do they say instead? 'Can't I just learn all this for free on YouTube?' <breath> SURE! Spend the next eighteen months piecing together contradictory ten-minute videos from broke influencers while your life stays in exact neutral!",
      },
      {
        speaker: "Marcus",
        style: "Commanding, persuasive high-ticket educator",
        text: "BOOM! That is how you explain premium value with total self-respect! People do NOT pay for raw information — information is free. People happily pay for STRUCTURE, DIRECTION, SPEED, and CONVICTION! When you match the right person to Roseram Neural at $100 — or Agentic at $500 — you are saving them a year of confusion!",
      },
      {
        speaker: "Devon",
        style: "Confident, inspiring close",
        text: "Stand tall behind the price. Explain the real cost of staying confused, show the exact system, and let serious buyers step up with pride!",
      },
    ],
    scenes: [
      {
        id: "ne-05-s1",
        startSec: 0,
        endSec: 22,
        beatLabel: "01 · Price Conviction",
        layout: "title-kinetic",
        kicker: "Roseram Neural · Lesson 05 · Value Articulation",
        headline: "Never apologize for a price tag that buys back someone's time.",
        subheadline: "Free information costs years of confusion. Structured mastery compresses results.",
        statValue: "TIME > FREE",
        statLabel: "Buyers pay for direction, curation, and speed",
      },
      {
        id: "ne-05-s2",
        startSec: 22,
        endSec: 46,
        beatLabel: "02 · Apology vs Pride",
        layout: "before-after",
        kicker: "Killing Price Guilt",
        headline: "Timid pitching destroys trust. Calm conviction creates buyers.",
        subheadline: "Your prospect borrows their certainty directly from yours.",
        beforeLabel: "Apologetic Pitch",
        beforeTitle: "“Sorry to promote this, I know $100 is a lot, no worries if not...”",
        beforePoints: [
          "Signals that even YOU don't believe the offer is worth its price",
          "Triggers instant doubt and awkward silence",
        ],
        afterLabel: "Grounded Value Conviction",
        afterTitle: "“$100 once replaces 12 months of scattered guesswork with a repeatable engine.”",
        afterPoints: [
          "Contrasts one-time investment against the real cost of staying stuck",
          "Attracts decisive adults who value execution over freebies",
        ],
      },
      {
        id: "ne-05-s3",
        startSec: 46,
        endSec: 70,
        beatLabel: "03 · Value Pillars",
        layout: "layer-stack",
        kicker: "What Premium Buyers Actually Pay For",
        headline: "Four things free YouTube playlists never deliver",
        subheadline: "Articulate these clearly and price objections evaporate.",
        layers: [
          { badge: "01 · ORDER", title: "Sequenced Architecture", role: "Exact step 1 → step 2 → step 3 with zero dead ends", example: "Spark → Neural → Agentic → Hyper → Apex ladder" },
          { badge: "02 · SPEED", title: "Compressed Learning Curve", role: "Turn 12 months of trial-and-error into focused weekly execution", example: "Ready-to-use frameworks & proven distribution specs" },
          { badge: "03 · MATCH", title: "Right-Fit Qualification", role: "Recommend the exact tier that fits their stage — zero hype", example: "Match beginners to Spark, content builders to Neural" },
        ],
      },
      {
        id: "ne-05-s4",
        startSec: 70,
        endSec: 92,
        beatLabel: "04 · Objection Script",
        layout: "workspace-prompt",
        kicker: "Roseram Neural Messaging Lab",
        headline: "Craft your unapologetic value explanation",
        subheadline: "Pure business logic — zero manipulation, zero begging.",
        workspaceMode: "Build",
        promptText:
          "Write a grounded, high-conviction value defense explaining why Roseram Neural ($100 one-time) beats months of fragmented free tips. Use pure business logic.",
        outputTitle: "Premium Value Frame",
        outputItems: [
          "Contrast: 100 hours lost to scattered tutorials vs 1 structured media engine",
          "Math: Two Neural sales ($150 in 75% commissions) exceed the $100 cost",
          "Posture: Calm, direct, zero discount-begging",
        ],
      },
      {
        id: "ne-05-s5",
        startSec: 92,
        endSec: 110,
        beatLabel: "05 · Record It",
        layout: "practice-challenge",
        kicker: "Voice Conviction Drill",
        headline: "Deliver a 60-second value defense out loud",
        subheadline: "Watch your tone — keep your voice steady, proud, and direct.",
        templateText:
          "Cost of Free Chaos · What the System Delivers · Exact One-Time Price · Clear Next Step.",
        challengePrompt:
          "Write a grounded, high-conviction value defense explaining why [product] is worth its price.",
      },
    ],
  }),

  buildEpisode({
    id: "neural-repeatable-75-commissions",
    number: 6,
    tierId: "neural",
    tierName: "Roseram Neural",
    tierLevel: "Pro level · $100",
    title: "Own Your Distribution: Turning Attention Into Repeatable $75 Commissions",
    hook: "Viral spikes are fun for screenshots. Repeatable distribution systems pay your bills every month.",
    summary:
      "Build a predictable audience-to-offer pipeline inside Roseram Neural that captures attention, nurtures trust, and converts $75 eligible net commissions like clockwork.",
    coreTruth:
      "Renting attention from social feeds is fragile. Owning a search + email + content system gives you sovereignty.",
    actionDrill:
      "Sketch your 3-stage distribution loop (Discovery → Weekly Proof Note → Direct Product Invitation) and commit to running it for 12 consecutive weeks.",
    prompt:
      "Design a repeatable weekly distribution system for Roseram Neural ($100, $75 net commission). Include 1 search pillar, 3 short-form clips, 1 owned newsletter issue, and conversion tracking.",
    themeId: "neural-forest",
    durationSec: 3720,
    dialogue: [
      {
        speaker: "Marcus",
        style: "Energetic, strategic founder breaking down real business durability",
        text: "You know what kills ninety percent of online hustlers? They live and die by whether ONE random post goes viral on Tuesday! <breath> That is not a business — that is a slot machine!",
      },
      {
        speaker: "Devon",
        style: "Punchy, enthusiastic co-host loving the systems angle",
        text: "|yeah| Facts! A real business runs on REPEATABLE DISTRIBUTION! Inside Roseram Neural, one sale earns you seventy-five dollars in eligible net commission. Close just two Neural sales a day and you are looking at over four thousand five hundred dollars a month — from ONE hundred-dollar product!",
      },
      {
        speaker: "Marcus",
        style: "Bold, crystal-clear teacher laying out the exact pipeline",
        text: "And how do you make two sales a day predictable instead of lucky? Three connected gears! Gear one: weekly searchable content that brings fresh eyeballs every day. Gear two: an owned email list or community where people hear your unfiltered voice every week. Gear three: clear, consistent invitations to the exact Roseram tier that solves their bottleneck!",
      },
      {
        speaker: "Devon",
        style: "High-energy motivator pushing consistency",
        text: "<laugh> It is not sexy for the first fourteen days, and that is WHY it works! Because all the impatient amateurs quit on day ten while your distribution flywheel starts spinning faster every single week!",
      },
      {
        speaker: "Marcus",
        style: "Strong, decisive transition into Track 3",
        text: "Build the media engine once, feed it relentlessly, bank those $75 commissions — and get ready for Track Three, Roseram Agentic, where we jump to $500 offers and $375 commissions!",
      },
    ],
    scenes: [
      {
        id: "ne-06-s1",
        startSec: 0,
        endSec: 20,
        beatLabel: "01 · Own Distribution",
        layout: "title-kinetic",
        kicker: "Roseram Neural · Lesson 06 · Audience Flywheel",
        headline: "Viral luck fades. Repeatable distribution pays every week.",
        subheadline: "Turn daily attention into predictable $75 Neural commissions.",
        statValue: "$75 / SALE",
        statLabel: "2 Neural sales/day = $4,500/mo eligible commission potential",
      },
      {
        id: "ne-06-s2",
        startSec: 20,
        endSec: 46,
        beatLabel: "02 · The 3 Gears",
        layout: "layer-stack",
        kicker: "Predictable Media Machine",
        headline: "Three gears that turn strangers into high-trust buyers",
        subheadline: "Run this exact loop every single week for 12 weeks.",
        layers: [
          { badge: "GEAR 01", title: "Search & Short-Form Discovery", role: "Pull fresh prospects daily via SEO pillars + high-energy clips", example: "1 SEO guide + 3 punchy videos every week" },
          { badge: "GEAR 02", title: "Owned Audience Relationship", role: "Move attention off rented algorithms into your weekly letter", example: "1 unfiltered weekly breakdown with real proof" },
          { badge: "GEAR 03", title: "Direct Product Invitation", role: "Point every lesson cleanly to your verified Roseram product link", example: "Spark ($18.75) → Neural ($75) → Agentic ($375)" },
        ],
      },
      {
        id: "ne-06-s3",
        startSec: 46,
        endSec: 70,
        beatLabel: "03 · Volume Math",
        layout: "metric-spotlight",
        kicker: "Neural Commission Economics",
        headline: "Small consistent daily conversions compound fast",
        subheadline: "Based on 75% eligible net commission ($75 per $100 Neural sale).",
        metrics: [
          { label: "5 Neural Sales / Month", value: "$375/mo", note: "First steady proof of your media flywheel", barPct: 25 },
          { label: "20 Neural Sales / Month", value: "$1,500/mo", note: "Less than 1 sale per day from search + content", barPct: 55 },
          { label: "60 Neural Sales / Month", value: "$4,500/mo", note: "2 sales/day via repeatable owned distribution", barPct: 95 },
        ],
      },
      {
        id: "ne-06-s4",
        startSec: 70,
        endSec: 90,
        beatLabel: "04 · Weekly Spec",
        layout: "workspace-prompt",
        kicker: "Roseram Neural Operating Cadence",
        headline: "Lock in your weekly distribution machine",
        subheadline: "Zero guesswork — execute the same high-leverage rhythm.",
        workspaceMode: "Plan",
        promptText:
          "Design a repeatable weekly distribution system for Roseram Neural ($100, $75 net commission). Include 1 search pillar, 3 short clips, and 1 owned weekly note.",
        outputTitle: "Weekly Distribution Cadence",
        outputItems: [
          "Monday: Publish 1 deep buyer-intent SEO article or video",
          "Tue–Thu: Cut 3 loud, high-conviction clips from that pillar",
          "Friday: Send 1 owned email with proof + direct Roseram Neural link",
        ],
      },
      {
        id: "ne-06-s5",
        startSec: 90,
        endSec: 106,
        beatLabel: "05 · 12-Week Vow",
        layout: "practice-challenge",
        kicker: "Track 02 Capstone",
        headline: "Commit to 12 unbroken weeks of distribution",
        subheadline: "Outlast every quitter and own your pipeline.",
        templateText:
          "1 Search Pillar + 3 Clips + 1 Owned Email · Every Week · 12 Weeks Straight.",
        challengePrompt:
          "Design a repeatable weekly distribution system for Roseram Neural.",
      },
    ],
  }),

  // =========================================================================
  // TRACK 03 — ROSERAM AGENTIC ($500 · 75% = $375) — BUILD WITH INTELLIGENCE
  // =========================================================================
  buildEpisode({
    id: "agentic-scoping-real-business-problems",
    number: 7,
    tierId: "agentic",
    tierName: "Roseram Agentic",
    tierLevel: "Elite level · $500",
    title: "Software Is Free, Solutions Are Priceless: Scoping What Businesses Pay $500+ For",
    hook: "Stop building cute toys nobody asked for. Start solving painful bottlenecks businesses gladly fund.",
    summary:
      "Step into Roseram Agentic — the Elite Builder & Coding Studio — by learning how to diagnose expensive business problems, scope lean working AI applications, and command real commercial fees.",
    coreTruth:
      "Businesses never pay for how many lines of code you wrote. They pay to eliminate costly pain and create revenue.",
    actionDrill:
      "Identify one specific business bottleneck costing a real company 5+ hours or $1,000+ a month, and write a 1-page Agentic Build Scope that solves it cleanly.",
    prompt:
      "Help me scope a lean working AI application for [business type] solving [expensive bottleneck]. Define exact user flow, measurable ROI, 7-day build boundary, and why it is worth $500+.",
    themeId: "agentic-burgundy",
    durationSec: 81,
    dialogue: [
      {
        speaker: "Marcus",
        style: "Bold, electrifying, authoritative elite-tier host",
        text: "Welcome to Track Three — Roseram Agentic, the Elite Builder and Coding Studio! Five hundred dollars one-time, three hundred and seventy-five dollars in eligible commission! <breath> Now hear this loud and clear: nobody cares about your clever code if it doesn't solve an expensive human problem!",
      },
      {
        speaker: "Devon",
        style: "Laughing, sharp, brutally honest builder",
        text: "<laugh> Oh man, I see developers make this mistake every single day! They spend three weeks perfecting dark mode animations on a to-do app nobody wants, while a local service business down the street is bleeding five thousand dollars a month from missed leads and would happily pay $500 TODAY for a clean AI booking intake tool!",
      },
      {
        speaker: "Marcus",
        style: "High-conviction, commanding business builder",
        text: "THAT is the line between a broke coder and an Elite Agentic Builder! Anyone can write software now. Elite builders diagnose PAIN first! Before you touch a single file, you ask three killer questions: Who is losing money or time right now? What is that headache costing them every month? And what is the leanest working AI system that fixes it this week?",
      },
      {
        speaker: "Devon",
        style: "Enthusiastic, tactical co-host",
        text: "|yeah| Once you scope around real ROI, the whole conversation flips! You aren't begging someone to buy a 'cool AI app' — you are handing them an asset that pays for itself in ten days!",
      },
      {
        speaker: "Marcus",
        style: "Strong, motivating closer",
        text: "Think like a problem-solver, build with intelligence inside Roseram Agentic, and watch your market value jump overnight!",
      },
    ],
    scenes: [
      {
        id: "ag-07-s1",
        startSec: 0,
        endSec: 22,
        beatLabel: "01 · Solutions Pay",
        layout: "title-kinetic",
        kicker: "Roseram Agentic · Lesson 07 · Problem Scoping",
        headline: "Code is cheap. Solving expensive business pain is priceless.",
        subheadline: "Scope lean working AI apps around measurable time and revenue impact.",
        statValue: "$500 TIER",
        statLabel: "$375 eligible net commission · Elite Builder Standard",
      },
      {
        id: "ag-07-s2",
        startSec: 22,
        endSec: 46,
        beatLabel: "02 · Toy vs Asset",
        layout: "before-after",
        kicker: "The Elite Builder Shift",
        headline: "Side-project tinkerer vs high-value AI architect",
        subheadline: "Always start from the balance sheet, never from a random prompt.",
        beforeLabel: "Broke Tinkerer",
        beforeTitle: "Builds random AI novelty apps & hopes someone pays",
        beforePoints: [
          "Brags about tech stack instead of measurable business outcomes",
          "Cannot justify a $500 price tag with straight-faced proof",
        ],
        afterLabel: "Roseram Agentic Builder",
        afterTitle: "Diagnoses a $2,000/mo leak & scopes a lean 7-day AI fix",
        afterPoints: [
          "Frames the build in dollars saved and hours recovered",
          "Commands $500+ decisions with calm commercial authority",
        ],
      },
      {
        id: "ag-07-s3",
        startSec: 46,
        endSec: 72,
        beatLabel: "03 · Scope Formula",
        layout: "checklist-steps",
        kicker: "3-Question Elite Scope",
        headline: "Validate commercial value before writing line one",
        subheadline: "Never spend a weekend coding something nobody will fund.",
        steps: [
          { step: "01", title: "Pinpoint the painful monthly leak", detail: "Missed inquiries, slow quoting, manual follow-ups, or messy onboarding." },
          { step: "02", title: "Quantify the dollar cost of inaction", detail: "If the problem costs $1,500+/mo, a $500 solution is a no-brainer." },
          { step: "03", title: "Lock a crisp 7-day working v1 boundary", detail: "Ship one complete working workflow — zero scope creep." },
        ],
      },
      {
        id: "ag-07-s4",
        startSec: 72,
        endSec: 94,
        beatLabel: "04 · Build Scope",
        layout: "workspace-prompt",
        kicker: "Roseram Agentic Studio",
        headline: "Generate a commercial-grade 1-page AI scope",
        subheadline: "Tie every screen directly to buyer ROI.",
        workspaceMode: "Plan",
        promptText:
          "Help me scope a lean working AI app solving an expensive business bottleneck. Define exact user flow, ROI math, and a tight 7-day build boundary.",
        outputTitle: "Commercial Agentic Scope",
        outputItems: [
          "Target Pain: Lost leads from 24-hour slow quote responses",
          "Working Build: Instant AI quote intake + automated summary",
          "ROI Frame: Recovers 2+ deals/mo — pays for itself in week one",
        ],
      },
      {
        id: "ag-07-s5",
        startSec: 94,
        endSec: 112,
        beatLabel: "05 · Scope One",
        layout: "practice-challenge",
        kicker: "Agentic Scoping Drill",
        headline: "Write one ROI-backed build scope today",
        subheadline: "Pick a real business problem you can demonstrate live.",
        templateText:
          "Business Type · Monthly Pain Cost · Lean Working AI Fix · Clear ROI Proof.",
        challengePrompt:
          "Help me scope a lean working AI application for [business type] solving [expensive bottleneck].",
      },
    ],
  }),

  buildEpisode({
    id: "agentic-demo-like-a-closer",
    number: 8,
    tierId: "agentic",
    tierName: "Roseram Agentic",
    tierLevel: "Elite level · $500",
    title: "Demo Like a Closer: Showing Working AI Systems That Sell Themselves",
    hook: "A 90-second live demonstration beats a 40-slide pitch deck every single day of the week.",
    summary:
      "Master the art of demonstrating working AI software and education platforms with energy, clarity, and proof-first posture so prospects ask how to buy instead of stalling.",
    coreTruth:
      "Showing real working proof kills skepticism faster than a thousand persuasive adjectives.",
    actionDrill:
      "Record a tight 90-second screen walkthrough showing one real problem going in and one finished, valuable output coming out — then open with the result in the first 5 seconds.",
    prompt:
      "Script a high-energy 90-second closer demo for [working AI build or Roseram Agentic]. Start with the finished outcome in second 1, show the live workflow, and end with a bold, zero-desperation close.",
    themeId: "agentic-burgundy",
    durationSec: 68,
    dialogue: [
      {
        speaker: "Devon",
        style: "High-energy, theatrical co-host mocking boring demos",
        text: "Want to watch a $500 deal die in real time? <laugh> Start your demo by saying, 'Um, okay, so first let me show you the login page and our settings menu...' BRO! Nobody is paying you to tour a settings menu!",
      },
      {
        speaker: "Marcus",
        style: "Booming, passionate, electric closer energy",
        text: "<laugh> START WITH THE FIREWORKS! In the very first FIVE seconds, show them the finished result that makes their jaw drop! Watch this input go in — BOOM — watch the live working output come out! That is how closers demo inside Roseram Agentic!",
      },
      {
        speaker: "Devon",
        style: "Sharp, enthusiastic tactical breakdown",
        text: "|yeah| Look at what happens psychologically when someone SEES real proof with their own eyes! All that internet skepticism — 'Is this hype? Does it actually work?' — vanishes on the spot! You don't have to beg, push, or twist arms when the demonstration does the heavy lifting!",
      },
      {
        speaker: "Marcus",
        style: "Confident, commanding mentor",
        text: "Follow the 3-Step Closer Demo every time: Five seconds of finished proof, sixty seconds showing how clean and repeatable the build is, and twenty-five seconds connecting it straight to THEIR business and income. Then STOP talking and give them the clear next step!",
      },
      {
        speaker: "Devon",
        style: "Fired-up closer",
        text: "Cut the boring tours! Show undeniable proof, bring real enthusiasm to the room, and let working systems close the sale for you!",
      },
    ],
    scenes: [
      {
        id: "ag-08-s1",
        startSec: 0,
        endSec: 22,
        beatLabel: "01 · Proof First",
        layout: "title-kinetic",
        kicker: "Roseram Agentic · Lesson 08 · Closer Demos",
        headline: "Show the jaw-dropping result in the first five seconds.",
        subheadline: "Working proof eliminates skepticism faster than any sales script.",
        statValue: "90 SECONDS",
        statLabel: "Tight live proof crushes 40-slide pitch decks",
      },
      {
        id: "ag-08-s2",
        startSec: 22,
        endSec: 46,
        beatLabel: "02 · Tour vs Close",
        layout: "before-after",
        kicker: "Why Demos Fail or Close",
        headline: "Feature tours put buyers to sleep. Outcome demos win.",
        subheadline: "Never walk through menus — walk through transformation.",
        beforeLabel: "Sleepy Software Tour",
        beforeTitle: "“Here is our dashboard, settings tab, and database schema...”",
        beforePoints: [
          "Loses the buyer's attention before minute one",
          "Forces you to chase follow-ups all week",
        ],
        afterLabel: "Agentic Closer Demo",
        afterTitle: "5s finished outcome → 60s live run → 25s clear invitation",
        afterPoints: [
          "Instantly proves capability and commercial competence",
          "Makes $500 feel like a bargain for what they just witnessed",
        ],
      },
      {
        id: "ag-08-s3",
        startSec: 46,
        endSec: 70,
        beatLabel: "03 · 90s Arc",
        layout: "concept-diagram",
        kicker: "The 90-Second Closer Architecture",
        headline: "Three beats that turn viewers into buyers",
        subheadline: "Energy + Proof + Calm Invitation.",
        nodes: [
          { tag: "0–5s", title: "Finished Payoff First", detail: "Show the live working end-result right out of the gate.", tone: "amber" },
          { tag: "5–65s", title: "Clean Live Execution", detail: "Demonstrate real input → real output with zero technical waffle.", tone: "sky" },
          { tag: "65–90s", title: "Direct Commercial Close", detail: "Tie the capability to their business & state the next step cleanly.", tone: "emerald" },
        ],
      },
      {
        id: "ag-08-s4",
        startSec: 70,
        endSec: 90,
        beatLabel: "04 · Demo Script",
        layout: "workspace-prompt",
        kicker: "Roseram Agentic Demo Lab",
        headline: "Script a razor-sharp 90-second proof walkthrough",
        subheadline: "Zero filler, maximum energy, instant clarity.",
        workspaceMode: "Build",
        promptText:
          "Script a high-energy 90-second closer demo for Roseram Agentic. Start with the finished outcome in second 1, show live workflow, and end with a zero-desperation close.",
        outputTitle: "90-Second Closer Script",
        outputItems: [
          "0:00–0:05: Show working AI app live in browser solving real client task",
          "0:05–1:05: Explain the exact scope & build logic in plain English",
          "1:05–1:30: Clear CTA to build with Roseram Agentic ($500 one-time)",
        ],
      },
      {
        id: "ag-08-s5",
        startSec: 90,
        endSec: 108,
        beatLabel: "05 · Film Proof",
        layout: "practice-challenge",
        kicker: "Closer Demo Challenge",
        headline: "Record one 90-second proof demo today",
        subheadline: "Bring genuine energy — if you sound bored, your viewer leaves.",
        templateText:
          "5s Payoff · 60s Live Proof · 25s Direct Invitation · Publish Publicly.",
        challengePrompt:
          "Script a high-energy 90-second closer demo for [working AI build or Roseram Agentic].",
      },
    ],
  }),

  buildEpisode({
    id: "agentic-375-commission-delivery-standard",
    number: 9,
    tierId: "agentic",
    tierName: "Roseram Agentic",
    tierLevel: "Elite level · $500",
    title: "The $375 Commission Standard: Delivery Craft That Turns One Buyer Into Five",
    hook: "Anyone can hustle a one-off sale. Character and delivery craft build a reputation that prints referrals.",
    summary:
      "Understand the unit power of $375 Agentic commissions and why relentless follow-through, honesty, and delivery excellence transform buyers into lifelong advocates.",
    coreTruth:
      "Your reputation is your highest-compounding asset on the internet. Protect it like your life depends on it.",
    actionDrill:
      "Create your 3-step Post-Purchase Excellence Ritual so every buyer or partner referral feels supported, clear on step one, and proud they trusted your recommendation.",
    prompt:
      "Create a 3-step Post-Purchase Excellence & Onboarding Checklist for buyers entering Roseram Agentic ($500) so they get a fast win in 48 hours and naturally share referrals.",
    themeId: "agentic-burgundy",
    durationSec: 3740,
    dialogue: [
      {
        speaker: "Marcus",
        style: "Passionate, grounded, high-integrity founder",
        text: "Let's do some real math right here! One single Roseram Agentic sale pays three hundred and seventy-five dollars in eligible net commission! <breath> Ten sales a month is three thousand seven hundred and fifty dollars! Now ask yourself: how do you become the person people TRUST at five hundred dollars and refer to their friends?",
      },
      {
        speaker: "Devon",
        style: "Energetic, authentic co-host hammering integrity",
        text: "|right| NOT by acting like a sleazy hyped-up cartoon who disappears the second the payment clears! <laugh> The internet has a long memory, guys! You build $375-per-sale momentum by delivering SO cleanly that buyers feel like they stole value from you!",
      },
      {
        speaker: "Marcus",
        style: "Fierce, proud mentor teaching character",
        text: "YES! Anyone can chase a quick buck and burn their name to ashes in ninety days. Real builders play a ten-year game! When you recommend Roseram Agentic — or deliver a working AI solution — you verify every claim, you over-deliver on clarity, and you make sure the person gets a fast, tangible win in their first forty-eight hours!",
      },
      {
        speaker: "Devon",
        style: "Enthusiastic, visionary closer",
        text: "And guess what happens when a buyer gets a real win? They tell their business partner! They upgrade to Roseram Hyper at a thousand dollars! Your character turns one $375 commission into a compounding trust engine!",
      },
      {
        speaker: "Marcus",
        style: "Bold bridge into Track 4",
        text: "Guard your word, elevate your craft — and now let's step into Masters level with Track Four: Roseram Hyper!",
      },
    ],
    scenes: [
      {
        id: "ag-09-s1",
        startSec: 0,
        endSec: 20,
        beatLabel: "01 · Reputation Pays",
        layout: "title-kinetic",
        kicker: "Roseram Agentic · Lesson 09 · Delivery & Trust",
        headline: "One $375 sale is nice. A reputation that multiplies buyers is wealth.",
        subheadline: "Character and 48-hour buyer wins fuel organic referrals and upgrades.",
        statValue: "$375 / SALE",
        statLabel: "10 Agentic sales/mo = $3,750 eligible commission",
      },
      {
        id: "ag-09-s2",
        startSec: 20,
        endSec: 46,
        beatLabel: "02 · Delivery Stack",
        layout: "checklist-steps",
        kicker: "The 48-Hour Trust Ritual",
        headline: "How elite partners turn one buyer into five",
        subheadline: "Follow-through separates pros from short-term opportunists.",
        steps: [
          { step: "01", title: "Zero exaggerated promises up front", detail: "Buyers trust you more when you speak plainly about the work required." },
          { step: "02", title: "Fast 48-hour first win orientation", detail: "Point new members straight to their highest-leverage first action." },
          { step: "03", title: "Document real wins & invite upward", detail: "Real results naturally earn referrals and ascension into Hyper ($1,000)." },
        ],
      },
      {
        id: "ag-09-s3",
        startSec: 46,
        endSec: 70,
        beatLabel: "03 · Trust Math",
        layout: "metric-spotlight",
        kicker: "Agentic Commission Trajectory",
        headline: "Elite-tier commissions change your monthly economics fast",
        subheadline: "75% eligible net commission ($375 per $500 Agentic sale).",
        metrics: [
          { label: "4 Agentic Sales / Month", value: "$1,500/mo", note: "Just 1 qualified elite builder per week", barPct: 35 },
          { label: "10 Agentic Sales / Month", value: "$3,750/mo", note: "Meaningful independent income stream", barPct: 68 },
          { label: "20 Agentic Sales / Month", value: "$7,500/mo", note: "Powered by proof demos & organic referrals", barPct: 100 },
        ],
      },
      {
        id: "ag-09-s4",
        startSec: 70,
        endSec: 90,
        beatLabel: "04 · Ritual Spec",
        layout: "workspace-prompt",
        kicker: "Roseram Agentic Partner Desk",
        headline: "Build your 48-hour buyer success checklist",
        subheadline: "Make every buyer glad they said yes to you.",
        workspaceMode: "Plan",
        promptText:
          "Create a 3-step Post-Purchase Excellence Checklist for buyers entering Roseram Agentic ($500) so they get a fast win in 48 hours and share referrals.",
        outputTitle: "48-Hour Excellence Ritual",
        outputItems: [
          "Hour 1: Clear welcome note pointing to Lesson 07 Scoping Blueprint",
          "Hour 24: Check-in prompt helping them pick 1 real business problem",
          "Hour 48: Celebrate first working prototype & reinforce long-term trust",
        ],
      },
      {
        id: "ag-09-s5",
        startSec: 90,
        endSec: 106,
        beatLabel: "05 · Play Long",
        layout: "practice-challenge",
        kicker: "Track 03 Capstone",
        headline: "Build a name people proudly recommend",
        subheadline: "Next up: Masters-level high-ticket scale in Roseram Hyper.",
        templateText:
          "Honest Promise + Fast 48-Hour Win + Relentless Character = Compounding Referrals.",
        challengePrompt:
          "Create a 3-step Post-Purchase Excellence Checklist for Roseram Agentic buyers.",
      },
    ],
  }),

  // =========================================================================
  // TRACK 04 — ROSERAM HYPER ($1,000 · 75% = $750) — SCALE WITH INTENTION
  // =========================================================================
  buildEpisode({
    id: "hyper-high-ticket-thermostat",
    number: 10,
    tierId: "hyper",
    tierName: "Roseram Hyper",
    tierLevel: "Masters level · $1,000",
    title: "The High-Ticket Thermostat: Becoming Someone Who Closes $1,000 Without Flinching",
    hook: "You cannot sell a $1,000 offer with a $20 mindset. Upgrade the inner thermostat first.",
    summary:
      "Enter Masters-level Roseram Hyper by breaking scarcity conditioning, commanding calm authority around four-figure prices, and handling money objections like a seasoned closer.",
    coreTruth:
      "High-ticket selling is not louder persuasion — it is deeper personal certainty and zero neediness.",
    actionDrill:
      "Write down the top 3 price objections you fear hearing on a $1,000 offer, and script calm, respectful, zero-desperation responses grounded in ROI and personal readiness.",
    prompt:
      "Act as a world-class high-ticket sales coach. Help me reframe my own scarcity mindset around $1,000–$3,000 offers and write calm, non-pushy responses to the 3 toughest buyer objections.",
    themeId: "hyper-obsidian",
    durationSec: 90,
    dialogue: [
      {
        speaker: "Marcus",
        style: "Intense, magnetic, unapologetic high-ticket closer energy",
        text: "Welcome to Masters Level — Roseram Hyper! One thousand dollars one-time, seven hundred and fifty dollars in eligible commission! <breath> Now pause and be brutally honest with yourself: when you hear 'one thousand dollars,' does your chest tighten up? Because if YOU flinch at the number, your buyer will ALWAYS say no!",
      },
      {
        speaker: "Devon",
        style: "Fired-up, laughing, dropping hard psychological truth",
        text: "|yeah| <laugh> OH, THAT IS REAL! People try to memorize fancy objection scripts while their internal financial thermostat is still set to broke! Look — the second you get needy for the sale, you lose all leverage! High-ticket buyers can smell desperation from three zip codes away!",
      },
      {
        speaker: "Marcus",
        style: "Calm, booming, unshakeable executive conviction",
        text: "LISTEN TO THIS! High-ticket selling is NOT about pressuring someone who cannot afford groceries! It is about becoming a calm, grounded, high-standard operator who speaks to serious people as an EQUAL! When someone says, 'A thousand dollars is a lot,' a rookie panics and discounts. A Master smiles calmly and says, 'Compared to what? Compared to another year stuck in the exact same income ceiling?'",
      },
      {
        speaker: "Devon",
        style: "Energized, sharp closer reinforcing self-development",
        text: "Boom! That is why this entire curriculum comes back to self-development! Building a real online business at $750 per commission requires you to grow into a person who handles rejection without flinching, states the price clearly, and sleeps great whether they buy today or six months from now!",
      },
      {
        speaker: "Marcus",
        style: "Commanding, inspiring sign-off",
        text: "Raise your internal thermostat today. Stop shrinking to make small thinkers comfortable — step into Masters-level certainty with Roseram Hyper!",
      },
    ],
    scenes: [
      {
        id: "hy-10-s1",
        startSec: 0,
        endSec: 22,
        beatLabel: "01 · Thermostat",
        layout: "title-kinetic",
        kicker: "Roseram Hyper · Lesson 10 · High-Ticket Psychology",
        headline: "Never flinch when you state a four-figure price.",
        subheadline: "High-ticket closing is calm certainty and zero neediness — never loud begging.",
        statValue: "$750 / SALE",
        statLabel: "Roseram Hyper ($1,000) · 75% eligible net commission",
      },
      {
        id: "hy-10-s2",
        startSec: 22,
        endSec: 46,
        beatLabel: "02 · Rookie vs Master",
        layout: "before-after",
        kicker: "Internal Financial Thermostat",
        headline: "Neediness repels buyers. Sovereign posture closes them.",
        subheadline: "Speak to serious prospects as an equal, never a supplicant.",
        beforeLabel: "Scarcity-Mindset Seller",
        beforeTitle: "Rushes the price, over-explains, begs for a yes",
        beforePoints: [
          "Treats $1,000 like an apology instead of a transformation",
          "Takes every 'not right now' personally and quits",
        ],
        afterLabel: "Roseram Hyper Master",
        afterTitle: "States $1,000 cleanly, holds silence, qualifies fit calmly",
        afterPoints: [
          "Detached from desperation — focused solely on real buyer fit",
          "Frames investment against the real cost of staying stagnant",
        ],
      },
      {
        id: "hy-10-s3",
        startSec: 46,
        endSec: 72,
        beatLabel: "03 · Objection Frame",
        layout: "layer-stack",
        kicker: "Handling $1,000+ Conversations Calmly",
        headline: "Three principles of effortless high-ticket posture",
        subheadline: "No gimmicks — pure clarity and self-respect.",
        layers: [
          { badge: "01 · DETACH", title: "Zero Emotional Neediness", role: "You want the right fit, not a reluctant buyer", example: "“If now isn't the right season, start with Spark or Neural.”" },
          { badge: "02 · CONTRAST", title: "Anchor to the Real Cost", role: "Compare $1,000 once to 12 months of wasted ads & random tactics", example: "2 Hyper commissions ($1,500) already outperform the investment" },
          { badge: "03 · SILENCE", title: "Say the Price and Pause", role: "Let capable adults think without nervous rambling", example: "“Roseram Hyper is $1,000 one-time. Ready to scale with intention?”" },
        ],
      },
      {
        id: "hy-10-s4",
        startSec: 72,
        endSec: 94,
        beatLabel: "04 · Reframe Lab",
        layout: "workspace-prompt",
        kicker: "Roseram Hyper Closer Desk",
        headline: "Prepare calm answers to the top 3 money objections",
        subheadline: "Rehearse certainty before you ever enter the conversation.",
        workspaceMode: "Plan",
        promptText:
          "Help me upgrade my mindset around $1,000–$3,000 offers and write calm, non-pushy responses to the 3 toughest buyer objections.",
        outputTitle: "High-Ticket Conviction Playbook",
        outputItems: [
          "“It's expensive” → Compare against cost of staying at current ceiling",
          "“Need to think” → Clarify the exact missing piece of evidence calmly",
          "“Will it work?” → Point to personal execution standard + real system",
        ],
      },
      {
        id: "hy-10-s5",
        startSec: 94,
        endSec: 114,
        beatLabel: "05 · Raise Your Floor",
        layout: "practice-challenge",
        kicker: "Hyper Mindset Drill",
        headline: "Practice stating $1,000 and $3,000 out loud cleanly",
        subheadline: "No qualifiers, no nervous laugh — pure calm ownership.",
        templateText:
          "3 Objections Scripted · Zero Neediness · Calm Silence After Naming the Price.",
        challengePrompt:
          "Act as a high-ticket sales coach and script calm responses to the 3 toughest $1,000+ objections.",
      },
    ],
  }),

  buildEpisode({
    id: "hyper-qualified-demand-audience-matrix",
    number: 11,
    tierId: "hyper",
    tierName: "Roseram Hyper",
    tierLevel: "Masters level · $1,000",
    title: "Qualified Demand Over Vanity Followers: The Hyper Conversion Matrix",
    hook: "100 qualified buyers with real urgency will out-earn 100,000 broke spectators every time.",
    summary:
      "Master the Roseram Hyper Audience & Conversion Matrix so you stop chasing empty vanity views and architect intentional demand from people ready to invest.",
    coreTruth:
      "Attention without qualification is just entertainment. Qualified demand is a real business.",
    actionDrill:
      "Define your Ideal High-Ticket Buyer Profile (3 exact traits they have, 3 time-waster traits you filter out) and tailor your next 5 pieces of content strictly to them.",
    prompt:
      "Build a Roseram Hyper Audience & Conversion Matrix for $1,000+ offers. Define qualifying signals, content filters that repel freebie-hunters, and a 3-step conversion path.",
    themeId: "hyper-obsidian",
    durationSec: 65,
    dialogue: [
      {
        speaker: "Devon",
        style: "Fired-up, laughing, skewering vanity metrics",
        text: "Raise your hand if you've seen an account with two hundred thousand followers who still can't sell ten copies of a hundred-dollar course! <laugh> Why? Because they built an audience of bored entertainers, NOT qualified buyers!",
      },
      {
        speaker: "Marcus",
        style: "Sharp, booming, strategic Masters-level instructor",
        text: "YES! Stop worshipping view counts! Inside Roseram Hyper, we scale with INTENTION! I would rather have three hundred ambitious, decisive readers who read every word I write than three hundred thousand teenagers scrolling for memes!",
      },
      {
        speaker: "Devon",
        style: "Energetic, crystal-clear strategist",
        text: "|yeah| Look at the Hyper Audience Matrix: every hook, every case study, and every call-to-action acts as a FILTER! When you speak openly about personal responsibility, high standards, and real business math, the lazy crowd scrolls right past — and the buyers with credit cards lean all the way in!",
      },
      {
        speaker: "Marcus",
        style: "Commanding, precision-focused closer",
        text: "Think about the conversion math: just TEN qualified Hyper buyers a month is seven thousand five hundred dollars in eligible net commissions! You do NOT need a stadium full of strangers — you need a tight, high-conviction room of people who genuinely want to build a real life!",
      },
      {
        speaker: "Devon",
        style: "Pumped sign-off",
        text: "Quit chasing vanity volume! Filter ruthlessly for qualified demand and watch your conversion rate explode!",
      },
    ],
    scenes: [
      {
        id: "hy-11-s1",
        startSec: 0,
        endSec: 22,
        beatLabel: "01 · Quality > Volume",
        layout: "title-kinetic",
        kicker: "Roseram Hyper · Lesson 11 · Audience Matrix",
        headline: "100 qualified buyers crush 100,000 passive spectators.",
        subheadline: "Architect your message to filter in decision-makers and filter out noise.",
        statValue: "10 SALES",
        statLabel: "= $7,500/mo in Hyper commissions · zero viral circus needed",
      },
      {
        id: "hy-11-s2",
        startSec: 22,
        endSec: 46,
        beatLabel: "02 · Vanity vs Qualified",
        layout: "before-after",
        kicker: "Conversion Architecture",
        headline: "Entertainment reach vs intentional buyer demand",
        subheadline: "Optimize for buyer depth, never empty applause.",
        beforeLabel: "Vanity Volume Trap",
        beforeTitle: "Chases viral rage-bait & trendy sounds for 100k views",
        beforePoints: [
          "Attracts people who never invest in their own growth",
          "Exhausts your calendar replying to zero-intent DMs",
        ],
        afterLabel: "Hyper Conversion Matrix",
        afterTitle: "Sharp business depth that speaks directly to serious operators",
        afterPoints: [
          "Pre-qualifies ambition, standards, and budget before click one",
          "Converts cleanly at $500, $1,000, and $3,000 tiers",
        ],
      },
      {
        id: "hy-11-s3",
        startSec: 46,
        endSec: 70,
        beatLabel: "03 · Filter Matrix",
        layout: "concept-diagram",
        kicker: "The 3-Stage Qualification Funnel",
        headline: "Turn high-signal attention into decisive $1,000+ sales",
        subheadline: "Filter → Educate → Invite.",
        nodes: [
          { tag: "01 · FILTER", title: "Standards-First Hooks", detail: "Speak to builders ready for real ownership — repel shortcut seekers.", tone: "amber" },
          { tag: "02 · PROOF", title: "Deep Value Breakdowns", detail: "Demonstrate real unit economics, systems, and personal mastery.", tone: "sky" },
          { tag: "03 · CLOSE", title: "Clean Tier Match", detail: "Route ready operators straight to Roseram Hyper ($1,000).", tone: "emerald" },
        ],
      },
      {
        id: "hy-11-s4",
        startSec: 70,
        endSec: 90,
        beatLabel: "04 · Matrix Spec",
        layout: "workspace-prompt",
        kicker: "Roseram Hyper Strategy Room",
        headline: "Define your exact qualified buyer filter",
        subheadline: "Know exactly who you are speaking to — and who you are not.",
        workspaceMode: "Plan",
        promptText:
          "Build a Roseram Hyper Audience & Conversion Matrix for $1,000+ offers. Define qualifying signals, content filters, and a 3-step conversion path.",
        outputTitle: "Hyper Buyer Filter Spec",
        outputItems: [
          "Green Flags: Already building, values time over free hacks, decisive",
          "Red Flags: Blames algorithms, demands guarantees without effort",
          "Conversion Path: Deep proof video → Owned brief → Direct Hyper checkout",
        ],
      },
      {
        id: "hy-11-s5",
        startSec: 90,
        endSec: 108,
        beatLabel: "05 · Filter Now",
        layout: "practice-challenge",
        kicker: "Audience Qualification Drill",
        headline: "Write your 3 Green-Flag & 3 Red-Flag buyer traits",
        subheadline: "Speak strictly to the Green Flags in your next 5 posts.",
        templateText:
          "3 Green-Flag Buyer Traits · 3 Red-Flag Distractions · 5 Targeted Content Hooks.",
        challengePrompt:
          "Build a Roseram Hyper Audience & Conversion Matrix for $1,000+ offers.",
      },
    ],
  }),

  buildEpisode({
    id: "hyper-economics-responsible-automation",
    number: 12,
    tierId: "hyper",
    tierName: "Roseram Hyper",
    tierLevel: "Masters level · $1,000",
    title: "Economics of Intentional Scale: Automating $750 Commissions Without Losing Your Soul",
    hook: "Automate the repetitive plumbing. Never automate your integrity, judgment, or human voice.",
    summary:
      "Master real unit economics, customer acquisition math, and responsible AI automation so your business scales $750 Hyper commissions cleanly without turning into spam.",
    coreTruth:
      "Bad automation amplifies mediocrity at light speed. Responsible automation frees you to double down on craft and relationships.",
    actionDrill:
      "Split your weekly business tasks into two lists: Automate (scheduling, tagging, reporting) vs Protect as 100% Human (core voice, high-ticket conversations, strategic promises).",
    prompt:
      "Build a Roseram Hyper Unit Economics & Responsible Automation sheet for scaling $750 commissions. Include acquisition cost ceiling, margin targets, and strict human-in-the-loop guardrails.",
    themeId: "hyper-obsidian",
    durationSec: 3780,
    dialogue: [
      {
        speaker: "Marcus",
        style: "Commanding, intense business owner teaching real unit economics",
        text: "Here is where fake gurus get exposed and real Masters build generational cash flow: UNIT ECONOMICS and RESPONSIBLE AUTOMATION! <breath> You do not scale a chaotic mess — if you automate a broken message, you just embarrass yourself ten times faster!",
      },
      {
        speaker: "Devon",
        style: "Laughing, razor-sharp co-host",
        text: "<laugh> Oh man, we have all gotten those soulless robotic cold DMs! 'Hey FIRST_NAME, love your synergy!' Instant block! Responsible automation in Roseram Hyper means automating the BORING plumbing — analytics, scheduling, clean follow-up reminders — while keeping your VOICE and your JUDGMENT one hundred percent human!",
      },
      {
        speaker: "Marcus",
        style: "Confident, crisp numbers-first strategist",
        text: "|yeah| And look at the unit math when you earn seventy-five percent eligible net commissions! On Roseram Hyper, every single sale brings in $750. Know your exact conversion rate, set a strict acquisition ceiling if you ever test paid reach, and protect your brand equity like gold!",
      },
      {
        speaker: "Devon",
        style: "Enthusiastic, high-conviction closer",
        text: "When your economics are tight and your automation respects the buyer's intelligence, scaling stops feeling frantic! You work calmer, earn more per customer, and build a machine you are actually proud to put your name on!",
      },
      {
        speaker: "Marcus",
        style: "Epic handoff to Track 5 — Roseram Apex",
        text: "Master the economics of Hyper — and now step up to the summit: Track Five, Roseram Apex, Leadership and Super Intelligence!",
      },
    ],
    scenes: [
      {
        id: "hy-12-s1",
        startSec: 0,
        endSec: 20,
        beatLabel: "01 · Clean Scale",
        layout: "title-kinetic",
        kicker: "Roseram Hyper · Lesson 12 · Scale Economics",
        headline: "Automate the plumbing. Keep your voice and standards human.",
        subheadline: "Protect brand equity while compounding $750 commission unit economics.",
        statValue: "75% MARGIN",
        statLabel: "High-margin digital education gives massive scaling leverage",
      },
      {
        id: "hy-12-s2",
        startSec: 20,
        endSec: 46,
        beatLabel: "02 · Automate vs Own",
        layout: "before-after",
        kicker: "Responsible Automation Boundary",
        headline: "What to automate vs what to fiercely protect",
        subheadline: "Never let bots impersonate your judgment or spam prospects.",
        beforeLabel: "Reckless Bot Spam",
        beforeTitle: "Auto-DM blasts, fake comments, unverified AI auto-posting",
        beforePoints: [
          "Destroys trust & triggers account bans overnight",
          "Repels every high-ticket buyer worth working with",
        ],
        afterLabel: "Hyper Responsible Scale",
        afterTitle: "Automate tracking, scheduling & briefs — own your human voice",
        afterPoints: [
          "Saves 10+ hours/week without degrading craft or authenticity",
          "Keeps conversion rates high as traffic scales steadily",
        ],
      },
      {
        id: "hy-12-s3",
        startSec: 46,
        endSec: 70,
        beatLabel: "03 · Scale Math",
        layout: "metric-spotlight",
        kicker: "Hyper Monthly Economics",
        headline: "Intentional volume beats chaotic hustle",
        subheadline: "75% eligible net commission ($750 per $1,000 Hyper sale).",
        metrics: [
          { label: "4 Hyper Sales / Month", value: "$3,000/mo", note: "1 intentional qualified sale per week", barPct: 35 },
          { label: "10 Hyper Sales / Month", value: "$7,500/mo", note: "Clean system + high-conviction content", barPct: 65 },
          { label: "20 Hyper Sales / Month", value: "$15,000/mo", note: "Full Masters matrix + Spark/Neural ascension", barPct: 100 },
        ],
      },
      {
        id: "hy-12-s4",
        startSec: 70,
        endSec: 90,
        beatLabel: "04 · Economics Spec",
        layout: "workspace-prompt",
        kicker: "Roseram Hyper Control Room",
        headline: "Draft your unit economics & automation guardrails",
        subheadline: "Know your exact numbers before scaling traffic.",
        workspaceMode: "Plan",
        promptText:
          "Build a Roseram Hyper Unit Economics & Responsible Automation sheet for scaling $750 commissions with strict human-in-the-loop guardrails.",
        outputTitle: "Hyper Scale Guardrails",
        outputItems: [
          "Automate: Analytics rollups, verified link checks, content calendar prep",
          "Protect Human: Core voice, buyer Q&A, final publish sign-off",
          "Economics Rule: Never scale ad spend until organic funnel converts profitably",
        ],
      },
      {
        id: "hy-12-s5",
        startSec: 90,
        endSec: 108,
        beatLabel: "05 · Audit Tasks",
        layout: "practice-challenge",
        kicker: "Track 04 Capstone",
        headline: "Split your workflow: Automate vs 100% Human",
        subheadline: "Next: Leadership, sovereignty & $2,250 commissions in Roseram Apex.",
        templateText:
          "3 Plumbing Tasks Automated · 3 Human Standards Protected · Weekly Unit Audit.",
        challengePrompt:
          "Build a Roseram Hyper Unit Economics & Responsible Automation sheet.",
      },
    ],
  }),

  // =========================================================================
  // TRACK 05 — ROSERAM APEX ($3,000 · 75% = $2,250) — LEAD WITH DISTINCTION
  // =========================================================================
  buildEpisode({
    id: "apex-executive-presence-3000-conviction",
    number: 13,
    tierId: "apex",
    tierName: "Roseram Apex",
    tierLevel: "Leadership level · $3,000",
    title: "Executive Presence & Sovereignty: Leading Rooms That Invest $3,000 Without Flinching",
    hook: "Leaders do not buy from hype artists. They invest with peers who carry calm authority and clear governance.",
    summary:
      "Step into Roseram Apex — the $3,000 Leadership & Super Intelligence Suite — by developing executive communication, commanding presence, and the ability to articulate sophisticated transformation.",
    coreTruth:
      "At $3,000, buyers are not purchasing tricks — they are investing in leadership caliber, strategic clarity, and long-term advantage.",
    actionDrill:
      "Deliver a 2-minute Executive Brief explaining why AI strategy, governance, and operating systems matter more than random tools — zero slang, zero hype, pure poised authority.",
    prompt:
      "Write a crisp 2-minute Executive Brief introducing Roseram Apex ($3,000 Leadership & Super Intelligence Suite) to founders and decision-makers. Emphasize AI governance, portfolio leverage, and strategic clarity.",
    themeId: "apex-sovereign",
    durationSec: 84,
    dialogue: [
      {
        speaker: "Marcus",
        style: "Deep, commanding, regal, charismatic executive energy",
        text: "Welcome to the summit — Track Five, Roseram Apex! Leadership and Super Intelligence Suite! Three thousand dollars one-time, two thousand two hundred and fifty dollars in eligible net commission! <breath> Listen closely: the way you talk at $3,000 is a completely different universe from screaming for clicks on social media!",
      },
      {
        speaker: "Devon",
        style: "Sharp, energized, deeply respectful executive strategist",
        text: "|yeah| Tell them! Executives, founders, and serious operators are SICK of loud hype! They do NOT want another 'secret hack'! They want composure, strategic depth, AI governance, and a peer who can look them in the eye and articulate real long-term leverage!",
      },
      {
        speaker: "Marcus",
        style: "Bold, authoritative, high-status founder",
        text: "YES! Look at the personal growth journey we just walked together. Anyone can code an app. Only a tiny fraction of people develop the executive presence, discipline, and strategic clarity to lead a $3,000 conversation without blinking! When you articulate Roseram Apex cleanly — strategy, governance, portfolio operating systems — leaders don't haggle over pennies. They ask how fast they can begin!",
      },
      {
        speaker: "Devon",
        style: "Enthusiastic, high-conviction co-host",
        text: "<breath> And think about the economics of executive distinction: FOUR Apex sales in a month is NINE THOUSAND DOLLARS in eligible net commissions! Four serious leadership decisions — zero noisy circus!",
      },
      {
        speaker: "Marcus",
        style: "Inspiring, dignified closer",
        text: "Carry yourself like the leader you want to attract. Speak with distinction, cut the gimmicks, and command the Apex room!",
      },
    ],
    scenes: [
      {
        id: "ap-13-s1",
        startSec: 0,
        endSec: 22,
        beatLabel: "01 · Lead Rooms",
        layout: "title-kinetic",
        kicker: "Roseram Apex · Lesson 13 · Executive Presence",
        headline: "Leaders invest $3,000 with peers — never hype merchants.",
        subheadline: "Develop poised authority, strategic depth, and unmistakable executive clarity.",
        statValue: "$2,250 / SALE",
        statLabel: "Roseram Apex ($3,000) · 75% eligible net commission",
      },
      {
        id: "ap-13-s2",
        startSec: 22,
        endSec: 46,
        beatLabel: "02 · Hype vs Distinction",
        layout: "before-after",
        kicker: "Executive Communication Shift",
        headline: "Loud tricks repel leaders. Calm precision wins them.",
        subheadline: "At $3,000, your composure IS the product preview.",
        beforeLabel: "Internet Hype Tone",
        beforeTitle: "“INSANE AI SECRET!! ACT FAST BEFORE IT'S GONE!!”",
        beforePoints: [
          "Instantly disqualifies you with real founders & executives",
          "Signals insecurity rather than strategic competence",
        ],
        afterLabel: "Roseram Apex Distinction",
        afterTitle: "Composed strategic brief on AI governance, leverage & leadership",
        afterPoints: [
          "Commands peer-level respect from high-value decision-makers",
          "Makes $3,000 one-time an obvious executive education investment",
        ],
      },
      {
        id: "ap-13-s3",
        startSec: 46,
        endSec: 72,
        beatLabel: "03 · Apex Pillars",
        layout: "layer-stack",
        kicker: "What Executive Buyers Demand",
        headline: "Three pillars of $3,000 leadership positioning",
        subheadline: "Articulate sophistication with effortless simplicity.",
        layers: [
          { badge: "01 · POISE", title: "Calm Executive Presence", role: "Speak slower, cut filler, hold eye contact and clear boundaries", example: "Peer-to-peer dialogue — zero chasing or discounting" },
          { badge: "02 · STRATEGY", title: "AI Strategy & Governance", role: "Address durability, risk, data ownership, and long-term moat", example: "Decision frameworks that survive every model release cycle" },
          { badge: "03 · SYSTEMS", title: "Portfolio Operating Rhythm", role: "Show how multiple assets, offers & teams operate cohesively", example: "Full 5-tier Roseram Suite operating architecture" },
        ],
      },
      {
        id: "ap-13-s4",
        startSec: 72,
        endSec: 94,
        beatLabel: "04 · Executive Brief",
        layout: "workspace-prompt",
        kicker: "Roseram Apex Briefing Room",
        headline: "Draft your 2-minute Executive Value Brief",
        subheadline: "Zero hype — pure strategic conviction for serious leaders.",
        workspaceMode: "Build",
        promptText:
          "Write a crisp 2-minute Executive Brief introducing Roseram Apex ($3,000 Leadership & Super Intelligence Suite) to founders and decision-makers.",
        outputTitle: "Executive Briefing Outline",
        outputItems: [
          "Opening: Why scattered AI adoption fails without leadership governance",
          "Core Value: Portfolio operating systems & strategic intelligence mastery",
          "Invitation: Roseram Apex ($3,000 one-time) for committed leaders",
        ],
      },
      {
        id: "ap-13-s5",
        startSec: 94,
        endSec: 114,
        beatLabel: "05 · Command Room",
        layout: "practice-challenge",
        kicker: "Apex Presence Drill",
        headline: "Record a 2-minute Executive Brief with poised authority",
        subheadline: "No slang, no rushed cadence — speak like an owner.",
        templateText:
          "Strategic Context · Governance Standard · Portfolio Outcome · Calm Invitation.",
        challengePrompt:
          "Write a crisp 2-minute Executive Brief introducing Roseram Apex ($3,000).",
      },
    ],
  }),

  buildEpisode({
    id: "apex-portfolio-operating-systems-governance",
    number: 14,
    tierId: "apex",
    tierName: "Roseram Apex",
    tierLevel: "Leadership level · $3,000",
    title: "Super Intelligence Architecture: AI Strategy, Governance & Portfolio Operating Systems",
    hook: "Freelancers chase the next gig. Sovereign leaders build durable portfolio operating systems.",
    summary:
      "Elevate from single-project operator to portfolio architect — aligning content, software builds, high-ticket education, governance rules, and resilient revenue streams into one system.",
    coreTruth:
      "Models will change every six months. Your operating system, governance standards, and owned audience are permanent.",
    actionDrill:
      "Map your 1-page Portfolio Operating System linking your Audience Engine (Neural), Working Assets (Agentic), Conversion Matrix (Hyper), and Governance Rules (Apex).",
    prompt:
      "Architect a 1-page Portfolio Operating System for my online business using the Roseram 5-tier model. Include weekly governance checks, risk boundaries, and compounding asset allocation.",
    themeId: "apex-sovereign",
    durationSec: 73,
    dialogue: [
      {
        speaker: "Devon",
        style: "Energized, deeply strategic co-host breaking down big-picture mastery",
        text: "Marcus, every six weeks a brand-new AI model drops and the entire internet loses its mind! <laugh> People tear down their whole business twice a quarter chasing shiny press releases!",
      },
      {
        speaker: "Marcus",
        style: "Commanding, steady, visionary architect",
        text: "Because they have TOOLS, not an OPERATING SYSTEM! Inside Roseram Apex, you stop reacting to every headline and start running a PORTFOLIO! Models are interchangeable engines — your strategy, your governance, your customer trust, and your multi-tier offer ladder are the durable chassis!",
      },
      {
        speaker: "Devon",
        style: "Excited, crystal-clear systems thinker",
        text: "|yeah| Look how every single piece of the Roseram Suite snaps together like Swiss watchmaking! Spark builds the person and writing foundation. Neural builds owned search and media distribution. Agentic builds working software solutions. Hyper builds qualified scale. And Apex governs the ENTIRE portfolio!",
      },
      {
        speaker: "Marcus",
        style: "Passionate, authoritative leadership voice",
        text: "<breath> Governance isn't boring corporate paperwork — governance is what keeps your business profitable, compliant, ethical, and unshakeable when competitors flame out! You inspect real numbers every Friday, protect customer truth, and compound real equity every single quarter!",
      },
      {
        speaker: "Devon",
        style: "Fired-up closer leading into the grand finale",
        text: "Stop thinking like a gig worker! Design your portfolio operating system today and get ready for our grand finale in Lesson Fifteen!",
      },
    ],
    scenes: [
      {
        id: "ap-14-s1",
        startSec: 0,
        endSec: 22,
        beatLabel: "01 · Own The System",
        layout: "title-kinetic",
        kicker: "Roseram Apex · Lesson 14 · Portfolio OS",
        headline: "Models change every quarter. Portfolio systems compound for years.",
        subheadline: "Unite AI strategy, governance, and multi-tier offers under one executive roof.",
        statValue: "5-TIER OS",
        statLabel: "Spark → Neural → Agentic → Hyper → Apex",
      },
      {
        id: "ap-14-s2",
        startSec: 22,
        endSec: 46,
        beatLabel: "02 · Full Portfolio",
        layout: "layer-stack",
        kicker: "The Complete Roseram Suite Architecture",
        headline: "How all five tiers reinforce one durable business",
        subheadline: "Every layer feeds trust and momentum into the next.",
        layers: [
          { badge: "SPARK + NEURAL", title: "Foundation & Distribution ($25–$100)", role: "Self-development, sharp writing, evergreen SEO & media reach", example: "Attracts & educates new builders every single day" },
          { badge: "AGENTIC + HYPER", title: "Working Solutions & Scale ($500–$1,000)", role: "Commercial AI builds, closer demos & qualified conversion matrix", example: "Drives $375–$750 commissions from proven value" },
          { badge: "APEX", title: "Executive Governance ($3,000)", role: "AI strategy, portfolio controls, risk discipline & sovereign leadership", example: "Commands $2,250 commissions & multi-year durability" },
        ],
      },
      {
        id: "ap-14-s3",
        startSec: 46,
        endSec: 70,
        beatLabel: "03 · Governance",
        layout: "checklist-steps",
        kicker: "Executive Friday Governance Ritual",
        headline: "Three checks that keep your portfolio unbreakable",
        subheadline: "Real owners measure truth every week.",
        steps: [
          { step: "01", title: "Truth & Brand Integrity Audit", detail: "Confirm every public claim, disclosure, and offer link is 100% accurate." },
          { step: "02", title: "Tier-by-Tier Unit Economics Review", detail: "Track traffic, conversion rate, and net commissions across all 5 tiers." },
          { step: "03", title: "1 Strategic Upgrade per Week", detail: "Compound one durable asset instead of reacting to social noise." },
        ],
      },
      {
        id: "ap-14-s4",
        startSec: 70,
        endSec: 90,
        beatLabel: "04 · OS Blueprint",
        layout: "workspace-prompt",
        kicker: "Roseram Apex Architecture Desk",
        headline: "Compile your 1-page Portfolio Operating System",
        subheadline: "Move cleanly from reactive hustler to sovereign operator.",
        workspaceMode: "Plan",
        promptText:
          "Architect a 1-page Portfolio Operating System using the Roseram 5-tier model with weekly governance checks and asset allocation rules.",
        outputTitle: "1-Page Portfolio OS",
        outputItems: [
          "Traffic Engine: Weekly SEO pillars + bold personality clips",
          "Value Ladder: Seamless journey from $25 Spark up to $3,000 Apex",
          "Governance: Weekly Friday audit of truth, metrics & buyer outcomes",
        ],
      },
      {
        id: "ap-14-s5",
        startSec: 90,
        endSec: 110,
        beatLabel: "05 · Draw Your OS",
        layout: "practice-challenge",
        kicker: "Portfolio OS Drill",
        headline: "Map your 1-page Portfolio Operating System",
        subheadline: "Run your business like an executive, not an improvised hobby.",
        templateText:
          "Discovery Engine · Offer Ladder · Friday Governance Ritual · Long-Term Moat.",
        challengePrompt:
          "Architect a 1-page Portfolio Operating System using the Roseram 5-tier model.",
      },
    ],
  }),

  buildEpisode({
    id: "apex-2250-commission-real-life-blueprint",
    number: 15,
    tierId: "apex",
    tierName: "Roseram Apex",
    tierLevel: "Leadership level · $3,000",
    title: "The $2,250 Commission & The Real Life You Actually Came to Build",
    hook: "This was never just about software or commissions. It is about building a real life on your own terms.",
    summary:
      "Bring the entire 5-tier Roseram Suite together — from $18.75 Spark to $2,250 Apex commissions — and lock in your 12-month personal mastery and real-life execution blueprint.",
    coreTruth:
      "Anyone can prompt code. The person who masters themselves, serves with conviction, and builds real value online earns true freedom.",
    actionDrill:
      "Use the Roseram 75% Commission Income Modeler to set your realistic 12-month monthly mix across Spark, Neural, Agentic, Hyper, and Apex — then execute Day One today.",
    prompt:
      "Turn my target monthly online income [$___] into a grounded 12-month Roseram Suite execution roadmap across Spark ($18.75), Neural ($75), Agentic ($375), Hyper ($750), and Apex ($2,250), including weekly personal development habits.",
    themeId: "apex-sovereign",
    durationSec: 3840,
    dialogue: [
      {
        speaker: "Marcus",
        style: "Electrifying, heartfelt, booming finale energy",
        text: "Lesson Fifteen — the grand finale of the Roseram Product Suite! <breath> Look back at where we started in Lesson One: anyone can build an app, anyone can write software, anyone can copy a prompt! Yet almost nobody does the real work to become a person worthy of an extraordinary business and an extraordinary life!",
      },
      {
        speaker: "Devon",
        style: "Passionate, proud, deeply energizing co-host",
        text: "|yeah| And look at what you have in front of you right now! Five world-class tiers, seventy-five percent eligible net commissions at every single level — $18.75 on Spark, $75 on Neural, $375 on Agentic, $750 on Hyper, and two thousand two hundred and fifty dollars on a single Roseram Apex sale!",
      },
      {
        speaker: "Marcus",
        style: "Intense, inspiring, unforgettable mentor",
        text: "Do the math on a real sovereign life! Imagine a normal, focused month: twenty Spark foundations, twelve Neural engines, four Agentic builders, three Hyper scalers, and TWO Apex leaders — that is over TEN THOUSAND DOLLARS in a single month! Not from luck! Not from scams! From becoming a disciplined, loud, unmistakable leader who genuinely elevates the people you serve!",
      },
      {
        speaker: "Devon",
        style: "Fierce, encouraging final push",
        text: "<laugh> Zero excuses left on the table! You have the curriculum, you have the scripts, you have the visual standards, and you have the exact five-tier ladder! The ONLY thing standing between you and the real life you came here to build is whether you execute when this episode ends!",
      },
      {
        speaker: "Marcus",
        style: "Triumphant, bold final sign-off",
        text: "Build your foundation with Spark. Create with Neural. Build with Agentic. Scale with Hyper. Lead with distinction in Apex. Go become the person worthy of the life you want — and ship it at Roseram.com!",
      },
    ],
    scenes: [
      {
        id: "ap-15-s1",
        startSec: 0,
        endSec: 22,
        beatLabel: "01 · Build Your Life",
        layout: "title-kinetic",
        kicker: "Roseram Apex · Lesson 15 · Grand Finale",
        headline: "Become the person worthy of the real life you came to build.",
        subheadline: "Five tiers, 75% eligible net commissions, and the personal mastery to command them.",
        statValue: "$10K+ / MO",
        statLabel: "Balanced 5-tier ladder powered by real personal authority",
      },
      {
        id: "ap-15-s2",
        startSec: 22,
        endSec: 48,
        beatLabel: "02 · Full Ladder",
        layout: "metric-spotlight",
        kicker: "Complete 5-Tier Commission Power",
        headline: "Every tier pays 75% eligible net commission",
        subheadline: "Example balanced monthly mix = $10,525 before applicable deductions.",
        metrics: [
          { label: "Spark (20 × $18.75) + Neural (12 × $75)", value: "$1,275", note: "Entry foundation & media flywheel volume", barPct: 28 },
          { label: "Agentic (4 × $375) + Hyper (3 × $750)", value: "$3,750", note: "Elite builder & Masters scale conversions", barPct: 62 },
          { label: "Apex Leadership (2 × $2,250)", value: "$4,500", note: "Just 2 executive decisions per month", barPct: 100 },
        ],
      },
      {
        id: "ap-15-s3",
        startSec: 48,
        endSec: 74,
        beatLabel: "03 · Sovereign Code",
        layout: "checklist-steps",
        kicker: "The Builder's Final Creed",
        headline: "Three vows that build a real life online",
        subheadline: "Live these daily and watch everything compound.",
        steps: [
          { step: "01", title: "Develop yourself harder than you tweak software", detail: "Standards, fitness, focus, and integrity drive every dollar you earn." },
          { step: "02", title: "Communicate real value with unapologetic energy", detail: "Never shrink your voice or apologize for genuine transformation." },
          { step: "03", title: "Ship proof every single week for 12 months", detail: "Consistency beats bursts of hype every time." },
        ],
      },
      {
        id: "ap-15-s4",
        startSec: 74,
        endSec: 96,
        beatLabel: "04 · 12-Month Plan",
        layout: "workspace-prompt",
        kicker: "Roseram Apex Execution Desk",
        headline: "Lock in your 12-month sovereign income roadmap",
        subheadline: "Pair exact commission targets with non-negotiable daily habits.",
        workspaceMode: "Plan",
        promptText:
          "Turn my target monthly online income into a grounded 12-month Roseram Suite roadmap across Spark, Neural, Agentic, Hyper, and Apex with weekly self-development standards.",
        outputTitle: "12-Month Sovereign Blueprint",
        outputItems: [
          "Q1: Lock Spark & Neural habits — break $0 & build weekly media rhythm",
          "Q2–Q3: Demonstrate Agentic builds & filter qualified Hyper demand",
          "Q4: Lead with Apex executive authority — compound full 5-tier portfolio",
        ],
      },
      {
        id: "ap-15-s5",
        startSec: 96,
        endSec: 116,
        beatLabel: "05 · Execute Now",
        layout: "practice-challenge",
        kicker: "Your Day-One Move",
        headline: "Model your 5-tier goal & take Day-One action right now",
        subheadline: "Stop waiting for permission. Build the person, build the business, build your life.",
        templateText:
          "Target Monthly Mix Set · 90-Min Daily Creation Block Locked · First Public Proof Shipped Today.",
        challengePrompt:
          "Turn my target monthly online income [$___] into a grounded 12-month Roseram Suite execution roadmap.",
      },
    ],
  }),
];

/**
 * Full 36-lesson tier-scaled curriculum:
 * Spark ($25): 5 lessons · Neural ($100): 6 lessons · Agentic ($500): 7 lessons ·
 * Hyper ($1,000): 8 lessons · Apex ($3,000): 10 lessons = 36 full 60-minute masterclasses!
 */
export const ROSERAM_SUITE_EPISODES: SuiteEpisode[] = (() => {
  const ordered: SuiteEpisode[] = [];
  let seq = 1;
  for (const tier of ROSERAM_SUITE_TIERS) {
    const baseForTier = BASE_ROSERAM_SUITE_EPISODES.filter((e) => e.tierId === tier.id);
    const extraForTier = EXPANDED_SUITE_SEEDS[tier.id] ?? [];
    for (const ep of baseForTier) {
      const nextNum = seq++;
      const dur = FLAGSHIP_60MIN_SLUGS.has(ep.id) ? Math.max(3660, ep.durationSec) : ep.durationSec;
      ordered.push(
        buildEpisode({
          id: ep.id,
          number: nextNum,
          tierId: ep.tierId,
          tierName: ep.tierName,
          tierLevel: ep.tierLevel,
          title: ep.title,
          hook: ep.hook,
          summary: ep.summary,
          coreTruth: ep.coreTruth,
          actionDrill: ep.actionDrill,
          prompt: ep.prompt,
          themeId: ep.themeId,
          durationSec: dur,
          dialogue: ep.dialogue,
          scenes: ep.scenes,
        })
      );
    }
    for (const seed of extraForTier) {
      const nextNum = seq++;
      ordered.push(
        buildEpisode({
          ...seed,
          number: nextNum,
        })
      );
    }
  }
  return ordered;
})();
