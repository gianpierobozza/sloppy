export interface TurnstileResult {
  success: boolean;
  message?: string | undefined;
}

interface TurnstileResponse {
  success?: boolean;
  "error-codes"?: string[];
}

export async function verifyTurnstileToken({
  token,
  secretKey,
  remoteIp,
  mockMode,
  fetchImpl = fetch,
}: {
  token: string;
  secretKey: string | undefined;
  remoteIp: string | undefined;
  mockMode: boolean;
  fetchImpl?: typeof fetch;
}): Promise<TurnstileResult> {
  if (mockMode) {
    if (token === "mock-turnstile-pass") {
      return { success: true };
    }

    return {
      success: false,
      message: "Solve the local mock human check before asking for a joke.",
    };
  }

  if (secretKey === undefined || secretKey.trim().length === 0) {
    return {
      success: false,
      message: "Turnstile is not configured on the server yet.",
    };
  }

  if (token.trim().length === 0) {
    return {
      success: false,
      message: "Pass the human checkpoint before summoning more AI slop.",
    };
  }

  const formData = new URLSearchParams({
    secret: secretKey,
    response: token,
  });

  if (remoteIp !== undefined && remoteIp.length > 0) {
    formData.set("remoteip", remoteIp);
  }

  const response = await fetchImpl("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: formData.toString(),
  });

  const payload = (await response.json()) as TurnstileResponse;

  if (response.ok && payload.success === true) {
    return { success: true };
  }

  return {
    success: false,
    message: `Turnstile rejected the request${formatTurnstileCodes(payload["error-codes"])}.`,
  };
}

function formatTurnstileCodes(codes: string[] | undefined): string {
  if (codes === undefined || codes.length === 0) {
    return "";
  }

  return ` (${codes.join(", ")})`;
}
