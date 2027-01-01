import { INTERNSHIPS_DATA } from "@/lib/career/internships";
import { OG_CONTENT_TYPE, OG_SIZE, renderSiswaOgCard } from "@/lib/og/renderCard";

export const alt = "SiswaMY Career | Malaysian Internships, LI & Student Templates";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function CareerOpenGraphImage() {
  return renderSiswaOgCard({
    accent: "cyan",
    badge: `${INTERNSHIPS_DATA.length} LI Tracks`,
    secondaryBadge: "PDF Templates",
    eyebrow: "Internships, LI & Student Paperwork",
    title: "Malaysian Internships & Allowance Benchmarks",
    highlight: "RM1,200 to RM2,400/mo + Surat Akuan PDF",
    subtitle:
      "Compare PETRONAS, Maybank, Grab, Intel, Big 4 & MySTEP tracks plus fillable Surat Akuan and LI emails.",
    chips: ["Tech & Cloud", "Finance", "Engineering", "Gov & GLC"],
    footerNote: "siswamy/career • Official Portals",
  });
}
