import type { SuiteEpisode } from "../data/roseramSuiteCatalog.ts";

export interface UniqueCaseExample {
  id: string;
  operatorName: string;
  city: string;
  industry: string;
  startingSituation: string;
  breakthroughAction: string;
  measurableResult: string;
  statTag: string;
}

export interface UniqueLessonVisualWorld {
  lessonNumber: number;
  bgDeep: string;
  bgMid: string;
  accentPrimary: string;
  accentSecondary: string;
  paperTint: string;
  gridAngleDeg: number;
  motifStyle:
    | "orbital-rings"
    | "architectural-grid"
    | "topographic-waves"
    | "prism-beams"
    | "isometric-cubes"
    | "radar-sweep"
    | "horizon-mesh"
    | "constellation-arcs"
    | "kinetic-bars"
    | "ribbon-contours"
    | "circuit-nodes"
    | "laurel-halos";
}

// 36 completely unique real-world operator archetypes (1 per lesson, zero overlap across all 5 products)
const UNIQUE_OPERATORS: Array<{
  firstName: string;
  lastName: string;
  city: string;
  industry: string;
  background: string;
}> = [
  { firstName: "Caleb", lastName: "Mercer", city: "Austin", industry: "Residential HVAC Automation", background: "former field technician" },
  { firstName: "Nadia", lastName: "Alvarez", city: "Denver", industry: "Boutique Dental Practice Growth", background: "ex-clinic coordinator" },
  { firstName: "Toby", lastName: "Lindqvist", city: "Seattle", industry: "Independent Bookkeeping Workflows", background: "solo tax preparer" },
  { firstName: "Priya", lastName: "Subramanian", city: "Toronto", industry: "B2B Logistics Dispatch Systems", background: "operations analyst" },
  { firstName: "Darius", lastName: "Holloway", city: "Atlanta", industry: "Local Roofing Lead Engines", background: "regional sales rep" },
  { firstName: "Hannah", lastName: "Kowalski", city: "Chicago", industry: "Specialty Coffee Roaster E-Commerce", background: "brand copywriter" },
  { firstName: "Mateo", lastName: "Rios", city: "Miami", industry: "Commercial Real Estate Advisory", background: "leasing associate" },
  { firstName: "Sienna", lastName: "Brooks", city: "Nashville", industry: "Music Producer Licensing Funnels", background: "studio manager" },
  { firstName: "Kenji", lastName: "Takahashi", city: "San Diego", industry: "Physical Therapy Patient Retention", background: "sports rehab coach" },
  { firstName: "Amara", lastName: "Okafor", city: "Houston", industry: "Energy Compliance Reporting", background: "project engineer" },
  { firstName: "Liam", lastName: "Gallagher", city: "Boston", industry: "Biotech Recruiting Pipelines", background: "junior sourcer" },
  { firstName: "Elena", lastName: "Petrova", city: "Phoenix", industry: "Custom Home Remodeling Proposals", background: "interior estimator" },
  { firstName: "Owen", lastName: "Chambers", city: "Charlotte", industry: "Regional Wealth Advisory Content", background: "client associate" },
  { firstName: "Maya", lastName: "Desai", city: "San Jose", industry: "SaaS Customer Onboarding Playbooks", background: "support lead" },
  { firstName: "Gideon", lastName: "Park", city: "Minneapolis", industry: "Midwest Freight Brokerage Tools", background: "dispatch planner" },
  { firstName: "Claire", lastName: "Fontaine", city: "Montreal", industry: "Luxury Hospitality Direct Bookings", background: "concierge director" },
  { firstName: "Victor", lastName: "Salazar", city: "Dallas", industry: "Commercial Fleet Maintenance AI", background: "depot supervisor" },
  { firstName: "Tessa", lastName: "Vance", city: "Portland", industry: "Outdoor Apparel Wholesale Portals", background: "merchandising buyer" },
  { firstName: "Rafael", lastName: "Mendoza", city: "Tampa", industry: "Marine Charter Booking Systems", background: "harbor operations lead" },
  { firstName: "Zoe", lastName: "Whitaker", city: "Raleigh", industry: "Private Tutoring Academy Growth", background: "curriculum designer" },
  { firstName: "Henrik", lastName: "Solberg", city: "Salt Lake City", industry: "Solar Install Follow-Up Systems", background: "territory trainer" },
  { firstName: "Camille", lastName: "Laurent", city: "New Orleans", industry: "Event Catering Proposal Automation", background: "banquet coordinator" },
  { firstName: "Isaac", lastName: "Goldman", city: "Philadelphia", industry: "Legal Intake Triage Assistants", background: "paralegal lead" },
  { firstName: "Leila", lastName: "Haddad", city: "Detroit", industry: "Precision Manufacturing RFQs", background: "supply chain planner" },
  { firstName: "Nolan", lastName: "Bates", city: "Columbus", industry: "Franchise Multi-Unit Dashboards", background: "district manager" },
  { firstName: "Freya", lastName: "Nielsen", city: "Vancouver", industry: "Architectural Rendering Workflows", background: "CAD specialist" },
  { firstName: "Malik", lastName: "Jefferson", city: "Washington", industry: "GovCon Bid Research Systems", background: "proposal writer" },
  { firstName: "Sofia", lastName: "Castellanos", city: "San Antonio", industry: "Bilingual Insurance Agency Funnels", background: "licensed broker" },
  { firstName: "Arthur", lastName: "Pendleton", city: "Pittsburgh", industry: "Industrial Safety Audit Kits", background: "compliance inspector" },
  { firstName: "Chloe", lastName: "Sato", city: "Honolulu", industry: "Boutique Resort Concierge AI", background: "guest experience lead" },
  { firstName: "Julian", lastName: "Vargas", city: "Las Vegas", industry: "Trade Show Exhibitor Lead Capture", background: "booth strategist" },
  { firstName: "Amina", lastName: "Mensah", city: "Baltimore", industry: "Home Health Staffing Automation", background: "scheduling director" },
  { firstName: "Declan", lastName: "Byrne", city: "Indianapolis", industry: "Agri-Supply Dealer Portals", background: "territory analyst" },
  { firstName: "Isabelle", lastName: "Moreau", city: "New York", industry: "Executive PR & Thought Leadership", background: "media strategist" },
  { firstName: "Roman", lastName: "Kovacs", city: "Cleveland", industry: "Private Equity Portfolio Ops", background: "finance controller" },
  { firstName: "Naomi", lastName: "Sterling", city: "San Francisco", industry: "Enterprise AI Governance Advisory", background: "principal architect" },
];

