import type { TrainingScene, TrainingVisualThemeId } from "../lib/trainingVideoRenderer.ts";
import type { SuiteDialogueTurn, SuiteTierId } from "./roseramSuiteCatalog.ts";

export interface SuiteEpisodeSeed {
  id: string;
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
  durationSec: number;
  dialogue: SuiteDialogueTurn[];
  scenes: TrainingScene[];
}

interface CompactLessonSpec {
  id: string;
  tierId: SuiteTierId;
  tierName: string;
  tierLevel: string;
  themeId: TrainingVisualThemeId;
  title: string;
  hook: string;
  summary: string;
  coreTruth: string;
  actionDrill: string;
  prompt: string;
  statValue: string;
  statLabel: string;
  beforeTitle: string;
  beforePoints: [string, string];
  afterTitle: string;
  afterPoints: [string, string];
  nodes: [
    { tag: string; title: string; detail: string; tone: "ember" | "emerald" | "sky" | "amber" },
    { tag: string; title: string; detail: string; tone: "ember" | "emerald" | "sky" | "amber" },
    { tag: string; title: string; detail: string; tone: "ember" | "emerald" | "sky" | "amber" },
  ];
  outputTitle: string;
  outputItems: [string, string, string];
  dialogue: SuiteDialogueTurn[];
}

function buildExpandedSeed(spec: CompactLessonSpec): SuiteEpisodeSeed {
  return {
    id: spec.id,
    tierId: spec.tierId,
    tierName: spec.tierName,
    tierLevel: spec.tierLevel,
    title: spec.title,
    hook: spec.hook,
    summary: spec.summary,
    coreTruth: spec.coreTruth,
    actionDrill: spec.actionDrill,
    prompt: spec.prompt,
    themeId: spec.themeId,
    durationSec: 3660,
    dialogue: spec.dialogue,
    scenes: [
      {
        id: `${spec.id}-s1`,
        startSec: 0,
        endSec: 720,
        beatLabel: "01 · Core Thesis",
        layout: "title-kinetic",
        kicker: `${spec.tierName} · 60-Min Masterclass`,
        headline: spec.title,
        subheadline: spec.hook,
        statValue: spec.statValue,
        statLabel: spec.statLabel,
      },
      {
        id: `${spec.id}-s2`,
        startSec: 720,
        endSec: 1440,
        beatLabel: "02 · Trap vs Standard",
        layout: "before-after",
        kicker: "Operator Calibration",
        headline: "Why amateurs stay broke while operators collect",
        subheadline: spec.coreTruth,
        beforeLabel: "Amateur Excuse",
        beforeTitle: spec.beforeTitle,
        beforePoints: spec.beforePoints,
        afterLabel: `${spec.tierName} Standard`,
        afterTitle: spec.afterTitle,
        afterPoints: spec.afterPoints,
      },
      {
        id: `${spec.id}-s3`,
        startSec: 1440,
        endSec: 2160,
        beatLabel: "03 · System Map",
        layout: "concept-diagram",
        kicker: "3-Pillar Execution Architecture",
        headline: "Turn personal discipline into repeatable cash flow",
        subheadline: spec.summary,
        nodes: spec.nodes,
      },
      {
        id: `${spec.id}-s4`,
        startSec: 2160,
        endSec: 2940,
        beatLabel: "04 · Live Playbook",
        layout: "workspace-prompt",
        kicker: `${spec.tierName} Execution Desk`,
        headline: "Run this exact operating prompt right now",
        subheadline: "Stop thinking in circles — build the asset on screen today.",
        workspaceMode: "Plan",
        promptText: spec.prompt,
        outputTitle: spec.outputTitle,
        outputItems: spec.outputItems,
      },
      {
        id: `${spec.id}-s5`,
        startSec: 2940,
        endSec: 3660,
        beatLabel: "05 · Action Sprint",
        layout: "practice-challenge",
        kicker: "Non-Negotiable Field Drill",
        headline: "Complete this before starting the next lesson",
        subheadline: spec.coreTruth,
        templateText: spec.actionDrill,
        challengePrompt: spec.prompt,
      },
    ],
  };
}

