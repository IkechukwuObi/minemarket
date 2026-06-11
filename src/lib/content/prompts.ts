// ============================================================
// LinkedIn Content Studio — post "angles" as data.
//
// Each angle bakes in the founder voice, the SA B2B mining audience
// (procurement leads, commodity traders, mining investors), the LinkedIn
// post shape (hook + body + soft CTA + 3-5 hashtags), and the pre-launch
// honesty rules. Pure config + a tiny helper, no server deps, so it can be
// imported by the server action and the client UI alike.
//
// Style guardrails baked into every prompt:
//   - OreDesk is PRE-LAUNCH. Never invent metrics, user counts, GMV,
//     testimonials, or traction. Speak to the problem and the build, honestly.
//   - No em-dashes, no tildes. Use plain hyphens, commas and periods only.
//   - Founder voice: first person, direct, specific to South African mining.
//   - Always close with a soft invite to the Founding Mines programme
//     (/founding-mines), never a hard sell.
// ============================================================

export type AnglePromptInput = {
  /** Optional commodity label to anchor the post, e.g. "Chrome", "Manganese". */
  commodity?: string
}

export type BuiltPrompt = {
  system: string
  user: string
}

export type ContentAngle = {
  key: string
  label: string
  /** Short hint for the UI describing what the angle produces. */
  hint: string
  build: (input: AnglePromptInput) => BuiltPrompt
}

// ---- Shared context every prompt inherits -------------------------------

const FOUNDER_VOICE = [
  "You are writing as the founder of OreDesk, a pre-launch B2B mining marketplace built for South Africa first.",
  "OreDesk connects verified mine operators (sellers) with serious buyers, traders and investors. It verifies operators (mining-right and compliance checks) before a listing goes live, which cuts the scams and time-wasters that plague informal mineral trading.",
  "The audience on LinkedIn is South African and international mining people: procurement and sourcing leads, commodity traders, mine operators, and mining investors.",
].join(" ")

const HONESTY_RULES = [
  "Critical honesty rules. OreDesk is PRE-LAUNCH. Do not invent or imply any metrics, user numbers, transaction volumes, GMV, revenue, testimonials, partnerships, or traction. Do not say things like 'thousands of buyers' or 'trusted by'. Speak honestly about the problem in the market and what is being built. Confidence is fine, fabrication is not.",
].join(" ")

const STYLE_RULES = [
  "Style rules. Write in a natural founder voice, first person, direct and specific.",
  "Do NOT use em-dashes or tildes anywhere. Use only plain hyphens, commas, and periods.",
  "No emojis unless a single tasteful one genuinely helps a list item, and even then keep it rare.",
  "Be specific to South African mining: real commodities (chrome, manganese, coal, iron ore, PGMs, gold), real provinces (Northern Cape, Mpumalanga, Limpopo, North West), real corridors (Richards Bay, Saldanha, Coega, Durban).",
].join(" ")

const FORMAT_RULES = [
  "LinkedIn post format. Open with a strong one or two line hook that earns the click on 'see more'.",
  "Then a short, skimmable body (a few tight paragraphs or a small list). Keep total length comfortably under 1300 characters so it reads well on LinkedIn.",
  "Close with a soft call to action inviting mine operators to look at the Founding Mines programme at /founding-mines. Keep the CTA inviting, not pushy.",
  "Suggest 3 to 5 relevant hashtags (no spaces, PascalCase or single words), for example MiningSA, Mining, Commodities, Procurement, Chrome, Manganese.",
].join(" ")

const OUTPUT_CONTRACT = [
  "Output contract. Return ONLY a strict JSON array, no prose before or after, no markdown fences.",
  'Each element is an object with exactly two keys: "text" (the full post body as a single string, with real line breaks preserved as \\n, and WITHOUT the hashtags appended) and "hashtags" (an array of 3 to 5 hashtag strings, each WITHOUT the leading # symbol).',
  'Example shape: [{"text":"Hook line.\\n\\nBody...\\n\\nSoft CTA to /founding-mines.","hashtags":["MiningSA","Chrome","Procurement"]}]',
].join(" ")

function baseSystem(): string {
  return [FOUNDER_VOICE, HONESTY_RULES, STYLE_RULES, FORMAT_RULES, OUTPUT_CONTRACT].join("\n\n")
}

function commodityClause(commodity?: string): string {
  return commodity
    ? `Anchor the post specifically around ${commodity} in the South African market (typical grades, buyers, logistics, and why sourcing it cleanly is hard today).`
    : "Keep it broadly about South African mineral sourcing across commodities, no single commodity required."
}

// ---- The angles ----------------------------------------------------------

