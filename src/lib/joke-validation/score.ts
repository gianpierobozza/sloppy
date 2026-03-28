import { OFF_TONE_PHRASES, THEME_TERMS } from "./constants.js";
import { getWordCount } from "./normalize.js";
import { containsStoryLikeFormatting, looksLikeStandaloneStart } from "./validate.js";

export function scoreSentence(sentence: string): number {
  const lower = sentence.toLowerCase();
  let score = 0;

  if (looksLikeStandaloneStart(sentence)) {
    score += 4;
  }

  if (!sentence.includes("?")) {
    score += 2;
  }

  if (!containsStoryLikeFormatting(sentence)) {
    score += 1;
  }

  if (THEME_TERMS.some((term) => lower.includes(term))) {
    score += 3;
  }

  if (
    lower.includes("because") ||
    lower.includes("which") ||
    lower.includes("apparently") ||
    lower.includes("instead")
  ) {
    score += 1;
  }

  const wordCount = getWordCount(sentence);

  if (wordCount >= 10 && wordCount <= 26) {
    score += 2;
  }

  if (OFF_TONE_PHRASES.some((phrase) => lower.includes(phrase))) {
    score -= 5;
  }

  return score;
}
