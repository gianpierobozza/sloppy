import type { JokeRequest } from "../../lib/joke-contract.js";
import type { JokeApiEnvironment } from "./environment.js";

export function passesWebsiteOnlyChecks(
  request: Request,
  env: JokeApiEnvironment,
  requestUrl: URL,
  localMode: boolean,
): boolean {
  const origin = request.headers.get("origin");
  const clientHeader = request.headers.get("x-slop-client");
  const secFetchSite = request.headers.get("sec-fetch-site");
  const allowedOrigins = getAllowedOrigins(env, requestUrl);

  if (origin === null || !allowedOrigins.has(origin)) {
    return false;
  }

  if (clientHeader !== "web") {
    return false;
  }

  if (!localMode && secFetchSite !== null && secFetchSite !== "same-origin") {
    return false;
  }

  return true;
}

export function readClientIp(request: Request, localMode: boolean): string {
  const forwarded = request.headers.get("x-forwarded-for");

  if (forwarded !== null && forwarded.length > 0) {
    return forwarded.split(",")[0]?.trim() ?? forwarded.trim();
  }

  return localMode ? "127.0.0.1" : "0.0.0.0";
}

export async function parseRequestBody(request: Request): Promise<JokeRequest> {
  try {
    return (await request.json()) as JokeRequest;
  } catch {
    return {};
  }
}

function getAllowedOrigins(env: JokeApiEnvironment, requestUrl: URL): Set<string> {
  const configured = (env.ALLOWED_ORIGINS ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter((value) => value.length > 0);

  return new Set([
    ...configured,
    requestUrl.origin,
    "http://localhost:5173",
    "http://127.0.0.1:5173",
  ]);
}