export const EXPANDED_SUITE_SEEDS: Record<SuiteTierId, SuiteEpisodeSeed[]> = {
  // =========================================================================
  // SPARK ADDITIONS (Lessons 4 & 5 -> 5 Total Spark Lessons for $25)
  // =========================================================================
  spark: [
    buildExpandedSeed({
      id: "spark-daily-builder-operating-system",
      tierId: "spark",
      tierName: "Roseram Spark",
      tierLevel: "Basic level · $25",
      themeId: "spark-navy",
      title: "The Daily Builder Operating System: Discipline, Output & Zero Excuses",
      hook: "You do not have a strategy problem — you have an unguarded calendar and zero daily execution rhythm.",
      summary:
        "Install a ruthless 90-minute daily output cadence that separates real online business owners from perpetual course consumers.",
      coreTruth:
        "Talent without a daily operating system is just expensive daydreaming. Show up every morning or stay broke.",
      actionDrill:
        "Block 90 uninterrupted minutes on your calendar before noon for the next 14 days: 30 minutes skill building, 30 minutes publishing value, 30 minutes real buyer outreach.",
      prompt:
        "Design a strict 90-minute daily operating schedule for a Roseram Spark builder working around a full-time job. Split it into creation, publishing, and commission-generating outreach with zero fluff.",
      statValue: "90 MIN/DAY",
      statLabel: "Non-negotiable daily creation & revenue block",
      beforeTitle: "Waits for motivation and binges 4 hours of random videos",
      beforePoints: [
        "Opens phone first thing and reacts to everyone else's agenda",
        "Ends every week with zero published assets and zero offers made",
      ],
      afterTitle: "Runs a locked 90-minute Spark output block before noise begins",
      afterPoints: [
        "Ships one clear value piece and starts 5 real conversations daily",
        "Builds undeniable self-trust that fuels $100 to $3,000 sales later",
      ],
      nodes: [
        { tag: "01 · PROTECT", title: "Guard the Morning Block", detail: "Phone in another room. One tab open. Zero reactive scrolling.", tone: "ember" },
        { tag: "02 · PUBLISH", title: "Ship Proof Daily", detail: "Turn what you learned today into clear writing that helps a buyer.", tone: "sky" },
        { tag: "03 · INVITE", title: "Make Direct Offers", detail: "Every session ends with a clean invitation to Roseram Spark.", tone: "emerald" },
      ],
      outputTitle: "Daily Spark Operator Cadence",
      outputItems: [
        "Min 0–30: Sharpen one AI or writing skill inside Roseram Spark",
        "Min 30–60: Publish one sharp problem-solution post or brief",
        "Min 60–90: Follow up with 5 real prospects and track every reply",
      ],
      dialogue: [
        {
          speaker: "Marcus",
          style: "Loud, brutally honest, high-energy mentor calling out procrastination",
          text: "STOP pretending you need another secret AI prompt! You know what ninety-five percent of people trying to make money online actually lack? A spine and a calendar! If you cannot control ninety minutes of your own day, you have ZERO business expecting strangers on the internet to hand you their credit cards!",
        },
        {
          speaker: "Devon",
          style: "Fired-up, laughing, unapologetic co-host",
          text: "OH, that's gonna sting somebody right through their headphones! Everybody wants the laptop lifestyle on Instagram, nobody wants to wake up an hour early, throw their phone across the room, and actually ship work when nobody is clapping!",
        },
        {
          speaker: "Marcus",
          style: "Commanding, intense, crystal clear",
          text: "Inside Roseram Spark, we build the PERSON before the paycheck. Ninety minutes every single day: thirty minutes building your craft, thirty minutes publishing useful value, and thirty minutes making direct, confident invitations. Do that for ninety days straight and you won't even recognize your own bank account or your own self-respect!",
        },
        {
          speaker: "Devon",
          style: "Punchy, high-conviction strategist",
          text: "And here's the crazy part — discipline compounds faster than any algorithm! Every morning you keep your promise to yourself, your voice gets louder, your writing gets sharper, and your conviction when you sell Spark, Neural, or Apex becomes untouchable!",
        },
        {
          speaker: "Marcus",
          style: "Booming, motivating closer",
          text: "Lock your ninety-minute block on the calendar right now. No excuses, no negotiating with your tired self — show up like a professional!",
        },
      ],
    }),
    buildExpandedSeed({
      id: "spark-free-curiosity-to-paid-trust",
      tierId: "spark",
      tierName: "Roseram Spark",
      tierLevel: "Basic level · $25",
      themeId: "spark-navy",
      title: "Turning Free Curiosity Into Paid Trust: Your First Ethical Ascension Path",
      hook: "A $25 Spark buyer who gets a real breakthrough today becomes your $500 Agentic or $3,000 Apex buyer next quarter.",
      summary:
        "Learn how to bridge helpful free content into your first $25 Spark sale ($18.75 commission) and guide buyers smoothly up the entire 5-tier Roseram ladder.",
      coreTruth:
        "Never treat a $25 buyer like a small transaction. Over-deliver at $25 and you earn the right to lead them at $3,000.",
      actionDrill:
        "Write a crisp 3-step welcome message for every new Spark buyer: congratulate their decision, point them to their first 20-minute win, and ask what goal they want to hit next.",
      prompt:
        "Write a high-trust onboarding sequence for new Roseram Spark ($25) buyers that helps them get a tangible win in 48 hours and naturally introduces Roseram Neural ($100) as their logical next upgrade.",
      statValue: "$25 → $3,000",
      statLabel: "One trusted relationship unlocks all 5 commission tiers",
      beforeTitle: "Spams bare checkout links and ghosts buyers after $18.75",
      beforePoints: [
        "Treats every sale like a one-off lottery ticket instead of a relationship",
        "Leaves thousands in Neural, Agentic, Hyper, and Apex upgrades on the table",
      ],
      afterTitle: "Delivers an immediate Spark win and leads buyers up the suite",
      afterPoints: [
        "Turns curious scrollers into loyal customers who trust your recommendations",
        "Multiplies lifetime commission value from $18.75 to $3,468+ per buyer",
      ],
      nodes: [
        { tag: "01 · SPARK", title: "Deliver Fast Clarity", detail: "Give free insight so sharp they immediately wonder what Spark unlocks.", tone: "sky" },
        { tag: "02 · WIN", title: "48-Hour First Result", detail: "Guide every $25 buyer to publish or build one real asset immediately.", tone: "amber" },
        { tag: "03 · ASCEND", title: "Natural Next Tier", detail: "Once foundation is solid, invite them straight into Roseram Neural.", tone: "emerald" },
      ],
      outputTitle: "Ethical Ascension Blueprint",
      outputItems: [
        "Bridge Hook: Free 3-minute diagnostic → Direct Roseram Spark invitation",
        "Day 1 Check-In: Personal voice note celebrating action + Lesson 01 focus",
        "Day 7 Upgrade Bridge: Show how Neural turns their foundation into traffic",
      ],
      dialogue: [
        {
          speaker: "Devon",
          style: "Enthusiastic, smart, energetic co-host",
          text: "Hold on — most rookies look at Roseram Spark at twenty-five bucks and say, 'Eighteen dollars and seventy-five cents? That's not gonna make me rich!' And THAT right there is why rookies stay broke!",
        },
        {
          speaker: "Marcus",
          style: "Booming, sharp, confident closer",
          text: "BINGO!! They can't see past step one! A stranger who pulls out their wallet and trusts you for twenty-five dollars is TEN TIMES more likely to buy Roseram Neural at a hundred, Agentic at five hundred, Hyper at a thousand, and Apex at three thousand — IF you actually deliver a real breakthrough at Spark!",
        },
        {
          speaker: "Devon",
          style: "Passionate, crisp strategist",
          text: "Do the math! One buyer who walks up all five Roseram tiers generates over THREE THOUSAND FOUR HUNDRED DOLLARS in eligible net commissions for you! Spark isn't pocket change — Spark is the velvet rope into an entire high-ticket ecosystem!",
        },
        {
          speaker: "Marcus",
          style: "Commanding, warm yet uncompromising",
          text: "So stop spamming cold links like a desperate telemarketer! Give away real, sharp education up front, earn that twenty-five dollar trust handshake, help them get an undeniable win in their first forty-eight hours, and watch them ask YOU what the next tier is!",
        },
        {
          speaker: "Devon",
          style: "High-energy closer",
          text: "Respect the twenty-five dollar buyer like an executive, and they'll stay in your world for years!",
        },
      ],
    }),
  ],

  // =========================================================================
  // NEURAL ADDITIONS (Lessons 9, 10, 11 -> 6 Total Neural Lessons for $100)
  // =========================================================================
  neural: [
    buildExpandedSeed({
      id: "neural-search-first-evergreen-authority",
      tierId: "neural",
      tierName: "Roseram Neural",
      tierLevel: "Pro level · $100",
      themeId: "neural-forest",
      title: "Search-First Authority: Ranking Evergreen Buyer-Intent Articles & Videos",
      hook: "Social posts die in 24 hours. Search-intent evergreen assets sell Roseram Neural while you sleep for 3 years straight.",
      summary:
        "Master the Roseram Neural SEO & YouTube Search engine to intercept high-intent buyers already searching for solutions to AI, business, and income problems.",
      coreTruth:
        "Chasing viral feeds is renting attention. Ranking for buyer-intent search queries is owning digital real estate.",
      actionDrill:
        "List 10 exact questions your ideal buyer types into Google or YouTube when frustrated with their income or workflow, and draft your first search-first comparison guide today.",
      prompt:
        "Generate 15 high-buyer-intent SEO article and YouTube titles targeting ambitious builders evaluating AI business tools, structured to convert readers into Roseram Neural ($100) buyers.",
      statValue: "365 DAYS/YR",
      statLabel: "Evergreen search traffic compounding every single month",
      beforeTitle: "Dances on short-form feeds praying the algorithm remembers them",
      beforePoints: [
        "Traffic collapses to zero the moment you take 48 hours off",
        "Attracts passive entertainment viewers with zero buying urgency",
      ],
      afterTitle: "Owns top search answers for high-intent buyer questions",
      afterPoints: [
        "Every article and video works 24/7 as a silent digital salesperson",
        "Captures buyers actively looking to invest in skills and systems",
      ],
      nodes: [
        { tag: "01 · INTENT", title: "Buyer-First Queries", detail: "Target 'how to build', 'best system', and 'comparison' searches.", tone: "amber" },
        { tag: "02 · DEPTH", title: "Unbeatable Clarity", detail: "Answer the question better than anyone else with real frameworks.", tone: "sky" },
        { tag: "03 · BRIDGE", title: "Clean Neural CTA", detail: "Link directly to Roseram Neural as the complete execution engine.", tone: "emerald" },
      ],
      outputTitle: "Evergreen SEO Asset Matrix",
      outputItems: [
        "5 Problem-Aware Guides solving real AI & online income roadblocks",
        "5 Honest Tool & Framework Comparisons demonstrating clear taste",
        "5 Step-by-Step Playbooks bridging straight into Roseram Neural ($100)",
      ],
      dialogue: [
        {
          speaker: "Marcus",
          style: "Loud, strategic, unapologetic media builder",
          text: "Let me ask you something brutal: if you stopped posting on social media for fourteen days, would your business still make a single dollar? If the answer is NO, you don't own a media engine — you own a hamster wheel!",
        },
        {
          speaker: "Devon",
          style: "Laughing, fired-up SEO strategist",
          text: "A hamster wheel with ZERO equity! Meanwhile, one well-structured search-intent article or YouTube breakdown inside Roseram Neural intercepts people who are ALREADY typing their exact pain into the search bar with their wallet halfway out!",
        },
        {
          speaker: "Marcus",
          style: "Commanding, authoritative instructor",
          text: "Think about the psychology! Someone scrolling a feed is killing time. Someone searching 'how to build a high-ticket online business with AI' is hunting for a SOLUTION! Give them the most honest, sharpest breakdown on the internet — and Roseram Neural at a hundred dollars becomes an automatic yes!",
        },
        {
          speaker: "Devon",
          style: "Sharp, energetic breakdown",
          text: "Stack just thirty evergreen search assets over ninety days, and suddenly you've got thirty silent sales reps working twenty-four hours a day, seven days a week, pulling in seventy-five dollar Neural commissions while you're at dinner with your family!",
        },
        {
          speaker: "Marcus",
          style: "Punchy closer",
          text: "Stop renting algorithmic applause. Build search-first authority you actually own!",
        },
      ],
    }),
    buildExpandedSeed({
      id: "neural-story-proof-offer-hooks",
      tierId: "neural",
      tierName: "Roseram Neural",
      tierLevel: "Pro level · $100",
      themeId: "neural-forest",
      title: "The Story-Proof-Offer Framework: Writing Hooks That Stop Scrollers Cold",
      hook: "Boring educators starve while loud, clear storytellers with real proof dominate the entire market.",
      summary:
        "Upgrade your hooks, tension arcs, and visual proof inside Roseram Neural so your content commands attention without ever resorting to fake hype.",
      coreTruth:
        "If your first three seconds sound like a Wikipedia textbook, nobody will ever hear the brilliance in minute five.",
      actionDrill:
        "Rewrite your last 3 pieces of content using the Story-Proof-Offer formula: open with a sharp contrarian truth, show one concrete receipt or result, and end with one unmistakable call to action.",
      prompt:
        "Write 10 scroll-stopping hooks and full Story-Proof-Offer outlines for Roseram Neural ($100) that call out generic AI content and demonstrate personality-driven authority.",
      statValue: "3 SECONDS",
      statLabel: "Window to earn attention or lose the buyer forever",
      beforeTitle: "Opens with 'Hey guys, today I want to share 5 tips about AI'",
      beforePoints: [
        "Sounds identical to 10 million automated AI-slop accounts",
        "Zero tension, zero opinion, zero emotional resonance",
      ],
      afterTitle: "Opens with bold conviction, real proof, and crystal-clear direction",
      afterPoints: [
        "Hooks ambitious buyers instantly by naming their exact bottleneck",
        "Transitions smoothly from compelling story into $75 Neural sales",
      ],
      nodes: [
        { tag: "01 · STORY", title: "Polarizing Opening Hook", detail: "Call out a real myth or painful mistake in the very first line.", tone: "ember" },
        { tag: "02 · PROOF", title: "Concrete Mechanism", detail: "Show the real framework, screen, or math — never empty theory.", tone: "sky" },
        { tag: "03 · OFFER", title: "Unapologetic Direction", detail: "Tell ready builders the exact link and why Roseram Neural fits now.", tone: "emerald" },
      ],
      outputTitle: "Story-Proof-Offer Swipe System",
      outputItems: [
        "Hook Pattern: Contrarian truth + exact cost of staying average",
        "Proof Block: Live walkthrough of real system, numbers, or case study",
        "Offer Close: Direct 1-sentence link to Roseram Neural ($100)",
      ],
      dialogue: [
        {
          speaker: "Devon",
          style: "Fired-up, mocking boring content with big energy",
          text: "'Hey guys! Welcome back to my channel! Today we're gonna talk about five productivity tips!' CLICK! GONE! Dead in point-four seconds! Why on earth would anyone listen to you if you sound like you're reading a microwave manual?!",
        },
        {
          speaker: "Marcus",
          style: "Loud, laughing, commanding master communicator",
          text: "YES!! If you bore your audience, you are ROBBING them of the chance to ever buy something that could actually change their life! Inside Roseram Neural, we run Story, Proof, Offer — every single time!",
        },
        {
          speaker: "Devon",
          style: "Sharp, punchy cadence",
          text: "Story grabs them by the collar with an undeniable truth they've felt in their gut. Proof shows the receipts, the breakdown, the actual system so they know you're not bluffing. And Offer tells them with zero awkwardness: 'If you're ready to build this for real, grab Roseram Neural right here!'",
        },
        {
          speaker: "Marcus",
          style: "High-conviction closer",
          text: "No begging, no whispering, no burying your link in paragraph nineteen! Have a real point of view, back it up with real craft, and command the room!",
        },
      ],
    }),
    buildExpandedSeed({
      id: "neural-owned-audience-flywheel",
      tierId: "neural",
      tierName: "Roseram Neural",
      tierLevel: "Pro level · $100",
      themeId: "neural-forest",
      title: "Building an Owned Audience Flywheel: Email, Communities & Daily Compounding",
      hook: "One algorithm update can wipe out a rented following overnight. An owned email list and buyer community is bulletproof.",
      summary:
        "Convert fleeting social and SEO attention into an owned subscriber asset that prints repeatable commissions across Spark, Neural, Agentic, Hyper, and Apex.",
      coreTruth:
        "Followers are vanity. Owned subscribers who open your words every week are a real business asset.",
      actionDrill:
        "Create a 1-page high-value lead brief, connect it to a simple welcome sequence, and write 5 punchy daily emails that build real trust before pitching.",
      prompt:
        "Architect a 7-day welcome email sequence for Roseram Neural that transforms new subscribers from cold search visitors into high-trust buyers ready for $100 to $1,000 offers.",
      statValue: "OWNED ASSET",
      statLabel: "Direct reach to every buyer — zero algorithm tax",
      beforeTitle: "Leaves 100% of audience trapped on rented social platforms",
      beforePoints: [
        "One shadowban or reach drop kills revenue overnight",
        "Zero structured follow-up for interested buyers who weren't ready day one",
      ],
      afterTitle: "Captures every serious visitor into an owned daily trust engine",
      afterPoints: [
        "Follows up automatically with high-conviction lessons and case studies",
        "Generates predictable launches and daily $75–$2,250 commissions",
      ],
      nodes: [
        { tag: "01 · CAPTURE", title: "High-Signal Brief", detail: "Trade a sharp, practical playbook for their real email address.", tone: "sky" },
        { tag: "02 · NURTURE", title: "Personality-Driven Notes", detail: "Send punchy, unfiltered essays people genuinely look forward to reading.", tone: "amber" },
        { tag: "03 · MONETIZE", title: "Multi-Tier Invitations", detail: "Match subscribers to Spark, Neural, Agentic, Hyper, or Apex cleanly.", tone: "emerald" },
      ],
      outputTitle: "Owned Flywheel Architecture",
      outputItems: [
        "Lead Asset: 1-Page 'High-Ticket Builder Audit' opt-in page",
        "7-Day Sequence: Core philosophy, proof breakdowns, direct tier offers",
        "Weekly Rhythm: 3 sharp broadcasts that compound trust and clicks",
      ],
      dialogue: [
        {
          speaker: "Marcus",
          style: "Intense, authoritative business builder",
          text: "I don't care if you have fifty thousand followers on TikTok — if Mark Zuckerberg or an algorithm tweak can cut your reach by ninety percent before breakfast, you do NOT own a business! You're a sharecropper on somebody else's land!",
        },
        {
          speaker: "Devon",
          style: "Energetic, razor-sharp co-host",
          text: "Every single top producer on the internet knows the exact same secret: use public content and SEO to attract attention, then move serious people onto an OWNED list you control! Email, private community, direct access!",
        },
        {
          speaker: "Marcus",
          style: "Confident, enthusiastic mentor",
          text: "Imagine waking up on a Tuesday morning, writing one brutally honest four-hundred-word email from your kitchen table, hitting send to two thousand people who genuinely respect your voice, and watching three thousand dollars in Roseram commissions roll in before lunch! THAT is real leverage!",
        },
        {
          speaker: "Devon",
          style: "Motivating closer",
          text: "Start building your owned flywheel TODAY — even if subscriber number one is just you testing the form! Every empire starts with the first hundred real readers!",
        },
      ],
    }),
  ],

  // =========================================================================
  // AGENTIC ADDITIONS (Lessons 15, 16, 17, 18 -> 7 Total Agentic Lessons for $500)
  // =========================================================================
  agentic: [
    buildExpandedSeed({
      id: "agentic-prototype-to-paid-ai-product",
      tierId: "agentic",
      tierName: "Roseram Agentic",
      tierLevel: "Elite level · $500",
      themeId: "agentic-burgundy",
      title: "From Toy Prototype to Production-Grade AI Product Clients Actually Pay For",
      hook: "Weekend AI toys get polite likes. Hardened, reliable business tools get $500 to $15,000 wire transfers.",
      summary:
        "Bridge the gap between flashy demos and dependable AI software by mastering error handling, clean onboarding, mobile polish, and real data workflows inside Roseram Agentic.",
      coreTruth:
        "Anybody can prompt a shiny demo in 12 minutes. Professionals finish the last 20% that makes buyers trust it with real money.",
      actionDrill:
        "Run the Agentic Production Hardening Audit on your flagship app: test empty states, bad inputs, mobile viewport, speed, and zero-confusion onboarding.",
      prompt:
        "Audit my AI application concept [app] for production readiness. List the top 10 reliability gaps that separate a hobby toy from a paid product worth $500+ and give exact fixes.",
      statValue: "LAST 20%",
      statLabel: "Where 90% of real product value and buyer trust lives",
      beforeTitle: "Ships fragile AI toys that break on the second real user click",
      beforePoints: [
        "Looks flashy in a 15-second tweet but collapses under real client data",
        "Forces buyers to guess what to click, destroying trust immediately",
      ],
      afterTitle: "Ships rock-solid Agentic tools with unmistakable commercial polish",
      afterPoints: [
        "Handles real workflows, edge cases, and exports with zero friction",
        "Commands $500 Agentic commissions and premium client engagements",
      ],
      nodes: [
        { tag: "01 · WORKFLOW", title: "End-to-End Utility", detail: "Solve the full bottleneck from raw input to final exportable result.", tone: "ember" },
        { tag: "02 · HARDEN", title: "Zero-Break Polish", detail: "Eliminate dead buttons, ugly errors, and confusing empty states.", tone: "sky" },
        { tag: "03 · PACKAGE", title: "Commercial Presentation", detail: "Present the tool like an elite studio product worth paying for.", tone: "emerald" },
      ],
      outputTitle: "Agentic Production Checklist",
      outputItems: [
        "Instant 10-second first-time-user clarity with zero guesswork",
        "Resilient API handling, graceful retries, and clean loading states",
        "Real export/action output the business can deploy immediately",
      ],
      dialogue: [
        {
          speaker: "Marcus",
          style: "Loud, sharp, brutally honest elite builder",
          text: "Here's why thousands of 'AI builders' on the internet haven't made a single dime: they build TOYS! Pretty little prototypes that look cool for twelve seconds in a screenshot and crash the second a real business owner types in real data!",
        },
        {
          speaker: "Devon",
          style: "Laughing, high-energy technical closer",
          text: "Hahaha YES! You click one button, it spins forever, throws 'undefined error 500,' and they wonder why nobody wants to pay them five hundred dollars! Inside Roseram Agentic, we cross the bridge from hobbyist toy to COMMERCIAL PRODUCT!",
        },
        {
          speaker: "Marcus",
          style: "Commanding, precision-focused mentor",
          text: "The last twenty percent of craft — clean onboarding, real error recovery, crisp mobile layouts, and an actual exportable business output — is where NINETY PERCENT of the money lives! Because real buyers don't pay for clever code; they pay for reliability they can stake their reputation on!",
        },
        {
          speaker: "Devon",
          style: "Fired-up sign-off",
          text: "Quit abandoning projects at eighty percent! Harden your build, ship it like an elite studio, and watch how fast people pay!",
        },
      ],
    }),
    buildExpandedSeed({
      id: "agentic-pricing-outcomes-not-hours",
      tierId: "agentic",
      tierName: "Roseram Agentic",
      tierLevel: "Elite level · $500",
      themeId: "agentic-burgundy",
      title: "Pricing Your Brain, Not Your Hours: Value Anchoring for Technical Builders",
      hook: "AI made coding 10x faster. If you still charge by the hour, AI just cut your paycheck by 90%.",
      summary:
        "Rewire your pricing psychology so you anchor every Roseram Agentic recommendation and custom AI build against business ROI, time saved, and revenue unlocked.",
      coreTruth:
        "Hourly billing punishes speed and mastery. Value-based pricing rewards the exact business outcome you deliver.",
      actionDrill:
        "Take one AI solution you can build or recommend and write its exact 3-line ROI anchor: hours saved per month, revenue unlocked per quarter, and why $500 is an obvious steal.",
      prompt:
        "Build a Value Anchoring & ROI Pricing script for a Roseram Agentic ($500) builder demonstrating how a $500 investment pays for itself within the first single client or saved workflow.",
      statValue: "10× ROI ANCHOR",
      statLabel: "Price the outcome, never the clock",
      beforeTitle: "Apologizes for fast work and trades hours for $25–$50/hr",
      beforePoints: [
        "Gets penalized every time AI helps them finish faster",
        "Competes in a race to the bottom on cheap freelance marketplaces",
      ],
      afterTitle: "Anchors every offer to undeniable commercial upside and speed",
      afterPoints: [
        "Makes $500 Roseram Agentic look like a bargain next to $5,000+ outcomes",
        "Collects $375 commissions and high-margin studio fees with calm confidence",
      ],
      nodes: [
        { tag: "01 · DIAGNOSE", title: "Quantify the Pain", detail: "Calculate what the broken workflow costs them every single month.", tone: "ember" },
        { tag: "02 · ANCHOR", title: "Frame the 10× Upside", detail: "Contrast $500 against $5,000+ in saved payroll or new revenue.", tone: "amber" },
        { tag: "03 · STATE", title: "Deliver the Price Cleanly", detail: "Say the number clearly, hold silence, and let logic close the deal.", tone: "emerald" },
      ],
      outputTitle: "ROI Value-Anchoring Script",
      outputItems: [
        "Cost of Inaction: Exact monthly hours or missed leads being burned",
        "Value Anchor: 10× return window inside 30 to 90 days",
        "Clean Close: 'Roseram Agentic is $500 one-time — zero recurring bloat'",
      ],
      dialogue: [
        {
          speaker: "Marcus",
          style: "Loud, punchy, provocative entrepreneur",
          text: "If AI lets you build in two hours what used to take a developer forty hours, and you're STILL charging by the hour — congratulations, you just gave yourself a NINETY-FIVE PERCENT PAY CUT!!",
        },
        {
          speaker: "Devon",
          style: "Laughing, sharp closer",
          text: "Think about how insane hourly pricing is! Nobody walks into a surgeon's office and says, 'Hey Doc, please take six extra hours on my heart so I get my money's worth!' They pay MORE for the expert who solves it cleanly and fast!",
        },
        {
          speaker: "Marcus",
          style: "Commanding, ultra-clear strategist",
          text: "Whether you're closing a five-hundred-dollar Roseram Agentic sale for a three-hundred-seventy-five dollar commission, or scoping a five-thousand-dollar custom AI tool — NEVER justify your price by hours! Anchor it to the business outcome! When a tool saves a company twenty hours a week or closes two extra deals, five hundred dollars one-time isn't an expense — it's free money!",
        },
        {
          speaker: "Devon",
          style: "High-conviction closer",
          text: "Say the price like you believe it, shut your mouth, and let the ROI math do the heavy lifting!",
        },
      ],
    }),
    buildExpandedSeed({
      id: "agentic-objection-destruction-lab",
      tierId: "agentic",
      tierName: "Roseram Agentic",
      tierLevel: "Elite level · $500",
      themeId: "agentic-burgundy",
      title: "Objection Destruction Lab: Handling Price, Timing & Trust Pushback Calmly",
      hook: "An objection is rarely a hard 'no' — it is almost always an unanswered question hiding behind fear.",
      summary:
        "Master the calm, high-status Agentic objection framework so price, timing, and 'will this work for me?' pushback turns into your highest-converting sales conversations.",
      coreTruth:
        "Amateurs argue with objections or slash prices. High-ticket closers isolate the real fear and solve it with total composure.",
      actionDrill:
        "Record yourself on your phone calmly answering the top 4 buyer objections ('too expensive', 'no time right now', 'I'm not technical', 'need to think') in under 45 seconds each.",
      prompt:
        "Create an Objection Destruction Playbook for Roseram Agentic ($500) covering the 6 most common buyer hesitations with calm, high-conviction, non-pushy responses.",
      statValue: "ZERO PANIC",
      statLabel: "High-status composure turns hesitation into certainty",
      beforeTitle: "Panics at 'it's expensive', over-talks, or begs for the sale",
      beforePoints: [
        "Destroys authority the moment they get defensive or needy",
        "Lets easily solvable doubts stall serious buyers indefinitely",
      ],
      afterTitle: "Validates calmly, isolates the real blocker, and leads cleanly",
      afterPoints: [
        "Never chases — stays grounded like a trusted executive advisor",
        "Converts 2x–3x more qualified prospects into $375+ commissions",
      ],
      nodes: [
        { tag: "01 · PAUSE", title: "Zero Defensive Energy", detail: "Stay calm, smile, and acknowledge their question like a peer.", tone: "sky" },
        { tag: "02 · ISOLATE", title: "Find the True Blocker", detail: "Ask: 'Setting price aside, is this the exact system you want?'", tone: "amber" },
        { tag: "03 · REFRAME", title: "Compare Against Inaction", detail: "Measure the one-time $500 investment against staying stuck another year.", tone: "emerald" },
      ],
      outputTitle: "High-Status Objection Matrix",
      outputItems: [
        "'Too expensive' → Compared to what? Cost of staying at zero for 12 months",
        "'Not technical' → Built specifically to turn non-coders into real builders",
        "'Need to think' → Clarify the exact single variable they're weighing",
      ],
      dialogue: [
        {
          speaker: "Devon",
          style: "Energetic, blunt sales coach",
          text: "Watch what happens when a prospect says 'Five hundred bucks is a lot right now.' Ninety percent of beginners start sweating, rambling for six minutes straight, and basically apologizing for having a price tag at all!",
        },
        {
          speaker: "Marcus",
          style: "Booming, calm, high-status closer",
          text: "STOP talking yourself out of commissions!! When someone brings you an objection, they're STILL IN THE ROOM! If they didn't care, they would've closed the tab! Your job is NOT to argue or beg — your job is to stay ice-cold calm, isolate the real fear, and help them think clearly like an adult!",
        },
        {
          speaker: "Devon",
          style: "Sharp, practical breakdown",
          text: "Watch how simple it is: 'Totally fair question — five hundred dollars is real money. Setting the price aside for ten seconds, do you genuinely believe building real AI skills is the move you need this year?' Boom! Now you're having an honest conversation instead of a tug-of-war!",
        },
        {
          speaker: "Marcus",
          style: "Commanding closer",
          text: "Master composure under pushback and you'll never fear a $500, $1,000, or $3,000 conversation again!",
        },
      ],
    }),
    buildExpandedSeed({
      id: "agentic-reusable-ai-agents-retainers",
      tierId: "agentic",
      tierName: "Roseram Agentic",
      tierLevel: "Elite level · $500",
      themeId: "agentic-burgundy",
      title: "Building Reusable AI Agents & Internal Tools That Create Recurring Retainers",
      hook: "Build the core AI architecture once. Deploy it across 20 clients and pair it with $375 Agentic commissions.",
      summary:
        "Learn how elite Roseram Agentic builders design modular AI workflows—lead qualifiers, SOP assistants, proposal engines—that stack recurring retainers alongside 75% suite commissions.",
      coreTruth:
        "Customizing from scratch every time is a job. Building reusable modular AI assets is a scalable business.",
      actionDrill:
        "Pick one painful bottleneck shared by 50+ businesses in one niche (intake, reporting, proposals, onboarding) and spec a reusable 3-module Agentic template today.",
      prompt:
        "Design a reusable AI internal tool template inside Roseram Agentic that can be deployed for local agencies or consultants in under 48 hours and bundled with Agentic training.",
      statValue: "BUILD ONCE",
      statLabel: "Deploy repeatedly across high-margin niche clients",
      beforeTitle: "Rebuilds completely custom spaghetti software for every single buyer",
      beforePoints: [
        "Burns 40+ hours per client with zero compounding leverage",
        "Gets trapped in endless support tickets instead of scaling",
      ],
      afterTitle: "Productizes one proven Agentic blueprint across an entire niche",
      afterPoints: [
        "Cuts delivery time by 80% while increasing reliability and profit",
        "Pairs $375 Agentic commissions with predictable recurring retainers",
      ],
      nodes: [
        { tag: "01 · NICHE", title: "Pick One Painful Bottleneck", detail: "Focus on an expensive repetitive task every firm in the niche hates.", tone: "ember" },
        { tag: "02 · MODULAR", title: "Template the Core Engine", detail: "Keep 80% standardized and swap branding + prompts cleanly.", tone: "sky" },
        { tag: "03 · STACK", title: "Commission + Retainer", detail: "Equip their team with Roseram Agentic and charge for ongoing mastery.", tone: "emerald" },
      ],
      outputTitle: "Reusable Agentic Asset Spec",
      outputItems: [
        "Core Engine: Standardized input schema, AI workflow, verified output",
        "48-Hour Deployment Kit: Brand swap, prompt tuning, team walkthrough",
        "Dual Revenue: $375 Agentic commission + monthly optimization retainer",
      ],
      dialogue: [
        {
          speaker: "Marcus",
          style: "Loud, visionary, strategic builder",
          text: "Do NOT turn your new AI skills into another exhausting freelance prison! If you build a completely different custom project from scratch for every single client, you're just an overworked employee with worse benefits!",
        },
        {
          speaker: "Devon",
          style: "Excited, sharp builder",
          text: "Now compare that to the Roseram Agentic productized move: solve ONE expensive business problem — say automated client onboarding or proposal generation — build the clean modular engine ONCE, and deploy it for twenty firms in the same niche!",
        },
        {
          speaker: "Marcus",
          style: "Commanding, punchy closer",
          text: "Every deployment gets faster, sharper, and higher margin — AND every business owner who wants their internal team trained grabs Roseram Agentic for five hundred bucks, paying you three hundred seventy-five dollars in commission on top! That's how elite builders stack real wealth!",
        },
      ],
    }),
  ],

  // =========================================================================
  // HYPER ADDITIONS (Lessons 22–26 -> 8 Total Hyper Lessons for $1,000)
  // =========================================================================
  hyper: [
    buildExpandedSeed({
      id: "hyper-advisory-discovery-calls",
      tierId: "hyper",
      tierName: "Roseram Hyper",
      tierLevel: "Masters level · $1,000",
      themeId: "hyper-obsidian",
      title: "High-Ticket Discovery & Advisory Calls: Leading Buyers to Confident Decisions",
      hook: "Stop pitching like a used car salesman. Run calm 20-minute diagnostic calls where qualified buyers ask how to join.",
      summary:
        "Master the exact 4-part Masters advisory call structure used to close $1,000 Hyper ($750 commission) and $3,000 Apex ($2,250 commission) sales with zero sleaze.",
      coreTruth:
        "The doctor never begs the patient to take the prescription. Diagnose deeply, prescribe honestly, and let adults decide.",
      actionDrill:
        "Write out your 6 diagnostic discovery questions on one index card and practice asking them slowly — talking less than 30% of the first 12 minutes.",
      prompt:
        "Write a complete 20-minute High-Ticket Advisory Call script for Roseram Hyper ($1,000) and Apex ($3,000) using a doctor-patient diagnostic framework with zero pushy tactics.",
      statValue: "70 / 30 RULE",
      statLabel: "Buyer talks 70% during diagnosis — you lead with clarity",
      beforeTitle: "Talks nonstop for 25 minutes reciting features nobody asked for",
      beforePoints: [
        "Sounds desperate to close every single person on the calendar",
        "Misses the buyer's real emotional motivation and loses trust",
      ],
      afterTitle: "Runs a sharp 20-minute executive diagnosis and clean prescription",
      afterPoints: [
        "Qualifies ambition and fit openly — willing to say 'not yet'",
        "Closes $750 Hyper and $2,250 Apex commissions effortlessly",
      ],
      nodes: [
        { tag: "01 · FRAME", title: "Set Peer Authority", detail: "Open calmly: 'Let's see where you are, where you want to go, and if Hyper fits.'", tone: "sky" },
        { tag: "02 · DIAGNOSE", title: "Uncover the Real Gap", detail: "Ask sharp questions until the buyer hears their own bottleneck clearly.", tone: "amber" },
        { tag: "03 · PRESCRIBE", title: "Clean Tier Match", detail: "Recommend Spark, Agentic, Hyper, or Apex honestly based on fit.", tone: "emerald" },
      ],
      outputTitle: "20-Minute Advisory Blueprint",
      outputItems: [
        "Min 0–3: Peer frame & clear agenda (zero awkward small talk)",
        "Min 3–14: Deep gap diagnosis (current reality vs 12-month target)",
        "Min 14–20: Direct tier prescription, price clarity, immediate next step",
      ],
      dialogue: [
        {
          speaker: "Marcus",
          style: "Loud, commanding, elite sales leader",
          text: "Listen to me closely: the single fastest way to KILL a thousand-dollar or three-thousand-dollar sale is to jump on Zoom and vomit features for twenty minutes straight! Nobody cares about module counts until they feel UNDERSTOOD!",
        },
        {
          speaker: "Devon",
          style: "Sharp, enthusiastic high-ticket coach",
          text: "Think about the last time you saw a top specialist doctor! Did they run into the room yelling 'BUY MY SURGERY TODAY ONLY!'? NO! They sat down, asked six razor-sharp diagnostic questions, listened seventy percent of the time, and then gave a calm, undeniable prescription!",
        },
        {
          speaker: "Marcus",
          style: "High-conviction, authoritative closer",
          text: "Inside Roseram Hyper, you run advisory calls like a peer! And you have the self-respect to tell an unqualified buyer, 'Hey, start with Spark at twenty-five bucks first.' When people feel you will NOT sell them something that doesn't fit, your close rate on Hyper and Apex shoots through the roof!",
        },
      ],
    }),
    buildExpandedSeed({
      id: "hyper-paid-acquisition-attribution-math",
      tierId: "hyper",
      tierName: "Roseram Hyper",
      tierLevel: "Masters level · $1,000",
      themeId: "hyper-obsidian",
      title: "Paid Acquisition & Attribution Math: Scaling Profitably Without Burning Cash",
      hook: "With $750 Hyper and $2,250 Apex commissions, you can outspend every low-ticket competitor — once your organic funnel converts.",
      summary:
        "Learn real customer acquisition math (CPL, CAC, payback window, and ROAS) so you scale winning organic hooks with paid traffic responsibly and profitably.",
      coreTruth:
        "Never buy ads to fix a broken message. Pour gasoline ONLY on organic winners whose conversion math is already proven.",
      actionDrill:
        "Build your Hyper Acquisition Breakeven Table: calculate your maximum profitable Cost Per Click and Cost Per Qualified Lead at a $750 commission payout.",
      prompt:
        "Build a Paid Traffic & Unit Economics calculator model for scaling Roseram Hyper ($750 commission) and Apex ($2,250 commission), including safe daily test budgets and kill rules.",
      statValue: "CAC < 30%",
      statLabel: "Disciplined acquisition ceilings protect real net profit",
      beforeTitle: "Boosts random posts blindly with zero tracking or kill rules",
      beforePoints: [
        "Burns $1,000 on unvalidated hooks and blames 'ads don't work'",
        "Has no clue which piece of content actually produced the buyer",
      ],
      afterTitle: "Scales only organic winners under strict Hyper unit economics",
      afterPoints: [
        "Knows exact cost per qualified lead and payback window to the penny",
        "Compounds $750+ commissions predictably week after week",
      ],
      nodes: [
        { tag: "01 · PROVE", title: "Organic Proof First", detail: "Only promote hooks that already pulled real buyers organically.", tone: "ember" },
        { tag: "02 · TRACK", title: "Clean Attribution", detail: "Tag every link and campaign so every commission maps to a source.", tone: "sky" },
        { tag: "03 · SCALE", title: "Math-Locked Budgets", detail: "Increase spend only when ROAS exceeds 3× inside your window.", tone: "emerald" },
      ],
      outputTitle: "Hyper Paid Scale Guardrails",
      outputItems: [
        "Test Rule: Only fund hooks with top-10% organic engagement & clicks",
        "Kill Rule: Pause any creative exceeding 25% of target commission CAC",
        "Scale Rule: Reinvest 30% of net commissions to compound demand",
      ],
      dialogue: [
        {
          speaker: "Devon",
          style: "Fired-up, sharp numbers strategist",
          text: "Dan Kennedy said it decades ago and it's truer today than ever: the business that can afford to pay the MOST to acquire a customer WINS! Try running paid ads to a twenty-dollar ebook — you get crushed! Now run clean math on a seven-hundred-fifty dollar Hyper commission or a two-thousand-two-hundred-fifty dollar Apex commission!",
        },
        {
          speaker: "Marcus",
          style: "Loud, disciplined business operator",
          text: "HOLD ON — before anybody touches an ad account, hear my warning! Ads do NOT fix weak positioning! You prove your hooks organically first, you track EVERY click with clean attribution, and you set ruthless kill rules! When you combine high-ticket margins with Masters-level math, you build an unstoppable profit machine!",
        },
      ],
    }),
    buildExpandedSeed({
      id: "hyper-ascension-ecosystem-ladder",
      tierId: "hyper",
      tierName: "Roseram Hyper",
      tierLevel: "Masters level · $1,000",
      themeId: "hyper-obsidian",
      title: "The Ascension Ecosystem: Moving Spark & Neural Buyers Into $1,000+ Tiers",
      hook: "Your warmest $1,000 Hyper and $3,000 Apex buyers are already sitting inside your Spark and Neural customer list.",
      summary:
        "Engineer a deliberate multi-tier ascension journey across Spark ($25) → Neural ($100) → Agentic ($500) → Hyper ($1,000) → Apex ($3,000) so customer lifetime value compounds automatically.",
      coreTruth:
        "Acquiring a brand-new stranger costs 5x more effort than serving an existing buyer ready for their next level.",
      actionDrill:
        "Map your 90-day Buyer Ascension Calendar: specify the exact milestone in Spark, Neural, and Agentic that triggers a personal invitation to the next tier.",
      prompt:
        "Design a 90-day Customer Ascension System across all 5 Roseram tiers ($25, $100, $500, $1,000, $3,000) with milestone triggers, value check-ins, and high-trust upgrade invitations.",
      statValue: "5-TIER LTV",
      statLabel: "Up to $3,468.75 total net commission per ascending buyer",
      beforeTitle: "Hunts cold strangers every morning while ignoring existing buyers",
      beforePoints: [
        "Rebuilds trust from zero every single month on the hamster wheel",
        "Never shows Spark or Neural buyers what Hyper and Apex unlock",
      ],
      afterTitle: "Runs a deliberate 5-tier ascension flywheel that compounds LTV",
      afterPoints: [
        "Celebrates every buyer milestone and unlocks their logical next tier",
        "Generates effortless $375, $750, and $2,250 upgrades every month",
      ],
      nodes: [
        { tag: "01 · ENTRY", title: "Spark & Neural Wins", detail: "Build undeniable trust through fast foundation and traffic results.", tone: "sky" },
        { tag: "02 · MOMENTUM", title: "Agentic Proof", detail: "Help builders ship real tools and feel commercial confidence.", tone: "amber" },
        { tag: "03 · SCALE", title: "Hyper & Apex Leadership", detail: "Invite proven operators into $1,000 scale and $3,000 executive mastery.", tone: "emerald" },
      ],
      outputTitle: "5-Tier Ascension Roadmap",
      outputItems: [
        "Spark ($25) → Neural ($100): Triggered once first brief/offer is live",
        "Neural ($100) → Agentic ($500): Triggered once audience demands custom tools",
        "Agentic ($500) → Hyper/Apex ($1k–$3k): Triggered at scale & leadership stage",
      ],
      dialogue: [
        {
          speaker: "Marcus",
          style: "Loud, strategic, crystal clear",
          text: "Why on earth are you working ten times harder chasing ice-cold strangers every morning when you have buyers who ALREADY love you waiting for their next step?! The Roseram Product Suite was engineered like a staircase on PURPOSE!",
        },
        {
          speaker: "Devon",
          style: "Energetic, excited breakdown",
          text: "Look at the numbers! Someone starts at Spark for twenty-five bucks, levels up to Neural at a hundred, builds real AI apps in Agentic at five hundred, scales with Hyper at a thousand, and leads at Apex for three thousand! One great relationship isn't an eighteen-dollar sale — it's nearly THREE THOUSAND FIVE HUNDRED DOLLARS in eligible commissions!",
        },
        {
          speaker: "Marcus",
          style: "Authoritative closer",
          text: "Lead your buyers with genuine care, celebrate their wins, and never hesitate to invite them up the staircase when they're ready!",
        },
      ],
    }),
    buildExpandedSeed({
      id: "hyper-partner-standards-sub-affiliates",
      tierId: "hyper",
      tierName: "Roseram Hyper",
      tierLevel: "Masters level · $1,000",
      themeId: "hyper-obsidian",
      title: "Partner Recruitment & Standards: Scaling Your Reach Through A-Player Operators",
      hook: "One disciplined A-player partner with real integrity is worth more than 100 lazy hype-chasers.",
      summary:
        "Learn how Masters-level operators attract, onboard, and set uncompromising standards for strategic collaborators, creators, and joint-venture partners.",
      coreTruth:
        "You become the average of the partners you align your name with. Recruit for character, work ethic, and communication mastery.",
      actionDrill:
        "Write your 1-page Partner Standards Charter defining who you collaborate with, what joint value you create, and the ethical marketing rules you never compromise.",
      prompt:
        "Write an executive Joint-Venture & Creator Collaboration pitch for partnering with high-trust business educators to co-promote the 5-tier Roseram Product Suite.",
      statValue: "A-PLAYERS ONLY",
      statLabel: "Strategic collaborations multiply reach without losing integrity",
      beforeTitle: "Associates with sketchy hype promoters who damage brand trust",
      beforePoints: [
        "Trades long-term reputation for short-term gimmicks and spam",
        "Attracts refund-heavy buyers who never execute the material",
      ],
      afterTitle: "Aligns with respected creators, coaches, and disciplined operators",
      afterPoints: [
        "Borrows decades of established trust through genuine value workshops",
        "Scales Hyper and Apex conversions cleanly across warm audiences",
      ],
      nodes: [
        { tag: "01 · VET", title: "Character & Audience Fit", detail: "Partner strictly with voices whose audience values real skill.", tone: "amber" },
        { tag: "02 · CO-TEACH", title: "Live Proof Workshops", detail: "Deliver an unforgettable 60-minute teaching session for their audience.", tone: "sky" },
        { tag: "03 · WIN-WIN", title: "Aligned Incentives", detail: "Structure clean 75% suite positioning where everyone wins long-term.", tone: "emerald" },
      ],
      outputTitle: "Strategic Partner Playbook",
      outputItems: [
        "Target List: 20 respected newsletter writers, podcasters, and coaches",
        "Value Pitch: Offer a zero-fluff live workshop tailored to their audience",
        "Standards Charter: Zero fake income claims, 100% education-first selling",
      ],
      dialogue: [
        {
          speaker: "Marcus",
          style: "Commanding, intense, executive tone",
          text: "Your reputation is the most expensive asset you will EVER own! Don't you dare trade it for a quick spike with shady hype-bros! Inside Roseram Hyper, we scale reach by partnering with REAL A-players — respected newsletter writers, podcasters, and business mentors who care deeply about their audience!",
        },
        {
          speaker: "Devon",
          style: "Fired-up, practical strategist",
          text: "One ninety-minute live workshop in front of an A-player's trusted audience of five hundred serious operators can produce ten Hyper sales and three Apex sales in a SINGLE AFTERNOON! That's over fourteen thousand dollars in commissions — with zero ad spend and zero sleaze!",
        },
      ],
    }),
    buildExpandedSeed({
      id: "hyper-protecting-brand-equity-scale",
      tierId: "hyper",
      tierName: "Roseram Hyper",
      tierLevel: "Masters level · $1,000",
      themeId: "hyper-obsidian",
      title: "Protecting Brand Equity at Scale: Reputation, Delivery & Zero-Churn Systems",
      hook: "Fast money with sloppy integrity collapses in 6 months. Unshakeable brand equity pays you for 20 years.",
      summary:
        "Install the customer-experience, truthful positioning, and quality-control systems that make your brand immune to market cynicism as your Hyper income scales.",
      coreTruth:
        "Every promise you keep deposits compounding trust into your brand bank. Every exaggeration drains it.",
      actionDrill:
        "Audit all your public bios, sales pages, and DMs today: strip out any vague hype and replace it with concrete, honest, verifiable expectations.",
      prompt:
        "Create a Brand Equity & Customer Trust Protection checklist for scaling a high-ticket online education business past $15,000/month with zero reputational drag.",
      statValue: "20-YR BRAND",
      statLabel: "Compounding reputation outperforms every short-term trick",
      beforeTitle: "Overpromises easy riches and ignores buyers after checkout",
      beforePoints: [
        "Creates angry customers, chargebacks, and toxic public reviews",
        "Forces constant rebranding because nobody trusts the name twice",
      ],
      afterTitle: "Sets crystal-clear expectations and over-delivers on every tier",
      afterPoints: [
        "Turns buyers into vocal advocates who send warm referrals weekly",
        "Builds durable authority worthy of $3,000 Apex leadership buyers",
      ],
      nodes: [
        { tag: "01 · TRUTH", title: "Radical Honesty", detail: "Tell buyers clearly: the system works when THEY do the work.", tone: "ember" },
        { tag: "02 · CARE", title: "Fast Response Standards", detail: "Answer buyer questions with speed, respect, and real helpfulness.", tone: "sky" },
        { tag: "03 · PROOF", title: "Document Real Wins", detail: "Spotlight genuine operator progress — never fabricated screenshots.", tone: "emerald" },
      ],
      outputTitle: "Brand Equity Protection Charter",
      outputItems: [
        "Messaging Audit: 100% transparent pricing, effort, and commission disclaimers",
        "Buyer Care SLA: Clear onboarding steps and responsive guidance",
        "Referral Loop: Celebrate real customer breakthroughs publicly",
      ],
      dialogue: [
        {
          speaker: "Marcus",
          style: "Deep, commanding, unapologetically principled",
          text: "Look around the internet — it is a graveyard of loudmouths who made quick cash for six months by promising push-button riches, burned their own name to ashes, and had to disappear! We are NOT building a six-month gimmick — we are building a REAL LIFE and a twenty-year name!",
        },
        {
          speaker: "Devon",
          style: "Sharp, passionate agreement",
          text: "When you tell people the blunt truth — 'Yes, Roseram gives you the sharpest systems on earth, and YES, you still have to show up and build yourself into a disciplined operator' — the lazy ones leave and the real winners respect you for LIFE!",
        },
      ],
    }),
  ],

  // =========================================================================
  // APEX ADDITIONS (Lessons 30–36 -> 10 Total Apex Lessons for $3,000)
  // =========================================================================
  apex: [
    buildExpandedSeed({
      id: "apex-category-of-one-positioning",
      tierId: "apex",
      tierName: "Roseram Apex",
      tierLevel: "Leadership level · $3,000",
      themeId: "apex-sovereign",
      title: "Category-of-One Positioning: Becoming the Unquestioned Authority in Your Niche",
      hook: "Commodities fight over price. Category-of-One leaders set the standard and command $3,000 decisions without competition.",
      summary:
        "Architect a singular intellectual point of view, signature vocabulary, and executive positioning inside Roseram Apex so top buyers never compare you to cheaper alternatives.",
      coreTruth:
        "If prospects are comparing your price to three other accounts, you haven't built a Category of One yet.",
      actionDrill:
        "Write your 1-page Category Manifesto: name the broken industry orthodoxy you reject, the superior standard you stand for, and the exact caliber of leader you serve.",
      prompt:
        "Help me architect a Category-of-One executive positioning manifesto for my online business built around Roseram Apex ($3,000), defining my core thesis, enemy orthodoxy, and signature frameworks.",
      statValue: "ZERO RIVALS",
      statLabel: "Own the category instead of competing on discounts",
      beforeTitle: "Repeats the same recycled AI tips as 50,000 identical accounts",
      beforePoints: [
        "Gets price-shopped and ignored by serious executive decision-makers",
        "Blends into background noise with zero memorable philosophy",
      ],
      afterTitle: "Stands alone with an unmistakable voice, thesis, and standard",
      afterPoints: [
        "Attracts high-agency leaders who seek out YOUR perspective directly",
        "Commands $3,000 Apex sales ($2,250 commission) with zero discounting",
      ],
      nodes: [
        { tag: "01 · THESIS", title: "Own One Bold Truth", detail: "Anchor everything on a worldview people debate and remember.", tone: "ember" },
        { tag: "02 · LANGUAGE", title: "Signature Frameworks", detail: "Name your systems clearly so buyers quote your mental models.", tone: "amber" },
        { tag: "03 · STATURE", title: "Luxury Editorial Craft", detail: "Every video, deck, and message signals Apex-grade excellence.", tone: "emerald" },
      ],
      outputTitle: "Category-of-One Manifesto",
      outputItems: [
        "Core Thesis: 'Anyone can code an app; few become worthy of a real business'",
        "Contrarian Stand: Reject hustle theater and fake push-button shortcuts",
        "Executive Signature: Consistent luxury visual & vocal presence everywhere",
      ],
      dialogue: [
        {
          speaker: "Marcus",
          style: "Booming, sovereign executive presence",
          text: "Competition is for people who refuse to think originally! The moment a prospect asks you, 'Why is Roseram Apex three thousand dollars when some guy on YouTube has a forty-nine dollar course?' — that's not a price problem, that's a POSITIONING test!",
        },
        {
          speaker: "Devon",
          style: "Sharp, fired-up strategist",
          text: "Nobody walks into a private aviation terminal asking why it costs more than a Greyhound bus! Category-of-One leaders don't fight in the bargain bin — they define the philosophy, set the intellectual standard, and attract leaders who want the REAL thing!",
        },
        {
          speaker: "Marcus",
          style: "Commanding, inspiring closer",
          text: "Stop mimicking whoever went viral yesterday! Plant your flag, sharpen your core thesis, and become the ONLY voice in your market that sounds like YOU!",
        },
      ],
    }),
    buildExpandedSeed({
      id: "apex-boardroom-ai-strategy-roi",
      tierId: "apex",
      tierName: "Roseram Apex",
      tierLevel: "Leadership level · $3,000",
      themeId: "apex-sovereign",
      title: "Boardroom-Grade AI Strategy: Auditing Workflows, Risk & Enterprise ROI",
      hook: "Executives do not care about prompt hacks — they care about margin expansion, governance, and risk reduction.",
      summary:
        "Learn to speak the native language of founders, executives, and business owners so you articulate the strategic value of Roseram Apex ($3,000) with boardroom authority.",
      coreTruth:
        "Speak in tools and you get treated like IT support. Speak in EBITDA, leverage, and risk governance and you sit at the executive table.",
      actionDrill:
        "Draft a 1-page Executive AI Opportunity & Risk Audit showing a business leader 3 high-ROI workflow upgrades, 2 governance guardrails, and a 90-day rollout plan.",
      prompt:
        "Create a Boardroom-Grade AI Strategy & Governance Audit template that evaluates a company's workflow bottlenecks, data risk guardrails, and projected 12-month ROI.",
      statValue: "BOARDROOM ROI",
      statLabel: "Translate AI capability into executive margin & control",
      beforeTitle: "Talks to CEOs about shiny AI widgets and trendy prompt tricks",
      beforePoints: [
        "Sounds like a junior technician instead of a strategic advisor",
        "Fails to justify a $3,000 leadership-level investment",
      ],
      afterTitle: "Frames AI around operating leverage, governance, and net margin",
      afterPoints: [
        "Wins immediate respect from executives and founders with real budgets",
        "Makes $3,000 Roseram Apex an obvious, high-ROI leadership decision",
      ],
      nodes: [
        { tag: "01 · AUDIT", title: "Margin Bottlenecks", detail: "Identify where senior team hours are leaking into low-leverage work.", tone: "sky" },
        { tag: "02 · GOVERN", title: "Risk & Quality Control", detail: "Establish clear human review, security, and brand voice guardrails.", tone: "amber" },
        { tag: "03 · DEPLOY", title: "90-Day Executive Rollout", detail: "Sequence quick wins first to fund broader AI transformation.", tone: "emerald" },
      ],
      outputTitle: "Executive AI Strategy Brief",
      outputItems: [
        "Top 3 High-Margin Workflow Automations ranked by payback speed",
        "Data Privacy & Brand Voice Governance Policy (1-page executive standard)",
        "Quarterly KPI Scorecard tying AI deployment straight to net profit",
      ],
      dialogue: [
        {
          speaker: "Marcus",
          style: "Authoritative, calm, commanding executive",
          text: "If you walk up to a founder running a two-million-dollar business and start babbling about ten cool ChatGPT hacks, they are politely looking for the exit! Executives do NOT buy toys — executives buy margin, speed, governance, and peace of mind!",
        },
        {
          speaker: "Devon",
          style: "Crisp, energetic executive strategist",
          text: "Inside Roseram Apex, you learn to speak fluent BOARDROOM! You show a leader how to audit their operation, lock down risk, empower their team responsibly, and add six figures of operational leverage — and suddenly three thousand dollars looks like a rounding error!",
        },
      ],
    }),
    buildExpandedSeed({
      id: "apex-multi-product-revenue-portfolio",
      tierId: "apex",
      tierName: "Roseram Apex",
      tierLevel: "Leadership level · $3,000",
      themeId: "apex-sovereign",
      title: "Architecting Multi-Product Revenue Portfolios & High-Margin Cash Flow",
      hook: "One revenue stream is fragile. A structured portfolio spanning entry, mid-tier, high-ticket, and advisory is bulletproof.",
      summary:
        "Design your personal portfolio operating system combining all 5 Roseram commission tiers ($18.75 to $2,250) with high-margin advisory, digital assets, and owned equity.",
      coreTruth:
        "Operators chase one paycheck. Portfolio leaders engineer balanced cash-flow engines that thrive in every season.",
      actionDrill:
        "Map your 4-quadrant Revenue Portfolio: Cash-Flow Entry (Spark/Neural), Mid-Ticket Core (Agentic), High-Ticket Surge (Hyper/Apex), and Long-Term Equity Assets.",
      prompt:
        "Build a 12-month Multi-Product Revenue Portfolio plan combining 75% Roseram Suite commissions ($25–$3,000 tiers) with a high-margin advisory offer and quarterly cash-flow targets.",
      statValue: "4-ENGINE PORTFOLIO",
      statLabel: "Balanced entry velocity + high-ticket executive margins",
      beforeTitle: "Relies on one unpredictable income spike with wild cash swings",
      beforePoints: [
        "Experiences feast-or-famine stress every single quarter",
        "Leaves massive buyer segments unserved at the bottom or top",
      ],
      afterTitle: "Runs a 5-tier revenue portfolio engineered for resilient compounding",
      afterPoints: [
        "Daily Spark & Neural velocity covers baseline operating costs cleanly",
        "Hyper ($750) and Apex ($2,250) surges build serious investable surplus",
      ],
      nodes: [
        { tag: "01 · VELOCITY", title: "Spark + Neural Baseline", detail: "High-frequency daily conversions keep cash flow and leads warm.", tone: "sky" },
        { tag: "02 · CORE", title: "Agentic Builder Margin", detail: "$375 commissions reward hands-on demos and practical value.", tone: "amber" },
        { tag: "03 · SURGE", title: "Hyper + Apex Wealth", detail: "Just 4–6 monthly decisions unlock $6k–$15k+ in clean net surplus.", tone: "emerald" },
      ],
      outputTitle: "Apex Portfolio Cash-Flow Map",
      outputItems: [
        "Baseline Tier: Daily Spark & Neural organic search conversions",
        "Core Tier: Weekly Agentic demos & builder cohort invitations",
        "Executive Tier: Monthly Hyper & Apex advisory enrollments",
      ],
      dialogue: [
        {
          speaker: "Marcus",
          style: "Commanding, bold portfolio strategist",
          text: "Look at why the Roseram five-tier architecture is pure genius for a serious operator: Spark and Neural give you daily velocity and warm buyers every single week. Agentic gives you meaty three-hundred-seventy-five dollar margins. And Hyper and Apex give you massive seven-hundred-fifty and two-thousand-two-hundred-fifty dollar profit surges!",
        },
        {
          speaker: "Devon",
          style: "Fired-up, sharp wealth builder",
          text: "You don't gamble your entire month on one whale AND you don't grind yourself to dust selling twenty-five dollar widgets alone! You run a PORTFOLIO — calm, diversified, high-margin, and built to last!",
        },
      ],
    }),
    buildExpandedSeed({
      id: "apex-recruiting-high-agency-operators",
      tierId: "apex",
      tierName: "Roseram Apex",
      tierLevel: "Leadership level · $3,000",
      themeId: "apex-sovereign",
      title: "Recruiting, Leading & Retaining High-Agency Operators & Executive Teams",
      hook: "You cannot scale to real freedom if every single task dies the minute you step away from your laptop.",
      summary:
        "Learn how Apex leaders document SOPs, hire lean high-agency specialists, delegate outcomes instead of tasks, and multiply output without building bloated payroll.",
      coreTruth:
        "Solo heroics hit a hard ceiling. High-agency delegation backed by AI systems unlocks true time freedom.",
      actionDrill:
        "Record 3 crisp 5-minute Loom SOPs for the most repetitive non-core tasks draining your week (video clipping, formatting, CRM hygiene) so you are ready to delegate cleanly.",
      prompt:
        "Design a Lean AI-First Team Blueprint for a $20k–$50k/month online education business: define the first 3 specialist hires, exact scorecards, and weekly accountability rhythms.",
      statValue: "LEAN TEAM + AI",
      statLabel: "Small high-agency squad outperforms bloated 30-person agencies",
      beforeTitle: "Micromanages every tiny task and burns out at 70 hours a week",
      beforePoints: [
        "Spends executive brainpower on $15/hour administrative formatting",
        "Zero documented systems — business halts if they take a week off",
      ],
      afterTitle: "Leads a lean, AI-augmented team with crystal-clear scorecards",
      afterPoints: [
        "Protects founder focus strictly for vision, voice, and high-ticket sales",
        "Multiplies content and client care output 5× without chaos",
      ],
      nodes: [
        { tag: "01 · DOCUMENT", title: "5-Minute SOP Vault", detail: "Turn every repeatable workflow into a clean checklist + short video.", tone: "sky" },
        { tag: "02 · HIRE", title: "Test for Ownership", detail: "Hire on paid trial projects — never resumes or empty promises.", tone: "amber" },
        { tag: "03 · LEAD", title: "Outcome Scorecards", detail: "Manage weekly metrics and standards, never micromanage clicks.", tone: "emerald" },
      ],
      outputTitle: "Apex Delegation Architecture",
      outputItems: [
        "Hire #1: Media & Production Editor to multiply your voice across channels",
        "Hire #2: Operations & Buyer Concierge to protect client experience",
        "Weekly Cadence: 15-minute scorecard review every Monday morning",
      ],
      dialogue: [
        {
          speaker: "Marcus",
          style: "Loud, direct executive coach",
          text: "Let me give you the ultimate leadership reality check: if you're making ten thousand dollars a month online and you're still spending four hours a day resizing thumbnails and cleaning spreadsheets, you are the most overpaid intern in your own company!!",
        },
        {
          speaker: "Devon",
          style: "Laughing, sharp strategist",
          text: "Hahaha truth!! An Apex leader protects their energy for the three things nobody else can replace: your core voice, your strategic vision, and your highest-level relationships! Document the rest, combine lean A-player specialists with AI automation, and buy your life back!",
        },
      ],
    }),
    buildExpandedSeed({
      id: "apex-capital-allocation-durable-assets",
      tierId: "apex",
      tierName: "Roseram Apex",
      tierLevel: "Leadership level · $3,000",
      themeId: "apex-sovereign",
      title: "Capital Allocation, Reinvestment & Turning Commissions Into Durable Assets",
      hook: "Making $20,000 online and blowing it on rented status symbols is how fake gurus go broke in 18 months.",
      summary:
        "Install disciplined founder finance: separate taxes, operating reserves, growth reinvestment, and long-term compounding assets so your Roseram income builds real freedom.",
      coreTruth:
        "Income shows what you earned this month. Capital allocation decides whether you are free for the rest of your life.",
      actionDrill:
        "Set up your 4-Bucket Founder Allocation Split today (Tax Vault, Operating Reserve, Growth Reinvestment, Long-Term Wealth) before your next commission hits.",
      prompt:
        "Create a disciplined 4-Bucket Capital Allocation & Cash-Reserve framework for an independent online business owner scaling from $5,000/month to $30,000/month in commissions.",
      statValue: "4-BUCKET RULE",
      statLabel: "Turn active commissions into permanent financial sovereignty",
      beforeTitle: "Upgrades lifestyle instantly on the first big month and stays stressed",
      beforePoints: [
        "Gets blindsided by taxes and slow months with zero cash runway",
        "Confuses flashy rented toys with genuine financial independence",
      ],
      afterTitle: "Allocates every commission dollar with calm executive precision",
      afterPoints: [
        "Builds a 6-month cash fortress that eliminates desperate selling forever",
        "Converts online commissions into durable, cash-flowing wealth",
      ],
      nodes: [
        { tag: "01 · PROTECT", title: "Taxes + 6-Month Fortress", detail: "Sweep taxes and build unshakeable runway before lifestyle upgrades.", tone: "ember" },
        { tag: "02 · REINVEST", title: "Compound the Engine", detail: "Fund better production, owned media, and elite education.", tone: "sky" },
        { tag: "03 · OWN", title: "Durable Wealth Assets", detail: "Move surplus consistently into long-term compounding ownership.", tone: "emerald" },
      ],
      outputTitle: "Founder Capital Allocation Model",
      outputItems: [
        "30% Tax & Compliance Vault (untouchable — zero April panic ever)",
        "25% Operating Reserve & High-ROI Growth Reinvestment",
        "45% Living Standard + Long-Term Sovereign Asset Accumulation",
      ],
      dialogue: [
        {
          speaker: "Marcus",
          style: "Loud, fierce, brutally honest wealth mentor",
          text: "I have watched guys make thirty grand a month online, lease a Lamborghini the very next week to impress strangers who don't even like them, forget to save for taxes, and end up BROKE eighteen months later! Don't you EVER confuse loud spending with real wealth!",
        },
        {
          speaker: "Devon",
          style: "Sharp, grounded, high-conviction co-host",
          text: "Real Apex power is quiet, liquid, and sovereign! When you have six months of cash sitting in reserve, your taxes locked in a vault, and surplus compounding into real assets every month, you walk into every sales call with ZERO neediness — and ironically, that's when you close MORE deals than ever!",
        },
      ],
    }),
    buildExpandedSeed({
      id: "apex-crisis-leadership-under-pressure",
      tierId: "apex",
      tierName: "Roseram Apex",
      tierLevel: "Leadership level · $3,000",
      themeId: "apex-sovereign",
      title: "Crisis Leadership, Long-Term Resilience & Performing Under Real Pressure",
      hook: "Anybody looks like a genius when sales are effortless. Real leaders are forged in dry weeks, tech outages, and public criticism.",
      summary:
        "Develop the emotional fortitude, calm decision-making, and anti-fragile mindset required to lead a real business through market shifts, slow stretches, and haters.",
      coreTruth:
        "A slow week exposes amateurs and sharpens professionals. Never let temporary turbulence dictate permanent decisions.",
      actionDrill:
        "Write your Personal Pressure Protocol: the exact 3 physical and strategic actions you execute whenever a launch underperforms, a critique lands, or momentum dips.",
      prompt:
        "Build an Executive Resilience & Pressure Protocol for an online business founder facing a slow sales month, public criticism, or platform disruption — turning setbacks into fuel.",
      statValue: "ANTI-FRAGILE",
      statLabel: "Calm execution under pressure separates legends from quitters",
      beforeTitle: "Spirals emotionally after 3 quiet days or one negative comment",
      beforePoints: [
        "Abandons working systems prematurely in search of shiny objects",
        "Lets anonymous internet critics silence their voice and ambition",
      ],
      afterTitle: "Audits data calmly, doubles down on craft, and outlasts everyone",
      afterPoints: [
        "Treats criticism as proof they finally escaped obscurity",
        "Turns every obstacle into sharper content and stronger conviction",
      ],
      nodes: [
        { tag: "01 · STEADY", title: "Control Your State First", detail: "Never make strategic decisions from panic, anger, or exhaustion.", tone: "sky" },
        { tag: "02 · DATA", title: "Facts Over Feelings", detail: "Inspect inputs: offers made, content shipped, calls booked.", tone: "amber" },
        { tag: "03 · OUTLAST", title: "Relentless Consistency", detail: "Most competitors quit at month 4 — simply refusing to break wins.", tone: "emerald" },
      ],
      outputTitle: "Apex Pressure Protocol",
      outputItems: [
        "Step 1: Audit raw execution numbers before questioning the strategy",
        "Step 2: Ignore anonymous critics who have never built anything real",
        "Step 3: Double direct value output for 7 straight days to break inertia",
      ],
      dialogue: [
        {
          speaker: "Marcus",
          style: "Deep, booming, battle-tested leader",
          text: "Let me tell you something nobody in the shiny motivational clips ever admits: you WILL have a quiet week! You WILL get a nasty comment from some miserable stranger hiding behind an anime avatar! You WILL have a tech hiccup right before a launch! And THAT moment is the exact audition that proves whether you deserve a real business!",
        },
        {
          speaker: "Devon",
          style: "Fired-up, intense co-host",
          text: "Amateurs crumble on day one of resistance and run back to comfort! Apex leaders breathe, look at the raw numbers, laugh off the noise from people who've never built a lemonade stand, and execute twice as hard! You can't beat the person who simply refuses to break!",
        },
      ],
    }),
    buildExpandedSeed({
      id: "apex-five-year-sovereign-legacy-plan",
      tierId: "apex",
      tierName: "Roseram Apex",
      tierLevel: "Leadership level · $3,000",
      themeId: "apex-sovereign",
      title: "The 5-Year Legacy Masterplan: Freedom, Integrity & Generational Wealth Architecture",
      hook: "We did not build all of this just to pay next month's rent. We are designing the person, family, and legacy you leave behind.",
      summary:
        "Synthesize every lesson across Spark, Neural, Agentic, Hyper, and Apex into your concrete 5-Year Sovereign Life & Business Masterplan — tying money directly to meaning, health, freedom, and impact.",
      coreTruth:
        "Anyone can build an app in an afternoon. Spending five years becoming a person of undeniable character, craft, and courage builds a life worth living.",
      actionDrill:
        "Write your 5-Year Sovereign Manifesto across 4 pillars — Health & Discipline, Business & Cash Flow, Family & Freedom, and Impact — and sign it with today's date.",
      prompt:
        "Guide me through writing a concrete 5-Year Sovereign Life & Business Masterplan integrating my Roseram 5-tier revenue goals, daily character standards, health non-negotiables, and freedom milestones.",
      statValue: "5-YEAR LEGACY",
      statLabel: "Character + Craft + Cash Flow = A Real Sovereign Life",
      beforeTitle: "Drifts year to year reacting to bills, trends, and other people's rules",
      beforePoints: [
        "Has vague wishes instead of written 1-year and 5-year architecture",
        "Trades their best decades building someone else's dream",
      ],
      afterTitle: "Executes a written 5-Year Sovereign Blueprint with total ownership",
      afterPoints: [
        "Aligns daily habits, skills, and high-ticket income to real freedom",
        "Becomes the leader their family and future self are deeply proud of",
      ],
      nodes: [
        { tag: "01 · SELF", title: "Unbreakable Standards", detail: "Health, integrity, clarity, and daily personal mastery first.", tone: "ember" },
        { tag: "02 · ENGINE", title: "5-Tier Roseram Mastery", detail: "Compounding owned media, AI skill, and high-ticket trust.", tone: "amber" },
        { tag: "03 · LEGACY", title: "Time & Generational Freedom", detail: "Design every calendar week around the people and mission that matter.", tone: "emerald" },
      ],
      outputTitle: "5-Year Sovereign Architecture",
      outputItems: [
        "Year 1: Master Spark/Neural/Agentic · lock predictable $10k+/mo cash flow",
        "Year 2–3: Scale Hyper/Apex portfolio · build lean team + 12-mo cash fortress",
        "Year 4–5: Compound durable assets · complete calendar & geographic sovereignty",
      ],
      dialogue: [
        {
          speaker: "Marcus",
          style: "Powerful, booming, deeply inspiring capstone finale",
          text: "We started Episode One with one unapologetic truth, and we end Episode Thirty-Six with that exact same fire: ANYBODY can generate an app today! ANYBODY can copy code! What almost NOBODY has the guts to do is look in the mirror and build THEMSELVES into a person worthy of an extraordinary business and a real, sovereign life!",
        },
        {
          speaker: "Devon",
          style: "Passionate, proud, electric finale co-host",
          text: "Thirty-six full masterclasses across Spark, Neural, Agentic, Hyper, and Apex! You now have the foundation, the media engine, the AI building studio, the high-ticket scale matrix, and the executive leadership playbook — ZERO excuses left on planet Earth!",
        },
        {
          speaker: "Marcus",
          style: "Commanding, unforgettable closing rallying cry",
          text: "Don't let this sit on your hard drive! Download the masters, execute the drills, treat your standards as sacred, and go build a life your family and your future self will stand up and applaud! We'll see you at the top — now go GET IT!",
        },
      ],
    }),
  ],
};
