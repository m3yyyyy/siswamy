"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { motion } from "motion/react";
import {
  AlertTriangle,
  ArrowUpRight,
  Bookmark,
  ExternalLink,
  GraduationCap,
  Languages,
  Loader2,
  PhoneCall,
  Search,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import BenefitDetailDrawer from "@/components/BenefitDetailDrawer";
import DeadlineRadar from "@/components/DeadlineRadar";
import FreshieChecklistTab, {
  useFreshieDoneIds,
} from "@/components/FreshieChecklistTab";
import MalaysiaCorridorMap from "@/components/MalaysiaCorridorMap";
import MobileBottomNav, { type MobileNavTab } from "@/components/MobileBottomNav";
import ProfileDrawer from "@/components/ProfileDrawer";
import ReportBenefitModal from "@/components/ReportBenefitModal";
import SpotlightSearchModal from "@/components/SpotlightSearchModal";
import StudentValueWallet from "@/components/StudentValueWallet";
import { ThemeToggle } from "@/components/ThemeProvider";
import {
  getProviderTypeLabel,
  getStatusLabel,
  localizeValueHighlight,
} from "@/lib/benefits/i18n";
import {
  CATEGORY_LABELS,
  type BenefitCategory,
  type MalaysianState,
  type MatchedBenefit,
  type ProviderType,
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

/* Saved bookmarks store (hydration-safe & ESLint v9 clean) */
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

const PROVIDER_ACCENT: Record<ProviderType, string> = {
  FEDERAL: "bg-indigo-500/12 text-indigo-700 dark:text-indigo-300",
  STATE: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300",
  ZAKAT: "bg-teal-500/12 text-teal-700 dark:text-teal-300",
  CORPORATE: "bg-violet-500/12 text-violet-700 dark:text-violet-300",
  UNIVERSITY: "bg-amber-500/12 text-amber-700 dark:text-amber-300",
};

type SortMode = "relevance" | "value" | "az";

export default function BenefitsHubClient() {
  const [lang, setLang] = useState<"en" | "ms">("en");
  const [activeView, setActiveView] = useState<"matches" | "checklist" | "saved">(
    "matches"
  );
  const [profile, setProfile] = useState<StudentProfile>(DEFAULT_PROFILE);
  const [benefits, setBenefits] = useState<MatchedBenefit[]>([]);
  const [totalCatalog, setTotalCatalog] = useState(0);
  const [dataSource, setDataSource] = useState("local_json");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<
    BenefitCategory | "ALL" | "EMERGENCY"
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
  const { doneIds } = useFreshieDoneIds();
  const { savedSlugs, toggleSlug } = useSavedSlugs();
  const savedSet = useMemo(() => new Set(savedSlugs), [savedSlugs]);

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
      setDataSource(json.source ?? "local_json");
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

  /* Initial load (async-only setState so ESLint v9 passes cleanly) */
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
          setDataSource(json.source ?? "local_json");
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

  /* Global Cmd+K / Ctrl+K / "/" spotlight shortcut */
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSpotlightOpen((prev) => !prev);
      } else if (
        e.key === "/" &&
        !spotlightOpen &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA" &&
        document.activeElement?.tagName !== "SELECT"
      ) {
        e.preventDefault();
        setSpotlightOpen(true);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [spotlightOpen]);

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

  const availableCategories = useMemo(() => {
    const set = new Set<BenefitCategory>(benefits.map((b) => b.category));
    return [...set];
  }, [benefits]);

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
          selectedCategory !== "ALL" &&
          selectedCategory !== "EMERGENCY" &&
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
  }, [benefits, activeView, savedSet, selectedCategory, searchQuery, sortMode, lang]);

  return (
    <div className="flex min-h-screen flex-col pb-24 md:pb-12">
      {/* Frosted Flagship Header */}
      <header className="glass-panel sticky top-0 z-30 border-x-0 border-t-0">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2.5 px-4 py-3 sm:px-6">
          {/* Brand */}
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-sm">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold tracking-tight text-ink sm:text-base">
                  SiswaMY
                </span>
                <span className="hidden rounded-full bg-emerald-500/12 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-700 dark:text-emerald-300 sm:inline-block">
                  {totalCatalog || 57} {lang === "ms" ? "Disahkan" : "Verified"}
                </span>
              </div>
              <p className="hidden truncate text-[11px] text-ink-muted lg:block">
                {lang === "ms"
                  ? "Hab Bantuan Negeri, Zakat dan Manfaat Pelajar Malaysia"
                  : "Malaysian Student Grants, Zakat and Perks Hub"}
              </p>
            </div>
          </div>

          {/* Center Spotlight Search Trigger */}
          <button
            type="button"
            onClick={() => setSpotlightOpen(true)}
            className="hidden max-w-md flex-1 items-center justify-between gap-3 rounded-full border border-line bg-elevated/70 px-4 py-2 text-xs text-ink-muted transition hover:border-line-strong hover:text-ink md:flex cursor-pointer"
          >
            <span className="flex items-center gap-2 truncate">
              <Search className="h-3.5 w-3.5 text-emerald-500" />
              <span>
                {lang === "ms"
                  ? "Cari bantuan, zakat atau pas pengangkutan..."
                  : "Search grants, Zakat or transit passes..."}
              </span>
            </span>
            <kbd className="rounded-md border border-line bg-surface px-1.5 py-0.5 font-mono text-[10px] text-ink-muted">
              ⌘K
            </kbd>
          </button>

          {/* Right Controls */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setSpotlightOpen(true)}
              aria-label="Search benefits"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-line bg-elevated/80 text-ink-secondary md:hidden cursor-pointer"
            >
              <Search className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setProfileDrawerOpen(true)}
              className="hidden items-center gap-1.5 rounded-full border border-line bg-elevated/80 px-3 py-1.5 font-mono text-[11px] font-semibold text-ink transition hover:border-emerald-500/40 xl:inline-flex cursor-pointer"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              <span>
                {profile.home_state} → {profile.campus_state} · {profile.income_tier}
              </span>
            </button>

            <ThemeToggle compact />

            <button
              type="button"
              onClick={() => setLang((prev) => (prev === "en" ? "ms" : "en"))}
              className="inline-flex items-center gap-1 rounded-full border border-line bg-elevated/80 px-2.5 py-1.5 text-xs font-semibold text-ink transition hover:border-line-strong cursor-pointer"
              title="Switch language"
            >
              <Languages className="h-3.5 w-3.5 text-emerald-500" />
              <span>{lang === "en" ? "BM" : "EN"}</span>
            </button>

            <a
              href="https://t.me/siswamy_reminders_bot"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-1.5 rounded-full bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-sky-500 sm:inline-flex"
            >
              <Send className="h-3.5 w-3.5" />
              <span className="hidden lg:inline">
                {lang === "ms" ? "Peringatan" : "Alerts"}
              </span>
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 pt-5 sm:px-6 sm:pt-6">
        {/* Hero Bento Grid */}
        <section
          ref={mapSectionRef}
          className="grid grid-cols-1 gap-4 lg:grid-cols-12"
        >
          <div className="lg:col-span-5">
            <MalaysiaCorridorMap
              homeState={profile.home_state}
              campusState={profile.campus_state}
              onChangeHome={(state: MalaysianState) =>
                updateField("home_state", state)
              }
              onChangeCampus={(state: MalaysianState) =>
                updateField("campus_state", state)
              }
              onSwapStates={swapStates}
              lang={lang}
            />
          </div>

          <div className="lg:col-span-4">
            <StudentValueWallet
              benefits={benefits}
              totalCatalog={totalCatalog}
              profile={profile}
              dataSource={dataSource}
              loading={loading}
              freshieDoneCount={doneIds.length}
              freshieTotalCount={7}
              lang={lang}
              onOpenProfile={() => setProfileDrawerOpen(true)}
              onOpenRoadmap={() => setActiveView("checklist")}
            />
          </div>

          <div className="lg:col-span-3">
            <DeadlineRadar
              benefits={benefits}
              lang={lang}
              onSelectBenefit={(b) => setSelectedBenefit(b)}
            />
          </div>
        </section>

        {/* Workspace Navigation + Quick Personas */}
        <section className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
          <div className="inline-flex rounded-full border border-line bg-surface p-1 shadow-xs">
            {(
              [
                {
                  id: "matches",
                  label:
                    lang === "ms"
                      ? `Padanan (${benefits.length})`
                      : `Matched (${benefits.length})`,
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

          {/* Quick Persona Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <span className="hidden items-center gap-1 text-[11px] font-medium text-ink-muted sm:inline-flex">
              <Sparkles className="h-3 w-3 text-emerald-500" />
              {lang === "ms" ? "Cuba:" : "Try:"}
            </span>
            {PERSONAS.map((persona) => (
              <button
                key={persona.id}
                type="button"
                onClick={() => applyPersona(persona.profile)}
                className="shrink-0 rounded-full border border-line bg-surface px-3 py-1 text-[11px] font-medium text-ink-secondary transition hover:border-emerald-500/40 hover:text-ink cursor-pointer"
              >
                {lang === "ms" ? persona.label_ms : persona.label_en}
              </button>
            ))}
          </div>
        </section>

        {/* Active View Content */}
        {activeView === "checklist" ? (
          <FreshieChecklistTab
            homeState={profile.home_state}
            campusState={profile.campus_state}
            isMuslim={profile.is_muslim}
            lang={lang}
          />
        ) : (
          <section className="space-y-4">
            {/* Filter Strip + Search + Sort */}
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              {activeView === "matches" ? (
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                  <button
                    type="button"
                    onClick={() => setSelectedCategory("ALL")}
                    className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                      selectedCategory === "ALL"
                        ? "bg-emerald-600 text-white shadow-xs"
                        : "border border-line bg-surface text-ink-secondary hover:border-line-strong hover:text-ink"
                    }`}
                  >
                    {lang === "ms" ? "Semua" : "All"} ({benefits.length})
                  </button>

                  {emergencyCount > 0 && (
                    <button
                      type="button"
                      onClick={() => setSelectedCategory("EMERGENCY")}
                      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                        selectedCategory === "EMERGENCY"
                          ? "bg-rose-600 text-white shadow-xs"
                          : "border border-rose-500/25 bg-rose-500/10 text-rose-700 hover:bg-rose-500/15 dark:text-rose-300"
                      }`}
                    >
                      <PhoneCall className="h-3 w-3" />
                      <span>
                        {lang === "ms" ? "Kecemasan" : "Helplines"} ({emergencyCount})
                      </span>
                    </button>
                  )}

                  {availableCategories.map((cat) => {
                    const active = selectedCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedCategory(cat)}
                        className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                          active
                            ? "bg-ink text-canvas shadow-xs"
                            : "border border-line bg-surface text-ink-secondary hover:border-line-strong hover:text-ink"
                        }`}
                      >
                        {CATEGORY_LABELS[cat][lang]}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs font-medium text-ink-muted">
                  {lang === "ms"
                    ? "Bantuan yang disimpan kekal pada pelayar anda walaupun tanpa log masuk."
                    : "Saved benefits stay in your browser with no account required."}
                </p>
              )}

              {/* Inline Filter + Sort */}
              <div className="flex shrink-0 items-center gap-2">
                <div className="relative flex-1 sm:w-56">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={
                      lang === "ms" ? "Tapis senarai..." : "Filter results..."
                    }
                    className="w-full rounded-full border border-line bg-surface py-1.5 pl-8 pr-3 text-xs text-ink placeholder:text-ink-muted focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <select
                  aria-label="Sort benefits"
                  value={sortMode}
                  onChange={(e) => setSortMode(e.target.value as SortMode)}
                  className="rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink-secondary focus:border-emerald-500 focus:outline-none"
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

            {/* Error State */}
            {error && (
              <div className="flex items-center gap-2.5 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-700 dark:text-rose-300">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Loading / Empty / Flagship Cards Grid */}
            {loading ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-52 animate-pulse rounded-2xl border border-line bg-surface p-5"
                  >
                    <div className="h-4 w-28 rounded-full bg-elevated" />
                    <div className="mt-4 h-7 w-40 rounded-lg bg-elevated" />
                    <div className="mt-3 h-4 w-full rounded bg-elevated" />
                    <div className="mt-2 h-4 w-2/3 rounded bg-elevated" />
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
                      className="rounded-full bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 cursor-pointer"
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
                        className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 cursor-pointer"
                      >
                        <SlidersHorizontal className="h-3.5 w-3.5" />
                        <span>{lang === "ms" ? "Ubah Profil" : "Edit Profile"}</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {visibleBenefits.map((benefit) => {
                  const title =
                    lang === "ms" ? benefit.title_ms : benefit.title_en;
                  const summary =
                    lang === "ms" ? benefit.summary_ms : benefit.summary_en;
                  const isSaved = savedSet.has(benefit.slug);
                  const href = safeHref(benefit.official_url);

                  return (
                    <motion.article
                      key={benefit.id}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.22 }}
                      onClick={() => setSelectedBenefit(benefit)}
                      className="group relative flex cursor-pointer flex-col justify-between rounded-2xl border border-line bg-surface p-5 shadow-xs transition hover:-translate-y-0.5 hover:border-emerald-500/40 hover:shadow-md"
                    >
                      <div>
                        {/* Card Meta Header */}
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wide ${
                                PROVIDER_ACCENT[benefit.provider_type]
                              }`}
                            >
                              {getProviderTypeLabel(benefit.provider_type, lang)}
                            </span>
                            <span className="truncate text-[11px] font-medium text-ink-muted">
                              {benefit.provider_name}
                            </span>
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
                            className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition cursor-pointer ${
                              isSaved
                                ? "border-emerald-500/40 bg-emerald-500/12 text-emerald-600 dark:text-emerald-400"
                                : "border-transparent text-ink-muted hover:border-line hover:bg-elevated hover:text-ink"
                            }`}
                          >
                            <Bookmark
                              className={`h-3.5 w-3.5 ${
                                isSaved ? "fill-current" : ""
                              }`}
                            />
                          </button>
                        </div>

                        {/* Oversized Value Highlight */}
                        <p className="mt-3 font-mono text-xl font-bold tracking-tight text-ink sm:text-2xl">
                          {localizeValueHighlight(benefit, lang)}
                        </p>

                        {/* Title + Summary */}
                        <h3 className="mt-1.5 line-clamp-2 text-sm font-bold leading-snug text-ink group-hover:text-emerald-600 dark:group-hover:text-emerald-400">
                          {title}
                        </h3>
                        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-secondary">
                          {summary}
                        </p>
                      </div>

                      {/* Card Footer */}
                      <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3">
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                          <ShieldCheck className="h-3.5 w-3.5" />
                          <span>
                            {getStatusLabel(benefit.status, lang)}
                          </span>
                        </span>

                        <div className="flex items-center gap-1.5">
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
                              className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-line bg-elevated/70 text-ink-secondary transition hover:border-emerald-500/40 hover:text-emerald-600 dark:hover:text-emerald-400"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          )}
                          <span className="inline-flex items-center gap-1 rounded-full bg-elevated px-3 py-1 text-[11px] font-semibold text-ink transition group-hover:bg-emerald-600 group-hover:text-white">
                            <span>{lang === "ms" ? "Butiran" : "Details"}</span>
                            <ArrowUpRight className="h-3 w-3" />
                          </span>
                        </div>
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* Footer */}
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6 text-[11px] text-ink-muted">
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

      {/* Subtle loading indicator when re-matching profile */}
      {loading && benefits.length > 0 && (
        <div className="fixed bottom-20 right-4 z-30 inline-flex items-center gap-2 rounded-full border border-line bg-surface/95 px-3 py-1.5 text-xs font-medium text-ink shadow-lg backdrop-blur-xs md:bottom-5">
          <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-500" />
          <span>{lang === "ms" ? "Mengemas kini..." : "Updating matches..."}</span>
        </div>
      )}
    </div>
  );
}