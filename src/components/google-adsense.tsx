import type { ConsentChoice } from "@/lib/consent";
import { consentToGtagUpdate } from "@/lib/consent";

const CLIENT_ID = "ca-pub-9743880137451840";

// Runs before the AdSense (and later, GA) scripts load, so Google's own tags
// already know the visitor's choice (or "denied" on a first visit) before
// they initialize — this is what actually stops ad/analytics cookies from
// being set, not removing the script tags themselves. Leaving this inline
// (not next/script) is what makes it run synchronously, before anything else.
function consentBootstrapScript(initialConsent: ConsentChoice | null) {
  const defaults = initialConsent
    ? consentToGtagUpdate(initialConsent)
    : {
        analytics_storage: "denied",
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
      };
  const waitForUpdate = initialConsent ? "" : ",'wait_for_update':500";
  return `
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    window.gtag = gtag;
    gtag('consent','default',${JSON.stringify(defaults)}${waitForUpdate});
  `;
}

export function GoogleAdsense({ initialConsent }: { initialConsent: ConsentChoice | null }) {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: consentBootstrapScript(initialConsent) }} />
      <script
        async
        src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${CLIENT_ID}`}
        crossOrigin="anonymous"
      />
    </>
  );
}
