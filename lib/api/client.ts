"use client";

import { clientEnv } from "@/app/env";
import { clearTokens, getTokens, saveTokens } from "@/lib/auth/tokenStorage";

type HttpMethod = "GET" | "POST" | "PATCH" | "PUT" | "DELETE";

/** Error thrown for non-2xx responses; `status` is the HTTP status code. */
export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/** Fired when the session can't be renewed, so the auth context can log out. */
export const SESSION_EXPIRED_EVENT = "tourguide:session-expired";

const buildUrl = (path: string) =>
  `${clientEnv.apiUrl}${path.startsWith("/") ? path : `/${path}`}`;

// Auth endpoints that must never trigger an automatic refresh-and-retry.
const NO_REFRESH_PATHS = [
  "/auth/login",
  "/auth/register",
  "/auth/verify-otp",
  "/auth/resend-otp",
  "/auth/refresh",
  "/auth/logout",
];

let refreshInFlight: Promise<string | null> | null = null;

/**
 * Exchanges the httpOnly refresh cookie for a new access token.
 * Concurrent callers share one request, because the server rotates the
 * refresh token and a second parallel refresh would be rejected.
 * Resolves to the new access token, or null if there is no valid session.
 */
export function refreshAccessToken(): Promise<string | null> {
  if (!refreshInFlight) {
    refreshInFlight = (async () => {
      try {
        const res = await fetch(buildUrl("/auth/refresh"), {
          method: "POST",
          credentials: "include",
        });
        if (!res.ok) return null;
        const json = (await res.json()) as { data?: { accessToken?: string } };
        const accessToken = json.data?.accessToken ?? null;
        if (accessToken) saveTokens({ accessToken });
        return accessToken;
      } catch {
        return null;
      } finally {
        // Let the next expiry start a fresh refresh.
        setTimeout(() => {
          refreshInFlight = null;
        }, 0);
      }
    })();
  }
  return refreshInFlight;
}

async function toApiError(res: Response): Promise<ApiError> {
  let message = `Request failed with status ${res.status}`;
  // Read the body once: calling res.text() after a failed res.json() throws
  // "body already used", which hid plain-text errors such as rate-limit messages.
  const text = await res.text().catch(() => "");
  try {
    const data = JSON.parse(text);
    if (data.message) {
      message = data.message;
    } else if (data.error) {
      message = data.error;
    }
  } catch {
    // Not JSON: use the plain text body if there is one
    if (text) {
      message = text;
    }
  }
  return new ApiError(message, res.status);
}

export async function apiFetch<TResponse>(
  path: string,
  options: {
    method?: HttpMethod;
    body?: unknown;
    headers?: HeadersInit;
  } = {}
): Promise<TResponse> {
  const { method = "GET", body, headers } = options;
  const isAuthPath = path.startsWith("/auth/");
  const isFormData = body instanceof FormData;

  const send = (accessToken?: string) => {
    const requestHeaders = new Headers(headers || {});
    // FormData sets its own multipart Content-Type
    if (!isFormData && !requestHeaders.has("Content-Type")) {
      requestHeaders.set("Content-Type", "application/json");
    }
    if (accessToken) {
      requestHeaders.set("Authorization", `Bearer ${accessToken}`);
    }
    return fetch(buildUrl(path), {
      method,
      headers: requestHeaders,
      body: isFormData ? body : body ? JSON.stringify(body) : undefined,
      // Auth endpoints read/write the httpOnly refresh cookie
      credentials: isAuthPath ? "include" : "same-origin",
    });
  };

  // Send the current access token if there is one (public endpoints may
  // show more to signed-in users, e.g. a guide's own draft listings).
  let res = await send(getTokens()?.accessToken);

  // Access token expired: renew the session once and retry.
  if (res.status === 401 && !NO_REFRESH_PATHS.includes(path)) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      res = await send(newToken);
    } else {
      clearTokens();
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
      }
    }
  }

  if (!res.ok) {
    throw await toApiError(res);
  }

  if (res.status === 204) {
    return undefined as TResponse;
  }

  return (await res.json()) as TResponse;
}
