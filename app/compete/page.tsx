import type { Metadata } from "next";
import CompeteHubClient from "@/components/CompeteHubClient";
import { COMPETITIONS_DATA } from "@/lib/compete/competitions";
import { getSiteUrl } from "@/lib/siteUrl";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ item?: string | string[] }>;
}): Promise<Metadata> {
  const sp = await searchParams;
  const rawItem = Array.isArray(sp?.item) ? sp.item[0] : sp?.item;
  const siteUrl = getSiteUrl();

  if (rawItem) {
    const found = COMPETITIONS_DATA.find((c) => c.slug === rawItem);
    if (found) {
      const shareUrl = `${siteUrl}/compete?item=${encodeURIComponent(found.slug)}`;
      const ogImageUrl = `${siteUrl}/api/og?type=compete&slug=${encodeURIComponent(found.slug)}`;
      const title = `${found.title_en} (${found.highlight_en}) | SiswaMY`;
      const description = `${found.organizer} • ${found.summary_en}`.slice(0, 160);

      return {
        title,
        description,
        openGraph: {
          title: `${found.organizer}: ${found.title_en}`,
          description,
          url: shareUrl,
          siteName: "SiswaMY",
          type: "article",
          images: [
            {
              url: ogImageUrl,
              width: 1200,
              height: 630,
              type: "image/png",
              alt: `${found.title_en} on SiswaMY`,
            },
          ],
        },
        twitter: {
          card: "summary_large_image",
          title: `${found.organizer}: ${found.title_en}`,
          description,
          images: [ogImageUrl],
        },
      };
    }
  }

  return {
    title: "Malaysian Student Hackathons & Case Challenges | SiswaMY",
    description:
      "Discover verified Malaysian university hackathons, AI challenges, CFA research competitions and engineering design awards.",
    openGraph: {
      title: "Malaysian Student Hackathons & Case Challenges | SiswaMY",
      description:
        "Discover verified Malaysian university hackathons, AI challenges, CFA research competitions and engineering awards.",
      url: `${siteUrl}/compete`,
      siteName: "SiswaMY",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: "Malaysian Student Hackathons & Case Challenges | SiswaMY",
      description:
        "Verified Malaysian university hackathons, AI challenges & case competitions.",
    },
  };
}

export default function CompetePage() {
  return <CompeteHubClient />;
}
