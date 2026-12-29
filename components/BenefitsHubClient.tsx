"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  Award,
  BadgeCheck,
  Bookmark,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  Clock,
  Coins,
  GraduationCap,
  Laptop,
  Loader2,
  MapPin,
  PhoneCall,
  Search,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  TrainFront,
  UserRound,
  X,
} from "lucide-react";
import { AgencyLogoWatermark } from "@/components/AgencyLogo";
import BenefitDetailDrawer from "@/components/BenefitDetailDrawer";
import FreshieChecklistTab from "@/components/FreshieChecklistTab";
import FreshieHeroCard, {
  useFreshieChecklistData,
} from "@/components/FreshieHeroCard";
import CartographicCorridorMap from "@/components/CartographicCorridorMap";
import MobileBottomNav, { type MobileNavTab } from "@/components/MobileBottomNav";
import ProfileDrawer from "@/components/ProfileDrawer";
import QuickSummaryCard, {
  calculateStackableSummary,
  isClosingOrUpcoming,
} from "@/components/QuickSummaryCard";
import CommunityUpdateBanner from "@/components/CommunityUpdateBanner";
import CorridorShareModal from "@/components/CorridorShareModal";
import UniversityPresetBar from "@/components/UniversityPresetBar";
import { getUniversityPresetById, type UniversityPreset } from "@/lib/benefits/universityPresets";
import PortalReturnToast from "@/components/PortalReturnToast";
import ReportBenefitModal, { type ReportTargetItem } from "@/components/ReportBenefitModal";
import SpotlightSearchModal from "@/components/SpotlightSearchModal";
import SoundToggle from "@/components/SoundToggle";
import WorkspaceNavSwitcher from "@/components/WorkspaceNavSwitcher";
import { ThemeToggle } from "@/components/ThemeProvider";
import { playUiSound } from "@/lib/ui/sound";
import {
  getEducationLabel,
  getInstitutionLabel,
  getStatusLabel,
  localizeValueHighlight,
} from "@/lib/benefits/i18n";
import {
  STATE_OPTIONS,
  type MalaysianState,
  type MatchedBenefit,
  type StudentProfile,
} from "@/lib/benefits/types";

const DEFAULT_PROFILE: StudentProfile = {
  education_level: "DEGREE",
  institution_type: "IPTA",
  student_stage: "CURRENT",
  study_mode: "FULL_TIME",
  home_state: "KTN",
  campus_state: "SGR",
  income_tier: "B40",
  age: 22,
  is_malaysian_citizen: true,
  is_muslim: true,
  is_bumiputera: true,
  is_oku: false,
  is_ekasih: false,
  is_str_household: true,
  is_working_student: false,
  has_edu_email: true,
  include_expired: false,
};

const PERSONAS: Array<{
  id: string;
  label_en: string;
  label_ms: string;
  profile: StudentProfile;
}> = [
  {
    id: "ktn-sgr",
    label_en: "KTN → SGR IPTA (B40)",
    label_ms: "KTN → SGR IPTA (B40)",
    profile: DEFAULT_PROFILE,
  },
  {
    id: "sbh-kl",
    label_en: "SBH → KL Freshie (M40)",
    label_ms: "SBH → KL Baharu (M40)",
    profile: {
      education_level: "DEGREE",
      institution_type: "IPTA",
      student_stage: "FRESHIE_YR1",
      study_mode: "FULL_TIME",
      home_state: "SBH",
      campus_state: "WPKL",
      income_tier: "M40",
      age: 19,
      is_malaysian_citizen: true,
      is_muslim: false,
      is_bumiputera: true,
      is_oku: false,
      is_ekasih: false,
      is_str_household: false,
      is_working_student: false,
      has_edu_email: false,
      include_expired: false,
    },
  },
  {
    id: "oku-t20",
    label_en: "T20 Working OKU Student",
    label_ms: "Pelajar OKU Bekerja (T20)",
    profile: {
      education_level: "DEGREE",
      institution_type: "IPTA",
      student_stage: "FINAL_YEAR",
      study_mode: "PART_TIME",
      home_state: "SGR",
      campus_state: "SGR",
      income_tier: "T20",
      age: 28,
      is_malaysian_citizen: true,
      is_muslim: true,
      is_bumiputera: true,
      is_oku: true,
      is_ekasih: false,
      is_str_household: false,
      is_working_student: true,
      has_edu_email: true,
      include_expired: false,
    },
  },
];

type CategoryGroup =
  | "ALL"
  | "CASH_ZAKAT"
  | "TRANSIT"
  | "SCHOLARSHIPS"
  | "TECH_LEARNING"
  | "CERTIFICATIONS"
  | "EMERGENCY"
  | "CLOSING";

type CertFaculty =
  | "ALL"
  | "GOV_ALL"
  | "TECH_CLOUD"
  | "FINANCE_ACC"
  | "ENG_ARCH"
  | "HEALTH_EDU"
  | "LAW_BIZ"
  | "CREATIVE_GAME";

const CERT_FACULTY_OPTIONS: Array<{
  id: CertFaculty;
  en: string;
  ms: string;
}> = [
  { id: "ALL", en: "All Certs", ms: "Semua" },
  { id: "GOV_ALL", en: "Gov & All Faculties", ms: "Kerajaan & Semua" },
  { id: "TECH_CLOUD", en: "Tech & Cloud", ms: "Tech & Awan" },
  { id: "FINANCE_ACC", en: "Accounting & Finance", ms: "Akaun & Kewangan" },
  { id: "ENG_ARCH", en: "Engineering & GIS", ms: "Kejuruteraan & GIS" },
  { id: "HEALTH_EDU", en: "Health & Edu", ms: "Kesihatan & Edu" },
  { id: "LAW_BIZ", en: "Law & Marketing", ms: "Undang-Undang & Biz" },
  { id: "CREATIVE_GAME", en: "Creative & 3D", ms: "Kreatif & 3D" },
];

const CERT_FACULTY_SET = new Set<CertFaculty>(
  CERT_FACULTY_OPTIONS.map((f) => f.id)
);

const CERT_FACULTY_BY_SLUG: Record<string, Exclude<CertFaculty, "ALL">> = {
  "rakyat-digital-coursera-pass": "GOV_ALL",
  "ai-untuk-rakyat-2": "GOV_ALL",
  "yayasan-peneraju-tech-pro-certs": "GOV_ALL",
  "google-career-certificates-gemilang-my": "GOV_ALL",
  "aws-student-rewards-builder-center": "TECH_CLOUD",
  "oracle-oci-ai-free-certifications": "TECH_CLOUD",
  "mongodb-associate-student-cert": "TECH_CLOUD",
  "microsoft-applied-skills-academic-certs": "TECH_CLOUD",
  "freecodecamp-microsoft-csharp-certs": "TECH_CLOUD",
  "micpa-student-sponsorship-programme": "FINANCE_ACC",
  "acca-accelerate-malaysia": "FINANCE_ACC",
  "cfa-program-student-access-scholarships": "FINANCE_ACC",
  "pmi-student-membership-capm": "FINANCE_ACC",
  "solidworks-skillforce-cswa-my": "ENG_ARCH",
  "huawei-ict-academy-hcia": "ENG_ARCH",
  "esri-training-gis-moocs": "ENG_ARCH",
  "who-academy-openwho-health-certs": "HEALTH_EDU",
  "nida-good-clinical-practice-gcp": "HEALTH_EDU",
  "unicef-agora-un-certificates": "HEALTH_EDU",
  "forage-virtual-job-simulations": "LAW_BIZ",
  "wipo-academy-dl101-ip-cert": "LAW_BIZ",
  "google-skillshop-ads-ga4-certs": "LAW_BIZ",
  "hubspot-academy-marketing-crm-certs": "LAW_BIZ",
  "unity-learn-pathways-student-plan": "CREATIVE_GAME",
  "canva-design-school-certs": "CREATIVE_GAME",
};

function getCertFaculty(b: MatchedBenefit): Exclude<CertFaculty, "ALL"> {
  if (CERT_FACULTY_BY_SLUG[b.slug]) return CERT_FACULTY_BY_SLUG[b.slug];
  const hay = `${b.slug} ${b.title_en} ${(b.search_keywords ?? []).join(" ")}`.toLowerCase();
  if (/who|health|clinical|medic|unicef|psych/.test(hay)) return "HEALTH_EDU";
  if (/acca|micpa|cfa|pmi|finance|account/.test(hay)) return "FINANCE_ACC";
  if (/solidworks|cad|esri|gis|huawei|engineer/.test(hay)) return "ENG_ARCH";
  if (/forage|wipo|law|skillshop|hubspot|marketing/.test(hay)) return "LAW_BIZ";
  if (/unity|canva|design|creative|3d/.test(hay)) return "CREATIVE_GAME";
  if (/rakyat|peneraju|gemilang|gov/.test(hay)) return "GOV_ALL";
  return "TECH_CLOUD";
}

const GROUP_TO_TAB_PARAM: Record<CategoryGroup, string | null> = {
  ALL: null,
  CASH_ZAKAT: "cash",
  TRANSIT: "transit",
  SCHOLARSHIPS: "scholarships",
  TECH_LEARNING: "tech",
  CERTIFICATIONS: "certifications",
  EMERGENCY: "emergency",
  CLOSING: "closing",
};

const TAB_PARAM_TO_GROUP: Record<string, CategoryGroup> = {
  all: "ALL",
  cash: "CASH_ZAKAT",
  zakat: "CASH_ZAKAT",
  transit: "TRANSIT",
  scholarships: "SCHOLARSHIPS",
  tech: "TECH_LEARNING",
  certifications: "CERTIFICATIONS",
  certs: "CERTIFICATIONS",
  emergency: "EMERGENCY",
  closing: "CLOSING",
};

