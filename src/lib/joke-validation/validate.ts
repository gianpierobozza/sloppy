import { CONTINUATION_OPENINGS, OFF_TONE_PHRASES } from "./constants.js";
import {
  finalizeSentence,
  getWordCount,
  normalizeForComparison,
  stripWrappingQuotes,
} from "./normalize.js";

export function selectBestSentence(
  value: string,
  scoreSentence: (sentence: string) => number,
): string | null {
  const matches = value.match(/[^.!?\n]+[.!?]+["')\]]*/g);

  if (matches === null) {
    return null;
  }

  const ranked = matches
    .map((sentence) => finalizeSentence(sentence))
    .filter((sentence) => sentence.length > 0)
    .sort((left, right) => scoreSentence(right) - scoreSentence(left));

  return ranked[0] ?? null;
}

export function salvageStandaloneLine(value: string): string | null {
  const candidate = stripWrappingQuotes(value).trim();

  if (candidate.length === 0 || /[?]/.test(candidate) || candidate.includes("\n")) {
    return null;
  }

  if (!looksLikeStandaloneStart(candidate)) {
    return null;
  }

  const wordCount = getWordCount(candidate);

  if (wordCount < 7 || wordCount > 36) {
    return null;
  }

  if (containsStoryLikeFormatting(candidate)) {
    return null;
  }

  return `${candidate.replace(/[.!?]+$/, "")}.`;
}

export function collectValidationReasons(joke: string, previousJoke: string): string[] {
  const reasons: string[] = [];
  const lower = joke.toLowerCase();
  const wordCount = getWordCount(joke);

  if (joke.length === 0) {
    reasons.push("empty-after-sanitize");
  }

  if (wordCount < 7 || wordCount > 36) {
    reasons.push("word-count-out-of-range");
  }

  if (joke.includes("\n")) {
    reasons.push("multiline");
  }

  if (joke.includes("?")) {
    reasons.push("question-format");
  }

  if (!joke.endsWith(".")) {
    reasons.push("missing-final-period");
  }

  if (!looksLikeStandaloneStart(joke)) {
    reasons.push("fragment-opening");
  }

  if (containsStoryLikeFormatting(joke)) {
    reasons.push("story-format");
  }

  if (OFF_TONE_PHRASES.some((phrase) => lower.includes(phrase))) {
    reasons.push("off-tone");
  }

  if (normalizeForComparison(joke) === normalizeForComparison(previousJoke)) {
    reasons.push("duplicate");
  }

  return reasons;
}

export function looksLikeStandaloneStart(value: string): boolean {
  const trimmed = value.trim();

  if (trimmed.length === 0) {
    return false;
  }

  if (/^[-,;:)\]]/.test(trimmed)) {
    return false;
  }

  if (/^["'`]/.test(trimmed)) {
    return false;
  }

  if (CONTINUATION_OPENINGS.some((opening) => trimmed.toLowerCase().startsWith(opening))) {
    return false;
  }

  const firstLetter = trimmed.match(/[A-Za-z]/)?.[0];

  if (firstLetter === undefined) {
    return false;
  }

  return firstLetter === firstLetter.toUpperCase();
}

export function containsStoryLikeFormatting(value: string): boolean {
  return /:\s*[-*]/.test(value) || /^here(?:'| i)?s how\b/i.test(value);
}
