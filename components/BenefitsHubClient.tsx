"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  Bookmark,
  CalendarClock,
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
import AgencyLogo, { AgencyLogoWatermark } from "@/components/AgencyLogo";
import BenefitDetailDrawer from "@/components/BenefitDetailDrawer";
import FreshieChecklistTab from "@/components/FreshieChecklistTab";
import FreshieHeroCard, {
  useFreshieChecklistData,
} from "@/components/FreshieHeroCard";
import MalaysiaCorridorMap from "@/components/MalaysiaCorridorMap";
import MobileBottomNav, { type MobileNavTab } from "@/components/MobileBottomNav";
import ProfileDrawer from "@/components/ProfileDrawer";
import QuickSummaryCard, {
  calculateStackableSummary,
  isClosingOrUpcoming,
} from "@/components/QuickSummaryCard";
import ReportBenefitModal from "@/components/ReportBenefitModal";
import SpotlightSearchModal from "@/components/SpotlightSearchModal";
import SoundToggle from "@/components/SoundToggle";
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
  { label: "Free Certs", group: "CERTIFICATIONS" },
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
  const [searchQuery, setSearchQuery] = useState("");
  const [sortMode, setSortMode] = useState<SortMode>("relevance");
  const [mobileMapOpen, setMobileMapOpen] = useState(false);

  const [spotlightOpen, setSpotlightOpen] = useState(false);
  const [profileDrawerOpen, setProfileDrawerOpen] = useState(false);
  const [selectedBenefit, setSelectedBenefit] = useState<MatchedBenefit | null>(
    null
  );
  const [reportTarget, setReportTarget] = useState<MatchedBenefit | null>(null);

  const mapSectionRef = useRef<HTMLDivElement>(null);
  const { savedSlugs, toggleSlug } = useSavedSlugs();
  const savedSet = useMemo(() => new Set(savedSlugs), [savedSlugs]);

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
      setBenefits(json.benefits ?? []);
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
      try {
        const res = await fetch("/api/match", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(DEFAULT_PROFILE),
        });
        const json = await res.json();
        if (cancelled) return;
        if (!res.ok) {
          setError(json.error ?? "Failed to match benefits.");
        } else {
          setBenefits(json.benefits ?? []);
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
  ]);

  const shortEdu = getEducationLabel(profile.education_level, lang).split(" ")[0];
  const shortInst = getInstitutionLabel(profile.institution_type, lang).split(" ")[0];

  // Mobile mini-ring geometry
  const miniRadius = 15;
  const miniCirc = 2 * Math.PI * miniRadius;
  const miniOffset = miniCirc - (checklist.pct / 100) * miniCirc;

  return (
    <div className="flex min-h-screen flex-col pb-24 md:pb-12">
      {/* #1 Flagship Navbar with Live Profile Summary Pill */}
      <header className="glass-panel sticky top-0 z-30 border-x-0 border-t-0">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
          {/* Brand + Verified Schemes */}
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 bg-linear-to-br from-indigo-600 to-blue-700 text-white shadow-sm dark:from-emerald-500 dark:to-teal-600">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div className="min-w-0 overflow-hidden">
              <div className="flex items-center gap-2">
                <span className="truncate text-base font-bold tracking-tight text-ink">
                  SiswaMY
                </span>
                <span className="hidden rounded-full bg-emerald-500/12 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 sm:inline-block">
                  {totalCatalog || 83}{" "}
                  {lang === "ms" ? "Skim Disahkan" : "Verified Schemes"}
                </span>
              </div>
              <p className="hidden truncate text-[11px] text-ink-muted lg:block">
                {lang === "ms"
                  ? "Hab Bantuan Negeri, Zakat dan Manfaat Pelajar Malaysia"
                  : "Malaysian Student Benefits Hub"}
              </p>
            </div>
          </div>

          {/* Right Controls */}
          <div className="flex shrink-0 items-center gap-2">
            {/* Compact single-tap EN/BM on mobile */}
            <button
              type="button"
              onClick={() => { playUiSound("switch"); setLang((prev) => (prev === "en" ? "ms" : "en")); }}
              aria-label="Switch language"
              className="inline-flex h-8 items-center justify-center rounded-full border border-line bg-surface px-2.5 text-xs font-bold text-ink shadow-2xs sm:hidden cursor-pointer"
            >
              {lang.toUpperCase()}
            </button>

            {/* Segmented EN | BM on sm+ */}
            <div
              role="group"
              aria-label="Language"
              className="hidden items-center rounded-full border border-line bg-elevated/80 p-0.5 text-xs font-semibold sm:inline-flex"
            >
              <button
                type="button"
                onClick={() => { if (lang !== "en") playUiSound("switch"); setLang("en"); }}
                className={`rounded-full px-2.5 py-1 transition cursor-pointer ${
                  lang === "en"
                    ? "bg-surface text-ink shadow-xs ring-1 ring-line"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => { if (lang !== "ms") playUiSound("switch"); setLang("ms"); }}
                className={`rounded-full px-2.5 py-1 transition cursor-pointer ${
                  lang === "ms"
                    ? "bg-surface text-ink shadow-xs ring-1 ring-line"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                BM
              </button>
            </div>

            <SoundToggle lang={lang} />
            <ThemeToggle compact />

            <a
              href="https://t.me/siswamy_reminders_bot"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink-secondary transition hover:border-sky-500/40 hover:text-ink xl:inline-flex"
            >
              <Send className="h-3.5 w-3.5 text-sky-500" />
              <span>@siswamy_reminders_bot</span>
            </a>

            {/* Live Profile Summary Pill */}
            <button
              type="button"
              onClick={() => setProfileDrawerOpen(true)}
              aria-label="Edit student profile"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-line-strong bg-surface text-xs font-semibold text-ink shadow-2xs transition hover:border-indigo-500/50 md:h-auto md:w-auto md:gap-1.5 md:px-3 md:py-1.5 cursor-pointer"
            >
              <UserRound className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
              <span className="hidden md:inline">
                {shortEdu} · {shortInst} · {profile.income_tier} ·{" "}
                {profile.home_state} ⇄ {profile.campus_state}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-4 sm:px-6 sm:pt-6">
        {/* #7 Mobile Compact Above-the-Fold Summary Strip (< md) */}
        <section className="space-y-3 md:hidden">
          <div className="flex items-center justify-between gap-2 text-xs">
            <button
              type="button"
              onClick={() => setProfileDrawerOpen(true)}
              className="font-bold text-ink cursor-pointer"
            >
              {lang === "ms" ? "Asal:" : "Home:"}{" "}
              <span className="text-indigo-600 dark:text-indigo-400">
                {profile.home_state}
              </span>{" "}
              ⇄ {lang === "ms" ? "Kampus:" : "Campus:"}{" "}
              <span className="text-indigo-600 dark:text-indigo-400">
                {profile.campus_state}
              </span>
            </button>
            <span className="font-medium text-ink-muted">
              {loading ? "—" : benefits.length}{" "}
              {lang === "ms" ? "Padanan" : "Eligible Matches"}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-4 py-3 shadow-xs">
            {/* Mini Ring + Cash Headline */}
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
                    className="stroke-slate-200 dark:stroke-slate-800"
                  />
                  <circle
                    cx="19"
                    cy="19"
                    r={miniRadius}
                    fill="none"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    stroke="#10b981"
                    strokeDasharray={miniCirc}
                    strokeDashoffset={miniOffset}
                  />
                </svg>
                <span className="absolute font-mono text-[10px] font-bold text-ink">
                  {checklist.completedCount}/{checklist.totalCount}
                </span>
              </button>

              <div>
                <p className="font-mono text-lg font-bold leading-tight text-emerald-600 dark:text-emerald-400">
                  {loading
                    ? "RM—"
                    : `RM${Math.round(stackableSummary.stackableRm).toLocaleString("en-MY")}+`}
                </p>
                <p className="text-[11px] text-ink-muted">
                  {lang === "ms"
                    ? "Tunai & Bantuan Boleh Digabung"
                    : "Stackable Cash & Aid"}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setMobileMapOpen((prev) => !prev)}
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1.5 text-[11px] font-semibold transition cursor-pointer ${
                mobileMapOpen
                  ? "border-indigo-500/40 bg-indigo-500/12 text-indigo-700 dark:text-indigo-300"
                  : "border-line bg-elevated/70 text-ink-secondary"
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
              >
                <MalaysiaCorridorMap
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

        {/* Desktop 3-Column Equal Hero Bento Grid (md+) */}
        <section
          ref={mapSectionRef}
          className="hidden md:grid md:grid-cols-3 md:gap-4"
        >
          <MalaysiaCorridorMap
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
            closingSoonActive={selectedGroup === "CLOSING"}
            onToggleClosingSoon={() => {
              setActiveView("matches");
              setSelectedGroup((prev) => (prev === "CLOSING" ? "ALL" : "CLOSING"));
            }}
          />
        </section>

        {/* #4 Clean Breathing-Room Floating Search Bar + Quick-Fill Chips */}
        <section className="mx-auto mt-5 max-w-2xl">
          <div className="flex items-center gap-2.5 rounded-2xl border border-line-strong bg-surface px-4 py-2.5 shadow-sm transition focus-within:border-indigo-500/50 focus-within:ring-2 focus-within:ring-indigo-500/15">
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
                  ? `Cari ${totalCatalog || 83} bantuan, geran, zakat atau subsidi...`
                  : `Search ${totalCatalog || 83} benefits, grants, subsidies...`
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

          <div className="mt-2.5 flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar sm:flex-wrap sm:justify-center sm:overflow-visible sm:pb-0">
            {QUICK_SEARCH_CHIPS.map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={() => {
                  setActiveView("matches");
                  if (chip.group) {
                    setSearchQuery("");
                    setSelectedGroup(chip.group);
                  } else if (chip.query) {
                    setSelectedGroup("ALL");
                    setSearchQuery(chip.query);
                  }
                }}
                className="shrink-0 rounded-full border border-line bg-surface px-2.5 py-0.5 text-[11px] font-medium text-ink-secondary transition hover:border-indigo-500/40 hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer"
              >
                {chip.label}
              </button>
            ))}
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
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setActiveView("matches")}
                    className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-semibold text-ink transition hover:border-indigo-500/40 cursor-pointer"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>{lang === "ms" ? "Semua Bantuan" : "All Benefits"}</span>
                  </button>
                  <span className="text-xs font-medium text-ink-muted">
                    {lang === "ms"
                      ? `${savedSlugs.length} bantuan disimpan pada pelayar anda`
                      : `${savedSlugs.length} saved benefits on this device`}
                  </span>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar lg:flex-wrap lg:overflow-visible lg:pb-0">
                  <button
                    type="button"
                    onClick={() => setSelectedGroup("ALL")}
                    className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                      selectedGroup === "ALL"
                        ? "bg-indigo-600 text-white shadow-xs dark:bg-indigo-500"
                        : "border border-line bg-surface text-ink-secondary hover:border-line-strong hover:text-ink"
                    }`}
                  >
                    {lang === "ms" ? "Semua Bantuan" : "All Benefits"} ({groupCounts.ALL})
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
                          lang === "ms" ? "Pengangkutan" : "Transit & Flights",
                        Icon: TrainFront,
                      },
                      {
                        id: "SCHOLARSHIPS",
                        label:
                          lang === "ms"
                            ? "Biasiswa & Pinjaman"
                            : "Scholarships & Loans",
                        Icon: GraduationCap,
                      },
                      {
                        id: "TECH_LEARNING",
                        label:
                          lang === "ms"
                            ? "Teknologi & Ilmu"
                            : "Tech & Learning",
                        Icon: Laptop,
                      },
                      {
                        id: "CERTIFICATIONS",
                        label:
                          lang === "ms"
                            ? "Sijil & Kemahiran"
                            : "Certifications",
                        Icon: Award,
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
                            ? "bg-indigo-600 text-white shadow-xs dark:bg-indigo-500"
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
                        {lang === "ms" ? "Kecemasan" : "Emergency Aid"} (
                        {groupCounts.EMERGENCY})
                      </span>
                    </button>
                  )}
                </div>

                {/* Compact Saved + Sort Controls */}
                <div className="flex w-full shrink-0 items-center justify-between gap-2 lg:w-auto lg:justify-end">
                  <span className="text-xs font-medium text-ink-muted lg:hidden">
                    {loading ? "—" : visibleBenefits.length}{" "}
                    {lang === "ms" ? "padanan" : "matches"}
                  </span>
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
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
                      className="rounded-full bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 cursor-pointer"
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
                        className="inline-flex items-center gap-1.5 rounded-full bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 cursor-pointer"
                      >
                        <SlidersHorizontal className="h-3.5 w-3.5" />
                        <span>{lang === "ms" ? "Ubah Profil" : "Edit Profile"}</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {visibleBenefits.map((benefit, index) => {
                  const title =
                    lang === "ms" ? benefit.title_ms : benefit.title_en;
                  const highlight = localizeValueHighlight(benefit, lang);
                  const isSaved = savedSet.has(benefit.slug);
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
                      className="group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border border-line bg-surface p-4 shadow-xs transition hover:-translate-y-0.5 hover:border-indigo-500/40 hover:shadow-md"
                    >
                      {/* Bottom-Right Blurred Agency Watermark */}
                      <AgencyLogoWatermark
                        slug={benefit.slug}
                        providerName={benefit.provider_name}
                      />

                      <div className="relative z-10">
                        {/* Flush-Left Provider + Title */}
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold tracking-tight text-ink">
                            {shortProvider}
                          </p>
                          <h3 className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-ink-muted">
                            {title}
                          </h3>
                        </div>

                        {/* Bold Value Highlight */}
                        <p className="mt-3 line-clamp-2 text-[17px] font-bold leading-snug tracking-tight text-ink">
                          {highlight}
                        </p>

                        {/* Verified + Match-Reason Chips + Deadline */}
                        <div className="mt-3 flex flex-wrap items-center gap-1.5">
                          <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/12 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 backdrop-blur-[2px] dark:text-emerald-300">
                            <ShieldCheck className="h-3 w-3" />
                            <span>
                              {benefit.status === "ACTIVE"
                                ? lang === "ms"
                                  ? "Rasmi Disahkan"
                                  : "Verified Official"
                                : getStatusLabel(benefit.status, lang)}
                            </span>
                          </span>

                          {reasonTags.map((tag) => (
                            <span
                              key={tag}
                              className="inline-flex items-center rounded-md border border-line bg-elevated/80 px-2 py-0.5 text-[10px] font-medium text-ink-secondary backdrop-blur-[2px]"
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
                      </div>

                      {/* Bottom Contextual CTA + Bookmark Button */}
                      <div className="relative z-10 mt-4 flex items-center gap-2 pt-1">
                        <span className="flex-1 rounded-xl border border-line bg-surface/85 py-2 text-center text-xs font-semibold text-ink backdrop-blur-xs transition group-hover:border-indigo-500/40 group-hover:bg-indigo-600 group-hover:text-white dark:bg-elevated/75">
                          {ctaLabel}
                        </span>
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
                          className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border backdrop-blur-xs transition cursor-pointer ${
                            isSaved
                              ? "border-indigo-500/40 bg-indigo-500/15 text-indigo-600 dark:text-indigo-400"
                              : "border-line bg-surface/85 text-ink-secondary hover:border-line-strong hover:text-ink dark:bg-elevated/75"
                          }`}
                        >
                          <motion.span
                            key={isSaved ? "saved" : "unsaved"}
                            initial={{ scale: 0.75 }}
                            animate={{ scale: 1 }}
                            transition={{ type: "spring", stiffness: 520, damping: 20 }}
                            className="flex items-center justify-center"
                          >
                            <Bookmark
                              className={`h-3.5 w-3.5 ${
                                isSaved ? "fill-current" : ""
                              }`}
                            />
                          </motion.span>
                        </motion.button>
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
              SiswaMY ·{" "}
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
      </main>

      {/* Modals, Drawers & Mobile PWA Nav */}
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
          <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-500" />
          <span>{lang === "ms" ? "Mengemas kini..." : "Updating matches..."}</span>
        </div>
      )}
    </div>
  );
}