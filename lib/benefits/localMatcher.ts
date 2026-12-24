import { createHash } from "node:crypto";
import { z } from "zod";
import seedData from "@/data/seed_benefits.json";
import type {
  BenefitDeadline,
  BenefitRules,
  ChecklistItemResponse,
  ChecklistPhase,
  ChecklistPhaseGroup,
  ChecklistResponse,
  MalaysianState,
  MatchedBenefit,
  StudentProfile,
} from "@/lib/benefits/types";

interface SeedBenefitRecord extends Omit<MatchedBenefit, "id" | "last_verified_at"> {
  rules: BenefitRules;
  deadlines: BenefitDeadline[];
}

interface SeedChecklistRecord {
  id: string;
  phase: ChecklistPhase;
  order_index: number;
  title_en: string;
  title_ms: string;
  description_en: string;
  description_ms: string;
  dynamic_link_type: "HOME_STATE_GRANT" | "CAMPUS_TRANSIT" | "STATIC_SLUG" | null;
  linked_slug: string | null;
}

interface SeedFile {
  metadata: { generated_at: string; total_benefits?: number };
  benefits: SeedBenefitRecord[];
  checklist_items?: SeedChecklistRecord[];
}

const seed = seedData as unknown as SeedFile;

export const studentProfileSchema = z.object({
  education_level: z.enum([
    "FORM_6",
    "MATRICULATION",
    "FOUNDATION",
    "TVET_CERT",
    "DIPLOMA",
    "DEGREE",
    "MASTERS",
    "PHD",
  ]),
  institution_type: z.enum([
    "GOV_SCHOOL",
    "IPTA",
    "IPTS",
    "POLYTECHNIC",
    "COMMUNITY_COLLEGE",
    "MATRIC_IPG",
    "PUBLIC_TVET",
    "OVERSEAS",
  ]),
  student_stage: z.enum(["PROSPECTIVE", "FRESHIE_YR1", "CURRENT", "FINAL_YEAR"]),
  study_mode: z.enum(["FULL_TIME", "PART_TIME"]).default("FULL_TIME"),
  home_state: z.enum([
    "JHR",
    "KDH",
    "KTN",
    "MLK",
    "NSN",
    "PHG",
    "PNG",
    "PRK",
    "PLS",
    "SGR",
    "TRG",
    "SBH",
    "SWK",
    "WPKL",
    "WPPJ",
    "WPLB",
  ]),
  campus_state: z.enum([
    "JHR",
    "KDH",
    "KTN",
    "MLK",
    "NSN",
    "PHG",
    "PNG",
    "PRK",
    "PLS",
    "SGR",
    "TRG",
    "SBH",
    "SWK",
    "WPKL",
    "WPPJ",
    "WPLB",
  ]),
  income_tier: z.enum(["B40", "M40", "T20"]).default("B40"),
  age: z.number().int().min(13).max(80).default(20),
  is_malaysian_citizen: z.boolean().default(true),
  is_muslim: z.boolean().default(false),
  is_bumiputera: z.boolean().default(false),
  is_oku: z.boolean().default(false),
  is_ekasih: z.boolean().default(false),
  is_str_household: z.boolean().default(false),
  is_working_student: z.boolean().default(false),
  has_edu_email: z.boolean().default(false),
  household_income_rm: z.number().nonnegative().nullable().optional(),
  include_expired: z.boolean().default(false),
});

const EAST_MALAYSIA = new Set<MalaysianState>(["SBH", "SWK", "WPLB"]);

const STATUS_RANK: Record<MatchedBenefit["status"], number> = {
  ACTIVE: 0,
  UPCOMING: 1,
  PAUSED: 2,
  EXPIRED: 3,
};

const PHASE_META: Array<{
  phase: ChecklistPhase;
  label_en: string;
  label_ms: string;
}> = [
  {
    phase: "BEFORE_REGISTRATION",
    label_en: "Before Registration",
    label_ms: "Sebelum Pendaftaran",
  },
  {
    phase: "FIRST_WEEK",
    label_en: "First Week on Campus",
    label_ms: "Minggu Pertama di Kampus",
  },
  {
    phase: "FIRST_MONTH",
    label_en: "First Month",
    label_ms: "Bulan Pertama",
  },
];

