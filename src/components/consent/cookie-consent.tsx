"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  CONSENT_CHANGED_EVENT,
  CONSENT_COOKIE_MAX_AGE_SECONDS,
  CONSENT_COOKIE_NAME,
  consentToGtagUpdate,
  currentConsent,
  readConsentCookie,
  serializeConsentCookie,
  type ConsentChoice,
} from "@/lib/consent";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

function applyConsent(choice: ConsentChoice) {
  window.gtag?.("consent", "update", consentToGtagUpdate(choice));
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie =
    `${CONSENT_COOKIE_NAME}=${encodeURIComponent(serializeConsentCookie(choice))}` +
    `; path=/; max-age=${CONSENT_COOKIE_MAX_AGE_SECONDS}; SameSite=Lax${secure}`;
  window.dispatchEvent(new CustomEvent(CONSENT_CHANGED_EVENT, { detail: choice }));
}

// Starts visible on both server and first client render (no hydration
// mismatch, and a new visitor sees it immediately, same as before). For a
// returning visitor the pre-paint script in src/app/layout.tsx already hid
// it via CSS before this ever painted (see .wohub-consent-decided in
// globals.css) — this effect just syncs React's own state to match, so the
// banner's DOM node goes away rather than sitting there invisible.
export function CookieConsent() {
  const [showBanner, setShowBanner] = useState(true);
  const [prefs, setPrefs] = useState<ConsentChoice>({ analytics: false, advertising: false });
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (readConsentCookie()) setShowBanner(false);
    setPrefs(currentConsent());

    const openSettings = () => dialogRef.current?.showModal();
    window.addEventListener("open-cookie-settings", openSettings);
    return () => window.removeEventListener("open-cookie-settings", openSettings);
  }, []);

  function acceptAll() {
    const choice = { analytics: true, advertising: true };
    setPrefs(choice);
    applyConsent(choice);
    setShowBanner(false);
  }

  function rejectAll() {
    const choice = { analytics: false, advertising: false };
    setPrefs(choice);
    applyConsent(choice);
    setShowBanner(false);
    dialogRef.current?.close();
  }

  function savePrefs() {
    applyConsent(prefs);
    setShowBanner(false);
    dialogRef.current?.close();
  }

  return (
    <>
      {showBanner && (
        <div
          data-cookie-banner
          role="dialog"
          aria-label="Cookie consent"
          className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-card px-4 py-5 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] sm:px-6"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-2xl text-sm text-muted-foreground">
              We use cookies for essential site functionality, analytics, and (once approved)
              advertising. In Europe, analytics stays off until you accept. Elsewhere it is on
              unless you reject it. Advertising cookies always wait for your yes. Read our{" "}
              <Link href="/cookies" className="font-medium text-primary hover:underline">
                Cookie Policy
              </Link>
              .
            </p>
            <div className="flex shrink-0 flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => dialogRef.current?.showModal()}
                className="cursor-pointer rounded-full px-5 py-2.5 text-sm font-semibold text-foreground underline-offset-2 hover:underline"
              >
                Manage Preferences
              </button>
              <button
                type="button"
                onClick={rejectAll}
                className="cursor-pointer rounded-full border border-border px-5 py-2.5 text-sm font-semibold text-foreground hover:bg-muted"
              >
                Reject All
              </button>
              <button
                type="button"
                onClick={acceptAll}
                className="cursor-pointer rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-[var(--color-on-primary)] hover:opacity-90"
              >
                Accept All
              </button>
            </div>
          </div>
        </div>
      )}

      <dialog
        ref={dialogRef}
        className="w-full max-w-lg rounded-2xl border border-border bg-card p-0 text-card-foreground backdrop:bg-black/40"
      >
        <div className="p-6">
          <h2 className="font-display text-xl font-bold">Cookie Preferences</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Choose which categories of cookies we can use. See our{" "}
            <Link href="/cookies" className="text-primary hover:underline">
              Cookie Policy
            </Link>{" "}
            for details on each one.
          </p>

          <div className="mt-6 space-y-4">
            <div className="flex items-start justify-between gap-4 rounded-xl border border-border p-4">
              <div>
                <p className="font-semibold text-card-foreground">Necessary</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Required for the site to work (e.g. remembering this cookie choice, keeping
                  admins logged in). Cannot be turned off.
                </p>
              </div>
              <span className="shrink-0 rounded-full bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground">
                Always active
              </span>
            </div>

            <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-border p-4">
              <div>
                <p className="font-semibold text-card-foreground">Analytics</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Google Analytics — helps us see which pages are useful so we can improve them.
                </p>
              </div>
              <input
                type="checkbox"
                checked={prefs.analytics}
                onChange={(e) => setPrefs((p) => ({ ...p, analytics: e.target.checked }))}
                className="mt-1 h-5 w-5 shrink-0 accent-[var(--color-primary)]"
              />
            </label>

            <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-border p-4">
              <div>
                <p className="font-semibold text-card-foreground">Advertising</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Google AdSense — lets us show ads, and personalize them, to help fund this site.
                </p>
              </div>
              <input
                type="checkbox"
                checked={prefs.advertising}
                onChange={(e) => setPrefs((p) => ({ ...p, advertising: e.target.checked }))}
                className="mt-1 h-5 w-5 shrink-0 accent-[var(--color-primary)]"
              />
            </label>
          </div>

          <div className="mt-6 flex flex-wrap justify-end gap-3">
            <button
              type="button"
              onClick={rejectAll}
              className="cursor-pointer rounded-full border border-border px-5 py-2.5 text-sm font-semibold text-foreground hover:bg-muted"
            >
              Reject All
            </button>
            <button
              type="button"
              onClick={savePrefs}
              className="cursor-pointer rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-[var(--color-on-primary)] hover:opacity-90"
            >
              Save Preferences
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
