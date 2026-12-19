// Builds a branded cover banner for an opportunity: a location-relevant
// Unsplash photo as the background (keyed off the organization or country,
// not generic type keywords) with the title, a few safe stats and the site
// logo overlaid, rendered server-side with Satori (next/og) and uploaded to
// Vercel Blob, same as a manual admin upload.
import { ImageResponse } from "next/og";
import { put } from "@vercel/blob";
import { readFileSync } from "node:fs";
import path from "node:path";
import { opportunityTypeLabel, levelLabel, regionLabel, fundingTypeLabel } from "@/lib/taxonomy";
import { stripMarkdownEmphasis } from "@/lib/markdown";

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

// One dark, saturated shade per category (reusing the site's own hue per
// type) so white banner text stays legible on every one.
const PANEL_COLOR: Record<string, string> = {
  scholarship: "#065f46",
  job: "#075985",
  grant: "#92400e",
  fellowship: "#5b21b6",
  internship: "#9f1239",
  competition: "#9a3412",
  conference: "#3730a3",
  course: "#1e40af",
  exchange: "#115e59",
  training: "#155e75",
  workshop: "#3f6212",
  volunteering: "#9d174d",
  other: "#1e293b",
};

const APP_NAME = "worldopportunitieshub";
const WIDTH = 1280;
const HEIGHT = 720;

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

async function searchUnsplash(query: string, key: string): Promise<UnsplashPhoto | null> {
  const res = await fetch(
    `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&orientation=landscape&per_page=1`,
    { headers: { Authorization: `Client-ID ${key}` } },
  );
  if (!res.ok) return null;
  const data = (await res.json()) as { results: UnsplashPhoto[] };
  return data.results[0] ?? null;
}

function isInstitution(organization: string): boolean {
  return /university|institute|college|academy|school/i.test(organization);
}

// Tries, in order: the organization itself (good for universities, whose
// name usually names a real campus/city), the opportunity's country (for a
// recognizable skyline/landmark), then the generic type keywords as a last
// resort -- so the photo is tied to a real place whenever one is knowable.
async function findBackgroundPhoto(
  opportunity: { type: string; country?: string | null; organization: string },
  key: string,
): Promise<UnsplashPhoto | null> {
  const candidates: string[] = [];
  if (isInstitution(opportunity.organization)) {
    candidates.push(`${opportunity.organization} campus building`);
  }
  if (opportunity.country) {
    candidates.push(`${opportunity.country} city skyline landmark`);
  }
  candidates.push(TYPE_QUERY[opportunity.type] ?? TYPE_QUERY.other);

  for (const query of candidates) {
    const photo = await searchUnsplash(query, key);
    if (photo) return photo;
  }
  return null;
}

let fontCache: { inter: ArrayBuffer; interBold: ArrayBuffer; playfair: ArrayBuffer } | null = null;

async function loadGoogleFont(family: string, weight: number): Promise<ArrayBuffer> {
  const css = await (
    await fetch(
      `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:wght@${weight}&display=swap`,
      // A non-browser UA gets one full TTF. Browser UAs get per-alphabet
      // files, and the first one has no Latin letters.
      { headers: { "User-Agent": "curl/8" } },
    )
  ).text();
  const match = css.match(/src: url\(([^)]+\.ttf)\)/);
  if (!match) throw new Error(`Could not find font file for ${family}`);
  return (await fetch(match[1])).arrayBuffer();
}

async function getFonts() {
  if (!fontCache) {
    const [inter, interBold, playfair] = await Promise.all([
      loadGoogleFont("Inter", 400),
      loadGoogleFont("Inter", 700),
      loadGoogleFont("Playfair Display", 700),
    ]);
    fontCache = { inter, interBold, playfair };
  }
  return fontCache;
}

let logoDataUri: string | null = null;
function getLogoDataUri(): string {
  if (!logoDataUri) {
    const bytes = readFileSync(path.join(process.cwd(), "public/brand/logo-icon.png"));
    logoDataUri = `data:image/png;base64,${bytes.toString("base64")}`;
  }
  return logoDataUri;
}

function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
}

// Only pulls from fields that are always real, structured data -- never an
// invented figure. A job's real salary (when the listing has one) is more
// specific than the generic funding-type label, so it takes that slot.
function buildStats(opportunity: {
  level?: string | null;
  region: string;
  fundingType: string;
  deadline?: Date | string | null;
  salaryValue?: number | null;
  salaryCurrency?: string | null;
  salaryUnit?: string | null;
}): { value: string; caption: string }[] {
  const deadlineStat = opportunity.deadline
    ? {
        // Deadlines are stored as a UTC date with no meaningful time-of-day
        // component — pinning the format to UTC keeps the banner's date in
        // sync with the stored value regardless of which machine/timezone
        // actually renders this image.
        value: new Date(opportunity.deadline).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
          timeZone: "UTC",
        }),
        caption: "Deadline",
      }
    : { value: "Rolling", caption: "Deadline" };

  const fundingStat = opportunity.salaryValue
    ? {
        value:
          `${opportunity.salaryCurrency ?? ""} ${opportunity.salaryValue.toLocaleString()}`.trim() +
          (opportunity.salaryUnit ? `/${opportunity.salaryUnit.toLowerCase()}` : ""),
        caption: "Salary",
      }
    : { value: fundingTypeLabel(opportunity.fundingType), caption: "Funding" };

  const levelStat = opportunity.level
    ? { value: levelLabel(opportunity.level), caption: "Level" }
    : { value: regionLabel(opportunity.region), caption: "Region" };

  return [fundingStat, levelStat, deadlineStat];
}