type ClaimStatus = "SAVED" | "APPLIED" | "CLAIMED";

const CLAIM_STORAGE_KEY = "siswamy_claim_statuses_v1";
const EMPTY_CLAIMS: Record<string, ClaimStatus> = {};
const claimListeners = new Set<() => void>();
let cachedClaimsRaw: string | null = null;
let cachedClaimsParsed: Record<string, ClaimStatus> = EMPTY_CLAIMS;

function subscribeClaims(cb: () => void) {
  claimListeners.add(cb);
  return () => {
    claimListeners.delete(cb);
  };
}

function getClaimSnapshot(): Record<string, ClaimStatus> {
  if (typeof window === "undefined") return EMPTY_CLAIMS;
  try {
    const raw = window.localStorage.getItem(CLAIM_STORAGE_KEY);
    if (raw === cachedClaimsRaw) return cachedClaimsParsed;
    cachedClaimsRaw = raw;
    if (!raw) {
      cachedClaimsParsed = EMPTY_CLAIMS;
      return cachedClaimsParsed;
    }
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      cachedClaimsParsed = parsed as Record<string, ClaimStatus>;
      return cachedClaimsParsed;
    }
  } catch {
    // ignore storage errors
  }
  cachedClaimsParsed = EMPTY_CLAIMS;
  return cachedClaimsParsed;
}

function writeClaimStatuses(next: Record<string, ClaimStatus>) {
  const serialized = JSON.stringify(next);
  cachedClaimsRaw = serialized;
  cachedClaimsParsed = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(CLAIM_STORAGE_KEY, serialized);
    } catch {
      // ignore storage errors
    }
  }
  claimListeners.forEach((fn) => fn());
}

function useClaimStatuses() {
  const claimMap = useSyncExternalStore(
    subscribeClaims,
    getClaimSnapshot,
    () => EMPTY_CLAIMS
  );

  function cycleClaimStatus(slug: string): ClaimStatus {
    const current: ClaimStatus = claimMap[slug] ?? "SAVED";
    const next: ClaimStatus =
      current === "SAVED"
        ? "APPLIED"
        : current === "APPLIED"
          ? "CLAIMED"
          : "SAVED";
    const updated = { ...claimMap };
    if (next === "SAVED") delete updated[slug];
    else updated[slug] = next;
    writeClaimStatuses(updated);
    if (next === "CLAIMED") playUiSound("success");
    else if (next === "APPLIED") playUiSound("switch");
    else playUiSound("unpop");
    return next;
  }

  return { claimMap, cycleClaimStatus };
}

type SortMode = "relevance" | "value" | "az";

const QUICK_SEARCH_CHIPS: Array<{
  label: string;
  query?: string;
  group?: CategoryGroup;
}> = [
  { label: "PTPTN", query: "PTPTN" },
  { label: "FlySiswa", query: "FlySiswa" },
  { label: "MyRapid", query: "Rapid" },
  { label: "MAIK Kelantan", query: "MAIK" },
  { label: "Tech Perks", group: "TECH_LEARNING" },
  { label: "Zakat", query: "Zakat" },
];

const EAST_MALAYSIA = new Set<MalaysianState>(["SBH", "SWK", "WPLB"]);
const KLANG_VALLEY = new Set<MalaysianState>(["SGR", "WPKL", "WPPJ"]);

function matchesCategoryGroup(
  b: MatchedBenefit,
  group: CategoryGroup,
  nowMs: number | null
): boolean {
  switch (group) {
    case "ALL":
      return true;
    case "CASH_ZAKAT":
      return (
        b.category === "STATE_GRANTS_ZAKAT" ||
        b.category === "FEDERAL_EDUCATION_AID" ||
        b.category === "BANKING_INSURANCE_WELFARE"
      );
    case "TRANSIT":
      return b.category === "TRANSPORT_FLIGHTS_LICENSE";
    case "SCHOLARSHIPS":
      return (
        b.category === "FINANCING_SCHOLARSHIPS_TAX" ||
        b.category === "INTERNSHIP_LABOUR_ACADEMIC"
      );
    case "TECH_LEARNING":
      return (
        b.category === "TECH_CLOUD_AI_PERKS" ||
        b.category === "DEVICES_CONNECTIVITY" ||
        b.category === "RETAIL_STREAMING_LEISURE"
      );
    case "CERTIFICATIONS":
      return b.category === "CERTIFICATIONS_UPSKILLING";
    case "EMERGENCY":
      return (
        b.is_emergency_resource || b.category === "HEALTH_MENTAL_SCAM_SAFETY"
      );
    case "CLOSING":
      return isClosingOrUpcoming(b, nowMs).match;
  }
}

function getStateName(code: MalaysianState): string {
  return STATE_OPTIONS.find((s) => s.code === code)?.label ?? code;
}

function getMatchReasonTags(
  benefit: MatchedBenefit,
  profile: StudentProfile,
  lang: "en" | "ms"
): string[] {
  const tags: string[] = [];
  const slug = benefit.slug.toLowerCase();

  if (
    slug.includes("flysiswa") &&
    EAST_MALAYSIA.has(profile.home_state) !==
      EAST_MALAYSIA.has(profile.campus_state)
  ) {
    tags.push(lang === "ms" ? "Laluan Timur ⇄ Barat" : "East ⇄ West Route");
  } else if (
    slug.includes("rapid") &&
    KLANG_VALLEY.has(profile.campus_state)
  ) {
    tags.push(lang === "ms" ? "Kampus Lembah Klang" : "Klang Valley Campus");
  } else if (benefit.category === "STATE_GRANTS_ZAKAT") {
    const homeLabel = getStateName(profile.home_state);
    tags.push(lang === "ms" ? `Anak ${homeLabel}` : `${homeLabel} Native`);
  }

  if (slug.includes("oku") && profile.is_oku) {
    tags.push(lang === "ms" ? "Bantuan OKU" : "OKU Support");
  } else if (
    profile.income_tier === "B40" &&
    (slug.includes("ptptn") ||
      slug.includes("sara") ||
      slug.includes("b40") ||
      slug.includes("bka") ||
      slug.includes("rahmah") ||
      benefit.category === "FEDERAL_EDUCATION_AID")
  ) {
    tags.push(lang === "ms" ? "Keutamaan B40" : "B40 Priority");
  } else if (
    benefit.category === "CERTIFICATIONS_UPSKILLING" &&
    tags.length === 0
  ) {
    tags.push(lang === "ms" ? "Sijil Industri" : "Industry Cert");
  } else if (
    benefit.category === "TECH_CLOUD_AI_PERKS" &&
    profile.has_edu_email
  ) {
    tags.push(lang === "ms" ? "Emel .edu.my" : ".edu.my Perk");
  } else if (benefit.category === "TRANSPORT_FLIGHTS_LICENSE" && tags.length === 0) {
    tags.push(lang === "ms" ? "Konsesi Pelajar" : "Student Concession");
  } else if (
    benefit.category === "FINANCING_SCHOLARSHIPS_TAX" &&
    tags.length === 0
  ) {
    tags.push(
      lang === "ms"
        ? `Layak ${profile.institution_type}`
        : `${profile.institution_type} Eligible`
    );
  }

  return tags.slice(0, 2);
}

function getCardCtaLabel(benefit: MatchedBenefit, lang: "en" | "ms"): string {
  const slug = benefit.slug.toLowerCase();
  if (slug.includes("ptptn")) {
    return lang === "ms" ? "Mohon via PTPTN" : "Apply via PTPTN";
  }
  if (slug.includes("flysiswa") || slug.includes("baucar")) {
    return lang === "ms" ? "Tebus Baucar" : "Claim Voucher";
  }
  if (
    slug.includes("rapid") ||
    slug.includes("ktmb") ||
    slug.includes("bas-my") ||
    slug.includes("mylesen")
  ) {
    return lang === "ms" ? "Mohon Pas" : "Apply Pass";
  }
  if (benefit.is_emergency_resource) {
    return lang === "ms" ? "Lihat Talian" : "View Helpline";
  }
  if (benefit.category === "STATE_GRANTS_ZAKAT") {
    return lang === "ms" ? "Mohon Geran" : "Apply for Grant";
  }
  if (
    benefit.category === "TECH_CLOUD_AI_PERKS" ||
    benefit.category === "DEVICES_CONNECTIVITY" ||
    benefit.category === "RETAIL_STREAMING_LEISURE"
  ) {
    return lang === "ms" ? "Tebus Manfaat" : "Claim Perk";
  }
  if (benefit.category === "CERTIFICATIONS_UPSKILLING") {
    return lang === "ms" ? "Lihat Sijil" : "View Cert";
  }
  if (benefit.category === "FINANCING_SCHOLARSHIPS_TAX") {
    return lang === "ms" ? "Semak Biasiswa" : "Check Scholarship";
  }
  return lang === "ms" ? "Lihat & Mohon" : "View & Apply";
}

function getShortProviderName(raw: string): string {
  const match = raw.match(/\(([^)]{2,12})\)/);
  if (match) return match[1];
  return raw.length > 26 ? `${raw.slice(0, 24)}…` : raw;
}

/* Hydration-safe client timestamp */
let cachedCardNowMs: number | null = null;
function subscribeNowNoop() {
  return () => {};
}
function getClientCardNowMs(): number {
  if (cachedCardNowMs === null) cachedCardNowMs = Date.now();
  return cachedCardNowMs;
}
function getServerCardNowMs(): null {
  return null;
}

/* Saved bookmarks store */
const SAVED_KEY = "siswamy_saved_slugs_v1";
const savedListeners = new Set<() => void>();
let savedRawCache: string | null = null;
let savedArrayCache: string[] = [];
const EMPTY_SAVED: string[] = [];

