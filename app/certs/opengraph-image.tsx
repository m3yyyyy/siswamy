import { getBenefitsByCategory } from "@/lib/benefits/catalog";
import { OG_CONTENT_TYPE, OG_SIZE, renderSiswaOgCard } from "@/lib/og/renderCard";

export const alt = "SiswaMY Certs | Free & Sponsored Student Certifications";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function CertsOpenGraphImage() {
  const totalCerts = getBenefitsByCategory("CERTIFICATIONS_UPSKILLING").length;

  return renderSiswaOgCard({
    accent: "emerald",
    badge: `${totalCerts}+ Free & Sponsored`,
    secondaryBadge: "RM0 Vouchers",
    eyebrow: "Global Student Certifications",
    title: "Free Industry Certs for Malaysian Students",
    highlight: "AWS, Microsoft, Google, Huawei & ACCA",
    subtitle:
      "Redeem RM0 exam vouchers, cloud builder credits and professional sponsorships with your student email.",
    chips: ["Cloud & AI", "Data & Dev", "Finance", "Engineering"],
    footerNote: "siswamy/certs • Verified Portals",
  });
}