export async function generateOpportunityCoverImage(
  opportunity: {
    slug: string;
    title: string;
    summary: string;
    type: string;
    country?: string | null;
    region: string;
    level?: string | null;
    organization: string;
    fundingType: string;
    deadline?: Date | string | null;
    salaryValue?: number | null;
    salaryCurrency?: string | null;
    salaryUnit?: string | null;
  },
  // Lets a caller pin a specific photo search (e.g. "NASA rocket launch")
  // instead of the generic organization/country/type fallback chain, for
  // opportunities where that chain picks an irrelevant generic skyline.
  options?: { backgroundQuery?: string },
): Promise<CoverImageResult | null> {
  const key = process.env.UNSPLASH_ACCESS_KEY;
  if (!key) return null;

  try {
    const photo = options?.backgroundQuery
      ? await searchUnsplash(options.backgroundQuery, key)
      : await findBackgroundPhoto(opportunity, key);
    if (!photo) {
      console.error("generateOpportunityCoverImage: no background photo found");
      return null;
    }

    // Required by Unsplash's guidelines: tell them a photo was used.
    fetch(photo.links.download_location, { headers: { Authorization: `Client-ID ${key}` } }).catch(
      () => {},
    );

    const bgUrl = `${photo.urls.raw}&w=1440&h=1080&fit=crop&q=80`;
    const panelColor = PANEL_COLOR[opportunity.type] ?? PANEL_COLOR.other;
    const stats = buildStats(opportunity);
    const year = opportunity.deadline ? new Date(opportunity.deadline).getFullYear() : null;
    const eyebrow = `${opportunityTypeLabel(opportunity.type).toUpperCase()}${year ? ` · ${year}` : ""}`;
    const title = truncate(opportunity.title, 95);
    const summary = truncate(stripMarkdownEmphasis(opportunity.summary), 90);
    const { inter, interBold, playfair } = await getFonts();

    const image = new ImageResponse(
      (
        <div style={{ width: WIDTH, height: HEIGHT, display: "flex", fontFamily: "Inter" }}>
          <div
            style={{
              width: "44%",
              height: "100%",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              backgroundColor: panelColor,
              padding: "56px 48px",
            }}
          >
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div
                style={{
                  display: "flex",
                  alignSelf: "flex-start",
                  border: "1.5px solid rgba(255,255,255,0.5)",
                  borderRadius: 999,
                  padding: "7px 16px",
                  color: "#ffffff",
                  fontSize: 15,
                  fontWeight: 700,
                  letterSpacing: 1,
                }}
              >
                {eyebrow}
              </div>
              <div
                style={{
                  marginTop: 24,
                  fontFamily: "Playfair Display",
                  fontSize: title.length > 55 ? 38 : 48,
                  fontWeight: 700,
                  color: "#ffffff",
                  lineHeight: 1.15,
                  display: "flex",
                }}
              >
                {title}
              </div>
              <div
                style={{
                  marginTop: 18,
                  fontSize: 19,
                  color: "rgba(255,255,255,0.75)",
                  display: "flex",
                }}
              >
                {summary}
              </div>
            </div>

            <div style={{ display: "flex", gap: 28 }}>
              {stats.map((s, i) => (
                <div key={i} style={{ display: "flex", flexDirection: "column" }}>
                  <div
                    style={{
                      width: 28,
                      height: 3,
                      backgroundColor: "rgba(255,255,255,0.6)",
                      marginBottom: 10,
                      display: "flex",
                    }}
                  />
                  <div style={{ fontSize: 21, fontWeight: 700, color: "#ffffff", display: "flex" }}>
                    {s.value}
                  </div>
                  <div style={{ fontSize: 13, color: "rgba(255,255,255,0.6)", display: "flex" }}>
                    {s.caption}
                  </div>
                </div>
              ))}
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              {/* eslint-disable-next-line @next/next/no-img-element -- rendered by Satori, not the browser */}
              <img src={getLogoDataUri()} width={40} height={40} style={{ borderRadius: 8 }} />
              <div style={{ display: "flex", flexDirection: "column" }}>
                <div style={{ fontSize: 17, fontWeight: 700, color: "#ffffff", display: "flex" }}>
                  World Opportunities Hub
                </div>
                <div style={{ fontSize: 12, color: "rgba(255,255,255,0.6)", display: "flex" }}>
                  www.worldopportunitieshub.com
                </div>
              </div>
            </div>
          </div>

          <div style={{ width: "56%", height: "100%", display: "flex", position: "relative" }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- rendered by Satori, not the browser */}
            <img
              src={bgUrl}
              width={WIDTH * 0.56}
              height={HEIGHT}
              style={{ objectFit: "cover", display: "flex" }}
            />
            <div
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                width: "100%",
                height: "100%",
                display: "flex",
                background: `linear-gradient(to right, ${panelColor} 0%, rgba(0,0,0,0) 22%)`,
              }}
            />
          </div>
        </div>
      ),
      {
        width: WIDTH,
        height: HEIGHT,
        fonts: [
          { name: "Inter", data: inter, weight: 400, style: "normal" },
          { name: "Inter", data: interBold, weight: 700, style: "normal" },
          { name: "Playfair Display", data: playfair, weight: 700, style: "normal" },
        ],
      },
    );

    const buffer = Buffer.from(await image.arrayBuffer());
    const blob = await put(`uploads/cover-${opportunity.slug}.png`, buffer, {
      access: "public",
      addRandomSuffix: true,
      contentType: "image/png",
    });

    return {
      coverImage: blob.url,
      coverImageCredit: photo.user.name,
      coverImageCreditUrl: `${photo.user.links.html}?utm_source=${APP_NAME}&utm_medium=referral`,
    };
  } catch (err) {
    console.error("generateOpportunityCoverImage failed:", err);
    return null;
  }
}
