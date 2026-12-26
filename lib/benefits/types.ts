export type BenefitCategory =
  | "FEDERAL_EDUCATION_AID"
  | "STATE_GRANTS_ZAKAT"
  | "FINANCING_SCHOLARSHIPS_TAX"
  | "DEVICES_CONNECTIVITY"
  | "TRANSPORT_FLIGHTS_LICENSE"
  | "TECH_CLOUD_AI_PERKS"
  | "BANKING_INSURANCE_WELFARE"
  | "HEALTH_MENTAL_SCAM_SAFETY"
  | "INTERNSHIP_LABOUR_ACADEMIC"
  | "RETAIL_STREAMING_LEISURE"
  | "CERTIFICATIONS_UPSKILLING";

export type ProviderType =
  | "FEDERAL"
  | "STATE"
  | "ZAKAT"
  | "CORPORATE"
  | "UNIVERSITY";

export type EducationLevel =
  | "FORM_6"
  | "MATRICULATION"
  | "FOUNDATION"
  | "TVET_CERT"
  | "DIPLOMA"
  | "DEGREE"
  | "MASTERS"
  | "PHD";

export type InstitutionType =
  | "GOV_SCHOOL"
  | "IPTA"
  | "IPTS"
  | "POLYTECHNIC"
  | "COMMUNITY_COLLEGE"
  | "MATRIC_IPG"
  | "PUBLIC_TVET"
  | "OVERSEAS";

export type StudentStage =
  | "PROSPECTIVE"
  | "FRESHIE_YR1"
  | "CURRENT"
  | "FINAL_YEAR";

export type StudyMode = "FULL_TIME" | "PART_TIME";

export type IncomeTier = "B40" | "M40" | "T20";

export type MalaysianState =
  | "JHR"
  | "KDH"
  | "KTN"
  | "MLK"
  | "NSN"
  | "PHG"
  | "PNG"
  | "PRK"
  | "PLS"
  | "SGR"
  | "TRG"
  | "SBH"
  | "SWK"
  | "WPKL"
  | "WPPJ"
  | "WPLB";

export type BenefitStatus = "ACTIVE" | "UPCOMING" | "EXPIRED" | "PAUSED";

export type ChecklistPhase =
  | "BEFORE_REGISTRATION"
  | "FIRST_WEEK"
  | "FIRST_MONTH";

export interface StudentProfile {
  education_level: EducationLevel;
  institution_type: InstitutionType;
  student_stage: StudentStage;
  study_mode: StudyMode;
  home_state: MalaysianState;
  campus_state: MalaysianState;
  income_tier: IncomeTier;
  age: number;
  is_malaysian_citizen: boolean;
  is_muslim: boolean;
  is_bumiputera: boolean;
  is_oku: boolean;
  is_ekasih: boolean;
  is_str_household: boolean;
  is_working_student: boolean;
  has_edu_email: boolean;
  household_income_rm?: number | null;
  include_expired?: boolean;
}

export interface ApplicationStep {
  step_en: string;
  step_ms: string;
}

export interface BenefitDeadline {
  type: string;
  open_date: string | null;
  close_date: string | null;
  relative_days_limit: number | null;
  typical_months: number[];
  notes_en: string;
  notes_ms: string;
}

export interface BenefitRules {
  education_levels: EducationLevel[];
  institution_types: InstitutionType[];
  student_stages: StudentStage[];
  study_modes: StudyMode[];
  state_mode: "NONE" | "HOME_STATE" | "CAMPUS_STATE";
  eligible_states: MalaysianState[];
  requires_inter_region_travel: boolean;
  income_tiers: IncomeTier[];
  max_household_income_rm: number | null;
  age_min: number | null;
  age_max: number | null;
  requires_malaysian_citizen: boolean;
  requires_muslim: boolean;
  requires_bumiputera: boolean;
  requires_oku: boolean;
  requires_ekasih: boolean;
  requires_str_household: boolean;
  requires_working_or_epf: boolean;
  requires_edu_email: boolean;
  ignores_income_if_oku: boolean;
}

