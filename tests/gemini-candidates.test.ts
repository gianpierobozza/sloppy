import { extractStructuredJokes, pickBestCandidate } from "../src/server/gemini/candidates.js";
import type { GeminiGenerateResponse } from "../src/server/gemini/types.js";

const payload: GeminiGenerateResponse = {
  candidates: [
    {
      content: {
        parts: [
          {
            text: '{"joke":"Management replaced discovery with vibe coding, so now the prototype and the excuse ship together."}',
          },
        ],
      },
    },
    {
      content: {
        parts: [
          {
            text: '{"joke":"Because the AI roadmap was cheaper than admitting nobody had a plan."}',
          },
        ],
      },
    },
  ],
};

const jokes = extractStructuredJokes(payload);
assert(jokes.length === 2, "structured extraction should keep both valid JSON joke payloads");

const bestValid = pickBestCandidate(jokes, "", true);
assert(bestValid !== null, "best valid candidate should be present");
assert(
  bestValid?.joke ===
    "Management replaced discovery with vibe coding, so now the prototype and the excuse ship together.",
  "best valid candidate should prefer the stronger standalone joke",
);

const bestAny = pickBestCandidate(
  [
    '{"notJoke":true}',
    "The board replaced strategy with an AI roadmap, which was efficient because neither one needed to work.",
  ],
  "",
  false,
);
assert(bestAny !== null, "best any candidate should survive even when some inputs are junk");

console.log("gemini-candidates tests passed");

function assert(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(message);
  }
}
