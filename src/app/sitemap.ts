import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { openOpportunityTypes } from "@/lib/taxonomy";
import { opportunityCountsByType } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  const [opportunities, articles, authors, counts] = await Promise.all([
    prisma.opportunity.findMany({
      where: { status: "published" },
      select: { slug: true, type: true, updatedAt: true, contentUpdatedAt: true, publishedAt: true },
    }),
    prisma.article.findMany({
      where: { status: "published" },
      select: { slug: true, updatedAt: true },
    }),
    prisma.author.findMany({ select: { slug: true, updatedAt: true } }),
    opportunityCountsByType(),
  ]);

  const staticPages: MetadataRoute.Sitemap = [
    { url: base, changeFrequency: "daily", priority: 1 },
    { url: `${base}/opportunities`, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/articles`, changeFrequency: "weekly", priority: 0.6 },
    { url: `${base}/about`, changeFrequency: "monthly", priority: 0.3 },
    { url: `${base}/contact`, changeFrequency: "monthly", priority: 0.3 },
    { url: `${base}/newsletter`, changeFrequency: "monthly", priority: 0.3 },
    { url: `${base}/sitemap-page`, changeFrequency: "monthly", priority: 0.2 },
    { url: `${base}/privacy`, changeFrequency: "yearly", priority: 0.1 },
    { url: `${base}/terms`, changeFrequency: "yearly", priority: 0.1 },
    { url: `${base}/cookies`, changeFrequency: "yearly", priority: 0.1 },
    { url: `${base}/disclaimer`, changeFrequency: "yearly", priority: 0.1 },
    { url: `${base}/editorial-policy`, changeFrequency: "yearly", priority: 0.1 },
  ];

  const typePages: MetadataRoute.Sitemap = openOpportunityTypes(counts).map((t) => ({
    url: `${base}/opportunities/${t.value}`,
    changeFrequency: "daily",
    priority: 0.7,
  }));

  const opportunityPages: MetadataRoute.Sitemap = opportunities.map((o) => ({
    url: `${base}/opportunities/${o.type}/${o.slug}`,
    lastModified: o.contentUpdatedAt ?? o.publishedAt ?? o.updatedAt,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const articlePages: MetadataRoute.Sitemap = articles.map((a) => ({
    url: `${base}/articles/${a.slug}`,
    lastModified: a.updatedAt,
    changeFrequency: "monthly",
    priority: 0.5,
  }));

  const authorPages: MetadataRoute.Sitemap = authors.map((a) => ({
    url: `${base}/authors/${a.slug}`,
    lastModified: a.updatedAt,
    changeFrequency: "monthly",
    priority: 0.3,
  }));

  return [...staticPages, ...typePages, ...opportunityPages, ...articlePages, ...authorPages];
}