function getSavedSnapshot(): string[] {
  if (typeof window === "undefined") return savedArrayCache;
  try {
    const raw = window.localStorage.getItem(SAVED_KEY);
    if (raw === savedRawCache) return savedArrayCache;
    savedRawCache = raw;
    if (!raw) {
      savedArrayCache = [];
      return savedArrayCache;
    }
    const parsed = JSON.parse(raw);
    savedArrayCache = Array.isArray(parsed)
      ? parsed.filter((v): v is string => typeof v === "string")
      : [];
    return savedArrayCache;
  } catch {
    return savedArrayCache;
  }
}

function subscribeSaved(cb: () => void) {
  savedListeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === SAVED_KEY) cb();
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", onStorage);
  }
  return () => {
    savedListeners.delete(cb);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", onStorage);
    }
  };
}

function writeSavedSlugs(next: string[]) {
  const serialized = JSON.stringify(next);
  savedRawCache = serialized;
  savedArrayCache = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(SAVED_KEY, serialized);
    } catch {
      // Ignore storage errors
    }
  }
  savedListeners.forEach((fn) => fn());
}

function useSavedSlugs() {
  const slugs = useSyncExternalStore(
    subscribeSaved,
    getSavedSnapshot,
    () => EMPTY_SAVED
  );

  function toggleSlug(slug: string) {
    const set = new Set(slugs);
    if (set.has(slug)) {
      set.delete(slug);
      playUiSound("unpop");
    } else {
      set.add(slug);
      playUiSound("pop");
    }
    writeSavedSlugs([...set]);
  }

  return { savedSlugs: slugs, toggleSlug };
}

