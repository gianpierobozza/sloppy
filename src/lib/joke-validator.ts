import { finalizeSentence, normalizeRawJoke } from "./joke-validation/normalize.js";
import { scoreSentence } from "./joke-validation/score.js";
import {
  collectValidationReasons,
  salvageStandaloneLine,
  selectBestSentence,
} from "./joke-validation/validate.js";

export interface JokeValidationResult {
  joke: string;
  valid: boolean;
  reasons: string[];
}

export function sanitizeAndValidateJoke(
  rawJoke: string,
  previousJoke = "",
): JokeValidationResult {
  const normalizedInput = normalizeRawJoke(rawJoke);

  if (normalizedInput.length === 0) {
    return invalidResult("", "empty-output");
  }

  const extractedSentence =
    selectBestSentence(normalizedInput, scoreSentence) ??
    salvageStandaloneLine(normalizedInput);

  if (extractedSentence === null) {
    return invalidResult("", "no-standalone-sentence");
  }

  const sanitizedJoke = finalizeSentence(extractedSentence);
  const reasons = collectValidationReasons(sanitizedJoke, previousJoke);

  return {
    joke: sanitizedJoke,
    valid: reasons.length === 0,
    reasons,
  };
}

export function scoreJokeQuality(joke: string): number {
  const normalizedInput = normalizeRawJoke(joke);

  if (normalizedInput.length === 0) {
    return -100;
  }

  const extractedSentence =
    selectBestSentence(normalizedInput, scoreSentence) ??
    salvageStandaloneLine(normalizedInput);

  if (extractedSentence === null) {
    return -100;
  }

  return scoreSentence(finalizeSentence(extractedSentence));
}

function invalidResult(joke: string, reason: string): JokeValidationResult {
  return {
    joke,
    valid: false,
    reasons: [reason],
  };
}
