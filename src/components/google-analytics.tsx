"use client";

import { useEffect, useState } from "react";
import Script from "next/script";
import type { ConsentChoice } from "@/lib/consent";
import { CONSENT_CHANGED_EVENT } from "@/lib/consent";

const MEASUREMENT_ID = "G-YS0HGDYQ6V";

// GA only loads once Analytics consent is granted — not just "signaled as
// denied" — because that's the only way to guarantee _ga/_ga_<id> are never
// set before consent. (AdSense can't do this, since its script must always
// stay loaded for Google's site-verification crawler; GA has no such need.)
export function GoogleAnalytics({ initialConsent }: { initialConsent: ConsentChoice | null }) {
  const [enabled, setEnabled] = useState(initialConsent?.analytics ?? false);

  useEffect(() => {
    function onConsentChanged(e: Event) {
      const choice = (e as CustomEvent<ConsentChoice>).detail;
      if (choice.analytics) setEnabled(true);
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
