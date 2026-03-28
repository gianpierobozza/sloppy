const VISITOR_COOKIE_NAME = "slop_id";

export interface VisitorCookieContext {
  shouldSetCookie: boolean;
  visitorToken: string;
}

export function getVisitorCookieContext(request: Request): VisitorCookieContext {
  const cookieToken = readCookie(request.headers.get("cookie"), VISITOR_COOKIE_NAME);
  const visitorToken = cookieToken ?? crypto.randomUUID();

  return {
    shouldSetCookie: cookieToken === null,
    visitorToken,
  };
}

export function withVisitorCookie(
  response: Response,
  requestUrl: URL,
  context: VisitorCookieContext,
): Response {
  if (!context.shouldSetCookie) {
    return response;
  }

  response.headers.append(
    "Set-Cookie",
    serializeVisitorCookie(context.visitorToken, requestUrl),
  );
  return response;
}

function serializeVisitorCookie(visitorToken: string, requestUrl: URL): string {
  const parts = [
    `${VISITOR_COOKIE_NAME}=${encodeURIComponent(visitorToken)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${60 * 60 * 24 * 90}`,
  ];

  if (requestUrl.protocol === "https:") {
    parts.push("Secure");
  }

  return parts.join("; ");
}

function readCookie(cookieHeader: string | null, name: string): string | null {
  if (cookieHeader === null) {
    return null;
  }

  const prefix = `${name}=`;

  for (const segment of cookieHeader.split(";")) {
    const trimmed = segment.trim();

    if (trimmed.startsWith(prefix)) {
      return decodeURIComponent(trimmed.slice(prefix.length));
    }
  }

  return null;
}