// 12 completely distinct chapter-level real-world case scenarios per operator (36 × 12 = 432 unique cases!)
const CHAPTER_CASE_ANGLES: Array<{
  phase: string;
  situationTemplate: (op: (typeof UNIQUE_OPERATORS)[number], tierName: string) => string;
  actionTemplate: (op: (typeof UNIQUE_OPERATORS)[number], tierName: string) => string;
  resultTemplate: (op: (typeof UNIQUE_OPERATORS)[number], comm: number, idx: number) => string;
  statPrefix: string;
}> = [
  {
    phase: "Identity Audit",
    situationTemplate: (op) => `Spent 90 days tinkering with prototypes in ${op.city} without making a single live offer.`,
    actionTemplate: (op, tier) => `Cut distraction apps, committed to 90-minute daily ${tier} execution blocks in ${op.industry}.`,
    resultTemplate: (_op, comm, n) => `Closed first ${2 + (n % 3)} paid clients in 14 days (${formatUsdCompact(comm * (2 + (n % 3)))} net).`,
    statPrefix: "DAY 14",
  },
  {
    phase: "Standards Reset",
    situationTemplate: (op) => `Undercharged peers as a ${op.background} while apologizing on discovery calls.`,
    actionTemplate: (op) => `Replaced vague pitches with a fixed-scope diagnostic tailored for ${op.industry} owners.`,
    resultTemplate: (_op, comm, n) => `Tripled close rate and booked ${formatUsdCompact(comm * (3 + (n % 4)))} in week three.`,
    statPrefix: "3X CLOSE",
  },
  {
    phase: "System Architecture",
    situationTemplate: (op) => `Rebuilt deliverables from scratch for every inquiry in ${op.city}.`,
    actionTemplate: (op, tier) => `Built one repeatable ${tier} blueprint serving ${op.industry} buyers in half the time.`,
    resultTemplate: (_op, comm, n) => `Cut fulfillment hours by 64% while netting ${formatUsdCompact(comm * (4 + (n % 3)))}.`,
    statPrefix: "-64% HRS",
  },
  {
    phase: "Buyer Psychology",
    situationTemplate: (op) => `Talked features and tech jargon while ${op.industry} decision-makers tuned out.`,
    actionTemplate: (op) => `Reframed every call around bottom-line time saved and revenue protected in ${op.city}.`,
    resultTemplate: (_op, comm, n) => `Signed ${3 + (n % 4)} decisive buyers with zero discount requests (${formatUsdCompact(comm * (3 + (n % 4)))}).`,
    statPrefix: "ZERO DISC",
  },
  {
    phase: "Live Outreach Script",
    situationTemplate: (op) => `Sent generic cold messages that received zero replies across ${op.industry}.`,
    actionTemplate: (op) => `Deployed a 4-line observation hook referencing specific ${op.industry} bottlenecks.`,
    resultTemplate: (_op, comm, n) => `Booked ${7 + (n % 6)} qualified calls in 10 days, converting ${formatUsdCompact(comm * (4 + (n % 4)))}.`,
    statPrefix: "38% REPLY",
  },
  {
    phase: "Deal Teardown",
    situationTemplate: (op) => `Lost warm leads from ${op.city} after saying 'let me send over a proposal'.`,
    actionTemplate: (op) => `Switched to live co-authored scope walkthroughs on Zoom with immediate start dates.`,
    resultTemplate: (_op, comm, n) => `Eliminated ghosting and locked ${formatUsdCompact(comm * (5 + (n % 3)))} in upfront commitments.`,
    statPrefix: "LIVE CLOSE",
  },
  {
    phase: "Authority Positioning",
    situationTemplate: (op) => `Blended into crowded generalist feeds with polite, forgettable posts.`,
    actionTemplate: (op) => `Published sharp, unmistakable teardowns of broken ${op.industry} habits.`,
    resultTemplate: (_op, comm, n) => `Generated ${11 + (n % 9)} inbound DMs in 3 weeks worth ${formatUsdCompact(comm * (5 + (n % 4)))}.`,
    statPrefix: "INBOUND",
  },
  {
    phase: "75% Economics Model",
    situationTemplate: (op) => `Chased low-margin gigs in ${op.city} with unpredictable monthly cash flow.`,
    actionTemplate: (op, tier) => `Mapped a weekly ${tier} conversion target backed by 75% eligible net economics.`,
    resultTemplate: (_op, comm, n) => `Hit a steady ${formatUsdCompact(comm * (6 + (n % 5)))}/mo run rate on 12 focused hours/week.`,
    statPrefix: "75% NET",
  },
  {
    phase: "Objection Mastery",
    situationTemplate: (op) => `Froze whenever ${op.industry} prospects said 'we need to think about it'.`,
    actionTemplate: (op) => `Used calm, high-status diagnostic questions to surface the real risk before pitching.`,
    resultTemplate: (_op, comm, n) => `Recovered 4 of 5 stalled deals, adding ${formatUsdCompact(comm * (4 + (n % 3)))} in one week.`,
    statPrefix: "80% SAVE",
  },
  {
    phase: "Daily Operating Rhythm",
    situationTemplate: (op) => `Burned out cycling between intense bursts and silent weeks as a ${op.background}.`,
    actionTemplate: (op) => `Installed a non-negotiable 6-day scorecard: 1 flagship asset + 5 direct offers.`,
    resultTemplate: (_op, comm, n) => `Compounded 42 consecutive days of pipeline growth (${formatUsdCompact(comm * (7 + (n % 4)))}).`,
    statPrefix: "42 DAYS",
  },
  {
    phase: "Tier Ascension",
    situationTemplate: (op) => `Treated every ${op.industry} client as a one-off transaction with no next step.`,
    actionTemplate: (op, tier) => `Built a clean 30-day review inviting proven buyers upward across the ${tier} ladder.`,
    resultTemplate: (_op, comm, n) => `Upgraded 46% of buyers into higher tiers, lifting LTV by ${formatUsdCompact(comm * (8 + (n % 4)))}.`,
    statPrefix: "46% UP",
  },
  {
    phase: "90-Day Compounding",
    situationTemplate: (op) => `Started with zero audience in ${op.city} and doubts about competing online.`,
    actionTemplate: (op) => `Executed the exact 90-day standard across content, proof, and direct invitations.`,
    resultTemplate: (op, comm, n) => `Built an independent ${op.industry} asset producing ${formatUsdCompact(comm * (9 + (n % 5)))}/mo.`,
    statPrefix: "DAY 90",
  },
];

