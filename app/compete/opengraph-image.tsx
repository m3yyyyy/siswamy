import { COMPETITIONS_DATA } from "@/lib/compete/competitions";
import { OG_CONTENT_TYPE, OG_SIZE, renderSiswaOgCard } from "@/lib/og/renderCard";

export const alt = "SiswaMY Compete | Malaysian Student Hackathons & Case Challenges";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function CompeteOpenGraphImage() {
  return renderSiswaOgCard({
    accent: "violet",
    badge: `${COMPETITIONS_DATA.length} Curated Tracks`,
    secondaryBadge: "2026-2027",
    eyebrow: "Hackathons & Case Challenges",
    title: "Malaysian University Competitions Directory",
    highlight: "Cash Prizes, Global Finals & Free Certs",
    subtitle:
      "Discover verified varsity hackathons, AI builds, CFA research challenges and engineering awards.",
    chips: ["Tech & AI", "Finance & Biz", "Engineering", "Multi-Faculty"],
    footerNote: "siswamy/compete • Join & Bookmark",
  });
}
