"use client";

import { useEffect, useState } from "react";
import Script from "next/script";
import type { ConsentChoice } from "@/lib/consent";
import { CONSENT_CHANGED_EVENT, consentToGtagUpdate, currentConsent } from "@/lib/consent";

const MEASUREMENT_ID = "G-YS0HGDYQ6V";

// Stops an already loaded GA and removes the cookies it set.
function stopAnalytics() {
  (window as unknown as Record<string, unknown>)[`ga-disable-${MEASUREMENT_ID}`] = true;
  for (const name of ["_ga", `_ga_${MEASUREMENT_ID.slice(2)}`]) {
    document.cookie = `${name}=; path=/; max-age=0`;
    document.cookie = `${name}=; path=/; max-age=0; domain=${window.location.hostname}`;
  }
}

// GA only loads once analytics is allowed: by the visitor's saved choice, or
// by the default for their region (see currentConsent). Not loading it at all
// is the only way to guarantee _ga/_ga_<id> are never set before that.
// (AdSense can't do this, since its script must always stay loaded for
// Google's site-verification crawler; GA has no such need.)
// Consent is read in the browser on mount, not from a server prop, so this
// page keeps rendering statically (see src/app/layout.tsx for why).
export function GoogleAnalytics() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const consent = currentConsent();
    if (consent.analytics) {
      window.gtag?.("consent", "update", consentToGtagUpdate(consent));
      setEnabled(true);
    }

    function onConsentChanged(e: Event) {
      const choice = (e as CustomEvent<ConsentChoice>).detail;
      if (choice.analytics) {
        (window as unknown as Record<string, unknown>)[`ga-disable-${MEASUREMENT_ID}`] = false;
        setEnabled(true);
      } else {
        stopAnalytics();
      }
    }
    window.addEventListener(CONSENT_CHANGED_EVENT, onConsentChanged);
    return () => window.removeEventListener(CONSENT_CHANGED_EVENT, onConsentChanged);
  }, []);

  if (!enabled) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`}
        strategy="afterInteractive"
      />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${MEASUREMENT_ID}');
        `}
      </Script>
    </>
  );
}
