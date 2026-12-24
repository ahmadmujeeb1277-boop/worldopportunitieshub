import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Editorial Policy",
  alternates: { canonical: "/editorial-policy" },
  openGraph: { url: "/editorial-policy" },
  description:
    "How WorldOpportunitiesHub researches, verifies, and corrects the scholarships, jobs, grants, and fellowships it publishes.",
};

export default function EditorialPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-bold text-card-foreground sm:text-4xl">
        Editorial Policy
      </h1>
      <p className="mt-5 text-lg text-muted-foreground">
        This page explains how we research, write, and correct the listings and guides
        published on WorldOpportunitiesHub.
      </p>

      <div className="prose prose-neutral mt-10 max-w-none prose-headings:font-display prose-a:text-primary">
        <h2>Sourcing</h2>
        <p>
          We may first hear about an opportunity on another website or on social media.
          Before we publish it, we check it against the provider&apos;s own announcement or
          programme page, and we link to that page.
        </p>
        <p>
          We do not accept payment from any organisation to list, rank or describe its
          opportunity, and we do not use affiliate or referral links.
        </p>

        <h2>How we use AI</h2>
        <p>
          We use AI tools to write first drafts, improve wording and help compare our pages
          with official sources. AI can make mistakes, so Ahmed checks the main facts before
          a page is published. We do not use AI to invent quotes, reviews or personal
          experiences.
        </p>

        <h2>Fact-checking</h2>
        <p>
          Before a listing is published, we check its deadline, funding type, and
          eligibility criteria directly against the official page. If a detail isn&apos;t
          clearly stated there, we say so rather than estimate it — this is why some
          listings show funding type as &ldquo;Unspecified&rdquo; instead of a guess.
        </p>

        <h2>Checking event costs</h2>
        <p>
          Some youth summits charge fees. For these, we try to show the full price, how many
          places are really funded, and the refund rules. If we can&apos;t confirm something
          about an organiser, we say so.
        </p>

        <h2>Original wording</h2>
        <p>
          Our summaries and guides are based on the source material, not copied from other
          websites. Every listing links back to the official page so you can check details
          yourself.
        </p>

        <h2>Keeping listings current</h2>
        <p>
          When a deadline passes, the listing is marked &ldquo;Closed&rdquo;. We may later
          remove it, or turn it into a guide for the next round. The &ldquo;Last updated&rdquo; date on each
          listing reflects the last time its content was actually reviewed or edited.
        </p>

        <h2>Corrections</h2>
        <p>
          If you spot an outdated deadline, a broken official link, or anything else that
          looks wrong, <a href="/contact">let us know</a> and we&apos;ll review and correct
          it. We don&apos;t run syndicated or sponsored content, and we&apos;re not
          affiliated with or endorsed by any organization we list.
        </p>

        <h2>Authorship</h2>
        <p>
          Ahmed is responsible for what we publish. Drafts are written with the help of AI
          tools and checked by Ahmed.
        </p>
      </div>
    </div>
  );
}
