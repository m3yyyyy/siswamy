import type { NextRequest } from "next/server";
import {
  getAllBenefits,
  getBenefitBySlug,
  getBenefitsByCategory,
  slugToCategory,
} from "@/lib/benefits/catalog";
import { CATEGORY_LABELS } from "@/lib/benefits/types";
import { INTERNSHIPS_DATA } from "@/lib/career/internships";
import { COMPETITIONS_DATA } from "@/lib/compete/competitions";
import { renderSiswaOgCard } from "@/lib/og/renderCard";

const CACHE_HEADERS = {
  "Cache-Control":
    "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
};

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const type = (searchParams.get("type") ?? "hub").toLowerCase();
  const slug = (searchParams.get("slug") ?? "").trim();
  const hub = (searchParams.get("hub") ?? "home").toLowerCase();

  if (type === "compete" && slug) {
    const item = COMPETITIONS_DATA.find((c) => c.slug === slug);
    if (item) {
      return renderSiswaOgCard(
        {
          accent: "violet",
          badge: item.status === "OPEN" ? "OPEN NOW" : item.status,
          secondaryBadge: item.cycle_en,
          eyebrow: `${item.organizer} • Student Competition`,
          title: item.title_en,
          highlight: item.highlight_en,
          subtitle: item.summary_en,
          chips: [item.format, item.team_en, "Malaysia"],
          footerNote: "siswamy/compete • Tap to join",
        },
        CACHE_HEADERS
      );
    }
  }

  if (type === "career" && slug) {
    const item = INTERNSHIPS_DATA.find((i) => i.slug === slug);
    if (item) {
      return renderSiswaOgCard(
        {
          accent: "cyan",
          badge: item.status,
          secondaryBadge: item.trackLabelEn,
          eyebrow: `${item.company} • Internship / LI`,
          title: item.programEn,
          highlight: item.allowanceEn,
          subtitle: item.summaryEn,
          chips: [item.workModeEn, item.intakeEn, item.location.split(",")[0]],
          footerNote: "siswamy/career • Official Portal + LI Pack",
        },
        CACHE_HEADERS
      );
    }
  }

  if (type === "benefit" && slug) {
    const benefit = getBenefitBySlug(slug);
    if (benefit) {
      return renderSiswaOgCard(
        {
          accent: "cobalt",
          badge: benefit.status,
          secondaryBadge: CATEGORY_LABELS[benefit.category].en,
          eyebrow: benefit.provider_name,
          title: benefit.title_en,
          highlight: benefit.value_highlight,
          subtitle: benefit.summary_en,
          chips: [
            `Verified ${benefit.last_verified_at.slice(0, 10)}`,
            "Official Portal",
          ],
          footerNote: "siswamy/benefits • Check eligibility",
        },
        CACHE_HEADERS
      );
    }
  }

  if (type === "category" && slug) {
    const category = slugToCategory(slug);
    if (category) {
      const label = CATEGORY_LABELS[category];
      const count = getBenefitsByCategory(category).length;
      return renderSiswaOgCard(
        {
          accent: "cobalt",
          badge: `${count} Verified Schemes`,
          eyebrow: "SiswaMY Benefits Category",
          title: label.en,
          highlight: label.ms,
          subtitle: `Browse ${count} verified Malaysian student grants, subsidies and official portal guides.`,
          chips: ["Federal & State", "IPTA / IPTS", "Official Links"],
          footerNote: "siswamy • Bilingual EN & BM",
        },
        CACHE_HEADERS
      );
    }
  }

  const totalBenefits = getAllBenefits({ includeExpired: true }).length;
  const totalCerts = getBenefitsByCategory("CERTIFICATIONS_UPSKILLING").length;

  if (hub === "benefits") {
    return renderSiswaOgCard(
      {
        accent: "cobalt",
        badge: `${totalBenefits} Verified Schemes`,
        secondaryBadge: "16 States",
        eyebrow: "Student Benefits & Corridor Map",
        title: "Match Federal Aid, State IPT Grants & Zakat",
        highlight: "All 13 States + 3 Federal Territories",
        subtitle:
          "Filter state foundations, Zakat IPT, FlySiswa vouchers and transit passes by home and campus state.",
        chips: ["Zakat IPT", "Yayasan Negeri", "FlySiswa", "MyRailLife"],
        footerNote: "siswamy/benefits • EN & BM",
      },
      CACHE_HEADERS
    );
  }

  if (hub === "certs") {
    return renderSiswaOgCard(
      {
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
      },
      CACHE_HEADERS
    );
  }

  if (hub === "compete") {
    return renderSiswaOgCard(
      {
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
      },
      CACHE_HEADERS
    );
  }

  if (hub === "career") {
    return renderSiswaOgCard(
      {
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
      },
      CACHE_HEADERS
    );
  }

  if (hub === "tools") {
    return renderSiswaOgCard(
      {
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
      },
      CACHE_HEADERS
    );
  }

  return renderSiswaOgCard(
    {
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
    },
    CACHE_HEADERS
  );
}
