import type { JokeResponse } from "../lib/joke-contract.js";
import { generateJokeResponse } from "./joke-generator.js";
import { getVisitorCookieContext, withVisitorCookie } from "./api/cookies.js";
import type { JokeApiEnvironment } from "./api/environment.js";
import { isLocalMode, waitForMockJokeDelay } from "./api/local-mode.js";
import { enforceRateLimits } from "./api/rate-limits.js";
import {
  passesWebsiteOnlyChecks,
  parseRequestBody,
  readClientIp,
} from "./api/request-guards.js";
import {
  jsonErrorResponse,
  jsonJokeResponse,
  methodNotAllowedResponse,
} from "./api/responses.js";
import { generateMockJoke } from "./jokes/mock-jokes.js";
import { verifyTurnstileToken } from "./turnstile.js";

export type { JokeApiEnvironment } from "./api/environment.js";

export async function handleJokeApiRequest(
  request: Request,
  env: JokeApiEnvironment,
): Promise<Response> {
  if (request.method !== "POST") {
    return methodNotAllowedResponse();
  }

  const requestUrl = new URL(request.url);
  const localMode = isLocalMode(requestUrl, env);
  const cookieContext = getVisitorCookieContext(request);

  if (!passesWebsiteOnlyChecks(request, env, requestUrl, localMode)) {
    return withVisitorCookie(
      jsonErrorResponse(
        403,
        "This endpoint only accepts requests coming from the website itself.",
      ),
      requestUrl,
      cookieContext,
    );
  }

  const body = await parseRequestBody(request);
  const clientIp = readClientIp(request, localMode);
  const turnstileResult = await verifyTurnstileToken({
    token: body.turnstileToken ?? "",
    secretKey: env.TURNSTILE_SECRET_KEY,
    remoteIp: clientIp,
    mockMode: localMode,
  });

  if (!turnstileResult.success) {
    return withVisitorCookie(
      jsonErrorResponse(
        403,
        turnstileResult.message ?? "The human checkpoint rejected the request.",
      ),
      requestUrl,
      cookieContext,
    );
  }

  try {
    const rateLimitResponse = await enforceRateLimits({
      env,
      localMode,
      visitorToken: cookieContext.visitorToken,
      clientIp,
    });

    if (rateLimitResponse !== null) {
      return withVisitorCookie(rateLimitResponse, requestUrl, cookieContext);
    }

    const jokeResponse = await getJoke({
      env,
      previousJoke: body.previousJoke ?? "",
      localMode,
    });

    return withVisitorCookie(jsonJokeResponse(jokeResponse), requestUrl, cookieContext);
  } catch (error) {
    console.error("handleJokeApiRequest failed", error);

    return withVisitorCookie(
      jsonJokeResponse(
        {
          kind: "degraded",
          joke: "The protection stack entered a compliance meeting and forgot to come back with the joke.",
        },
        503,
      ),
      requestUrl,
      cookieContext,
    );
  }
}

async function getJoke({
  env,
  previousJoke,
  localMode,
}: {
  env: JokeApiEnvironment;
  previousJoke: string;
  localMode: boolean;
}): Promise<JokeResponse> {
  if (localMode) {
    await waitForMockJokeDelay(env);

    return {
      kind: "generated",
      joke: generateMockJoke(previousJoke),
    };
  }

  const apiKey = env.GEMINI_API_KEY;

  if (typeof apiKey !== "string" || apiKey.trim().length === 0) {
    return {
      kind: "degraded",
      joke: "The joke API forgot its Gemini key, which is exactly how a startup would automate comedy.",
    };
  }

  return generateJokeResponse({
    apiKey,
    previousJoke,
  });
}
