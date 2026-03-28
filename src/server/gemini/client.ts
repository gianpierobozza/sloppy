import { extractStructuredJokes } from "./candidates.js";
import { getGeminiSystemPrompt } from "./prompts.js";
import type { GeminiErrorResponse, GeminiGenerateResponse } from "./types.js";

const GEMINI_MODEL = "gemini-2.5-flash";
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

const JOKE_RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    joke: {
      type: "string",
      description: "One standalone one-sentence joke in English.",
    },
  },
  required: ["joke"],
  additionalProperties: false,
} as const;

export interface GeminiRequestOptions {
  apiKey: string;
  fetchImpl: typeof fetch;
  prompt: string;
  temperature: number;
  candidateCount: number;
  maxOutputTokens: number;
}

export async function requestGeneratedJokes({
  apiKey,
  fetchImpl,
  prompt,
  temperature,
  candidateCount,
  maxOutputTokens,
}: GeminiRequestOptions): Promise<string[]> {
  const response = await fetchImpl(GEMINI_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey,
    },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: getGeminiSystemPrompt() }],
      },
      contents: [
        {
          role: "user",
          parts: [{ text: prompt }],
        },
      ],
      generationConfig: {
        temperature,
        topP: 0.9,
        candidateCount,
        maxOutputTokens,
        responseMimeType: "application/json",
        responseJsonSchema: JOKE_RESPONSE_SCHEMA,
      },
    }),
  });

  const responsePayload = (await response.json()) as
    | GeminiGenerateResponse
    | GeminiErrorResponse;

  if (!response.ok) {
    throw new Error(getGeminiErrorMessage(responsePayload));
  }

  const parsedCandidates = extractStructuredJokes(responsePayload);

  if (parsedCandidates.length === 0) {
    throw new Error(
      (responsePayload as GeminiGenerateResponse).promptFeedback?.blockReason ??
        "Gemini returned no joke text.",
    );
  }

  return parsedCandidates;
}

export async function safeRequestGeneratedJokes(
  options: GeminiRequestOptions,
): Promise<string[] | null> {
  try {
    return await requestGeneratedJokes(options);
  } catch (error) {
    console.error("gemini joke attempt failed", error);
    return null;
  }
}

function getGeminiErrorMessage(payload: GeminiGenerateResponse | GeminiErrorResponse): string {
  if ("error" in payload && payload.error?.message) {
    return payload.error.message;
  }

  return "Gemini request failed.";
}
