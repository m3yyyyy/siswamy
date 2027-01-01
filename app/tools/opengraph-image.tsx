import { OG_CONTENT_TYPE, OG_SIZE, renderSiswaOgCard } from "@/lib/og/renderCard";

export const alt = "SiswaMY Tools | CGPA, PTPTN Ujrah, B40 & Semester Budget";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function ToolsOpenGraphImage() {
  return renderSiswaOgCard({
    accent: "amber",
    badge: "5 Student Calculators",
    secondaryBadge: "Zero Sign-Up",
    eyebrow: "Tools & Saved Semester Plan",
    title: "CGPA Waiver, PTPTN Ujrah & B40 Checker",
    highlight: "First-Class CGPA + 1% Ujrah + .ics Export",
    subtitle:
      "Plan your target GPA, estimate PTPTN repayment, check DOSM income tiers and export saved deadlines.",
    chips: ["CGPA Planner", "PTPTN 1%", "B40/M40/T20", "Budget"],
    footerNote: "siswamy/tools • 100% Private Local",
  });
}
