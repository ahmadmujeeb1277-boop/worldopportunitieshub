import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        // COP31 is over; its overview was merged into the badge guide, now about COP32.
        source: "/articles/cop31-antalya-2026-everything-you-need-to-know-about-the-un-climate-conference",
        destination:
          "/articles/how-to-get-a-cop31-badge-your-complete-guide-to-attending-the-un-climate-conference-in-antalya",
        permanent: true,
      },
      {
        // Author address did not match the author's public name.
        source: "/authors/jabeen",
        destination: "/authors/ahmed",
        permanent: true,
      },
      {
        // Title field had a stray "Title: " prefix, which also baked into
        // the old slug; permanent redirect so the already-indexed URL and
        // any existing backlinks keep working.
        source: "/opportunities/job/title-unido-national-data-entry-and-mande-administrator-cairo-egypt-2026",
        destination: "/opportunities/job/unido-national-data-entry-and-mande-administrator-cairo-egypt-2026",
        permanent: true,
      },
      {
        // Original title's slug exceeded MySQL's VARCHAR(191) column limit
        // and was silently truncated mid-word; Google indexed that 191-char
        // slug before the title was shortened. Redirect so it isn't a 404.
        source:
          "/articles/daad-scholarships-2027-how-to-apply-and-every-visa-and-document-you-will-need-winning-a-daad-scholarship-is-only-half-the-journey-the-other-half-is-paperwork-the-right-documents-for-the-schol",
        destination: "/articles/daad-scholarships-2027-how-to-apply-and-every-visa-and-document-you-will-need",
        permanent: true,
      },
      {
        // Title was edited after the listing was already indexed, which
        // regenerated its slug with no redirect (found via a GSC 404 report).
        source:
          "/opportunities/scholarship/gates-cambridge-scholarship-2027-fully-funded-postgraduate-study-in-the-uk",
        destination:
          "/opportunities/scholarship/gates-cambridge-scholarship-202728-at-the-university-of-cambridge-fully-funded",
        permanent: true,
      },
      {
        // Google indexed this listing under the "training" type before it was
        // published under "course" (found via a GSC 404 report).
        source: "/opportunities/training/google-cybersecurity-professional-certificate-free-online-course",
        destination: "/opportunities/course/google-cybersecurity-professional-certificate-free-online-course",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
