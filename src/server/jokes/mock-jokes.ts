const MOCK_JOKE_LEADS = [
  "The board said the AI roadmap was a strategy",
  "Our startup replaced product management with a chatbot",
  "Big tech promised the new copilot would remove complexity",
  "Management declared the AI initiative production-ready",
  "The founder called the latest model a complete business plan",
] as const;

const MOCK_JOKE_ENDINGS = [
  "so now the outage has a keynote and a brand voice.",
  "which is brave for software that still needs three people to explain the dashboard.",
  "and somehow every solved problem came back with a subscription tier.",
  "so the only thing fully automated is the confidence.",
  "and the postmortem now reads like venture capital fan fiction.",
] as const;

export function generateMockJoke(previousJoke: string): string {
  for (let attempts = 0; attempts < 6; attempts += 1) {
    const joke = `${sample(MOCK_JOKE_LEADS)} ${sample(MOCK_JOKE_ENDINGS)}`;

    if (joke !== previousJoke) {
      return joke;
    }
  }

  return `${sample(MOCK_JOKE_LEADS)} ${sample(MOCK_JOKE_ENDINGS)}`;
}

function sample(values: readonly string[]): string {
  return values[Math.floor(Math.random() * values.length)] ?? values[0] ?? "";
}
