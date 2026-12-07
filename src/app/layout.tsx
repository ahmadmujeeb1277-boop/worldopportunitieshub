import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { GoogleAdsense } from "@/components/google-adsense";
import { CookieConsent } from "@/components/consent/cookie-consent";
import { CONSENT_COOKIE_NAME, CONSENT_VERSION } from "@/lib/consent";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "WorldOpportunitiesHub — Scholarships, Jobs, Grants & Fellowships",
    template: "%s | WorldOpportunitiesHub",
  },
  description:
    "Discover fully funded scholarships, jobs, grants, and fellowships from around the world. WorldOpportunitiesHub curates verified opportunities and connects you directly to the official application.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  openGraph: {
    type: "website",
    siteName: "WorldOpportunitiesHub",
    locale: "en_US",
    images: [{ url: "/og-default.jpg", width: 1200, height: 630, alt: "WorldOpportunitiesHub" }],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/og-default.jpg"],
  },
};

// Runs before paint so the page never flashes the wrong theme: reads the
// saved choice (or the OS preference, on a first visit) and sets the class
// the "dark" Tailwind variant above keys off of.
const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("theme");if(t==="dark"||(!t&&window.matchMedia("(prefers-color-scheme: dark)").matches)){document.documentElement.classList.add("dark")}}catch(e){}})();`;

// Same idea, for cookie consent: reading the consent cookie with next/headers
// would force every page on the site to render dynamically instead of
// statically. Reading document.cookie here instead — synchronously, before
// paint — keeps pages static while still hiding the banner instantly for a
// returning visitor (see the .wohub-consent-decided rule in globals.css) and
// setting Google's Consent Mode default before any tracking script loads.
const CONSENT_INIT_SCRIPT = `(function(){
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  window.gtag = gtag;
  var defaults = {analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'};
  try {
    var m = document.cookie.match(/(?:^|; )${CONSENT_COOKIE_NAME}=([^;]*)/);
    var p = m ? JSON.parse(decodeURIComponent(m[1])) : null;
    if (p && p.v === ${CONSENT_VERSION} && typeof p.analytics === "boolean" && typeof p.advertising === "boolean") {
      defaults = {
        analytics_storage: p.analytics ? 'granted' : 'denied',
        ad_storage: p.advertising ? 'granted' : 'denied',
        ad_user_data: p.advertising ? 'granted' : 'denied',
        ad_personalization: p.advertising ? 'granted' : 'denied'
      };
      document.documentElement.classList.add("wohub-consent-decided");
    } else {
      defaults.wait_for_update = 500;
    }
  } catch(e) { defaults.wait_for_update = 500; }
  gtag('consent','default',defaults);
})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${playfair.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: CONSENT_INIT_SCRIPT }} />
        <GoogleAdsense />
        {children}
        <CookieConsent />
      </body>
    </html>
  );
}
