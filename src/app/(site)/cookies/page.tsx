import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Cookie Policy",
  alternates: { canonical: "/cookies" },
  openGraph: { url: "/cookies" },
};

export default function CookiesPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-bold text-card-foreground">Cookie Policy</h1>
      <p className="mt-2 text-sm text-muted-foreground">Last updated: December 2026</p>

      <div className="prose prose-neutral mt-8 max-w-none prose-headings:font-display prose-a:text-primary">
        <h2>What are cookies?</h2>
        <p>
          Cookies are small text files a website stores in your browser. They let a site
          remember you between visits (for example, a choice you made) or let outside services,
          like Google, recognize your browser across sites. Some of what we describe below also
          uses similar browser storage, which we treat the same way for the purposes of this page.
        </p>

        <h2>The three categories we use</h2>
        <ul>
          <li>
            <strong>Necessary</strong> — required for the site to function. These cannot be
            turned off, and we don&apos;t need your permission to use them.
          </li>
          <li>
            <strong>Analytics</strong> — help us understand how visitors use the site, so we can
            improve it. In Europe (including the EU, the UK and Switzerland) they are off until
            you accept them. In other countries they are on unless you reject them.
          </li>
          <li>
            <strong>Advertising</strong> — used to show ads and measure/personalize them. Off by
            default; only active if you choose to allow them.
          </li>
        </ul>
        <p>
          You make this choice the first time you visit, using the banner at the bottom of the
          page, and can change it anytime using the &quot;Cookie Settings&quot; link in the
          footer. If you reject Analytics, we stop counting your visits and delete the Google
          Analytics cookies from your browser.
        </p>
        <p>
          We use your browser&apos;s time zone to decide which Analytics rule applies to you. If
          it doesn&apos;t tell us where you are, we ask first. We also ask first if your browser
          sends a Global Privacy Control or Do Not Track signal.
        </p>

        <h2>Cookies used on this site</h2>
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Provider</th>
              <th>Category</th>
              <th>Purpose</th>
              <th>Duration</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>wohub_cookie_consent</td>
              <td>WorldOpportunitiesHub (us)</td>
              <td>Necessary</td>
              <td>Remembers your cookie choice so we don&apos;t ask every visit.</td>
              <td>6 months</td>
            </tr>
            <tr>
              <td>wohub_session</td>
              <td>WorldOpportunitiesHub (us)</td>
              <td>Necessary</td>
              <td>Keeps a site administrator logged in. Never set for an ordinary visitor.</td>
              <td>7 days</td>
            </tr>
            <tr>
              <td>_ga</td>
              <td>Google Analytics</td>
              <td>Analytics</td>
              <td>Distinguishes visitors for traffic and usage reporting.</td>
              <td>Up to 2 years</td>
            </tr>
            <tr>
              <td>_ga_&lt;container id&gt;</td>
              <td>Google Analytics</td>
              <td>Analytics</td>
              <td>Persists the current analytics session state.</td>
              <td>Up to 2 years</td>
            </tr>
            <tr>
              <td>__gads, __gpi</td>
              <td>Google AdSense</td>
              <td>Advertising</td>
              <td>Ad delivery, frequency-capping, and personalization, once ads are active.</td>
              <td>Up to 13 months</td>
            </tr>
            <tr>
              <td>IDE, DSID, test_cookie, and similar</td>
              <td>Google / DoubleClick (third-party)</td>
              <td>Advertising</td>
              <td>Set on Google&apos;s own domains, not ours, to measure and personalize ads.</td>
              <td>Varies by cookie, typically up to 13 months</td>
            </tr>
          </tbody>
        </table>
        <p>
          <em>
            Our AdSense application is currently pending approval, so advertising cookies may not
            be set on every visit yet — this table describes what the advertising script does
            once ads are live, and the Advertising category stays off by default either way.
          </em>
        </p>

        <h2>How to manage or opt out</h2>
        <ul>
          <li>
            Use the <strong>Cookie Settings</strong> link in our footer at any time to change your
            choice for Analytics and Advertising.
          </li>
          <li>
            Opt out of Google Analytics across all sites using Google&apos;s{" "}
            <a
              href="https://tools.google.com/dlpage/gaoptout"
              target="_blank"
              rel="noopener noreferrer"
            >
              Analytics opt-out browser add-on
            </a>
            .
          </li>
          <li>
            Opt out of personalized Google ads at{" "}
            <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer">
              Google Ads Settings
            </a>{" "}
            or, more generally across advertisers, at{" "}
            <a href="https://www.aboutads.info/choices" target="_blank" rel="noopener noreferrer">
              www.aboutads.info/choices
            </a>
            .
          </li>
          <li>
            Most browsers let you block or delete cookies in their settings — check your
            browser&apos;s help pages for how, though blocking Necessary cookies may affect how
            the site works.
          </li>
        </ul>

        <h2>California (CCPA/CPRA) notice</h2>
        <p>
          If you are a California resident, you have the right to opt out of the
          &quot;sale&quot; or &quot;sharing&quot; of your personal information, which under
          California law can include the use of advertising cookies for personalized ads. You can
          exercise this right by rejecting the Advertising category in our cookie banner or
          Cookie Settings, which stops that sharing with Google for ad personalization going
          forward.
        </p>

        <h2>Changes to this policy</h2>
        <p>
          If we materially change how we use cookies, we&apos;ll update this page and ask for your
          consent again.
        </p>

        <h2>Contact</h2>
        <p>
          Questions about this policy? <a href="/contact">Contact us</a>.
        </p>
      </div>
    </div>
  );
}
