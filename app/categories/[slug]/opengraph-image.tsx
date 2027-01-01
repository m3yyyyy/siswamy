import {
  ALL_CATEGORIES,
  categoryToSlug,
  getBenefitsByCategory,
  slugToCategory,
} from "@/lib/benefits/catalog";
import { CATEGORY_LABELS } from "@/lib/benefits/types";
import { OG_CONTENT_TYPE, OG_SIZE, renderSiswaOgCard } from "@/lib/og/renderCard";

export const alt = "SiswaMY Category Preview Card";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export function generateStaticParams() {
  return ALL_CATEGORIES.map((category) => ({
    slug: categoryToSlug(category),
  }));
}

export default async function CategoryOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = slugToCategory(slug);
  const label = category
    ? CATEGORY_LABELS[category]
    : { en: "Student Benefits Directory", ms: "Direktori Bantuan Pelajar" };
  const count = category ? getBenefitsByCategory(category).length : 0;

  return renderSiswaOgCard({
    accent: category === "CERTIFICATIONS_UPSKILLING" ? "emerald" : "cobalt",
    badge: `${count} Verified Schemes`,
    eyebrow: "SiswaMY Benefits Category",
    title: label.en,
    highlight: label.ms,
    subtitle: `Browse ${count} verified Malaysian student schemes with official portals, eligibility & deadlines.`,
    chips: ["Federal & State", "IPTA / IPTS", "Official Links"],
    footerNote: "siswamy • Bilingual EN & BM",
  });
}