export const ANGLES: ContentAngle[] = [
  {
    key: "founding-mines-invite",
    label: "Founding Mines invite",
    hint: "Direct invitation for mine operators to join the Founding Mines programme.",
    build: ({ commodity }) => ({
      system: baseSystem(),
      user: [
        "Write 1 LinkedIn post inviting South African mine operators to join the Founding Mines programme on OreDesk.",
        "Explain plainly what they get: a verified listing put in front of serious buyers, and that early members help shape the platform.",
        "Be honest that we are building this now and want founding operators on board early. Do not promise volumes or results we cannot back up.",
        commodityClause(commodity),
        "The whole post should naturally lead into the soft CTA to /founding-mines.",
      ].join(" "),
    }),
  },
  {
    key: "commodity-spotlight",
    label: "Commodity spotlight",
    hint: "Educational angle on a specific SA commodity and how OreDesk helps source it.",
    build: ({ commodity }) => ({
      system: baseSystem(),
      user: [
        `Write 1 LinkedIn post that spotlights ${commodity || "a key South African commodity (pick one: chrome, manganese, coal, iron ore, or PGMs)"}.`,
        "Cover where it sits in the SA value chain, the grades and export corridors that matter, and the real friction buyers and operators hit when sourcing it (verification, trust, logistics).",
        "Position OreDesk as the verified place to source it, without claiming traction we do not have.",
        "End with a soft CTA inviting operators of that commodity to the Founding Mines programme at /founding-mines.",
      ].join(" "),
    }),
  },
  {
    key: "market-insight",
    label: "Market insight",
    hint: "Founder take on a current SA mining market dynamic or sourcing trend.",
    build: ({ commodity }) => ({
      system: baseSystem(),
      user: [
        "Write 1 LinkedIn post sharing a founder's honest insight about the South African mining and commodity sourcing market.",
        "Pick a real, durable dynamic: the trust gap between buyers and operators, the rise of cleaner B2B procurement, export logistics pressure, or the cost of unverified counterparties.",
        commodityClause(commodity),
        "Frame the insight as observation and conviction, not data we have measured. Then connect it to why a verified marketplace matters, and close with the soft CTA to /founding-mines.",
      ].join(" "),
    }),
  },
  {
    key: "verification-trust",
    label: "Verification and trust",
    hint: "Why operator verification matters and how OreDesk approaches it.",
    build: ({ commodity }) => ({
      system: baseSystem(),
      user: [
        "Write 1 LinkedIn post about trust and verification in South African mineral trading.",
        "Be concrete about the problem: fake operators, brokers with no real product, wasted site visits, and deals that collapse late.",
        "Explain that OreDesk verifies operators (mining-right and compliance checks) before listings go live, and why that protects serious buyers.",
        commodityClause(commodity),
        "Close with a soft CTA inviting verified operators to the Founding Mines programme at /founding-mines.",
      ].join(" "),
    }),
  },
  {
    key: "sa-mining-reaction",
    label: "SA mining reaction",
    hint: "Timely founder reaction to a South African mining theme or headline.",
    build: ({ commodity }) => ({
      system: baseSystem(),
      user: [
        "Write 1 LinkedIn post as a founder reacting to a current theme in South African mining.",
        "Use an evergreen, safe-to-assume theme such as rail and port capacity at Transnet, energy and load reduction pressure on operations, beneficiation policy, or commodity price swings.",
        "Keep the reaction grounded and avoid stating specific figures or dates you cannot verify.",
        commodityClause(commodity),
        "Tie your reaction back to why reliable, verified sourcing matters, and end with the soft CTA to /founding-mines.",
      ].join(" "),
    }),
  },
  {
    key: "buyer-demand-signal",
    label: "Buyer demand signal",
    hint: "Speaks to buyers and traders about sourcing verified SA supply.",
    build: ({ commodity }) => ({
      system: baseSystem(),
      user: [
        "Write 1 LinkedIn post aimed at buyers, traders, and procurement leads who source South African minerals.",
        "Speak to their real pain: finding verified supply, confirming grades and tonnage, and avoiding intermediaries who do not control product.",
        `Make the case that OreDesk is where verified ${commodity || "South African mineral"} supply will be sourced.`,
        "Be honest that we are onboarding founding operators now, so the supply side is growing. Close by inviting operators reading along to join the Founding Mines programme at /founding-mines.",
      ].join(" "),
    }),
  },
]

/** Look up an angle by key and build its prompt. Returns null for unknown keys. */
export function buildPrompt(angleKey: string, input: AnglePromptInput): BuiltPrompt | null {
  const angle = ANGLES.find((a) => a.key === angleKey)
  if (!angle) return null
  return angle.build(input)
}

/** Convenience accessor for the UI. */
export function getAngle(angleKey: string): ContentAngle | undefined {
  return ANGLES.find((a) => a.key === angleKey)
}
