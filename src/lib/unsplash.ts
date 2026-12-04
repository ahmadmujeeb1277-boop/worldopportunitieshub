// Auto-fetches a licensed cover photo for an opportunity from Unsplash when
// the admin doesn't upload one manually. Images are hotlinked straight to
// Unsplash's CDN (sized via URL params, no local image processing needed)
// and credited, per Unsplash's API guidelines.
const TYPE_QUERY: Record<string, string> = {
  scholarship: "university students campus",
  job: "professional office work",
  grant: "research funding science",
  fellowship: "academic research fellow",
  internship: "internship office teamwork",
  competition: "competition award achievement",
  conference: "conference audience speaker",
  course: "online learning study",
  exchange: "student travel exchange",
  training: "training workshop skills",
  workshop: "workshop hands-on learning",
  volunteering: "volunteers community service",
  other: "opportunity office",
};

const APP_NAME = "worldopportunitieshub";

interface UnsplashPhoto {
  urls: { raw: string };
  links: { download_location: string };
  user: { name: string; links: { html: string } };
}

export interface CoverImageResult {
  coverImage: string;
  coverImageCredit: string;
  coverImageCreditUrl: string;
}

async function search(query: string, key: string): Promise<UnsplashPhoto | null> {
  const res = await fetch(
    `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&orientation=landscape&per_page=1`,
    { headers: { Authorization: `Client-ID ${key}` } },
  );
  if (!res.ok) return null;
  const data = (await res.json()) as { results: UnsplashPhoto[] };
  return data.results[0] ?? null;
}

export async function fetchOpportunityCoverImage(opportunity: {
  type: string;
  country?: string | null;
}): Promise<CoverImageResult | null> {
  const key = process.env.UNSPLASH_ACCESS_KEY;
  if (!key) return null;

  const typeQuery = TYPE_QUERY[opportunity.type] ?? TYPE_QUERY.other;
  // A country value that isn't a plain place name (e.g. "Global (open
  // worldwide)") can make the combined query match nothing, so fall back to
  // the type alone rather than leaving the opportunity with no photo.
  const query = [typeQuery, opportunity.country].filter(Boolean).join(" ");

  try {
    const photo = (await search(query, key)) ?? (await search(typeQuery, key));
    if (!photo) return null;

    // Required by Unsplash's guidelines: tell them a photo was used.
    fetch(photo.links.download_location, { headers: { Authorization: `Client-ID ${key}` } }).catch(
      () => {},
    );

    return {
      coverImage: `${photo.urls.raw}&w=1280&h=720&fit=crop&q=80&fm=webp`,
      coverImageCredit: photo.user.name,
      coverImageCreditUrl: `${photo.user.links.html}?utm_source=${APP_NAME}&utm_medium=referral`,
    };
  } catch {
    return null;
  }
}
