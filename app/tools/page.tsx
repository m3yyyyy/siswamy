import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { getSiteUrl } from "@/lib/siteUrl";
import ToolsHubClient from "@/components/ToolsHubClient";
import type { BenefitDeadline } from "@/lib/benefits/types";
import { COMPETITIONS_DATA } from "@/lib/compete/competitions";
import type {
  SavedPlanBenefit,
  SavedPlanCompetition,
} from "@/lib/tools/savedPlanCatalog";

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  title: "Student Calculators & Saved Plan (GPA, Budget, B40 & PTPTN) | SiswaMY",
  description:
    "Malaysian student calculators: First-Class CGPA waiver planner, course-by-course semester GPA, DOSM B40/M40/T20 checker, PTPTN 1% Ujrah estimator, semester budget splitter and saved plan .ics export.",
  openGraph: {
    title: "Student Calculators & Saved Plan | SiswaMY",
    description:
      "First-Class CGPA waiver planner, PTPTN 1% Ujrah estimator, DOSM B40/M40/T20 checker and semester budget splitter.",
    url: `${siteUrl}/tools`,
    siteName: "SiswaMY",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Student Calculators & Saved Plan | SiswaMY",
    description:
      "CGPA waiver planner, PTPTN 1% Ujrah estimator, B40 checker & budget tools.",
  },
};

function readString(rec: Record<string, unknown>, keys: string[]): string {
  for (const k of keys) {
    const v = rec[k];
    if (typeof v === "string" && v.trim()) return v.trim();
  }
  return "";
}

function readStringArray(rec: Record<string, unknown>, keys: string[]): string[] {
  for (const k of keys) {
    const v = rec[k];
    if (Array.isArray(v)) {
      return v.filter((x): x is string => typeof x === "string");
    }
  }
  return [];
}

function readNumberArray(rec: Record<string, unknown>, keys: string[]): number[] {
  for (const k of keys) {
    const v = rec[k];
    if (Array.isArray(v)) {
      return v.filter((x): x is number => typeof x === "number" && Number.isFinite(x));
    }
  }
  return [];
}

function loadSlimBenefits(): SavedPlanBenefit[] {
  try {
    const filePath = path.join(process.cwd(), "data", "seed_benefits.json");
    const raw = JSON.parse(fs.readFileSync(filePath, "utf-8"));
    const items: unknown[] = Array.isArray(raw)
      ? raw
      : Array.isArray(raw?.benefits)
        ? raw.benefits
        : [];
    return items
      .map((entry) => {
        if (!entry || typeof entry !== "object") return null;
        const r = entry as Record<string, unknown>;
        const slug = readString(r, ["slug"]);
        if (!slug) return null;
        const deadlines = Array.isArray(r.deadlines)
          ? (r.deadlines as BenefitDeadline[])
          : [];
        return {
          slug,
          title_en: readString(r, ["title_en", "title"]) || slug,
          title_ms: readString(r, ["title_ms", "title_en", "title"]) || slug,
          category: readString(r, ["category"]) || "FEDERAL_EDUCATION_AID",
          provider_name: readString(r, ["provider_name"]),
          required_documents: readStringArray(r, ["required_documents"]),
          required_documents_ms: readStringArray(r, ["required_documents_ms"]),
          deadlines,
          official_url: readString(r, ["official_url"]),
        };
      })
      .filter((x): x is SavedPlanBenefit => x !== null);
  } catch {
    return [];
  }
}

function loadSlimCompetitions(): SavedPlanCompetition[] {
  if (!Array.isArray(COMPETITIONS_DATA)) return [];
  return COMPETITIONS_DATA.map((entry) => {
    const r = entry as unknown as Record<string, unknown>;
    const slug = readString(r, ["slug"]);
    if (!slug) return null;
    const rawClose = readString(r, ["close_date", "closeDate", "deadline_iso"]);
    return {
      slug,
      title: readString(r, ["title_en", "title", "name"]) || slug,
      subtitle: readString(r, ["organizer", "provider", "subtitle_en"]),
      deadlineLabel: readString(r, ["timeline_en", "season_en", "deadline_en", "intake_en", "month_label"]),
      closeDateIso: /^\d{4}-\d{2}-\d{2}/.test(rawClose) ? rawClose : null,
      typicalMonths: readNumberArray(r, ["typical_months", "typicalMonths", "months"]),
      officialUrl: readString(r, ["official_url", "url", "website"]) || "https://siswamy.vercel.app/compete",
    };
  }).filter((x): x is SavedPlanCompetition => x !== null);
}

export default function ToolsPage() {
  const savedBenefits = loadSlimBenefits();
  const savedCompetitions = loadSlimCompetitions();
  return (
    <ToolsHubClient
      savedBenefits={savedBenefits}
      savedCompetitions={savedCompetitions}
    />
  );
}
