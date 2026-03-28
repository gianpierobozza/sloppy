import { finalizeSentence, normalizeRawJoke } from "../src/lib/joke-validation/normalize.js";
import { scoreSentence } from "../src/lib/joke-validation/score.js";
import {
  containsStoryLikeFormatting,
  looksLikeStandaloneStart,
} from "../src/lib/joke-validation/validate.js";

assert(
  normalizeRawJoke(
    'Joke: "Management replaced discovery with vibe coding, so now the prototype and the excuse ship together."',
  ) ===
    "Management replaced discovery with vibe coding, so now the prototype and the excuse ship together.",
  "normalizeRawJoke should remove wrappers and labels",
);

assert(
  finalizeSentence("Management replaced the backlog with an AI roadmap!") ===
    "Management replaced the backlog with an AI roadmap.",
  "finalizeSentence should normalize ending punctuation",
);

assert(
  looksLikeStandaloneStart("Management replaced discovery with vibe coding."),
  "standalone start should accept full-sentence openings",
);

assert(
  !looksLikeStandaloneStart("because the roadmap was cheaper than judgment."),
  "standalone start should reject continuation openings",
);

assert(
  containsStoryLikeFormatting("Now, here's how the busy work went down: - Big tech CEO announced magic."),
  "story-like formatting should be detected",
);

assert(
  scoreSentence(
    "Management replaced discovery with vibe coding, so now the prototype and the excuse ship together.",
  ) >
    scoreSentence("As a former high school student with a PhD, I had the opportunity to help out."),
  "strong satire should outscore off-tone autobiographical junk",
);

console.log("joke-validation-module tests passed");

function assert(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(message);
  }
}