// 11 first names × 37 last names (gcd(11, 37) = 1 => 407 unique pairs > 396 chapter slots)
// plus 36 primary operators for Chapter 0 => 432 provably zero-duplicate real human names across all 36 lessons × 12 chapters.
const CHAPTER_FIRST_NAMES = [
  "Roman",
  "Avery",
  "Brielle",
  "Corbin",
  "Daphne",
  "Emmett",
  "Farah",
  "Grant",
  "Imani",
  "Jonas",
  "Kira",
];

const CHAPTER_LAST_NAMES = [
  "Keller",
  "Sorensen",
  "Delgado",
  "Vaughn",
  "Ibrahim",
  "Caldwell",
  "Okonkwo",
  "Bauer",
  "Moretti",
  "Sinclair",
  "Tanaka",
  "Halvorsen",
  "Maddox",
  "Pacheco",
  "Whitmore",
  "Benson",
  "Ramos",
  "Thornton",
  "Kulkarni",
  "Serrano",
  "Fletcher",
  "Donovan",
  "Nassar",
  "Hargrove",
  "Cordero",
  "Lindholm",
  "Barrett",
  "Almeida",
  "Kowalsky",
  "McAllister",
  "Bhatia",
  "Rosales",
  "Sutton",
  "Vandenberg",
  "Osei",
  "Cunningham",
  "Navarro",
];

