/**
 * Server-only CloudHike Auth HTTP API client.
 * Never logs passwords, tokens, cookies, or API keys.
 */

export const AUTH_UNAVAILABLE_MESSAGE =
  "Authentication service is temporarily unavailable. Please try again shortly.";

export class AuthServiceUnavailableError extends Error {
  constructor(message = AUTH_UNAVAILABLE_MESSAGE) {
    super(message);
    this.name = "AuthServiceUnavailableError";
  }
}

export interface CloudHikeUser {
  id: string;
  email: string;
  name?: string | null;
}

export interface CloudHikeSignInSuccess {
  ok: true;
  token: string;
  user: CloudHikeUser;
}

export interface CloudHikeSignInFailure {
  ok: false;
  status: number;
}

export type CloudHikeSignInResult =
  | CloudHikeSignInSuccess
  | CloudHikeSignInFailure;

function assertServerOnly() {
  if (typeof window !== "undefined") {
    throw new Error("CloudHike Auth client must only run on the server.");
  }
}

function getAuthConfig(): { authUrl: string; publishableKey: string } {
  assertServerOnly();
  const authUrl = process.env.AUTH_URL?.trim().replace(/\/+$/, "");
  const publishableKey = process.env.AUTH_PUBLISHABLE_KEY?.trim();

  if (!authUrl || !publishableKey) {
    console.error("[auth] CloudHike Auth environment variables are not configured");
    throw new AuthServiceUnavailableError();
  }

  return { authUrl, publishableKey };
}

async function callCloudHikeAuth(
  path: string,
  init: RequestInit
): Promise<Response> {
  const { authUrl, publishableKey } = getAuthConfig();
  const headers = new Headers(init.headers);
  headers.set("x-api-key", publishableKey);
  if (init.body && !headers.has("content-type")) {
    headers.set("content-type", "application/json");
  }

  try {
    const response = await fetch(`${authUrl}${path}`, {
      ...init,
      headers,
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });

    if (response.status === 503 || response.status >= 500) {
      console.error(
        `[auth] CloudHike Auth unavailable (path: ${path}, status: ${response.status})`
      );
      throw new AuthServiceUnavailableError();
    }

    return response;
  } catch (error) {
    if (error instanceof AuthServiceUnavailableError) {
      throw error;
    }
    const name = error instanceof Error ? error.name : "UnknownError";
    console.error(`[auth] CloudHike Auth request failed (path: ${path}, error: ${name})`);
    throw new AuthServiceUnavailableError();
  }
}

export async function cloudhikeSignInEmail(
  email: string,
  password: string
): Promise<CloudHikeSignInResult> {
  const response = await callCloudHikeAuth("/sign-in/email", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    return { ok: false, status: response.status };
  }

  const data = (await response.json().catch(() => null)) as {
    token?: unknown;
    user?: { id?: unknown; email?: unknown; name?: unknown };
  } | null;

  if (
    !data ||
    typeof data.token !== "string" ||
    !data.token ||
    !data.user ||
    typeof data.user.id !== "string" ||
    typeof data.user.email !== "string"
  ) {
    console.error("[auth] unexpected CloudHike sign-in payload shape");
    throw new AuthServiceUnavailableError();
  }

  return {
    ok: true,
    token: data.token,
    user: {
      id: data.user.id,
      email: data.user.email,
      name: typeof data.user.name === "string" ? data.user.name : null,
    },
  };
}

export async function cloudhikeGetSession(
  token: string
): Promise<{ user: CloudHikeUser } | null> {
  if (!token) return null;

  const response = await callCloudHikeAuth("/get-session", {
    method: "GET",
    headers: {
      authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    return null;
  }

  const data = (await response.json().catch(() => null)) as {
    user?: { id?: unknown; email?: unknown; name?: unknown };
  } | null;

  if (
    !data ||
    !data.user ||
    typeof data.user.id !== "string" ||
    typeof data.user.email !== "string"
  ) {
    return null;
  }

  return {
    user: {
      id: data.user.id,
      email: data.user.email,
      name: typeof data.user.name === "string" ? data.user.name : null,
    },
  };
}

export async function cloudhikeSignOut(token: string): Promise<void> {
  if (!token) return;
  try {
    const response = await callCloudHikeAuth("/sign-out", {
      method: "POST",
      headers: {
        authorization: `Bearer ${token}`,
      },
      // CloudHike Auth requires application/json even for empty POST bodies (415 otherwise).
      body: JSON.stringify({}),
    });
    if (!response.ok && response.status !== 401) {
      console.error(
        `[auth] CloudHike sign-out returned non-OK status (${response.status})`
      );
    }
  } catch {
    // Best-effort remote revocation; local cookie is always cleared.
  }
}

export async function cloudhikeRequestPasswordReset(
  email: string,
  redirectTo: string
): Promise<boolean> {
  const response = await callCloudHikeAuth("/request-password-reset", {
    method: "POST",
    body: JSON.stringify({ email, redirectTo }),
  });
  return response.ok;
}

export async function cloudhikeResetPassword(
  token: string,
  newPassword: string
): Promise<{ ok: boolean; status: number }> {
  const response = await callCloudHikeAuth("/reset-password", {
    method: "POST",
    body: JSON.stringify({ token, newPassword }),
  });
  return { ok: response.ok, status: response.status };
}
