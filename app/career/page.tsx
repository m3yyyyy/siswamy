import type { Metadata } from "next";
import CareerHubClient from "@/components/CareerHubClient";
import { INTERNSHIPS_DATA } from "@/lib/career/internships";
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
    const found = INTERNSHIPS_DATA.find((i) => i.slug === rawItem);
    if (found) {
      const shareUrl = `${siteUrl}/career?item=${encodeURIComponent(found.slug)}`;
      const ogImageUrl = `${siteUrl}/api/og?type=career&slug=${encodeURIComponent(found.slug)}`;
      const title = `${found.company} ${found.programEn} (${found.allowanceEn}) | SiswaMY`;
      const description = `${found.allowanceEn} • ${found.location}. ${found.summaryEn}`.slice(
        0,
        160
      );

      return {
        title,
        description,
        openGraph: {
          title: `${found.company} — ${found.programEn}`,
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
              alt: `${found.company} ${found.programEn} on SiswaMY`,
            },
          ],
        },
        twitter: {
          card: "summary_large_image",
          title: `${found.company} — ${found.programEn}`,
          description,
          images: [ogImageUrl],
        },
      };
    }
  }

  return {
    title: "Internships, LI & Student Templates | SiswaMY",
    description:
      "Curated Malaysian internship and Latihan Industri (LI) tracks with allowance ranges, plus fillable Surat Akuan Pendapatan, LI cold email templates and intern rights guide.",
    openGraph: {
      title: "Internships, LI & Student Templates | SiswaMY",
      description:
        "Curated Malaysian internship tracks with allowance ranges, fillable Surat Akuan PDF, LI email pack and intern rights guide.",
      url: `${siteUrl}/career`,
      siteName: "SiswaMY",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: "Internships, LI & Student Templates | SiswaMY",
      description:
        "Malaysian LI tracks, allowance benchmarks & fillable student templates.",
    },
  };
}

export default function CareerPage() {
  return <CareerHubClient />;
}
