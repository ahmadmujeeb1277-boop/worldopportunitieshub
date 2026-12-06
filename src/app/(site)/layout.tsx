import { cookies } from "next/headers";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { GoogleAnalytics } from "@/components/google-analytics";
import { opportunityCountsByType } from "@/lib/queries";
import { CONSENT_COOKIE_NAME, parseConsentCookie } from "@/lib/consent";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [counts, cookieStore] = await Promise.all([opportunityCountsByType(), cookies()]);
  const initialConsent = parseConsentCookie(cookieStore.get(CONSENT_COOKIE_NAME)?.value);

  return (
    <>
      <Navbar counts={counts} />
      <main className="flex-1">{children}</main>
      <Footer counts={counts} />
      <GoogleAnalytics initialConsent={initialConsent} />
    </>
  );
}
