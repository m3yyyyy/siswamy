import { getAllBenefits } from "@/lib/benefits/catalog";
import { OG_CONTENT_TYPE, OG_SIZE, renderSiswaOgCard } from "@/lib/og/renderCard";

export const alt = "SiswaMY Benefits | Federal Aid, State IPT Grants & Zakat";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function BenefitsOpenGraphImage() {
  const total = getAllBenefits({ includeExpired: true }).length;

  return renderSiswaOgCard({
    accent: "cobalt",
    badge: `${total} Verified Schemes`,
    secondaryBadge: "16 States",
    eyebrow: "Student Benefits & Corridor Map",
    title: "Match Federal Aid, State IPT Grants & Zakat",
    highlight: "All 13 States + 3 Federal Territories",
    subtitle:
      "Filter state foundations, Zakat IPT, FlySiswa vouchers and transit passes by home and campus state.",
    chips: ["Zakat IPT", "Yayasan Negeri", "FlySiswa", "MyRailLife"],
    footerNote: "siswamy/benefits • EN & BM",
  });
}
