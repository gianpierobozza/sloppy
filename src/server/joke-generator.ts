import type { JokeResponse } from "../lib/joke-contract.js";
import { pickBestCandidate } from "./gemini/candidates.js";
import { safeRequestGeneratedJokes } from "./gemini/client.js";
import {
  buildPrimaryPrompt,
  buildRepairPrompt,
  buildStrictPrompt,
  getDegradedFallback,
} from "./gemini/prompts.js";

interface GenerateJokeOptions {
  apiKey: string;
  previousJoke?: string;
  fetchImpl?: typeof fetch;
}

export async function generateJokeResponse({
  apiKey,
  previousJoke = "",
  fetchImpl = fetch,
}: GenerateJokeOptions): Promise<JokeResponse> {
  const firstDrafts = await safeRequestGeneratedJokes({
    apiKey,
    fetchImpl,
    prompt: buildPrimaryPrompt(previousJoke),
    temperature: 0.78,
    candidateCount: 2,
    maxOutputTokens: 72,
  });

  if (firstDrafts !== null) {
    const firstCandidate = pickBestCandidate(firstDrafts, previousJoke, true);

    if (firstCandidate?.valid) {
      return {
        kind: "generated",
        joke: firstCandidate.joke,
      };
    }

    const repairSeed =
      firstCandidate?.joke ?? pickBestCandidate(firstDrafts, previousJoke, false)?.joke;

    const repairDrafts = await safeRequestGeneratedJokes({
      apiKey,
      fetchImpl,
      prompt: buildRepairPrompt(repairSeed ?? firstDrafts[0] ?? "", previousJoke),
      temperature: 0.52,
      candidateCount: 1,
      maxOutputTokens: 72,
    });

    if (repairDrafts !== null) {
      const repairedCandidate = pickBestCandidate(repairDrafts, previousJoke, true);

      if (repairedCandidate?.valid) {
        return {
          kind: "generated",
          joke: repairedCandidate.joke,
        };
      }
    }
  }

  const strictDrafts = await safeRequestGeneratedJokes({
    apiKey,
    fetchImpl,
    prompt: buildStrictPrompt(previousJoke),
    temperature: 0.7,
    candidateCount: 2,
    maxOutputTokens: 64,
  });

  if (strictDrafts !== null) {
    const strictCandidate = pickBestCandidate(strictDrafts, previousJoke, true);

    if (strictCandidate?.valid) {
      return {
        kind: "generated",
        joke: strictCandidate.joke,
      };
    }
  }

  return {
    kind: "degraded",
    joke: getDegradedFallback(),
  };
}
