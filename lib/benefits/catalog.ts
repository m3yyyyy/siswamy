import seedData from "@/data/seed_benefits.json";
import { slugToUuid } from "@/lib/benefits/localMatcher";
import {
  CATEGORY_LABELS,
  type BenefitCategory,
  type BenefitDeadline,
  type BenefitRules,
  type MatchedBenefit,
} from "@/lib/benefits/types";

interface SeedBenefitRecord
  extends Omit<MatchedBenefit, "id" | "last_verified_at"> {
  rules: BenefitRules;
  deadlines: BenefitDeadline[];
}

interface SeedFile {
  metadata: { generated_at: string; total_benefits?: number };
  benefits: SeedBenefitRecord[];
}

const seed = seedData as unknown as SeedFile;

export interface BenefitDetail extends MatchedBenefit {
  rules: BenefitRules;
}

const STATUS_RANK: Record<MatchedBenefit["status"], number> = {
  ACTIVE: 0,
  UPCOMING: 1,
  PAUSED: 2,
  EXPIRED: 3,
};

export const ALL_CATEGORIES = Object.keys(CATEGORY_LABELS) as BenefitCategory[];

export function categoryToSlug(category: BenefitCategory): string {
  return category.toLowerCase().replaceAll("_", "-");
}

export function slugToCategory(slug: string): BenefitCategory | null {
  const normalized = slug.toUpperCase().replaceAll("-", "_");
  return normalized in CATEGORY_LABELS
    ? (normalized as BenefitCategory)
    : null;
}

export function getCatalogGeneratedAt(): string {
  return seed.metadata.generated_at || "2026-12-24";
}

function hydrateBenefit(record: SeedBenefitRecord): BenefitDetail {
  const verifiedDate = getCatalogGeneratedAt();
  return {
    id: slugToUuid(record.slug),
    slug: record.slug,
    category: record.category,
    provider_name: record.provider_name,
    provider_type: record.provider_type,
    title_en: record.title_en,
    title_ms: record.title_ms,
    summary_en: record.summary_en,
    summary_ms: record.summary_ms,
    value_highlight: record.value_highlight,
    estimated_value_rm: Number(record.estimated_value_rm ?? 0),
    application_steps: record.application_steps ?? [],
    required_documents: record.required_documents ?? [],
    official_url: record.official_url,
    verification_method: record.verification_method,
    warnings_en: record.warnings_en ?? null,
    warnings_ms: record.warnings_ms ?? null,
    status: record.status,
    is_emergency_resource: Boolean(record.is_emergency_resource),
    search_keywords: record.search_keywords ?? [],
    deadlines: record.deadlines ?? [],
    rules: record.rules,
    last_verified_at: `${verifiedDate}T00:00:00.000Z`,
  };
}

function sortBenefits<T extends MatchedBenefit>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    const statusDiff = STATUS_RANK[a.status] - STATUS_RANK[b.status];
    if (statusDiff !== 0) return statusDiff;
    if (b.estimated_value_rm !== a.estimated_value_rm) {
      return b.estimated_value_rm - a.estimated_value_rm;
    }
    return a.title_en.localeCompare(b.title_en);
  });
}

export function getAllBenefits(options?: {
  includeExpired?: boolean;
}): BenefitDetail[] {
  const includeExpired = options?.includeExpired ?? true;
  const list = seed.benefits
    .filter(
      (b) => includeExpired || (b.status !== "EXPIRED" && b.status !== "PAUSED")
    )
    .map(hydrateBenefit);
  return sortBenefits(list);
}

export function getBenefitBySlug(slug: string): BenefitDetail | null {
  const found = seed.benefits.find((b) => b.slug === slug);
  return found ? hydrateBenefit(found) : null;
}

export function getBenefitsByCategory(
  category: BenefitCategory
): BenefitDetail[] {
  return sortBenefits(
    seed.benefits
      .filter((b) => b.category === category)
      .map(hydrateBenefit)
  );
}

export function getRelatedBenefits(
  target: BenefitDetail,
  limit = 4
): BenefitDetail[] {
  const others = seed.benefits
    .filter((b) => b.slug !== target.slug && b.status !== "EXPIRED")
    .map(hydrateBenefit);

  const sameCategory = sortBenefits(
    others.filter((b) => b.category === target.category)
  );
  if (sameCategory.length >= limit) return sameCategory.slice(0, limit);

  const remaining = sortBenefits(
    others.filter((b) => b.category !== target.category)
  );
  return [...sameCategory, ...remaining].slice(0, limit);
}

export function safeExternalHref(raw: string): string | null {
  try {
    const u = new URL(raw);
    return u.protocol === "http:" || u.protocol === "https:" ? u.href : null;
  } catch {
    return null;
  }
}