import { sanitizeAndValidateJoke, scoreJokeQuality } from "../../lib/joke-validator.js";
import type {
  GeminiErrorResponse,
  GeminiGenerateResponse,
  GeminiStructuredJoke,
  JokeCandidate,
} from "./types.js";

export function extractStructuredJokes(
  payload: GeminiGenerateResponse | GeminiErrorResponse,
): string[] {
  if (!("candidates" in payload) || payload.candidates === undefined) {
    return [];
  }

  const jokes: string[] = [];

  for (const candidate of payload.candidates) {
    const text = candidate.content?.parts
      ?.map((part) => part.text ?? "")
      .join("")
      .trim();

    if (text !== undefined && text.length > 0) {
      const parsed = parseStructuredJoke(text);

      if (parsed.length > 0) {
        jokes.push(parsed);
      }
    }
  }

  return jokes;
}

export function pickBestCandidate(
  jokes: string[],
  previousJoke: string,
  validOnly: boolean,
): JokeCandidate | null {
  const candidates = jokes
    .map((joke) => {
      const validation = sanitizeAndValidateJoke(joke, previousJoke);

      return {
        joke: validation.joke,
        score: scoreJokeQuality(validation.joke),
        valid: validation.valid,
      };
    })
    .filter((candidate) => candidate.joke.length > 0)
    .sort((left, right) => right.score - left.score);

  if (validOnly) {
    return candidates.find((candidate) => candidate.valid) ?? null;
  }

  return candidates[0] ?? null;
}

function parseStructuredJoke(value: string): string {
  try {
    const parsed = JSON.parse(value) as GeminiStructuredJoke;
    return typeof parsed.joke === "string" ? parsed.joke.trim() : "";
  } catch {
    return "";
  }
}
