import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Inter, Playfair_Display } from "next/font/google";
import { GoogleAdsense } from "@/components/google-adsense";
import { CookieConsent } from "@/components/consent/cookie-consent";
import { CONSENT_COOKIE_NAME, parseConsentCookie } from "@/lib/consent";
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

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const cookieStore = await cookies();
  const initialConsent = parseConsentCookie(cookieStore.get(CONSENT_COOKIE_NAME)?.value);

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${playfair.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <GoogleAdsense initialConsent={initialConsent} />
        {children}
        <CookieConsent initialConsent={initialConsent} />
      </body>
    </html>
  );
}
