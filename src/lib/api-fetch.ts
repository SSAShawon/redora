const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

// Refresh the access token shortly before it expires.
const TOKEN_REFRESH_BUFFER_MS = 30_000;

let cachedToken: string | null = null;
let cachedTokenExpiresAt = 0;
let inFlightTokenRequest: Promise<string | null> | null = null;
let tokenGeneration = 0;

function readTokenExpiry(token: string): number {
  try {
    const encodedPayload = token.split(".")[1];
    if (!encodedPayload) return 0;

    const base64 = encodedPayload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const payload = JSON.parse(atob(padded)) as { exp?: unknown };

    return typeof payload.exp === "number" ? payload.exp * 1000 : 0;
  } catch {
    return 0;
  }
}

async function requestAuthToken(): Promise<string | null> {
  try {
    // Better Auth's JWT plugin issues a signed token for the current session.
    const response = await fetch(`${API_URL}/api/auth/token`, {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    });

    if (!response.ok) return null;

    const data = (await response.json().catch(() => null)) as {
      token?: unknown;
    } | null;

    return typeof data?.token === "string" && data.token ? data.token : null;
  } catch {
    return null;
  }
}

export async function getAuthToken(forceRefresh = false): Promise<string | null> {
  const now = Date.now();

  if (
    !forceRefresh &&
    cachedToken &&
    cachedTokenExpiresAt > now + TOKEN_REFRESH_BUFFER_MS
  ) {
    return cachedToken;
  }

  if (!forceRefresh && inFlightTokenRequest) {
    return inFlightTokenRequest;
  }

  const generation = tokenGeneration;

  const request = requestAuthToken()
    .then((token) => {
      if (token && generation === tokenGeneration) {
        const expiresAt = readTokenExpiry(token);

        if (expiresAt > Date.now() + TOKEN_REFRESH_BUFFER_MS) {
          cachedToken = token;
          cachedTokenExpiresAt = expiresAt;
        } else {
          cachedToken = null;
          cachedTokenExpiresAt = 0;
        }
      }

      return token;
    })
    .finally(() => {
      if (inFlightTokenRequest === request) {
        inFlightTokenRequest = null;
      }
    });

  inFlightTokenRequest = request;
  return request;
}

export function clearAuthToken(): void {
  tokenGeneration += 1;
  cachedToken = null;
  cachedTokenExpiresAt = 0;
  inFlightTokenRequest = null;
}

function buildAuthInit(init: RequestInit, token: string | null): RequestInit {
  const headers = new Headers(init.headers);

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  return {
    ...init,
    headers,
    credentials: init.credentials ?? "include",
  };
}

// Calls a private REDORA API with `Authorization: Bearer <JWT>`.
// If the token is rejected, it refreshes once and retries the request.
export async function authFetch(
  input: RequestInfo | URL,
  init: RequestInit = {}
): Promise<Response> {
  const token = await getAuthToken();
  const response = await fetch(input, buildAuthInit(init, token));

  if (response.status !== 401 || !token || init.signal?.aborted) {
    return response;
  }

  clearAuthToken();
  const refreshedToken = await getAuthToken(true);

  if (
    !refreshedToken ||
    refreshedToken === token ||
    init.signal?.aborted
  ) {
    return response;
  }

  return fetch(input, buildAuthInit(init, refreshedToken));
}
