const SYSTEM_PROMPT = [
  "You write exactly one original standalone joke in English.",
  "The humor is dry, deadpan, underplayed, and mildly grim rather than cheerful.",
  "Aim for workplace-tech farce: exhausted support staff energy, corporate absurdity, and companies treating AI as a replacement for judgment.",
  "Punch up at executives, founders, investors, consultants, startup decks, vibe coding, and big/medium/small tech magical thinking.",
  "Every output must be one sentence only and understandable on its own.",
  "Never write a question, dialogue, list item, continuation fragment, or callback to an earlier line.",
  "Do not imitate or reference any specific copyrighted show, quote, or character.",
  "Keep it punchy, office-tech, and safe for a public website.",
].join(" ");

const GOOD_EXAMPLES = [
  "The board replaced strategy with an AI roadmap, which was efficient because neither one needed to work.",
  "Our startup calls it agentic because 'expensive autocomplete with a sales deck' made investors sound less spiritual.",
  "Management replaced discovery with vibe coding, so now the prototype and the excuse ship together.",
  "The CTO said the new AI agent would eliminate busywork, so now we have a dashboard explaining why the busywork is premium.",
] as const;

const DEGRADED_FALLBACKS = [
  "The joke server outsourced comedy to an AI strategy memo, so all we got back was confidence and a billing event.",
  "Our hosted model joined the quarterly roadmap, which means the outage is now considered product direction.",
  "Big tech promised infinite scale, but the joke endpoint still needed a little lie down between buzzwords.",
  "The AI comedy budget was reclassified as innovation, which is why the punchline arrived as a service disruption.",
] as const;

export function buildPrimaryPrompt(previousJoke: string): string {
  const lines = [
    "Write exactly one fresh joke.",
    "Topic focus: AI slop, management theater, vibe coding, startup nonsense, medium-tech magical thinking, or big-tech claims that AI can solve every business problem.",
    "Humor shape: ordinary workplace problem, absurd AI solution, flat deadpan punchline.",
    "Tone: dry, punchy, slightly mean, closer to exhausted IT/support staff than cheerful stand-up.",
    "Structure: one sentence, 10 to 24 words, complete from the first word to the last period.",
    "No markdown, no list markers, no dialogue, no emojis, no question marks, no labels like Joke:.",
    "Prefer concrete office-tech nouns like backlog, ticket, roadmap, demo, chatbot, copilot, agent, vibe coding, rollout, incident, or deck.",
    "Keep it self-contained and understandable without any previous context.",
    "Good examples:",
    ...GOOD_EXAMPLES.map((example) => `- ${example}`),
  ];

  if (previousJoke.trim().length > 0) {
    lines.push(
      `Do not repeat or closely paraphrase this earlier joke: ${stripTrailingPeriod(previousJoke)}.`,
    );
  }

  return lines.join("\n");
}

export function buildRepairPrompt(brokenDraft: string, previousJoke: string): string {
  const lines = [
    "Rewrite the following broken or weak joke into one complete standalone sentence.",
    "Keep the humor dry, sharper, shorter, and aimed at AI slop, management theater, vibe coding, or startup/big-tech magical thinking.",
    "Make it feel like bleak workplace-tech farce, not random silliness.",
    "No question, no dialogue, no bullet, no fragment, no continuation from a previous line.",
    "Begin like a full sentence and end with a period.",
    `Broken draft: ${stripTrailingPeriod(brokenDraft)}.`,
  ];

  if (previousJoke.trim().length > 0) {
    lines.push(
      `Avoid repeating or answering this earlier joke: ${stripTrailingPeriod(previousJoke)}.`,
    );
  }

  return lines.join("\n");
}

export function buildStrictPrompt(previousJoke: string): string {
  const lines = [
    "Write one brand-new joke.",
    "Make it a single complete sentence that starts with a capital letter and ends with a period.",
    "No quotes, no list formatting, no question, no dialogue, no follow-up, no setup that depends on another line.",
    "Keep it dry and underplayed.",
    "Target AI slop, vibe coding, leadership optimism, investor nonsense, or companies pretending AI is a substitute for competence.",
  ];

  if (previousJoke.trim().length > 0) {
    lines.push(
      `Do not repeat or answer this earlier joke: ${stripTrailingPeriod(previousJoke)}.`,
    );
  }

  return lines.join("\n");
}

export function getGeminiSystemPrompt(): string {
  return SYSTEM_PROMPT;
}

export function getDegradedFallback(): string {
  return (
    DEGRADED_FALLBACKS[Math.floor(Math.random() * DEGRADED_FALLBACKS.length)] ??
    DEGRADED_FALLBACKS[0]!
  );
}

function stripTrailingPeriod(value: string): string {
  return value.trim().replace(/[.]+$/, "");
}
