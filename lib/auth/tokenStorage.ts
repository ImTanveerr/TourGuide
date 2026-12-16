"use client";

/**
 * Only the short-lived access token (15 min) is kept in the browser.
 * The refresh token lives in an httpOnly cookie set by the API, so page
 * scripts (including any injected by XSS) can never read it.
 */

const ACCESS_TOKEN_KEY = "TourGuide_access_token";
// Older versions stored the refresh token here; it is removed on sight.
const LEGACY_REFRESH_TOKEN_KEY = "TourGuide_refresh_token";

type Tokens = {
  accessToken: string;
};

function isBrowser() {
  return typeof window !== "undefined";
}

export function saveTokens(tokens: Tokens) {
  if (!isBrowser()) return;

  try {
    localStorage.setItem(ACCESS_TOKEN_KEY, tokens.accessToken);
    localStorage.removeItem(LEGACY_REFRESH_TOKEN_KEY);
  } catch {
    // Swallow storage errors; app can still function without persistence.
  }
}

export function getTokens(): Tokens | null {
  if (!isBrowser()) return null;

  try {
    const accessToken = localStorage.getItem(ACCESS_TOKEN_KEY);
    return accessToken ? { accessToken } : null;
  } catch {
    return null;
  }
}

export function clearTokens() {
  if (!isBrowser()) return;

  try {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(LEGACY_REFRESH_TOKEN_KEY);
  } catch {
    // ignore
  }
}