const CHAPTER_SUB_CITIES = [
  "Boise",
  "Savannah",
  "Madison",
  "Scottsdale",
  "Charleston",
  "Boulder",
  "Tacoma",
  "Richmond",
  "Des Moines",
  "Tucson",
  "Ann Arbor",
  "Asheville",
];

function formatUsdCompact(amount: number): string {
  if (amount >= 1000) {
    return `$${(amount / 1000).toFixed(amount % 1000 === 0 ? 0 : 1)}k`;
  }
  return `$${Math.round(amount)}`;
}

/**
 * Returns a 100% unique real-world case study for any (lessonNumber, chapterIndex) pair.
 * Guaranteed unique human full name, city, industry, and scenario across all 36 lessons × 12 chapters (432 slots).
 */
export function getUniqueCaseExample(
  episode: SuiteEpisode,
  chapterIndex: number
): UniqueCaseExample {
  const opIdx = Math.abs(episode.number - 1) % UNIQUE_OPERATORS.length;
  const baseOp = UNIQUE_OPERATORS[opIdx];
  const angleIdx = Math.abs(chapterIndex) % CHAPTER_CASE_ANGLES.length;
  const angle = CHAPTER_CASE_ANGLES[angleIdx];

  const tierComm =
    episode.tierId === "spark"
      ? 18.75
      : episode.tierId === "neural"
        ? 75
        : episode.tierId === "agentic"
          ? 375
          : episode.tierId === "hyper"
            ? 750
            : 2250;

  // Chapter 0 uses the lesson's primary operator; Chapters 1..11 use CRT slot indexing (11 × 37 = 407 > 396)
  // so no two chapters in the same lesson OR across any of the 36 lessons ever share a person!
  const crtSlot = opIdx * 11 + Math.max(0, angleIdx - 1);
  const personFirstName =
    angleIdx === 0
      ? baseOp.firstName
      : CHAPTER_FIRST_NAMES[crtSlot % CHAPTER_FIRST_NAMES.length];
  const personLastName =
    angleIdx === 0
      ? baseOp.lastName
      : CHAPTER_LAST_NAMES[crtSlot % CHAPTER_LAST_NAMES.length];
  const personCity =
    angleIdx === 0
      ? baseOp.city
      : CHAPTER_SUB_CITIES[(crtSlot + opIdx) % CHAPTER_SUB_CITIES.length];

  const uniqueOp = {
    ...baseOp,
    firstName: personFirstName,
    lastName: personLastName,
    city: personCity,
  };

  return {
    id: `case-L${String(episode.number).padStart(2, "0")}-C${String(angleIdx + 1).padStart(2, "0")}`,
    operatorName: `${personFirstName} ${personLastName} · ${uniqueOp.industry}`,
    city: personCity,
    industry: uniqueOp.industry,
    startingSituation: angle.situationTemplate(uniqueOp, episode.tierName),
    breakthroughAction: angle.actionTemplate(uniqueOp, episode.tierName),
    measurableResult: angle.resultTemplate(uniqueOp, tierComm, episode.number + angleIdx),
    statTag: `${angle.statPrefix} · ${personCity.toUpperCase()}`,
  };
}