export interface MatchedBenefit {
  id: string;
  slug: string;
  category: BenefitCategory;
  provider_name: string;
  provider_type: ProviderType;
  title_en: string;
  title_ms: string;
  summary_en: string;
  summary_ms: string;
  value_highlight: string;
  value_highlight_ms?: string | null;
  estimated_value_rm: number;
  application_steps: ApplicationStep[];
  required_documents: string[];
  required_documents_ms?: string[] | null;
  official_url: string;
  verification_method: string;
  verification_method_ms?: string | null;
  warnings_en: string | null;
  warnings_ms: string | null;
  status: BenefitStatus;
  is_emergency_resource: boolean;
  search_keywords: string[];
  deadlines: BenefitDeadline[];
  last_verified_at: string;
}

export interface ChecklistItemResponse {
  id: string;
  phase: ChecklistPhase;
  order_index: number;
  title_en: string;
  title_ms: string;
  description_en: string;
  description_ms: string;
  linked_benefit: {
    slug: string;
    title_en: string;
    title_ms: string;
    value_highlight: string;
    value_highlight_ms?: string | null;
    official_url: string;
    provider_name: string;
  } | null;
}

export interface ChecklistPhaseGroup {
  phase: ChecklistPhase;
  label_en: string;
  label_ms: string;
  items: ChecklistItemResponse[];
}

export interface ChecklistResponse {
  total_items: number;
  phases: ChecklistPhaseGroup[];
}

export const CATEGORY_LABELS: Record<
  BenefitCategory,
  { en: string; ms: string }
> = {
  FEDERAL_EDUCATION_AID: { en: "Federal Aid", ms: "Bantuan Persekutuan" },
  STATE_GRANTS_ZAKAT: { en: "State & Zakat", ms: "Negeri & Zakat" },
  FINANCING_SCHOLARSHIPS_TAX: {
    en: "Loans, Tax & EPF",
    ms: "Pinjaman, Cukai & KWSP",
  },
  DEVICES_CONNECTIVITY: { en: "Devices & Data", ms: "Peranti & Data" },
  TRANSPORT_FLIGHTS_LICENSE: {
    en: "Transport & Flights",
    ms: "Pengangkutan & Penerbangan",
  },
  TECH_CLOUD_AI_PERKS: { en: "Tech, Cloud & AI", ms: "Teknologi, Awan & AI" },
  BANKING_INSURANCE_WELFARE: {
    en: "Banking & Welfare",
    ms: "Perbankan & Kebajikan",
  },
  HEALTH_MENTAL_SCAM_SAFETY: {
    en: "Health & Safety",
    ms: "Kesihatan & Keselamatan",
  },
  INTERNSHIP_LABOUR_ACADEMIC: {
    en: "Intern & Academic",
    ms: "Latihan Industri & Akademik",
  },
  RETAIL_STREAMING_LEISURE: {
    en: "Retail & Streaming",
    ms: "Runcit & Penstriman",
  },
  CERTIFICATIONS_UPSKILLING: {
    en: "Certifications & Upskilling",
    ms: "Sijil & Kemahiran",
  },
};

export const STATE_OPTIONS: Array<{ code: MalaysianState; label: string }> = [
  { code: "JHR", label: "Johor" },
  { code: "KDH", label: "Kedah" },
  { code: "KTN", label: "Kelantan" },
  { code: "MLK", label: "Melaka" },
  { code: "NSN", label: "Negeri Sembilan" },
  { code: "PHG", label: "Pahang" },
  { code: "PNG", label: "Pulau Pinang" },
  { code: "PRK", label: "Perak" },
  { code: "PLS", label: "Perlis" },
  { code: "SGR", label: "Selangor" },
  { code: "TRG", label: "Terengganu" },
  { code: "SBH", label: "Sabah" },
  { code: "SWK", label: "Sarawak" },
  { code: "WPKL", label: "WP Kuala Lumpur" },
  { code: "WPPJ", label: "WP Putrajaya" },
  { code: "WPLB", label: "WP Labuan" },
];