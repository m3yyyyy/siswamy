"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { motion } from "motion/react";
import {
  AlertTriangle,
  Bookmark,
  BookOpen,
  Building2,
  CalendarClock,
  Code2,
  ExternalLink,
  GraduationCap,
  HeartPulse,
  Landmark,
  Loader2,
  PhoneCall,
  Plane,
  Search,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  TrainFront,
  Wallet,
  X,
} from "lucide-react";
import BenefitDetailDrawer from "@/components/BenefitDetailDrawer";
import FreshieChecklistTab from "@/components/FreshieChecklistTab";
import FreshieHeroCard from "@/components/FreshieHeroCard";
import MalaysiaCorridorMap from "@/components/MalaysiaCorridorMap";
import MobileBottomNav, { type MobileNavTab } from "@/components/MobileBottomNav";
import ProfileDrawer from "@/components/ProfileDrawer";
import QuickSummaryCard, {
  isClosingOrUpcoming,
} from "@/components/QuickSummaryCard";
import ReportBenefitModal from "@/components/ReportBenefitModal";
import SpotlightSearchModal from "@/components/SpotlightSearchModal";
import { ThemeToggle } from "@/components/ThemeProvider";
import {
  getStatusLabel,
  localizeValueHighlight,
} from "@/lib/benefits/i18n";
import {
  CATEGORY_LABELS,
  type BenefitCategory,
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

const QUICK_SEARCH_TAGS = ["PTPTN", "FlySiswa", "MyRapid", "Zakat", "GitHub"];

/* Hydration-safe client timestamp for card deadline badges */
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
    if (set.has(slug)) set.delete(slug);
    else set.add(slug);
    writeSavedSlugs([...set]);
  }

  return { savedSlugs: slugs, toggleSlug };
}

function safeHref(raw: string): string | null {
  try {
    const u = new URL(raw);
    return u.protocol === "http:" || u.protocol === "https:" ? u.href : null;
  } catch {
    return null;
  }
}

function getAgencyEmblem(benefit: MatchedBenefit) {
  const slug = benefit.slug.toLowerCase();
  if (slug.includes("flysiswa")) {
    return {
      Icon: Plane,
      bg: "bg-sky-500/12 text-sky-600 dark:text-sky-400",
    };
  }
  if (
    benefit.category === "TRANSPORT_FLIGHTS_LICENSE" ||
    slug.includes("rapid") ||
    slug.includes("ktmb") ||
    slug.includes("bas")
  ) {
    return {
      Icon: TrainFront,
      bg: "bg-rose-500/12 text-rose-600 dark:text-rose-400",
    };
  }
  if (benefit.category === "TECH_CLOUD_AI_PERKS" || benefit.category === "DEVICES_CONNECTIVITY") {
    return {
      Icon: Code2,
      bg: "bg-violet-500/12 text-violet-600 dark:text-violet-400",
    };
  }
  if (benefit.category === "HEALTH_MENTAL_SCAM_SAFETY") {
    return {
      Icon: HeartPulse,
      bg: "bg-rose-500/12 text-rose-600 dark:text-rose-400",
    };
  }
  if (benefit.category === "STATE_GRANTS_ZAKAT") {
    return {
      Icon: Landmark,
      bg: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400",
    };
  }
  if (benefit.category === "FINANCING_SCHOLARSHIPS_TAX") {
    return {
      Icon: GraduationCap,
      bg: "bg-indigo-500/12 text-indigo-600 dark:text-indigo-400",
    };
  }
  if (benefit.category === "INTERNSHIP_LABOUR_ACADEMIC") {
    return {
      Icon: BookOpen,
      bg: "bg-amber-500/12 text-amber-600 dark:text-amber-400",
    };
  }
  if (benefit.category === "BANKING_INSURANCE_WELFARE") {
    return {
      Icon: Wallet,
      bg: "bg-teal-500/12 text-teal-600 dark:text-teal-400",
    };
  }
  return {
    Icon: Building2,
    bg: "bg-blue-500/12 text-blue-600 dark:text-blue-400",
  };
}