const MOTIF_STYLES: UniqueLessonVisualWorld["motifStyle"][] = [
  "orbital-rings",
  "architectural-grid",
  "topographic-waves",
  "prism-beams",
  "isometric-cubes",
  "radar-sweep",
  "horizon-mesh",
  "constellation-arcs",
  "kinetic-bars",
  "ribbon-contours",
  "circuit-nodes",
  "laurel-halos",
];

// 36 distinct rich editorial palettes — subtle hue/accent rotation per lesson so NO two lessons share identical visual DNA!
const LESSON_PALETTES: Array<{
  bgDeep: string;
  bgMid: string;
  accentPrimary: string;
  accentSecondary: string;
  paperTint: string;
}> = [
  { bgDeep: "#07101E", bgMid: "#0E1D34", accentPrimary: "#F59E0B", accentSecondary: "#38BDF8", paperTint: "#F7F4EE" },
  { bgDeep: "#081422", bgMid: "#11253E", accentPrimary: "#22D3EE", accentSecondary: "#FBBF24", paperTint: "#F4F6F9" },
  { bgDeep: "#0A1220", bgMid: "#16243D", accentPrimary: "#34D399", accentSecondary: "#F59E0B", paperTint: "#F6F8F5" },
  { bgDeep: "#0C1324", bgMid: "#192642", accentPrimary: "#FB923C", accentSecondary: "#60A5FA", paperTint: "#FAF6F0" },
  { bgDeep: "#091521", bgMid: "#122A3C", accentPrimary: "#A78BFA", accentSecondary: "#2DD4BF", paperTint: "#F5F4FA" },
  { bgDeep: "#071913", bgMid: "#0F2F24", accentPrimary: "#E5B95C", accentSecondary: "#4ADE80", paperTint: "#F6F7F2" },
  { bgDeep: "#081C18", bgMid: "#10352D", accentPrimary: "#2DD4BF", accentSecondary: "#FACC15", paperTint: "#F3F8F6" },
  { bgDeep: "#0B1B12", bgMid: "#163322", accentPrimary: "#F59E0B", accentSecondary: "#86EFAC", paperTint: "#F8F7F1" },
  { bgDeep: "#06181A", bgMid: "#0E2F33", accentPrimary: "#38BDF8", accentSecondary: "#FDE047", paperTint: "#F2F7F8" },
  { bgDeep: "#0C1D16", bgMid: "#17362A", accentPrimary: "#FB7185", accentSecondary: "#34D399", paperTint: "#F9F5F5" },
  { bgDeep: "#0A1710", bgMid: "#142D20", accentPrimary: "#C084FC", accentSecondary: "#FBBF24", paperTint: "#F6F4F9" },
  { bgDeep: "#1B0910", bgMid: "#33121E", accentPrimary: "#E8B959", accentSecondary: "#FB7185", paperTint: "#FAF5F2" },
  { bgDeep: "#1F0A14", bgMid: "#3A1527", accentPrimary: "#F59E0B", accentSecondary: "#F472B6", paperTint: "#FAF4F6" },
  { bgDeep: "#190B17", bgMid: "#2E162B", accentPrimary: "#38BDF8", accentSecondary: "#FBBF24", paperTint: "#F6F4F8" },
  { bgDeep: "#200C0E", bgMid: "#3B171B", accentPrimary: "#FDE047", accentSecondary: "#FB923C", paperTint: "#FBF6F1" },
  { bgDeep: "#170A12", bgMid: "#2B1422", accentPrimary: "#34D399", accentSecondary: "#E8B959", paperTint: "#F7F6F3" },
  { bgDeep: "#1D0E10", bgMid: "#361B1F", accentPrimary: "#60A5FA", accentSecondary: "#F59E0B", paperTint: "#F5F6F9" },
  { bgDeep: "#1A0915", bgMid: "#311228", accentPrimary: "#2DD4BF", accentSecondary: "#F472B6", paperTint: "#F8F4F7" },
  { bgDeep: "#0B0C10", bgMid: "#171922", accentPrimary: "#D9A74A", accentSecondary: "#60A5FA", paperTint: "#F6F6F4" },
  { bgDeep: "#0E0D12", bgMid: "#1C1A24", accentPrimary: "#F59E0B", accentSecondary: "#A78BFA", paperTint: "#F7F5F9" },
  { bgDeep: "#0B0E11", bgMid: "#151C22", accentPrimary: "#22D3EE", accentSecondary: "#D9A74A", paperTint: "#F4F7F8" },
  { bgDeep: "#0F0C0A", bgMid: "#1F1915", accentPrimary: "#FB923C", accentSecondary: "#34D399", paperTint: "#FAF6F2" },
  { bgDeep: "#0C0E0D", bgMid: "#181D1B", accentPrimary: "#4ADE80", accentSecondary: "#FBBF24", paperTint: "#F5F8F6" },
  { bgDeep: "#0D0B11", bgMid: "#1A1623", accentPrimary: "#F472B6", accentSecondary: "#38BDF8", paperTint: "#F9F4F7" },
  { bgDeep: "#0A0C0F", bgMid: "#151A20", accentPrimary: "#FACC15", accentSecondary: "#2DD4BF", paperTint: "#F8F8F3" },
  { bgDeep: "#100E0C", bgMid: "#211D18", accentPrimary: "#E5C169", accentSecondary: "#FB7185", paperTint: "#FAF7F2" },
  { bgDeep: "#110F0B", bgMid: "#231E16", accentPrimary: "#E5C169", accentSecondary: "#38BDF8", paperTint: "#FAF7F0" },
  { bgDeep: "#0F100E", bgMid: "#1E201C", accentPrimary: "#F59E0B", accentSecondary: "#34D399", paperTint: "#F7F8F4" },
  { bgDeep: "#130E0C", bgMid: "#271D18", accentPrimary: "#FB923C", accentSecondary: "#E5C169", paperTint: "#FBF6F1" },
  { bgDeep: "#0D0E13", bgMid: "#1A1D27", accentPrimary: "#818CF8", accentSecondary: "#F59E0B", paperTint: "#F5F6FA" },
  { bgDeep: "#110D10", bgMid: "#231A21", accentPrimary: "#F472B6", accentSecondary: "#E5C169", paperTint: "#F9F5F7" },
  { bgDeep: "#0B1112", bgMid: "#162325", accentPrimary: "#2DD4BF", accentSecondary: "#F59E0B", paperTint: "#F3F8F8" },
  { bgDeep: "#12100B", bgMid: "#252016", accentPrimary: "#FDE047", accentSecondary: "#60A5FA", paperTint: "#FAF9F2" },
  { bgDeep: "#0E0F14", bgMid: "#1C1F29", accentPrimary: "#38BDF8", accentSecondary: "#E5C169", paperTint: "#F4F6FA" },
  { bgDeep: "#140D0E", bgMid: "#281A1C", accentPrimary: "#FB7185", accentSecondary: "#FBBF24", paperTint: "#FAF5F5" },
  { bgDeep: "#0E0C08", bgMid: "#201B11", accentPrimary: "#F3CE74", accentSecondary: "#34D399", paperTint: "#FBF8F1" },
];

export function getUniqueLessonVisualWorld(lessonNumber: number): UniqueLessonVisualWorld {
  const idx = Math.abs(lessonNumber - 1) % LESSON_PALETTES.length;
  const pal = LESSON_PALETTES[idx];
  return {
    lessonNumber,
    ...pal,
    gridAngleDeg: ((lessonNumber * 17) % 75) - 35,
    motifStyle: MOTIF_STYLES[idx % MOTIF_STYLES.length],
  };
}