// Deterministic UUID derived from slug so Zod UUID validation passes in local demo mode
export function slugToUuid(slug: string): string {
  const hex = createHash("sha256").update(`siswamy:${slug}`).digest("hex");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-a${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
}

function isInterRegionTravel(home: MalaysianState, campus: MalaysianState): boolean {
  return EAST_MALAYSIA.has(home) !== EAST_MALAYSIA.has(campus);
}

function matchesRules(record: SeedBenefitRecord, profile: StudentProfile): boolean {
  const r = record.rules;

  if (!profile.include_expired && (record.status === "EXPIRED" || record.status === "PAUSED")) {
    return false;
  }

  if (r.education_levels.length > 0 && !r.education_levels.includes(profile.education_level)) {
    return false;
  }

  if (r.institution_types.length > 0 && !r.institution_types.includes(profile.institution_type)) {
    return false;
  }

  if (r.student_stages.length > 0 && !r.student_stages.includes(profile.student_stage)) {
    return false;
  }

  if (r.study_modes.length > 0 && !r.study_modes.includes(profile.study_mode)) {
    return false;
  }

  if (r.state_mode === "HOME_STATE" && !r.eligible_states.includes(profile.home_state)) {
    return false;
  }

  if (r.state_mode === "CAMPUS_STATE" && !r.eligible_states.includes(profile.campus_state)) {
    return false;
  }

  if (
    r.requires_inter_region_travel &&
    !isInterRegionTravel(profile.home_state, profile.campus_state)
  ) {
    return false;
  }

  const skipIncome = r.ignores_income_if_oku && profile.is_oku;
  if (!skipIncome) {
    if (r.income_tiers.length > 0 && !r.income_tiers.includes(profile.income_tier)) {
      return false;
    }
    if (
      r.max_household_income_rm !== null &&
      profile.household_income_rm !== null &&
      profile.household_income_rm !== undefined &&
      profile.household_income_rm > r.max_household_income_rm
    ) {
      return false;
    }
  }

  if (r.age_min !== null && profile.age < r.age_min) return false;
  if (r.age_max !== null && profile.age > r.age_max) return false;

  if (r.requires_malaysian_citizen && !profile.is_malaysian_citizen) return false;
  if (r.requires_muslim && !profile.is_muslim) return false;
  if (r.requires_bumiputera && !profile.is_bumiputera) return false;
  if (r.requires_oku && !profile.is_oku) return false;
  if (r.requires_ekasih && !profile.is_ekasih) return false;
  if (r.requires_str_household && !profile.is_str_household) return false;
  if (r.requires_working_or_epf && !profile.is_working_student) return false;
  if (r.requires_edu_email && !profile.has_edu_email) return false;

  return true;
}

function toMatchedBenefit(record: SeedBenefitRecord): MatchedBenefit {
  const verifiedAt = `${seed.metadata.generated_at}T00:00:00.000Z`;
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
    last_verified_at: verifiedAt,
  };
}

export function matchLocalBenefits(profile: StudentProfile): MatchedBenefit[] {
  return seed.benefits
    .filter((b) => matchesRules(b, profile))
    .map(toMatchedBenefit)
    .sort((a, b) => {
      const statusDiff = STATUS_RANK[a.status] - STATUS_RANK[b.status];
      if (statusDiff !== 0) return statusDiff;
      if (b.estimated_value_rm !== a.estimated_value_rm) {
        return b.estimated_value_rm - a.estimated_value_rm;
      }
      return a.title_en.localeCompare(b.title_en);
    });
}

function toLinkSummary(record: SeedBenefitRecord | undefined) {
  if (!record) return null;
  return {
    slug: record.slug,
    title_en: record.title_en,
    title_ms: record.title_ms,
    value_highlight: record.value_highlight,
    official_url: record.official_url,
    provider_name: record.provider_name,
  };
}

export function buildLocalChecklist(params: {
  home_state: MalaysianState;
  campus_state: MalaysianState;
  is_muslim?: boolean | null;
}): ChecklistResponse {
  const bySlug = new Map(seed.benefits.map((b) => [b.slug, b]));

  const resolveHomeStateGrant = (): SeedBenefitRecord | undefined => {
    const candidates = seed.benefits.filter(
      (b) =>
        b.category === "STATE_GRANTS_ZAKAT" &&
        b.status === "ACTIVE" &&
        b.rules.state_mode === "HOME_STATE" &&
        b.rules.eligible_states.includes(params.home_state)
    );
    if (candidates.length === 0) return undefined;

    if (params.is_muslim === false) {
      return candidates.find((c) => !c.rules.requires_muslim) ?? candidates[0];
    }
    if (params.is_muslim === true) {
      return candidates.find((c) => c.rules.requires_muslim) ?? candidates[0];
    }
    // Prefer general state grant when religion is unspecified, otherwise state Zakat
    return candidates.find((c) => c.provider_type === "STATE") ?? candidates[0];
  };

  const resolveCampusTransit = (): SeedBenefitRecord | undefined => {
    const stateTransit = seed.benefits.find(
      (b) =>
        b.category === "TRANSPORT_FLIGHTS_LICENSE" &&
        b.status === "ACTIVE" &&
        b.rules.state_mode === "CAMPUS_STATE" &&
        b.rules.eligible_states.includes(params.campus_state)
    );
    return (
      stateTransit ??
      bySlug.get("bas-my-concession-pass") ??
      bySlug.get("ktmb-student-icard")
    );
  };

  const rawItems = [...(seed.checklist_items ?? [])].sort(
    (a, b) => a.order_index - b.order_index
  );

  const mapped: ChecklistItemResponse[] = rawItems.map((item) => {
    let target: SeedBenefitRecord | undefined;
    if (item.dynamic_link_type === "HOME_STATE_GRANT") {
      target = resolveHomeStateGrant();
    } else if (item.dynamic_link_type === "CAMPUS_TRANSIT") {
      target = resolveCampusTransit();
    } else if (item.linked_slug) {
      target = bySlug.get(item.linked_slug);
    }

    return {
      id: item.id,
      phase: item.phase,
      order_index: item.order_index,
      title_en: item.title_en,
      title_ms: item.title_ms,
      description_en: item.description_en,
      description_ms: item.description_ms,
      linked_benefit: toLinkSummary(target),
    };
  });

  const phases: ChecklistPhaseGroup[] = PHASE_META.map((meta) => ({
    phase: meta.phase,
    label_en: meta.label_en,
    label_ms: meta.label_ms,
    items: mapped.filter((item) => item.phase === meta.phase),
  })).filter((g) => g.items.length > 0);

  return { total_items: mapped.length, phases };
}

export function getLocalCatalogCount(): number {
  return seed.benefits.length;
}