function getShortProviderName(raw: string): string {
  const match = raw.match(/\(([^)]{2,12})\)/);
  if (match) return match[1];
  return raw.length > 26 ? `${raw.slice(0, 24)}…` : raw;
}

type SortMode = "relevance" | "value" | "az";

export default function BenefitsHubClient() {
  const [lang, setLang] = useState<"en" | "ms">("en");
  const [activeView, setActiveView] = useState<"matches" | "checklist" | "saved">(
    "matches"
  );
  const [profile, setProfile] = useState<StudentProfile>(DEFAULT_PROFILE);
  const [benefits, setBenefits] = useState<MatchedBenefit[]>([]);
  const [totalCatalog, setTotalCatalog] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<
    BenefitCategory | "ALL" | "EMERGENCY" | "CLOSING"
  >("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortMode, setSortMode] = useState<SortMode>("relevance");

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
    setSelectedCategory("ALL");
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
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (tab === "map") {
      setActiveView("matches");
      mapSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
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
        : "explore";

  const categoryCounts = useMemo(() => {
    const map = new Map<BenefitCategory, number>();
    for (const b of benefits) {
      map.set(b.category, (map.get(b.category) ?? 0) + 1);
    }
    return map;
  }, [benefits]);

  const availableCategories = useMemo(
    () => [...categoryCounts.keys()],
    [categoryCounts]
  );

  const emergencyCount = useMemo(
    () => benefits.filter((b) => b.is_emergency_resource).length,
    [benefits]
  );

  const visibleBenefits = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const base = benefits.filter((b) => {
      if (activeView === "saved" && !savedSet.has(b.slug)) return false;
      if (activeView === "matches") {
        if (selectedCategory === "EMERGENCY" && !b.is_emergency_resource) {
          return false;
        }
        if (
          selectedCategory === "CLOSING" &&
          !isClosingOrUpcoming(b, nowMs).match
        ) {
          return false;
        }
        if (
          selectedCategory !== "ALL" &&
          selectedCategory !== "EMERGENCY" &&
          selectedCategory !== "CLOSING" &&
          b.category !== selectedCategory
        ) {
          return false;
        }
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
    selectedCategory,
    searchQuery,
    sortMode,
    lang,
    nowMs,
  ]);

  return (
    <div className="flex min-h-screen flex-col pb-24 md:pb-12">
      {/* Clean Flagship Header matching mockup */}
      <header className="glass-panel sticky top-0 z-30 border-x-0 border-t-0">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          {/* Brand + Verified Schemes pill */}
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-blue-700 text-white shadow-sm dark:from-emerald-500 dark:to-teal-600">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2.5">
                <span className="text-base font-bold tracking-tight text-ink">
                  SiswaMY
                </span>
                <span className="hidden rounded-full bg-emerald-500/12 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 sm:inline-block">
                  {totalCatalog || 57}{" "}
                  {lang === "ms" ? "Skim Disahkan" : "Verified Schemes"}
                </span>
              </div>
              <p className="hidden truncate text-[11px] text-ink-muted md:block">
                {lang === "ms"
                  ? "Hab Bantuan Negeri, Zakat dan Manfaat Pelajar Malaysia"
                  : "Malaysian Student Benefits Hub"}
              </p>
            </div>
          </div>

          {/* Right Controls: EN/BM segmented pill, ThemeToggle, Profile, Telegram */}
          <div className="flex shrink-0 items-center gap-2">
            {/* Segmented EN | BM Toggle */}
            <div
              role="group"
              aria-label="Language"
              className="inline-flex items-center rounded-full border border-line bg-elevated/80 p-0.5 text-xs font-semibold"
            >
              <button
                type="button"
                onClick={() => setLang("en")}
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
                onClick={() => setLang("ms")}
                className={`rounded-full px-2.5 py-1 transition cursor-pointer ${
                  lang === "ms"
                    ? "bg-surface text-ink shadow-xs ring-1 ring-line"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                BM
              </button>
            </div>

            <ThemeToggle compact />

            <button
              type="button"
              onClick={() => setProfileDrawerOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-indigo-500/40 cursor-pointer"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
              <span className="hidden sm:inline">
                {lang === "ms" ? "Profil" : "Profile"}
              </span>
            </button>

            <a
              href="https://t.me/siswamy_reminders_bot"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-1.5 rounded-full border border-sky-500/25 bg-sky-500/10 px-3 py-1.5 text-xs font-semibold text-sky-700 transition hover:bg-sky-500/18 dark:text-sky-300 lg:inline-flex"
            >
              <Send className="h-3.5 w-3.5 text-sky-500" />
              <span>@siswamy_reminders_bot</span>
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-5 sm:px-6 sm:pt-6">
        {/* 3-Column Equal Hero Bento Grid matching mockup */}
        <section
          ref={mapSectionRef}
          className="grid grid-cols-1 gap-4 lg:grid-cols-3"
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
          />

          <FreshieHeroCard
            homeState={profile.home_state}
            campusState={profile.campus_state}
            isMuslim={profile.is_muslim}
            lang={lang}
            onOpenRoadmap={() => setActiveView("checklist")}
          />

          <QuickSummaryCard
            benefits={benefits}
            totalCatalog={totalCatalog}
            loading={loading}
            lang={lang}
            closingSoonActive={selectedCategory === "CLOSING"}
            onToggleClosingSoon={() => {
              setActiveView("matches");
              setSelectedCategory((prev) =>
                prev === "CLOSING" ? "ALL" : "CLOSING"
              );
            }}
          />
        </section>

        {/* Centered Floating Spotlight Search Bar (bridges Hero & Categories) */}
        <div className="relative z-20 mx-auto mt-4 max-w-2xl lg:-mt-5">
          <div className="rounded-2xl border border-line-strong bg-surface/95 p-3 shadow-lg backdrop-blur-md">
            <div className="flex items-center gap-2.5 px-1">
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
                    ? `Cari ${totalCatalog || 57} bantuan, geran, zakat atau subsidi...`
                    : `Search ${totalCatalog || 57} benefits, grants, Zakat or subsidies...`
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

            <div className="mt-2 flex flex-wrap items-center gap-1.5 border-t border-line/70 pt-2 text-[11px]">
              {QUICK_SEARCH_TAGS.map((tag, idx) => (
                <span key={tag} className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery(tag);
                      if (activeView === "checklist") setActiveView("matches");
                    }}
                    className="font-medium text-ink-muted transition hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer"
                  >
                    {tag}
                  </button>
                  {idx < QUICK_SEARCH_TAGS.length - 1 && (
                    <span className="text-line-strong">·</span>
                  )}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Workspace Switcher + Personas + Sort */}
        <section className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-full border border-line bg-surface p-1 shadow-xs">
            {(
              [
                {
                  id: "matches",
                  label:
                    lang === "ms"
                      ? `Padanan (${benefits.length})`
                      : `Matches (${benefits.length})`,
                },
                {
                  id: "checklist",
                  label: lang === "ms" ? "Pelan Baharu" : "Freshie Roadmap",
                },
                {
                  id: "saved",
                  label:
                    lang === "ms"
                      ? `Disimpan (${savedSlugs.length})`
                      : `Saved (${savedSlugs.length})`,
                },
              ] as const
            ).map((tab) => {
              const active = activeView === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveView(tab.id)}
                  className={`relative rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    active ? "text-canvas" : "text-ink-secondary hover:text-ink"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="siswamy-desktop-tab"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-ink"
                    />
                  )}
                  <span className="relative">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="hidden items-center gap-1.5 xl:flex">
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-ink-muted">
                <Sparkles className="h-3 w-3 text-indigo-500" />
                {lang === "ms" ? "Cuba:" : "Try:"}
              </span>
              {PERSONAS.map((persona) => (
                <button
                  key={persona.id}
                  type="button"
                  onClick={() => applyPersona(persona.profile)}
                  className="rounded-full border border-line bg-surface px-2.5 py-1 text-[11px] font-medium text-ink-secondary transition hover:border-indigo-500/40 hover:text-ink cursor-pointer"
                >
                  {lang === "ms" ? persona.label_ms : persona.label_en}
                </button>
              ))}
            </div>

            {activeView !== "checklist" && (
              <select
                aria-label="Sort benefits"
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value as SortMode)}
                className="rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink-secondary focus:border-indigo-500 focus:outline-none"
              >
                <option value="relevance">
                  {lang === "ms" ? "Susunan: Terbaik" : "Sort: Best Match"}
                </option>
                <option value="value">
                  {lang === "ms" ? "Nilai Tertinggi" : "Highest RM Value"}
                </option>
                <option value="az">A → Z</option>
              </select>
            )}
          </div>
        </section>

        {/* Active View Content */}
        {activeView === "checklist" ? (
          <div className="mt-5">
            <FreshieChecklistTab
              homeState={profile.home_state}
              campusState={profile.campus_state}
              isMuslim={profile.is_muslim}
              lang={lang}
            />
          </div>
        ) : (
          <section className="mt-4 space-y-5">
            {/* Full-Width Unclipped Category Pills (wraps cleanly on desktop) */}
            {activeView === "matches" ? (
              <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar md:flex-wrap md:overflow-visible md:pb-0">
                <button
                  type="button"
                  onClick={() => setSelectedCategory("ALL")}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    selectedCategory === "ALL"
                      ? "bg-indigo-500/15 text-indigo-700 ring-1 ring-indigo-500/35 dark:bg-indigo-500/20 dark:text-indigo-300"
                      : "border border-line bg-surface text-ink-secondary hover:border-line-strong hover:text-ink"
                  }`}
                >
                  {lang === "ms" ? "Semua Padanan" : "All Matches"} ({benefits.length})
                </button>

                {selectedCategory === "CLOSING" && (
                  <button
                    type="button"
                    onClick={() => setSelectedCategory("ALL")}
                    className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-500/15 px-3.5 py-1.5 text-xs font-semibold text-amber-700 ring-1 ring-amber-500/35 dark:text-amber-300 cursor-pointer"
                  >
                    <CalendarClock className="h-3.5 w-3.5" />
                    <span>
                      {lang === "ms" ? "Tarikh Terdekat" : "Closing & Opening"}
                    </span>
                    <X className="h-3 w-3" />
                  </button>
                )}

                {availableCategories.map((cat) => {
                  const active = selectedCategory === cat;
                  const count = categoryCounts.get(cat) ?? 0;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                        active
                          ? "bg-indigo-500/15 text-indigo-700 ring-1 ring-indigo-500/35 dark:bg-indigo-500/20 dark:text-indigo-300"
                          : "border border-line bg-surface text-ink-secondary hover:border-line-strong hover:text-ink"
                      }`}
                    >
                      {CATEGORY_LABELS[cat][lang]} ({count})
                    </button>
                  );
                })}

                {emergencyCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedCategory("EMERGENCY")}
                    className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                      selectedCategory === "EMERGENCY"
                        ? "bg-rose-600 text-white shadow-xs"
                        : "border border-rose-500/25 bg-rose-500/8 text-rose-700 hover:bg-rose-500/15 dark:text-rose-300"
                    }`}
                  >
                    <PhoneCall className="h-3 w-3" />
                    <span>
                      {lang === "ms" ? "Kecemasan" : "Emergency Aid"} ({emergencyCount})
                    </span>
                  </button>
                )}
              </div>
            ) : (
              <p className="text-xs font-medium text-ink-muted">
                {lang === "ms"
                  ? "Bantuan yang disimpan kekal pada pelayar anda walaupun tanpa log masuk."
                  : "Saved benefits stay in your browser with no account required."}
              </p>
            )}

            {/* Error State */}
            {error && (
              <div className="flex items-center gap-2.5 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-700 dark:text-rose-300">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Loading / Empty / 4-Column Crisp Benefit Cards Grid */}
            {loading ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {Array.from({ length: 8 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-56 animate-pulse rounded-2xl border border-line bg-surface p-5"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="h-9 w-9 rounded-full bg-elevated" />
                      <div className="space-y-1.5">
                        <div className="h-3.5 w-24 rounded bg-elevated" />
                        <div className="h-3 w-32 rounded bg-elevated" />
                      </div>
                    </div>
                    <div className="mt-5 h-6 w-36 rounded bg-elevated" />
                    <div className="mt-3 h-4 w-24 rounded-full bg-elevated" />
                    <div className="mt-5 h-9 w-full rounded-xl bg-elevated" />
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
                      : "Tap the bookmark icon on any benefit card to keep it handy here."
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
                          setSelectedCategory("ALL");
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
                {visibleBenefits.map((benefit) => {
                  const title =
                    lang === "ms" ? benefit.title_ms : benefit.title_en;
                  const highlight = localizeValueHighlight(benefit, lang);
                  const isSaved = savedSet.has(benefit.slug);
                  const href = safeHref(benefit.official_url);
                  const { Icon, bg } = getAgencyEmblem(benefit);
                  const windowBadge = isClosingOrUpcoming(benefit, nowMs);
                  const shortProvider = getShortProviderName(benefit.provider_name);

                  return (
                    <motion.article
                      key={benefit.id}
                      layout
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      onClick={() => setSelectedBenefit(benefit)}
                      className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-line bg-surface p-4 shadow-xs transition hover:-translate-y-0.5 hover:border-indigo-500/40 hover:shadow-md"
                    >
                      <div>
                        {/* Agency Emblem + Title Header */}
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex min-w-0 items-start gap-2.5">
                            <span
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${bg}`}
                            >
                              <Icon className="h-4 w-4" />
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-xs font-bold text-ink">
                                {shortProvider}
                              </p>
                              <h3 className="line-clamp-2 text-[11px] leading-snug text-ink-muted">
                                {title}
                              </h3>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleSlug(benefit.slug);
                            }}
                            aria-pressed={isSaved}
                            aria-label={
                              isSaved ? "Remove bookmark" : "Save benefit"
                            }
                            className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition cursor-pointer ${
                              isSaved
                                ? "bg-indigo-500/12 text-indigo-600 dark:text-indigo-400"
                                : "text-ink-muted hover:bg-elevated hover:text-ink"
                            }`}
                          >
                            <Bookmark
                              className={`h-3.5 w-3.5 ${
                                isSaved ? "fill-current" : ""
                              }`}
                            />
                          </button>
                        </div>

                        {/* Clean Sans-Serif Bold Value Highlight */}
                        <p className="mt-3.5 line-clamp-2 text-lg font-bold leading-snug tracking-tight text-ink">
                          {highlight}
                        </p>

                        {/* Verified + Deadline Badges */}
                        <div className="mt-3 flex flex-wrap items-center gap-1.5">
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                            <ShieldCheck className="h-3 w-3" />
                            <span>
                              {benefit.status === "ACTIVE"
                                ? lang === "ms"
                                  ? "Rasmi Disahkan"
                                  : "Verified Official"
                                : getStatusLabel(benefit.status, lang)}
                            </span>
                          </span>

                          {windowBadge.match && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/14 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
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

                      {/* Full-Width Bottom Button matching mockup */}
                      <div className="mt-4 flex items-center gap-1.5 pt-1">
                        <span className="flex-1 rounded-xl border border-line bg-elevated/55 py-2 text-center text-xs font-semibold text-ink transition group-hover:border-indigo-500/40 group-hover:bg-indigo-600 group-hover:text-white">
                          {lang === "ms" ? "Lihat & Mohon" : "View & Apply"}
                        </span>
                        {href && (
                          <a
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            title={
                              lang === "ms"
                                ? "Buka portal rasmi"
                                : "Open official portal"
                            }
                            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-line bg-elevated/55 text-ink-secondary transition hover:border-indigo-500/40 hover:text-indigo-600 dark:hover:text-indigo-400"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        )}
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