export default function BenefitsHubClient() {
  const [lang, setLang] = useState<"en" | "ms">("en");
  useEffect(() => {
    try {
      const saved = localStorage.getItem("siswamy_lang_v1");
      if (saved === "ms" || saved === "en") setLang(saved);
    } catch {
      // Ignore
    }
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem("siswamy_lang_v1", lang);
    } catch {
      // Ignore
    }
  }, [lang]);
  const [activeView, setActiveView] = useState<"matches" | "checklist" | "saved">(
    "matches"
  );
  const [profile, setProfile] = useState<StudentProfile>(DEFAULT_PROFILE);
  const prevCorridorRef = useRef(`${DEFAULT_PROFILE.home_state}-${DEFAULT_PROFILE.campus_state}`);

  useEffect(() => {
    const nextCorridor = `${profile.home_state}-${profile.campus_state}`;
    if (prevCorridorRef.current !== nextCorridor) {
      prevCorridorRef.current = nextCorridor;
      playUiSound("corridor");
    }
  }, [profile.home_state, profile.campus_state]);
  const [benefits, setBenefits] = useState<MatchedBenefit[]>([]);
  const [totalCatalog, setTotalCatalog] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedGroup, setSelectedGroup] = useState<CategoryGroup>("ALL");
  const [certFaculty, setCertFaculty] = useState<CertFaculty>("ALL");
  const urlReadyRef = useRef(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortMode, setSortMode] = useState<SortMode>("relevance");
  const [mobileMapOpen, setMobileMapOpen] = useState(false);

  const [spotlightOpen, setSpotlightOpen] = useState(false);
  const [profileDrawerOpen, setProfileDrawerOpen] = useState(false);
  const [selectedBenefit, setSelectedBenefit] = useState<MatchedBenefit | null>(
    null
  );
  const [reportTarget, setReportTarget] = useState<MatchedBenefit | null>(null);
  const [communityModal, setCommunityModal] = useState<{
    target: ReportTargetItem | null;
    mode: "OUTDATED" | "MISSING" | "FEEDBACK";
  } | null>(null);
  const [selectedUniId, setSelectedUniId] = useState<string | null>(null);
  const [shareModalOpen, setShareModalOpen] = useState(false);

  const mapSectionRef = useRef<HTMLDivElement>(null);
  const { savedSlugs, toggleSlug } = useSavedSlugs();
  const savedSet = useMemo(() => new Set(savedSlugs), [savedSlugs]);
  const { claimMap, cycleClaimStatus } = useClaimStatuses();

  const nowMs = useSyncExternalStore(
    subscribeNowNoop,
    getClientCardNowMs,
    getServerCardNowMs
  );

  const checklist = useFreshieChecklistData(
    profile.home_state,
    profile.campus_state,
    profile.is_muslim
  );

  const stackableSummary = useMemo(
    () => calculateStackableSummary(benefits),
    [benefits]
  );

  async function runMatch(nextProfile: StudentProfile) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nextProfile),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Failed to match benefits.");
        return;
      }
      setBenefits(((json.benefits ?? []) as MatchedBenefit[]).filter((b) => b.category !== "CERTIFICATIONS_UPSKILLING"));
      setTotalCatalog(json.total_catalog ?? 0);
    } catch {
      setError(
        lang === "en"
          ? "Network error while checking eligibility."
          : "Ralat rangkaian semasa menyemak kelayakan."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;
    async function loadInitial() {
      let initialProfile = DEFAULT_PROFILE;
      if (typeof window !== "undefined") {
        const params = new URLSearchParams(window.location.search);
        const from = params.get("from")?.toUpperCase() as MalaysianState | undefined;
        const to = params.get("to")?.toUpperCase() as MalaysianState | undefined;
        const tier = params.get("tier")?.toUpperCase() as StudentProfile["income_tier"] | undefined;
        const tab = params.get("tab")?.toLowerCase();
        const fac = params.get("faculty")?.toUpperCase() as CertFaculty | undefined;
        const uniParam = params.get("uni")?.toLowerCase() ?? null;
        const uniPreset = getUniversityPresetById(uniParam);

        const validStates = new Set(STATE_OPTIONS.map((s) => s.code));
        const validTiers = new Set(["B40", "M40", "T20"]);
        const next: StudentProfile = { ...DEFAULT_PROFILE };
        let profileChanged = false;

        if (uniPreset) {
          next.campus_state = uniPreset.campusState;
          next.institution_type = uniPreset.institutionType;
          setSelectedUniId(uniPreset.id);
          profileChanged = true;
        }
        if (from && validStates.has(from)) {
          next.home_state = from;
          profileChanged = true;
        }
        if (to && validStates.has(to)) {
          next.campus_state = to;
          profileChanged = true;
        }
        if (tier && validTiers.has(tier)) {
          next.income_tier = tier;
          profileChanged = true;
        }
        if (profileChanged) {
          prevCorridorRef.current = `${next.home_state}-${next.campus_state}`;
          initialProfile = next;
          setProfile(next);
        }

        if (tab) {
          if (tab === "saved") {
            setActiveView("saved");
          } else if (tab === "checklist") {
            setActiveView("checklist");
          } else if (TAB_PARAM_TO_GROUP[tab]) {
            setSelectedGroup(TAB_PARAM_TO_GROUP[tab]);
          }
        }
        if (fac && CERT_FACULTY_SET.has(fac)) {
          setCertFaculty(fac);
        }
        urlReadyRef.current = true;
      }

      try {
        const res = await fetch("/api/match", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(initialProfile),
        });
        const json = await res.json();
        if (cancelled) return;
        if (!res.ok) {
          setError(json.error ?? "Failed to match benefits.");
        } else {
          setBenefits(((json.benefits ?? []) as MatchedBenefit[]).filter((b) => b.category !== "CERTIFICATIONS_UPSKILLING"));
          setTotalCatalog(json.total_catalog ?? 0);
        }
      } catch {
        if (!cancelled) {
          setError("Network error while checking eligibility.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void loadInitial();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSpotlightOpen((prev) => !prev);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function updateField<K extends keyof StudentProfile>(
    key: K,
    value: StudentProfile[K]
  ) {
    const next = { ...profile, [key]: value };
    setProfile(next);
    void runMatch(next);
  }

  function applyPersona(nextProfile: StudentProfile) {
    setProfile(nextProfile);
    setSelectedGroup("ALL");
    void runMatch(nextProfile);
  }

  function swapStates() {
    const next: StudentProfile = {
      ...profile,
      home_state: profile.campus_state,
      campus_state: profile.home_state,
    };
    setProfile(next);
    void runMatch(next);
  }

  function handleMobileNav(tab: MobileNavTab) {
    if (tab === "explore") {
      setActiveView("matches");
      setMobileMapOpen(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (tab === "map") {
      setActiveView("matches");
      setMobileMapOpen(true);
      setTimeout(() => {
        mapSectionRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 40);
    } else if (tab === "roadmap") {
      setActiveView("checklist");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (tab === "saved") {
      setActiveView("saved");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  const mobileTab: MobileNavTab =
    activeView === "checklist"
      ? "roadmap"
      : activeView === "saved"
        ? "saved"
        : mobileMapOpen
          ? "map"
          : "explore";

  const groupCounts = useMemo(() => {
    const groups: CategoryGroup[] = [
      "ALL",
      "CASH_ZAKAT",
      "TRANSIT",
      "SCHOLARSHIPS",
      "TECH_LEARNING",
      "CERTIFICATIONS",
      "EMERGENCY",
      "CLOSING",
    ];
    const counts: Record<CategoryGroup, number> = {
      ALL: benefits.length,
      CASH_ZAKAT: 0,
      TRANSIT: 0,
      SCHOLARSHIPS: 0,
      TECH_LEARNING: 0,
      CERTIFICATIONS: 0,
      EMERGENCY: 0,
      CLOSING: 0,
    };
    for (const b of benefits) {
      for (const g of groups) {
        if (g !== "ALL" && matchesCategoryGroup(b, g, nowMs)) {
          counts[g] += 1;
        }
      }
    }
    return counts;
  }, [benefits, nowMs]);

  useEffect(() => {
    if (!urlReadyRef.current || typeof window === "undefined") return;
    const params = new URLSearchParams();
    if (profile.home_state !== DEFAULT_PROFILE.home_state) {
      params.set("from", profile.home_state);
    }
    if (profile.campus_state !== DEFAULT_PROFILE.campus_state) {
      params.set("to", profile.campus_state);
    }
    if (profile.income_tier !== DEFAULT_PROFILE.income_tier) {
      params.set("tier", profile.income_tier);
    }
    if (selectedUniId) {
      params.set("uni", selectedUniId);
    }
    if (activeView === "saved") {
      params.set("tab", "saved");
    } else if (activeView === "checklist") {
      params.set("tab", "checklist");
    } else {
      const tabVal = GROUP_TO_TAB_PARAM[selectedGroup];
      if (tabVal) params.set("tab", tabVal);
      if (selectedGroup === "CERTIFICATIONS" && certFaculty !== "ALL") {
        params.set("faculty", certFaculty.toLowerCase());
      }
    }
    const qs = params.toString();
    const target = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    window.history.replaceState(null, "", target);
  }, [
    profile.home_state,
    profile.campus_state,
    profile.income_tier,
    activeView,
    selectedGroup,
    certFaculty,
    selectedUniId,
  ]);

  const selectedUniPreset = useMemo(
    () => getUniversityPresetById(selectedUniId),
    [selectedUniId]
  );

  function handleSelectUniversityPreset(preset: UniversityPreset | null) {
    if (!preset) {
      setSelectedUniId(null);
      return;
    }
    setSelectedUniId(preset.id);
    applyPersona({
      ...profile,
      campus_state: preset.campusState,
      institution_type: preset.institutionType,
    });
  }

  const shareDeepLink = useMemo(() => {
    const params = new URLSearchParams();
    params.set("from", profile.home_state);
    params.set("to", profile.campus_state);
    params.set("tier", profile.income_tier);
    if (selectedUniId) params.set("uni", selectedUniId);
    const tabVal = GROUP_TO_TAB_PARAM[selectedGroup];
    if (tabVal) params.set("tab", tabVal);
    return `https://siswamy.vercel.app/benefits?${params.toString()}`;
  }, [profile.home_state, profile.campus_state, profile.income_tier, selectedGroup, selectedUniId]);

  const certFacultyCounts = useMemo(() => {
    const counts: Record<CertFaculty, number> = {
      ALL: 0,
      GOV_ALL: 0,
      TECH_CLOUD: 0,
      FINANCE_ACC: 0,
      ENG_ARCH: 0,
      HEALTH_EDU: 0,
      LAW_BIZ: 0,
      CREATIVE_GAME: 0,
    };
    for (const b of benefits) {
      if (b.category !== "CERTIFICATIONS_UPSKILLING") continue;
      counts.ALL += 1;
      counts[getCertFaculty(b)] += 1;
    }
    return counts;
  }, [benefits]);

  const savedTracker = useMemo(() => {
    let total = 0;
    let applied = 0;
    let claimed = 0;
    let unlockedRm = 0;
    for (const b of benefits) {
      if (!savedSet.has(b.slug)) continue;
      total += 1;
      const st = claimMap[b.slug] ?? "SAVED";
      if (st === "APPLIED") applied += 1;
      if (st === "CLAIMED") {
        claimed += 1;
        unlockedRm += b.estimated_value_rm || 0;
      }
    }
    const pct = total > 0 ? Math.round((claimed / total) * 100) : 0;
    return { total, applied, claimed, unlockedRm, pct };
  }, [benefits, savedSet, claimMap]);

  const visibleBenefits = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const base = benefits.filter((b) => {
      if (activeView === "saved" && !savedSet.has(b.slug)) return false;
      if (
        activeView === "matches" &&
        !matchesCategoryGroup(b, selectedGroup, nowMs)
      ) {
        return false;
      }
      if (
        activeView === "matches" &&
        selectedGroup === "CERTIFICATIONS" &&
        certFaculty !== "ALL" &&
        getCertFaculty(b) !== certFaculty
      ) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        b.title_en,
        b.title_ms,
        b.provider_name,
        b.summary_en,
        b.summary_ms,
        b.value_highlight,
        b.value_highlight_ms ?? "",
        ...(b.search_keywords ?? []),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });

    if (sortMode === "value") {
      return [...base].sort(
        (a, b) => (b.estimated_value_rm || 0) - (a.estimated_value_rm || 0)
      );
    }
    if (sortMode === "az") {
      return [...base].sort((a, b) =>
        (lang === "ms" ? a.title_ms : a.title_en).localeCompare(
          lang === "ms" ? b.title_ms : b.title_en
        )
      );
    }
    return base;
  }, [
    benefits,
    activeView,
    savedSet,
    selectedGroup,
    searchQuery,
    sortMode,
    lang,
    nowMs,
  , certFaculty]);

  const shortEdu = getEducationLabel(profile.education_level, lang).split(" ")[0];
  const shortInst = getInstitutionLabel(profile.institution_type, lang).split(" ")[0];

  // Mobile mini-ring geometry
  const miniRadius = 15;
  const miniCirc = 2 * Math.PI * miniRadius;
  const miniOffset = miniCirc - (checklist.pct / 100) * miniCirc;

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip pb-24 lg:pb-0">
      {/* #1 Full-Width Editorial Navbar with Centered Corridor Bar */}
      <header className="glass-panel sticky top-0 z-30 border-x-0 border-t-0">
        <div className="flex w-full items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          {/* Left: Brand Link to Main Hub + Pillar Switcher */}
          <div className="flex min-w-0 shrink-0 items-center gap-3">
            <Link
              href="/"
              className="flex min-w-0 shrink-0 items-center gap-2.5 transition hover:opacity-90"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#020AFD] text-white shadow-xs dark:bg-[#4F6BFF]">
                <GraduationCap className="h-5 w-5" />
              </div>
              <div className="min-w-0 overflow-hidden">
                <span className="block truncate text-base font-bold tracking-tight text-ink">
                  SiswaMY
                </span>
                <p className="hidden truncate text-[11px] text-ink-muted xl:block">
                  {lang === "ms"
                    ? "Bantuan & Peta Koridor"
                    : "Student Benefits Hub"}
                </p>
              </div>
            </Link>
          </div>

          {/* Center (Desktop lg+): Centered Inline Corridor Pill */}
          <div
            data-header-corridor="true"
            className="hidden items-center gap-1.5 rounded-full border border-line bg-elevated/85 px-3 py-1.5 shadow-2xs lg:flex"
          >
            <span className="hidden text-[11px] font-medium text-ink-muted 2xl:inline">
              {lang === "ms" ? "Koridor Anda:" : "Your Corridor:"}
            </span>

            <label className="relative inline-flex items-center gap-1.5 rounded-full px-1.5 py-0.5 text-xs font-semibold text-ink transition hover:bg-surface/80 cursor-pointer">
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#020AFD] dark:bg-[#4F6BFF]" />
              <span className="whitespace-nowrap">
                {getStateName(profile.home_state)} ({profile.home_state})
              </span>
              <ChevronDown className="h-3 w-3 shrink-0 text-ink-muted" />
              <select
                aria-label={lang === "ms" ? "Negeri Asal" : "Home State"}
                value={profile.home_state}
                onChange={(e) =>
                  updateField("home_state", e.target.value as MalaysianState)
                }
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
              >
                {STATE_OPTIONS.map((st) => (
                  <option key={st.code} value={st.code} className="bg-surface text-ink">
                    {st.label} ({st.code})
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={swapStates}
              title={lang === "ms" ? "Tukar negeri asal & kampus" : "Swap home & campus state"}
              aria-label={lang === "ms" ? "Tukar negeri asal & kampus" : "Swap home & campus state"}
              className="inline-flex h-5 w-5 items-center justify-center rounded-full text-ink-muted transition hover:bg-surface hover:text-ink cursor-pointer"
            >
              <ArrowLeftRight className="h-3 w-3" />
            </button>

            <label className="relative inline-flex items-center gap-1.5 rounded-full px-1.5 py-0.5 text-xs font-semibold text-ink transition hover:bg-surface/80 cursor-pointer">
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#424E2D] dark:bg-[#8B915C]" />
              <span className="whitespace-nowrap">
                {getStateName(profile.campus_state)} ({profile.campus_state})
              </span>
              <ChevronDown className="h-3 w-3 shrink-0 text-ink-muted" />
              <select
                aria-label={lang === "ms" ? "Negeri Kampus" : "Campus State"}
                value={profile.campus_state}
                onChange={(e) =>
                  updateField("campus_state", e.target.value as MalaysianState)
                }
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
              >
                {STATE_OPTIONS.map((st) => (
                  <option key={st.code} value={st.code} className="bg-surface text-ink">
                    {st.label} ({st.code})
                  </option>
                ))}
              </select>
            </label>

            <span className="text-ink-muted/50">/</span>

            <label className="relative inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-mono text-xs font-bold text-ink transition hover:bg-surface/80 cursor-pointer">
              <span>{profile.income_tier}</span>
              <ChevronDown className="h-3 w-3 shrink-0 text-ink-muted" />
              <select
                aria-label={lang === "ms" ? "Kategori Pendapatan" : "Income Tier"}
                value={profile.income_tier}
                onChange={(e) =>
                  updateField(
                    "income_tier",
                    e.target.value as StudentProfile["income_tier"]
                  )
                }
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
              >
                <option value="B40" className="bg-surface text-ink">B40</option>
                <option value="M40" className="bg-surface text-ink">M40</option>
                <option value="T20" className="bg-surface text-ink">T20</option>
              </select>
            </label>

            <span className="hidden text-ink-muted/50 2xl:inline">/</span>

            <span className="hidden items-center gap-1.5 text-xs font-semibold text-ink 2xl:inline-flex">
              <span className="tabular-nums">
                {loading ? "-" : benefits.length}{" "}
                {lang === "ms" ? "Padanan Aktif" : "Active Matches"}
              </span>
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
            </span>
          </div>

          {/* Right Controls */}
          <div className="hidden xl:flex">
            <WorkspaceNavSwitcher active="benefits" lang={lang} />
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {/* Compact mobile switch to Certs Hub */}
            <Link
              href="/certs"
              onClick={() => playUiSound("switch")}
              className="inline-flex h-8 items-center gap-1 rounded-full border border-line bg-surface px-2.5 text-[11px] font-bold text-[#020AFD] shadow-2xs dark:text-[#7E96FF] sm:hidden"
            >
              <Award className="h-3.5 w-3.5" />
              <span>{lang === "ms" ? "Sijil" : "Certs"}</span>
            </Link>

            {/* Compact single-tap EN/BM on mobile */}
            <button
              type="button"
              onClick={() => {
                playUiSound("switch");
                setLang((prev) => (prev === "en" ? "ms" : "en"));
              }}
              aria-label="Switch language"
              className="inline-flex h-8 items-center justify-center rounded-full border border-line bg-surface px-2.5 text-xs font-bold text-ink shadow-2xs sm:hidden cursor-pointer"
            >
              {lang.toUpperCase()}
            </button>

            <SoundToggle lang={lang} />
            <ThemeToggle compact />

            {/* Segmented EN | BM on sm+ */}
            <div
              role="group"
              aria-label="Language"
              className="hidden items-center rounded-full border border-line bg-elevated/80 p-0.5 text-xs font-semibold sm:inline-flex"
            >
              <button
                type="button"
                onClick={() => {
                  if (lang !== "en") playUiSound("switch");
                  setLang("en");
                }}
                className={`rounded-full px-2.5 py-1 transition cursor-pointer ${
                  lang === "en"
                    ? "bg-[#0B0E08] text-white shadow-xs dark:bg-[#F4F4F2] dark:text-[#0B0E08]"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => {
                  if (lang !== "ms") playUiSound("switch");
                  setLang("ms");
                }}
                className={`rounded-full px-2.5 py-1 transition cursor-pointer ${
                  lang === "ms"
                    ? "bg-[#0B0E08] text-white shadow-xs dark:bg-[#F4F4F2] dark:text-[#0B0E08]"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                BM
              </button>
            </div>

            {/* Telegram Reminder Bot */}
            <a
              href="https://t.me/siswamy_reminders_bot"
              target="_blank"
              rel="noopener noreferrer"
              title="@siswamy_reminders_bot"
              aria-label="Telegram reminder bot"
              className="hidden h-8 items-center justify-center gap-1.5 rounded-full border border-line bg-surface px-2.5 text-xs font-medium text-ink-secondary shadow-2xs transition hover:border-[#020AFD]/40 hover:text-ink md:inline-flex"
            >
              <Send className="h-3.5 w-3.5 text-[#020AFD] dark:text-[#7E96FF]" />
              <span className="hidden 2xl:inline">@siswamy_reminders_bot</span>
            </a>

            {/* Profile Drawer Button */}
            <button
              type="button"
              onClick={() => setProfileDrawerOpen(true)}
              aria-label="Edit student profile"
              title={`${shortEdu}, ${shortInst}, ${profile.income_tier}`}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-line-strong bg-surface text-xs font-semibold text-ink shadow-2xs transition hover:border-[#020AFD]/50 cursor-pointer"
            >
              <UserRound className="h-4 w-4 text-[#020AFD] dark:text-[#7E96FF]" />
            </button>
          </div>
        </div>
      
        <div className="flex justify-center border-t border-line/70 px-4 py-2 xl:hidden">
          <WorkspaceNavSwitcher active="benefits" lang={lang} />
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 pt-4 sm:px-6 sm:pt-6 lg:max-w-none lg:px-0 lg:pt-0">
        {/* Instant Inline Corridor Bar (1-Tap Home -> Campus + Income Tier) */}
        <section
          data-corridor-bar="true"
          className="mb-3 flex items-center justify-between gap-2 rounded-2xl border border-line bg-surface/95 px-2.5 py-2 shadow-2xs backdrop-blur-xs lg:hidden"
        >
          <div className="flex min-w-0 items-center gap-1.5">
            <label className="relative inline-flex items-center gap-1 rounded-xl border border-line bg-elevated/75 px-2 py-1 text-xs font-semibold text-ink cursor-pointer">
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#020AFD] dark:bg-[#4F6BFF]" />
              <span className="whitespace-nowrap sm:hidden">
                {profile.home_state}
              </span>
              <span className="hidden whitespace-nowrap sm:inline">
                {getStateName(profile.home_state)} ({profile.home_state})
              </span>
              <ChevronDown className="h-3 w-3 shrink-0 text-ink-muted" />
              <select
                aria-label={lang === "ms" ? "Negeri Asal" : "Home State"}
                value={profile.home_state}
                onChange={(e) =>
                  updateField("home_state", e.target.value as MalaysianState)
                }
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
              >
                {STATE_OPTIONS.map((st) => (
                  <option key={st.code} value={st.code} className="bg-surface text-ink">
                    {st.label} ({st.code})
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={swapStates}
              title={lang === "ms" ? "Tukar negeri asal & kampus" : "Swap home & campus state"}
              aria-label={lang === "ms" ? "Tukar negeri asal & kampus" : "Swap home & campus state"}
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-ink-muted transition hover:border-[#020AFD]/40 hover:text-ink cursor-pointer"
            >
              <ArrowLeftRight className="h-3 w-3" />
            </button>

            <label className="relative inline-flex items-center gap-1 rounded-xl border border-line bg-elevated/75 px-2 py-1 text-xs font-semibold text-ink cursor-pointer">
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#424E2D] dark:bg-[#8B915C]" />
              <span className="whitespace-nowrap sm:hidden">
                {profile.campus_state}
              </span>
              <span className="hidden whitespace-nowrap sm:inline">
                {getStateName(profile.campus_state)} ({profile.campus_state})
              </span>
              <ChevronDown className="h-3 w-3 shrink-0 text-ink-muted" />
              <select
                aria-label={lang === "ms" ? "Negeri Kampus" : "Campus State"}
                value={profile.campus_state}
                onChange={(e) =>
                  updateField("campus_state", e.target.value as MalaysianState)
                }
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
              >
                {STATE_OPTIONS.map((st) => (
                  <option key={st.code} value={st.code} className="bg-surface text-ink">
                    {st.label} ({st.code})
                  </option>
                ))}
              </select>
            </label>

            <label className="relative inline-flex items-center gap-0.5 rounded-xl border border-line bg-elevated/75 px-2 py-1 font-mono text-xs font-bold text-ink cursor-pointer">
              <span>{profile.income_tier}</span>
              <ChevronDown className="h-3 w-3 shrink-0 text-ink-muted" />
              <select
                aria-label={lang === "ms" ? "Kategori Pendapatan" : "Income Tier"}
                value={profile.income_tier}
                onChange={(e) =>
                  updateField(
                    "income_tier",
                    e.target.value as StudentProfile["income_tier"]
                  )
                }
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
              >
                <option value="B40" className="bg-surface text-ink">B40</option>
                <option value="M40" className="bg-surface text-ink">M40</option>
                <option value="T20" className="bg-surface text-ink">T20</option>
              </select>
            </label>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-ink-secondary">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              <span className="tabular-nums">
                {loading ? "-" : benefits.length}
              </span>
              <span className="hidden sm:inline">
                {lang === "ms" ? "padanan" : "matches"}
              </span>
            </span>
          </div>
        </section>

        {/* #7 Mobile TheTrail Charcoal Summary Strip + Interactive MapLibre Map (< md) */}
        <section className="space-y-3 md:hidden">
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-4 py-3 text-ink shadow-xs dark:border-white/12 dark:bg-[#0B0E08] dark:text-[#F4F4F2] dark:shadow-md">
            {/* Mini Cobalt Ring + Grounded Cash Headline */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setActiveView("checklist")}
                aria-label="Open Freshie Roadmap"
                className="relative flex h-11 w-11 shrink-0 items-center justify-center cursor-pointer"
              >
                <svg className="h-11 w-11 -rotate-90" viewBox="0 0 38 38">
                  <circle
                    cx="19"
                    cy="19"
                    r={miniRadius}
                    fill="none"
                    strokeWidth="3.5"
                    className="stroke-slate-200 dark:stroke-white/16"
                  />
                  <circle
                    cx="19"
                    cy="19"
                    r={miniRadius}
                    fill="none"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    className="stroke-[#020AFD] dark:stroke-[#6C8CFF]"
                    strokeDasharray={miniCirc}
                    strokeDashoffset={miniOffset}
                  />
                </svg>
                <span className="absolute font-mono text-[10px] font-bold text-ink dark:text-white">
                  {checklist.completedCount}/{checklist.totalCount}
                </span>
              </button>

              <div>
                <p className="font-mono text-lg font-extrabold leading-tight tracking-tight text-[#020AFD] dark:text-[#6C8CFF]">
                  {loading
                    ? "RM-"
                    : `RM ${Math.round(stackableSummary.stackableRm).toLocaleString("en-MY")}+`}
                </p>
                <p className="text-[11px] text-ink-muted dark:text-white/70">
                  {lang === "ms"
                    ? "Tunai & Bantuan Boleh Digabung"
                    : "Stackable Cash & Aid"}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setMobileMapOpen((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition cursor-pointer ${
                mobileMapOpen
                  ? "border-[#020AFD] bg-[#020AFD] text-white shadow-xs dark:border-[#4F6BFF]"
                  : "border-line bg-elevated/80 text-ink hover:border-line-strong dark:border-white/18 dark:bg-white/10 dark:text-white dark:hover:bg-white/16"
              }`}
            >
              <MapPin className="h-3.5 w-3.5" />
              <span>{lang === "ms" ? "Peta" : "Map"}</span>
            </button>
          </div>

          <AnimatePresence initial={false}>
            {mobileMapOpen && (
              <motion.div
                ref={mapSectionRef}
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="h-[280px] w-full overflow-hidden rounded-2xl border border-line shadow-sm"
              >
                <CartographicCorridorMap
                  compact
                  profile={profile}
                  onChangeHome={(state: MalaysianState) =>
                    updateField("home_state", state)
                  }
                  onChangeCampus={(state: MalaysianState) =>
                    updateField("campus_state", state)
                  }
                  onSwapStates={swapStates}
                  onOpenProfile={() => setProfileDrawerOpen(true)}
                  lang={lang}
                  benefits={benefits}
                  onSelectBenefit={setSelectedBenefit}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* Tablet Compact Bento (md to lg) */}
        <section className="hidden md:grid md:grid-cols-2 md:gap-4 lg:hidden">
          <FreshieHeroCard
            checklist={checklist}
            lang={lang}
            onOpenRoadmap={() => setActiveView("checklist")}
          />

          <QuickSummaryCard
            benefits={benefits}
            loading={loading}
            lang={lang}
            homeStateLabel={getStateName(profile.home_state)}
            campusStateLabel={getStateName(profile.campus_state)}
            shareUrl={shareDeepLink}
            onOpenShareCard={() => setShareModalOpen(true)}
            closingSoonActive={selectedGroup === "CLOSING"}
            onToggleClosingSoon={() => {
              setActiveView("matches");
              setSelectedGroup((prev) => (prev === "CLOSING" ? "ALL" : "CLOSING"));
            }}
          />
        </section>

        {/* Desktop Full-Bleed Split-Screen Map-First Workspace (lg+) */}
        <div className="lg:flex lg:min-h-[calc(100vh-58px)] lg:items-start">
          {/* Left Sticky Full-Bleed Cartographic Map + Floating Charcoal Quick Summary */}
          <aside
            ref={mapSectionRef}
            className="hidden lg:sticky lg:top-[58px] lg:block lg:h-[calc(100vh-58px)] lg:w-[46%] lg:shrink-0 lg:border-r lg:border-line xl:w-[45%]"
          >
            <div className="relative h-full w-full overflow-hidden">
              <CartographicCorridorMap
                profile={profile}
                onChangeHome={(state: MalaysianState) =>
                  updateField("home_state", state)
                }
                onChangeCampus={(state: MalaysianState) =>
                  updateField("campus_state", state)
                }
                onSwapStates={swapStates}
                onOpenProfile={() => setProfileDrawerOpen(true)}
                lang={lang}
                benefits={benefits}
                onSelectBenefit={setSelectedBenefit}
              />

              <div className="pointer-events-none absolute inset-x-4 bottom-5 z-20 flex justify-center">
                <div className="pointer-events-auto w-full max-w-[365px]">
                  <QuickSummaryCard
                    variant="floatingDark"
                    benefits={benefits}
                    loading={loading}
                    lang={lang}
                    homeStateLabel={getStateName(profile.home_state)}
                    campusStateLabel={getStateName(profile.campus_state)}
                    shareUrl={shareDeepLink}
                    onOpenShareCard={() => setShareModalOpen(true)}
                    closingSoonActive={selectedGroup === "CLOSING"}
                    onToggleClosingSoon={() => {
                      setActiveView("matches");
                      setSelectedGroup((prev) =>
                        prev === "CLOSING" ? "ALL" : "CLOSING"
                      );
                    }}
                  />
                </div>
              </div>
            </div>
          </aside>

          {/* Right Scrollable Benefits & Certs Explorer */}
          <div className="min-w-0 lg:flex-1 lg:px-7 lg:py-5">
            <UniversityPresetBar
              selectedUniId={
                selectedUniPreset &&
                selectedUniPreset.campusState === profile.campus_state
                  ? selectedUniPreset.id
                  : null
              }
              onSelectPreset={handleSelectUniversityPreset}
              onOpenShareCard={() => setShareModalOpen(true)}
              lang={lang}
            />
            <div className="hidden lg:mb-3 lg:flex lg:items-center lg:justify-between lg:gap-3">
              <h1 className="text-lg font-bold tracking-tight text-ink">
                {activeView === "checklist"
                  ? lang === "ms"
                    ? "Senarai Semak Freshie"
                    : "Freshie Readiness Checklist"
                  : activeView === "saved"
                    ? lang === "ms"
                      ? "Bantuan Disimpan & Tuntutan"
                      : "Saved Benefits & Claim Tracker"
                    : lang === "ms"
                      ? "Teroka Bantuan Pelajar"
                      : "Explore Student Benefits"}
              </h1>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setActiveView((v) =>
                      v === "checklist" ? "matches" : "checklist"
                    )
                  }
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                    activeView === "checklist"
                      ? "border-[#020AFD] bg-[#020AFD] text-white dark:border-[#4F6BFF] dark:bg-[#4F6BFF]"
                      : "border-line bg-surface text-ink-secondary hover:border-line-strong hover:text-ink"
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>
                    {lang === "ms" ? "Checklist" : "Checklist"} (
                    {checklist.completedCount}/{checklist.totalCount})
                  </span>
                </button>
                <span className="font-mono text-xs font-semibold text-ink-muted tabular-nums">
                  {loading ? "-" : visibleBenefits.length}{" "}
                  {lang === "ms" ? "padanan" : "matches"}
                </span>
              </div>
            </div>

        {/* #4 Clean Breathing-Room Floating Search Bar + Quick-Fill Chips */}
        <section className="mx-auto mt-5 max-w-2xl lg:mx-0 lg:mt-0 lg:max-w-none">
          <div className="flex items-center gap-2.5 rounded-2xl border border-line-strong bg-surface px-4 py-2.5 shadow-2xs transition focus-within:border-[#020AFD]/50 focus-within:ring-2 focus-within:ring-[#020AFD]/12 dark:focus-within:border-[#4F6BFF]/50 dark:focus-within:ring-[#4F6BFF]/18">
            <Search className="h-4 w-4 shrink-0 text-ink-muted" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (activeView === "checklist") setActiveView("matches");
              }}
              placeholder={
                lang === "ms"
                  ? "Cari bantuan negeri, zakat IPT, geran, pengangkutan atau biasiswa..."
                  : "Search state grants, Zakat, FlySiswa, transit passes or scholarships..."
              }
              className="w-full bg-transparent text-sm text-ink placeholder:text-ink-muted focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="rounded-full p-1 text-ink-muted hover:bg-elevated hover:text-ink cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setSpotlightOpen(true)}
              title="Open command spotlight"
              className="hidden shrink-0 items-center rounded-lg border border-line bg-elevated/80 px-2 py-1 font-mono text-[11px] font-semibold text-ink-muted transition hover:border-line-strong hover:text-ink sm:inline-flex cursor-pointer"
            >
              ⌘K
            </button>
          </div>

        </section>

        {/* Active View Content */}
        {activeView === "checklist" ? (
          <section className="mt-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setActiveView("matches")}
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-semibold text-ink transition hover:border-indigo-500/40 cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>
                  {lang === "ms" ? "Kembali ke Semua Padanan" : "Back to All Benefits"}
                </span>
              </button>
            </div>
            <FreshieChecklistTab
              homeState={profile.home_state}
              campusState={profile.campus_state}
              isMuslim={profile.is_muslim}
              lang={lang}
            />
          </section>
        ) : (
          <section className="mt-6 space-y-5">
            {/* #5 Single-Row 6 Grouped Category Pills + Compact Saved & Sort Controls */}
            {activeView === "saved" ? (
              <div className="rounded-2xl border border-line bg-surface p-4 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setActiveView("matches")}
                      className="inline-flex items-center gap-1.5 rounded-full border border-line bg-elevated/70 px-3.5 py-1.5 text-xs font-semibold text-ink transition hover:border-indigo-500/40 cursor-pointer"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      <span>{lang === "ms" ? "Semua Bantuan" : "All Benefits"}</span>
                    </button>
                    <div>
                      <p className="text-xs font-bold text-ink">
                        {lang === "ms"
                          ? `Penjejak Tuntutan: ${savedTracker.claimed} daripada ${savedTracker.total} dituntut`
                          : `Claim Tracker: ${savedTracker.claimed} of ${savedTracker.total} claimed`}
                        {savedTracker.applied > 0 && (
                          <span className="ml-1.5 font-medium text-amber-600 dark:text-amber-400">
                            / {savedTracker.applied}{" "}
                            {lang === "ms" ? "dimohon" : "applied"}
                          </span>
                        )}
                      </p>
                      <p className="text-[11px] text-ink-muted">
                        {lang === "ms"
                          ? "Klik lencana status pada kad untuk tukar: Disimpan → Mohon → Dituntut"
                          : "Tap the status badge on any saved card to cycle: Saved → Applied → Claimed"}
                      </p>
                    </div>
                  </div>

                  {savedTracker.unlockedRm > 0 && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/12 px-3 py-1 font-mono text-xs font-bold text-emerald-700 dark:text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>
                        RM{Math.round(savedTracker.unlockedRm).toLocaleString("en-MY")}{" "}
                        {lang === "ms" ? "berjaya dituntut" : "unlocked"}
                      </span>
                    </span>
                  )}
                </div>

                {savedTracker.total > 0 && (
                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-elevated">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all duration-300 ease-out"
                      style={{ width: `${savedTracker.pct}%` }}
                    />
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar lg:flex-wrap lg:overflow-visible lg:pb-0">
                  <button
                    type="button"
                    onClick={() => setSelectedGroup("ALL")}
                    className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                      selectedGroup === "ALL"
                        ? "bg-[#020AFD] text-white shadow-xs dark:bg-[#4F6BFF]"
                        : "border border-line bg-surface text-ink-secondary hover:border-line-strong hover:text-ink"
                    }`}
                  >
                    {lang === "ms" ? "Semua" : "All"} ({groupCounts.ALL})
                  </button>

                  {selectedGroup === "CLOSING" && (
                    <button
                      type="button"
                      onClick={() => setSelectedGroup("ALL")}
                      className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-500/15 px-3.5 py-1.5 text-xs font-semibold text-amber-700 ring-1 ring-amber-500/35 dark:text-amber-300 cursor-pointer"
                    >
                      <CalendarClock className="h-3.5 w-3.5" />
                      <span>
                        {lang === "ms" ? "Tarikh Terdekat" : "Closing Soon"} (
                        {groupCounts.CLOSING})
                      </span>
                      <X className="h-3 w-3" />
                    </button>
                  )}

                  {(
                    [
                      {
                        id: "CASH_ZAKAT",
                        label: lang === "ms" ? "Tunai & Zakat" : "Cash & Zakat",
                        Icon: Coins,
                      },
                      {
                        id: "TRANSIT",
                        label:
                          lang === "ms" ? "Transit" : "Transit",
                        Icon: TrainFront,
                      },
                      {
                        id: "SCHOLARSHIPS",
                        label:
                          lang === "ms" ? "Biasiswa" : "Scholarships",
                        Icon: GraduationCap,
                      },
                      {
                        id: "TECH_LEARNING",
                        label:
                          lang === "ms" ? "Teknologi" : "Tech",
                        Icon: Laptop,
                      },
                    ] as const
                  ).map(({ id, label, Icon }) => {
                    const count = groupCounts[id];
                    if (count === 0) return null;
                    const active = selectedGroup === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setSelectedGroup(id)}
                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                          active
                            ? "bg-[#020AFD] text-white shadow-xs dark:bg-[#4F6BFF]"
                            : "border border-line bg-surface text-ink-secondary hover:border-line-strong hover:text-ink"
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5 opacity-80" />
                        <span>
                          {label} ({count})
                        </span>
                      </button>
                    );
                  })}

                  {groupCounts.EMERGENCY > 0 && (
                    <button
                      type="button"
                      onClick={() => setSelectedGroup("EMERGENCY")}
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                        selectedGroup === "EMERGENCY"
                          ? "bg-rose-600 text-white shadow-xs"
                          : "border border-rose-500/25 bg-rose-500/8 text-rose-700 hover:bg-rose-500/15 dark:text-rose-300"
                      }`}
                    >
                      <PhoneCall className="h-3.5 w-3.5" />
                      <span>
                        {lang === "ms" ? "Kecemasan" : "Emergency"} (
                        {groupCounts.EMERGENCY})
                      </span>
                    </button>
                  )}
                </div>

                {/* Compact Saved + Sort Utility Bar (full width so category pills never crush on iPad) */}
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="text-xs font-medium text-ink-muted">
                    {loading ? "-" : visibleBenefits.length}{" "}
                    {lang === "ms" ? "padanan ditapis" : "filtered matches"}
                  </span>
                  <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveView("saved")}
                    className="hidden items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink-secondary transition hover:border-indigo-500/40 hover:text-ink md:inline-flex cursor-pointer"
                  >
                    <Bookmark className="h-3.5 w-3.5" />
                    <span>
                      {lang === "ms" ? "Disimpan" : "Saved"} ({savedSlugs.length})
                    </span>
                  </button>

                  <select
                    aria-label="Sort benefits"
                    value={sortMode}
                    onChange={(e) => setSortMode(e.target.value as SortMode)}
                    className="rounded-full border border-line bg-surface py-1.5 pl-3.5 pr-4 text-xs font-semibold text-ink-secondary focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="relevance">
                      {lang === "ms" ? "Susunan: Terbaik" : "Sort: Best Match"}
                    </option>
                    <option value="value">
                      {lang === "ms" ? "Nilai Tertinggi" : "Highest RM Value"}
                    </option>
                    <option value="az">A → Z</option>
                  </select>
                  </div>
                </div>
              </div>
            )}

            {/* Certification Faculty Sub-Filter Chips */}
            {activeView === "matches" && selectedGroup === "CERTIFICATIONS" && (
              <div className="flex flex-wrap items-center gap-1.5">
                {CERT_FACULTY_OPTIONS.map((fac) => {
                  const count = certFacultyCounts[fac.id];
                  if (fac.id !== "ALL" && count === 0) return null;
                  const active = certFaculty === fac.id;
                  return (
                    <button
                      key={fac.id}
                      type="button"
                      onClick={() => setCertFaculty(fac.id)}
                      className={`rounded-full px-3 py-1 text-[11px] font-semibold transition cursor-pointer ${
                        active
                          ? "border border-[#020AFD] bg-[#020AFD]/10 text-[#020AFD] dark:border-[#6C8CFF] dark:bg-[#4F6BFF]/20 dark:text-[#A5B8FF]"
                          : "border border-line bg-surface text-ink-secondary hover:border-line-strong hover:text-ink"
                      }`}
                    >
                      {lang === "ms" ? fac.ms : fac.en} ({count})
                    </button>
                  );
                })}
              </div>
            )}

            {/* Error State */}
            {error && (
              <div className="flex items-center gap-2.5 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-700 dark:text-rose-300">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* #6 Crisp 4-Column Benefit Cards with Match-Reason Chips, Smart CTAs & Bottom Bookmark */}
            {loading ? (
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                {Array.from({ length: 8 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-60 animate-pulse rounded-2xl border border-line bg-surface p-5"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="h-9 w-9 rounded-full bg-elevated" />
                      <div className="space-y-1.5">
                        <div className="h-3.5 w-24 rounded bg-elevated" />
                        <div className="h-3 w-32 rounded bg-elevated" />
                      </div>
                    </div>
                    <div className="mt-5 h-6 w-36 rounded bg-elevated" />
                    <div className="mt-3 h-4 w-28 rounded-full bg-elevated" />
                    <div className="mt-6 h-9 w-full rounded-xl bg-elevated" />
                  </div>
                ))}
              </div>
            ) : visibleBenefits.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-surface px-6 py-14 text-center">
                <Sparkles className="h-7 w-7 text-ink-muted" />
                <p className="mt-3 text-sm font-semibold text-ink">
                  {activeView === "saved"
                    ? lang === "ms"
                      ? "Tiada bantuan disimpan lagi"
                      : "No saved benefits yet"
                    : lang === "ms"
                      ? "Tiada bantuan sepadan dengan tapisan ini"
                      : "No benefits match this filter"}
                </p>
                <p className="mt-1 max-w-sm text-xs text-ink-muted">
                  {activeView === "saved"
                    ? lang === "ms"
                      ? "Tekan ikon penanda buku pada mana-mana kad untuk menyimpannya di sini."
                      : "Tap the bookmark button on any benefit card to keep it handy here."
                    : lang === "ms"
                      ? "Cuba kosongkan carian atau ubah profil kelayakan anda."
                      : "Try clearing your search filter or adjusting your eligibility profile."}
                </p>
                <div className="mt-4 flex items-center gap-2">
                  {activeView === "saved" ? (
                    <button
                      type="button"
                      onClick={() => setActiveView("matches")}
                      className="rounded-full bg-[#020AFD] px-4 py-2 text-xs font-semibold text-white hover:bg-[#020AFD]/90 dark:bg-[#4F6BFF] cursor-pointer"
                    >
                      {lang === "ms" ? "Teroka Padanan" : "Explore Matches"}
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedGroup("ALL");
                          setSearchQuery("");
                        }}
                        className="rounded-full border border-line bg-elevated px-4 py-2 text-xs font-semibold text-ink cursor-pointer"
                      >
                        {lang === "ms" ? "Reset Tapisan" : "Reset Filters"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setProfileDrawerOpen(true)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#020AFD] px-4 py-2 text-xs font-semibold text-white hover:bg-[#020AFD]/90 dark:bg-[#4F6BFF] cursor-pointer"
                      >
                        <SlidersHorizontal className="h-3.5 w-3.5" />
                        <span>{lang === "ms" ? "Ubah Profil" : "Edit Profile"}</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {visibleBenefits.map((benefit, index) => {
                  const title =
                    lang === "ms" ? benefit.title_ms : benefit.title_en;
                  const highlight = localizeValueHighlight(benefit, lang);
                  const isSaved = savedSet.has(benefit.slug);
                  const claimStatus: ClaimStatus = claimMap[benefit.slug] ?? "SAVED";
                  const windowBadge = isClosingOrUpcoming(benefit, nowMs);
                  const shortProvider = getShortProviderName(
                    benefit.provider_name
                  );
                  const reasonTags = getMatchReasonTags(benefit, profile, lang);
                  const ctaLabel = getCardCtaLabel(benefit, lang);

                  return (
                    <motion.article
                      key={benefit.id}
                      layout
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      whileTap={{ scale: 0.99 }}
                      transition={{
                        duration: 0.22,
                        delay: Math.min(index * 0.025, 0.25),
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      onClick={() => setSelectedBenefit(benefit)}
                      className="group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border border-line bg-surface p-4 shadow-2xs transition hover:-translate-y-0.5 hover:border-[#020AFD]/45 hover:shadow-md"
                    >
                      {/* Bottom-Right Blurred Agency Watermark */}
                      <AgencyLogoWatermark
                        slug={benefit.slug}
                        providerName={benefit.provider_name}
                      />

                      <div className="relative z-10">
                        {/* Top Row: Agency + Verified Checkmark | Top-Right Bookmark */}
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <p className="truncate text-sm font-bold tracking-tight text-ink">
                                {shortProvider}
                              </p>
                              <span
                                title={
                                  benefit.status === "ACTIVE"
                                    ? lang === "ms"
                                      ? "Rasmi Disahkan"
                                      : "Verified Official"
                                    : getStatusLabel(benefit.status, lang)
                                }
                                className="inline-flex shrink-0 items-center text-[#020AFD] dark:text-[#6C8CFF]"
                              >
                                <BadgeCheck className="h-4 w-4 fill-[#020AFD]/15 dark:fill-[#4F6BFF]/25" />
                              </span>
                            </div>
                            <h3 className="mt-0.5 line-clamp-1 text-xs text-ink-muted">
                              {title}
                            </h3>
                          </div>

                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.84 }}
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleSlug(benefit.slug);
                            }}
                            aria-pressed={isSaved}
                            aria-label={
                              isSaved ? "Remove bookmark" : "Save benefit"
                            }
                            className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition cursor-pointer ${
                              isSaved
                                ? "bg-[#020AFD]/12 text-[#020AFD] dark:bg-[#4F6BFF]/22 dark:text-[#7E96FF]"
                                : "text-ink-muted hover:bg-elevated/80 hover:text-ink"
                            }`}
                          >
                            <motion.span
                              key={isSaved ? "saved" : "unsaved"}
                              initial={{ scale: 0.75 }}
                              animate={{ scale: 1 }}
                              transition={{
                                type: "spring",
                                stiffness: 520,
                                damping: 20,
                              }}
                              className="flex items-center justify-center"
                            >
                              <Bookmark
                                className={`h-4 w-4 ${
                                  isSaved ? "fill-current" : ""
                                }`}
                              />
                            </motion.span>
                          </motion.button>
                        </div>

                        {/* Bold Value Highlight */}
                        <p className="mt-2.5 line-clamp-2 text-[17px] font-bold leading-snug tracking-tight text-[#020AFD] dark:text-[#7E96FF]">
                          {highlight}
                        </p>
                      </div>

                      {/* Interactive Claim Status Pill when Bookmarked */}
                      {isSaved && (
                        <div className="relative z-10 mt-2.5">
                          <button
                            type="button"
                            data-no-auto-tick="true"
                            onClick={(e) => {
                              e.stopPropagation();
                              cycleClaimStatus(benefit.slug);
                            }}
                            title={
                              lang === "ms"
                                ? "Klik untuk tukar status tuntutan"
                                : "Click to cycle claim status"
                            }
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition cursor-pointer ${
                              claimStatus === "CLAIMED"
                                ? "border-emerald-500/40 bg-emerald-500/14 text-emerald-700 dark:text-emerald-300"
                                : claimStatus === "APPLIED"
                                  ? "border-amber-500/40 bg-amber-500/14 text-amber-800 dark:text-amber-300"
                                  : "border-[#020AFD]/30 bg-[#020AFD]/10 text-[#020AFD] dark:border-[#4F6BFF]/35 dark:bg-[#4F6BFF]/16 dark:text-[#A5B8FF]"
                            }`}
                          >
                            {claimStatus === "CLAIMED" ? (
                              <CheckCircle2 className="h-3 w-3 shrink-0" />
                            ) : claimStatus === "APPLIED" ? (
                              <Clock className="h-3 w-3 shrink-0" />
                            ) : (
                              <Bookmark className="h-3 w-3 shrink-0 fill-current" />
                            )}
                            <span>
                              {claimStatus === "CLAIMED"
                                ? lang === "ms"
                                  ? "Dituntut"
                                  : "Claimed"
                                : claimStatus === "APPLIED"
                                  ? lang === "ms"
                                    ? "Dimohon"
                                    : "Applied"
                                  : lang === "ms"
                                    ? "Disimpan"
                                    : "Saved"}
                            </span>
                          </button>
                        </div>
                      )}

                      {/* Clean Footer Row: Concise Tags Left | Sleek Inline Action Right */}
                      <div className="relative z-10 mt-4 flex items-center justify-between gap-2 pt-1">
                        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                          {benefit.status !== "ACTIVE" && (
                            <span className="inline-flex items-center rounded-md border border-line bg-elevated/80 px-2 py-0.5 text-[10px] font-semibold text-ink-secondary">
                              {getStatusLabel(benefit.status, lang)}
                            </span>
                          )}

                          {reasonTags.slice(0, 2).map((tag) => (
                            <span
                              key={tag}
                              className="inline-flex items-center rounded-md border border-line bg-elevated/70 px-2 py-0.5 text-[10px] font-medium text-ink-secondary backdrop-blur-[2px]"
                            >
                              {tag}
                            </span>
                          ))}

                          {windowBadge.match && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-amber-100/95 px-2 py-0.5 text-[10px] font-semibold text-amber-800 backdrop-blur-[2px] dark:bg-amber-500/20 dark:text-amber-300">
                              <CalendarClock className="h-3 w-3" />
                              <span>
                                {lang === "ms"
                                  ? windowBadge.labelMs
                                  : windowBadge.labelEn}
                              </span>
                            </span>
                          )}
                        </div>

                        <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-ink-secondary transition group-hover:text-[#020AFD] dark:group-hover:text-[#7E96FF]">
                          <span>{ctaLabel}</span>
                          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                        </span>
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            )}
          </section>
        )}

            {/* Footer */}
        <footer className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6 text-[11px] text-ink-muted">
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            <span>
              SiswaMY:{" "}
              {lang === "ms"
                ? "Direktori bantuan rasmi untuk pelajar Malaysia"
                : "Verified student aid directory for Malaysia"}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setSpotlightOpen(true)}
              className="hover:text-ink cursor-pointer"
            >
              ⌘K {lang === "ms" ? "Carian" : "Search"}
            </button>
            <a
              href="https://t.me/siswamy_reminders_bot"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-ink"
            >
              @siswamy_reminders_bot
            </a>
            <Link href="/admin/triage" className="hover:text-ink">
              Admin Triage
            </Link>
          </div>
            </footer>
          </div>
        </div>
              <div className="mx-auto w-full max-w-[1360px] px-4 pb-6 sm:px-6">
          <CommunityUpdateBanner
            route="/benefits"
            lang={lang}
            onOpenModal={(mode) => setCommunityModal({ target: null, mode })}
          />
        </div>
      </main>

      {/* Modals, Drawers & Mobile PWA Nav */}
      <CorridorShareModal
        open={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        profile={profile}
        benefits={benefits}
        homeStateLabel={getStateName(profile.home_state)}
        campusStateLabel={getStateName(profile.campus_state)}
        selectedCampusName={
          selectedUniPreset &&
          selectedUniPreset.campusState === profile.campus_state
            ? selectedUniPreset.fullName
            : null
        }
        shareUrl={shareDeepLink}
        lang={lang}
      />

      <SpotlightSearchModal
        open={spotlightOpen}
        onClose={() => setSpotlightOpen(false)}
        benefits={benefits}
        lang={lang}
        onSelectBenefit={(b) => setSelectedBenefit(b)}
      />

      <ProfileDrawer
        open={profileDrawerOpen}
        onClose={() => setProfileDrawerOpen(false)}
        profile={profile}
        personas={PERSONAS}
        lang={lang}
        matchCount={benefits.length}
        onUpdateField={updateField}
        onApplyPersona={applyPersona}
      />

      <BenefitDetailDrawer
        benefit={selectedBenefit}
        profile={profile}
        lang={lang}
        isSaved={selectedBenefit ? savedSet.has(selectedBenefit.slug) : false}
        onToggleSave={toggleSlug}
        onClose={() => setSelectedBenefit(null)}
        onReport={(b) => {
          setSelectedBenefit(null);
          setReportTarget(b);
        }}
      />

      <PortalReturnToast
        route="/benefits"
        lang={lang}
        onFlagUpdate={(visit) =>
          setCommunityModal({
            mode: "OUTDATED",
            target: {
              id: visit.id,
              slug: visit.slug,
              title_en: visit.title_en,
              title_ms: visit.title_ms,
              official_url: visit.official_url,
            },
          })
        }
      />

      {communityModal && (
        <ReportBenefitModal
          benefit={communityModal.target}
          sourceRoute="/benefits"
          initialMode={communityModal.mode}
          lang={lang}
          onClose={() => setCommunityModal(null)}
        />
      )}

      {reportTarget && (
        <ReportBenefitModal
          benefit={{
            id: reportTarget.id,
            slug: reportTarget.slug,
            title_en: reportTarget.title_en,
            title_ms: reportTarget.title_ms,
          }}
          lang={lang}
          onClose={() => setReportTarget(null)}
        />
      )}

      <MobileBottomNav
        activeTab={mobileTab}
        onChangeTab={handleMobileNav}
        savedCount={savedSlugs.length}
        lang={lang}
      />

      {loading && benefits.length > 0 && (
        <div className="fixed bottom-20 right-4 z-30 inline-flex items-center gap-2 rounded-full border border-line bg-surface/95 px-3 py-1.5 text-xs font-medium text-ink shadow-lg backdrop-blur-xs md:bottom-5">
          <Loader2 className="h-3.5 w-3.5 animate-spin text-[#020AFD] dark:text-[#7E96FF]" />
          <span>{lang === "ms" ? "Mengemas kini..." : "Updating matches..."}</span>
        </div>
      )}
    </div>
  );
}