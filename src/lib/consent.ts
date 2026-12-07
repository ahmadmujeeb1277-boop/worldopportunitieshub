// Bump this when the Cookie Policy changes in a way that needs fresh consent
// (e.g. a new ad vendor) — a cookie saved under an older version is ignored
// and the banner shows again.
export const CONSENT_VERSION = 1;
export const CONSENT_COOKIE_NAME = "wohub_cookie_consent";
export const CONSENT_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 180; // 6 months
// Dispatched on window whenever the visitor's choice changes, so components
// mounted elsewhere in the tree (e.g. GoogleAnalytics) can react immediately.
export const CONSENT_CHANGED_EVENT = "wohub-consent-changed";

export type ConsentChoice = {
  analytics: boolean;
  advertising: boolean;
};

type StoredConsent = ConsentChoice & { v: number };

export function parseConsentCookie(raw: string | undefined | null): ConsentChoice | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<StoredConsent>;
    if (parsed.v !== CONSENT_VERSION) return null;
    if (typeof parsed.analytics !== "boolean" || typeof parsed.advertising !== "boolean") {
      return null;
    }
    return { analytics: parsed.analytics, advertising: parsed.advertising };
  } catch {
    return null;
  }
}

export function serializeConsentCookie(choice: ConsentChoice): string {
  const stored: StoredConsent = { v: CONSENT_VERSION, ...choice };
  return JSON.stringify(stored);
}

// Client-only: reads the consent cookie straight from document.cookie, so
// components never need a server-provided prop (which would force the whole
// site to render dynamically — see CONSENT_INIT_SCRIPT in src/app/layout.tsx).
export function readConsentCookie(): ConsentChoice | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(
    new RegExp(`(?:^|; )${CONSENT_COOKIE_NAME}=([^;]*)`),
  );
  return parseConsentCookie(match ? decodeURIComponent(match[1]) : null);
}

export function consentToGtagUpdate(choice: ConsentChoice) {
  return {
    analytics_storage: choice.analytics ? "granted" : "denied",
    ad_storage: choice.advertising ? "granted" : "denied",
    ad_user_data: choice.advertising ? "granted" : "denied",
    ad_personalization: choice.advertising ? "granted" : "denied",
  } as const;
}
