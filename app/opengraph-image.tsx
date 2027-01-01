import { getAllBenefits } from "@/lib/benefits/catalog";
import { OG_CONTENT_TYPE, OG_SIZE, renderSiswaOgCard } from "@/lib/og/renderCard";

export const alt = "SiswaMY | Malaysian Student Grants, Certs, LI & Tools";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function OpenGraphImage() {
  const totalBenefits = getAllBenefits({ includeExpired: true }).length;

  return renderSiswaOgCard({
    accent: "cobalt",
    badge: `${totalBenefits}+ Verified Perks`,
    secondaryBadge: "5 Student Hubs",
    eyebrow: "All-in-One Malaysian Student Workspace",
    title: "Grants, Free Certs, LI Tracks & Student Tools",
    highlight: "Built for IPTA, IPTS, Poly, Matric & Form 6",
    subtitle:
      "Match state grants & Zakat, claim RM0 global certs, join hackathons, prep LI paperwork and plan CGPA.",
    chips: ["Benefits", "Certs", "Compete", "Career & Tools"],
    footerNote: "siswamy • Bilingual EN & BM • Free",
  });
}
