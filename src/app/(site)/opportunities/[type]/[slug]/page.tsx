import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import {
  CalendarBlank,
  MapPin,
  Buildings,
  GraduationCap,
  HandCoins,
  CaretRight,
  Info,
  CheckCircle,
  FileText,
  PaperPlaneTilt,
  Question,
} from "@phosphor-icons/react/dist/ssr";
import { opportunityBySlug, opportunityCountsByType, relatedOpportunities } from "@/lib/queries";
import { prisma } from "@/lib/prisma";
import {
  opportunityTypeLabel,
  regionLabel,
  levelLabel,
  fundingTypeLabel,
} from "@/lib/taxonomy";
import { formatDeadline, formatDate, isClosed as deadlinePassed } from "@/lib/format";
import { renderMarkdownWithToc, parseFaqs, stripSiteDisclaimer, stripMarkdownEmphasis } from "@/lib/markdown";
import { OpportunityCard } from "@/components/opportunity-card";
import { ApplyButton } from "@/components/apply-button";
import { JsonLd } from "@/components/json-ld";
import { CardImage } from "@/components/card-image";
import { TableOfContents } from "@/components/table-of-contents";
import { FaqList } from "@/components/faq-list";
import { SectionBlock } from "@/components/section-block";
import { ReviewsSection } from "@/components/reviews-section";
import { Byline } from "@/components/byline";
import { AuthorCard } from "@/components/author-card";
import { typeTheme } from "@/lib/type-theme";

const SECTION_ICONS = {
  eligibility: CheckCircle,
  benefitsFunding: HandCoins,
  requiredDocuments: FileText,
  howToApply: PaperPlaneTilt,
  importantDates: CalendarBlank,
} as const;

interface PageProps {
  params: Promise<{ type: string; slug: string }>;
}

// Below this, a page is likely too thin to be worth indexing yet — kept
// live for visitors, just not offered to search engines until it grows.
const MIN_INDEXABLE_WORDS = 250;

