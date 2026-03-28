export interface GeminiCandidatePart {
  text?: string;
}

export interface GeminiCandidate {
  content?: {
    parts?: GeminiCandidatePart[];
  };
}

export interface GeminiGenerateResponse {
  candidates?: GeminiCandidate[];
  promptFeedback?: {
    blockReason?: string;
  };
}

export interface GeminiErrorResponse {
  error?: {
    message?: string;
  };
}

export interface GeminiStructuredJoke {
  joke?: string;
}

export interface JokeCandidate {
  joke: string;
  score: number;
  valid: boolean;
}
