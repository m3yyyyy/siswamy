import { getAllBenefits, getBenefitBySlug } from "@/lib/benefits/catalog";
import { CATEGORY_LABELS } from "@/lib/benefits/types";
import { OG_CONTENT_TYPE, OG_SIZE, renderSiswaOgCard } from "@/lib/og/renderCard";

export const alt = "SiswaMY Benefit Preview Card";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export function generateStaticParams() {
  return getAllBenefits({ includeExpired: true }).map((b) => ({
    slug: b.slug,
  }));
}

export default async function BenefitOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const benefit = getBenefitBySlug(slug);

  const title = benefit?.title_en ?? "SiswaMY Benefits Hub";
  const provider = benefit?.provider_name ?? "Malaysian Student Portal";
  const highlight = benefit?.value_highlight ?? "Check Eligibility";
  const category = benefit ? CATEGORY_LABELS[benefit.category].en : "Directory";
  const status = benefit?.status ?? "ACTIVE";
  const verifiedDate = benefit?.last_verified_at.slice(0, 10) ?? "2026-12-24";

  return renderSiswaOgCard({
    accent: benefit?.category === "CERTIFICATIONS_UPSKILLING" ? "emerald" : "cobalt",
    badge: status,
    secondaryBadge: category,
    eyebrow: provider,
    title,
    highlight,
    subtitle:
      benefit?.summary_en ??
      "Check step-by-step eligibility, required documents and official application portal on SiswaMY.",
    chips: [`Verified ${verifiedDate}`, "Official Portal"],
    footerNote: "siswamy/benefits • Check eligibility",
  });
}