function wordCount(text: string | null | undefined): number {
  if (!text) return 0;
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function totalWordCount(opportunity: {
  body: string;
  eligibility: string | null;
  benefitsFunding: string | null;
  requiredDocuments: string | null;
  howToApply: string | null;
  importantDates: string | null;
  faqs: string | null;
}): number {
  return [
    opportunity.body,
    opportunity.eligibility,
    opportunity.benefitsFunding,
    opportunity.requiredDocuments,
    opportunity.howToApply,
    opportunity.importantDates,
    opportunity.faqs,
  ].reduce((sum, text) => sum + wordCount(text), 0);
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const opportunity = await opportunityBySlug(slug);
  if (!opportunity) return {};
  const path = `/opportunities/${opportunity.type}/${opportunity.slug}`;
  const isThin = totalWordCount(opportunity) < MIN_INDEXABLE_WORDS;
  const plainSummary = stripMarkdownEmphasis(opportunity.summary);
  return {
    title: opportunity.title,
    description: plainSummary,
    alternates: { canonical: path },
    ...(isThin ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      type: "article",
      title: opportunity.title,
      description: plainSummary,
      url: path,
      images: [opportunity.coverImage ?? "/og-default.jpg"],
      publishedTime: opportunity.publishedAt?.toISOString(),
      modifiedTime: (opportunity.contentUpdatedAt ?? opportunity.publishedAt ?? opportunity.updatedAt).toISOString(),
    },
    twitter: {
      card: "summary_large_image",
      images: [opportunity.coverImage ?? "/og-default.jpg"],
    },
  };
}

export default async function OpportunityDetailPage({ params }: PageProps) {
  const { type, slug } = await params;
  const opportunity = await opportunityBySlug(slug);

  if (!opportunity || opportunity.type !== type) notFound();

  if (opportunity.status !== "published") {
    if (!opportunity.publishedAt) notFound();
    // Was live once and has been unpublished: keep old links useful. Permanent,
    // so Google drops the old address. Sent with no-store, so browsers don't
    // remember it if the listing is published again.
    const counts = await opportunityCountsByType();
    permanentRedirect(counts[type] > 0 ? `/opportunities/${type}` : "/opportunities");
  }

  const plainSummary = stripMarkdownEmphasis(opportunity.summary);

  prisma.opportunity.update({ where: { id: opportunity.id }, data: { viewCount: { increment: 1 } } }).catch(() => {});

  const related = await relatedOpportunities(opportunity.type, opportunity.id, 3);
  const isClosed = deadlinePassed(opportunity.deadline);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  const theme = typeTheme(opportunity.type);

  // Content is authored only by the trusted admin account, so raw HTML from
  // our own markdown renderer is safe to inject without a sanitizer here.
  // Each section renders (and gets an id) on its own, so the heading is a
  // real styled JSX element, not something fished out of the markdown.
  const overview = renderMarkdownWithToc(stripSiteDisclaimer(opportunity.body));
  const sections = (
    [
      ["eligibility", "Eligibility", opportunity.eligibility],
      ["benefitsFunding", "Benefits / Funding", opportunity.benefitsFunding],
      ["requiredDocuments", "Required Documents", opportunity.requiredDocuments],
      ["howToApply", "How to Apply", opportunity.howToApply],
      ["importantDates", "Important Dates", opportunity.importantDates],
    ] as [keyof typeof SECTION_ICONS, string, string | null][]
  )
    .filter((s): s is [keyof typeof SECTION_ICONS, string, string] => Boolean(s[2] && s[2].trim()))
    .map(([key, title, content]) => ({
      key,
      title,
      icon: SECTION_ICONS[key],
      ...renderMarkdownWithToc(content),
    }));

  const faqs = parseFaqs(opportunity.faqs);

  const fullToc = [
    { id: "overview", text: "Overview", level: 2 as const },
    ...overview.toc.map((t) => ({ ...t, level: 3 as const })),
    ...sections.flatMap((s) => [
      { id: s.key, text: s.title, level: 2 as const },
      ...s.toc.map((t) => ({ ...t, level: 3 as const })),
    ]),
    ...(faqs.length > 0 ? [{ id: "faqs", text: "FAQs", level: 2 as const }] : []),
    { id: "reviews", text: "Reviews", level: 2 as const },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
            {
              "@type": "ListItem",
              position: 2,
              name: opportunityTypeLabel(opportunity.type),
              item: `${siteUrl}/opportunities/${opportunity.type}`,
            },
            { "@type": "ListItem", position: 3, name: opportunity.title },
          ],
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: opportunity.title,
          description: plainSummary,
          author: opportunity.author
            ? {
                "@type": "Person",
                name: opportunity.author.name,
                url: `${siteUrl}/authors/${opportunity.author.slug}`,
                ...(opportunity.author.avatarUrl ? { image: opportunity.author.avatarUrl } : {}),
              }
            : { "@type": "Organization", name: "WorldOpportunitiesHub" },
          publisher: { "@type": "Organization", name: "WorldOpportunitiesHub" },
          datePublished: opportunity.publishedAt?.toISOString(),
          dateModified: (opportunity.contentUpdatedAt ?? opportunity.publishedAt ?? opportunity.updatedAt).toISOString(),
          mainEntityOfPage: `${siteUrl}/opportunities/${opportunity.type}/${opportunity.slug}`,
        }}
      />
      {opportunity.type === "job" && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "JobPosting",
            title: opportunity.title,
            description: plainSummary,
            datePosted: opportunity.publishedAt?.toISOString(),
            validThrough: opportunity.deadline?.toISOString(),
            employmentType: "FULL_TIME",
            hiringOrganization: { "@type": "Organization", name: opportunity.organization },
            jobLocation: opportunity.country
              ? { "@type": "Place", address: { "@type": "PostalAddress", addressCountry: opportunity.country } }
              : undefined,
            // Only set from a real figure already stated in the listing's own
            // content (see prisma/schema.prisma) -- never a guess.
            baseSalary: opportunity.salaryValue
              ? {
                  "@type": "MonetaryAmount",
                  currency: opportunity.salaryCurrency,
                  value: {
                    "@type": "QuantitativeValue",
                    value: opportunity.salaryValue,
                    unitText: opportunity.salaryUnit,
                  },
                }
              : undefined,
            directApply: false,
          }}
        />
      )}
      {faqs.length > 0 && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqs.map((f) => ({
              "@type": "Question",
              name: f.question,
              acceptedAnswer: { "@type": "Answer", text: f.answer },
            })),
          }}
        />
      )}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
        <Link href="/" className="hover:text-primary">Home</Link>
        <CaretRight size={12} aria-hidden="true" />
        <Link href={`/opportunities/${opportunity.type}`} className="hover:text-primary">
          {opportunityTypeLabel(opportunity.type)}
        </Link>
        <CaretRight size={12} aria-hidden="true" />
        <span className="line-clamp-1 text-card-foreground">{opportunity.title}</span>
      </nav>

      <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-3">
        <article className="lg:col-span-2">
          <div className="mb-6">
            <div className="aspect-[16/9] w-full overflow-hidden rounded-xl border border-border bg-muted shadow-sm">
              <CardImage
                src={opportunity.coverImage}
                alt={opportunity.title}
                kind={opportunity.type}
                iconSize={72}
              />
            </div>
            {opportunity.coverImageCredit && (
              <p className="mt-1 text-right text-xs text-muted-foreground">
                Photo by{" "}
                <a
                  href={opportunity.coverImageCreditUrl ?? "https://unsplash.com"}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="hover:underline"
                >
                  {opportunity.coverImageCredit}
                </a>{" "}
                on{" "}
                <a
                  href="https://unsplash.com/?utm_source=worldopportunitieshub&utm_medium=referral"
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="hover:underline"
                >
                  Unsplash
                </a>
              </p>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full px-2.5 py-1 text-xs font-semibold ${typeTheme(opportunity.type).badge}`}
            >
              {opportunityTypeLabel(opportunity.type)}
            </span>
            {isClosed && (
              <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-semibold text-muted-foreground">
                Closed
              </span>
            )}
          </div>
          <h1 className="mt-4 font-display text-3xl font-bold text-card-foreground sm:text-4xl">
            {opportunity.title}
          </h1>
          <p className="mt-3 text-lg text-muted-foreground">{plainSummary}</p>

          <Byline
            author={opportunity.author}
            publishedAt={opportunity.publishedAt}
            updatedAt={opportunity.contentUpdatedAt ?? opportunity.publishedAt ?? opportunity.updatedAt}
          />

          <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span>
              Last updated:{" "}
              {formatDate(opportunity.contentUpdatedAt ?? opportunity.publishedAt ?? opportunity.updatedAt)}
            </span>
            <span aria-hidden="true">&middot;</span>
            <span>
              Source:{" "}
              <a
                href={opportunity.officialUrl}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="text-primary hover:underline"
              >
                {opportunity.organization} &#8599;
              </a>
            </span>
          </p>

          {isClosed && (
            <p
              role="status"
              className="mt-5 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm font-medium text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200"
            >
              The deadline for this opportunity has passed. Check the official website to see
              if applications reopen, or{" "}
              {related.length > 0 ? (
                <Link href={`/opportunities/${opportunity.type}`} className="underline">
                  browse other {opportunityTypeLabel(opportunity.type).toLowerCase()}
                </Link>
              ) : (
                <Link href="/opportunities" className="underline">
                  browse all open opportunities
                </Link>
              )}
              .
            </p>
          )}

          <div className="mt-6 lg:hidden">
            <ApplyButton href={opportunity.officialUrl} closed={isClosed} />
          </div>

          <TableOfContents items={fullToc} />

          <SectionBlock id="overview" title="Overview" icon={Info} theme={theme} html={overview.html} />

          {sections.map((s) => (
            <SectionBlock key={s.key} id={s.key} title={s.title} icon={s.icon} theme={theme} html={s.html} />
          ))}

          {faqs.length > 0 && (
            <section id="faqs" className="mt-12 scroll-mt-24">
              <div className="flex items-center gap-3">
                <span className={`h-1.5 w-8 shrink-0 rounded-full ${theme.rule}`} aria-hidden="true" />
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${theme.iconWrap}`}>
                  <Question size={20} weight="bold" aria-hidden="true" />
                </span>
                <h2 className="font-display text-2xl font-bold text-card-foreground sm:text-3xl">FAQs</h2>
              </div>
              <div className="mt-5">
                <FaqList items={faqs} />
              </div>
            </section>
          )}

          <ReviewsSection
            opportunityId={opportunity.id}
            avgRating={opportunity.avgRating}
            reviewCount={opportunity.reviewCount}
            reviews={opportunity.reviews}
            theme={theme}
          />

          <p className="mt-8 rounded-lg border border-border bg-muted/40 p-4 text-xs text-muted-foreground">
            WorldOpportunitiesHub is an independent information platform. We are not
            affiliated with or endorsed by {opportunity.organization}. Always verify
            details and any fees on the official website before applying.
          </p>

          <AuthorCard author={opportunity.author} />
        </article>

        <aside className="lg:col-span-1">
          <div className="sticky top-24 rounded-xl border border-border bg-card p-5 shadow-sm">
            <dl className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <Buildings size={18} className="mt-0.5 text-primary" aria-hidden="true" />
                <div>
                  <dt className="text-xs font-medium text-muted-foreground">Organization</dt>
                  <dd className="font-medium text-card-foreground">{opportunity.organization}</dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin size={18} className="mt-0.5 text-primary" aria-hidden="true" />
                <div>
                  <dt className="text-xs font-medium text-muted-foreground">Region / Country</dt>
                  <dd className="font-medium text-card-foreground">
                    {opportunity.country ?? regionLabel(opportunity.region)}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CalendarBlank size={18} className="mt-0.5 text-primary" aria-hidden="true" />
                <div>
                  <dt className="text-xs font-medium text-muted-foreground">Deadline</dt>
                  <dd className="font-medium text-card-foreground">
                    {formatDeadline(opportunity.deadline)}
                  </dd>
                </div>
              </div>
              {opportunity.level && (
                <div className="flex items-start gap-3">
                  <GraduationCap size={18} className="mt-0.5 text-primary" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-medium text-muted-foreground">Level</dt>
                    <dd className="font-medium text-card-foreground">{levelLabel(opportunity.level)}</dd>
                  </div>
                </div>
              )}
              <div className="flex items-start gap-3">
                <HandCoins size={18} className="mt-0.5 text-primary" aria-hidden="true" />
                <div>
                  <dt className="text-xs font-medium text-muted-foreground">Funding</dt>
                  <dd className="font-medium text-card-foreground">
                    {fundingTypeLabel(opportunity.fundingType)}
                  </dd>
                </div>
              </div>
            </dl>

            <div className="mt-6 hidden lg:block">
              <ApplyButton href={opportunity.officialUrl} closed={isClosed} />
            </div>
            <p className="mt-3 text-center text-xs text-muted-foreground">
              Opens the official site in a new tab
            </p>
          </div>
        </aside>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="font-display text-2xl font-bold text-card-foreground">
            Related {opportunityTypeLabel(opportunity.type).toLowerCase()}
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-3">
            {related.map((o) => (
              <OpportunityCard key={o.id} opportunity={o} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export const dynamic = "force-dynamic";
