"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { motion } from "motion/react";
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BadgeCheck,
  Bookmark,
  CalendarClock,
  CheckCircle2,
  GraduationCap,
  Loader2,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { CertLogoTile } from "@/components/AgencyLogo";
import BenefitDetailDrawer from "@/components/BenefitDetailDrawer";
import { isClosingOrUpcoming } from "@/components/QuickSummaryCard";
import CommunityUpdateBanner from "@/components/CommunityUpdateBanner";
import PortalReturnToast from "@/components/PortalReturnToast";
import ReportBenefitModal, { type ReportTargetItem } from "@/components/ReportBenefitModal";
import SoundToggle from "@/components/SoundToggle";
import WorkspaceNavSwitcher from "@/components/WorkspaceNavSwitcher";
import SpotlightSearchModal from "@/components/SpotlightSearchModal";
import { ThemeToggle } from "@/components/ThemeProvider";
import { getStatusLabel, localizeValueHighlight } from "@/lib/benefits/i18n";
import type { MatchedBenefit, StudentProfile } from "@/lib/benefits/types";
import { playUiSound } from "@/lib/ui/sound";

const SAVED_STORAGE_KEY = "siswamy_saved_slugs_v1";
const CLAIM_STORAGE_KEY = "siswamy_claim_statuses_v1";
const LANG_STORAGE_KEY = "siswamy_lang_v1";

const BROAD_STUDENT_PROFILE: StudentProfile = {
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

type CertFaculty =
  | "ALL"
  | "GOV_ALL"
  | "TECH_CLOUD"
  | "FINANCE_ACC"
  | "ENG_ARCH"
  | "HEALTH_EDU"
  | "LAW_BIZ"
  | "CREATIVE_GAME";

type AccessFilter = "ALL" | "FREE" | "SPONSORED" | "DISCOUNT";
type SortMode = "relevance" | "value" | "az";
type ClaimStatus = "SAVED" | "APPLIED" | "CLAIMED";

const CERT_FACULTY_OPTIONS: Array<{
  id: CertFaculty;
  en: string;
  ms: string;
}> = [
  { id: "ALL", en: "All Certs", ms: "Semua Sijil" },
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

const SPONSORED_SLUGS = new Set([
  "yayasan-peneraju-tech-pro-certs",
  "micpa-student-sponsorship-programme",
  "cfa-program-student-access-scholarships",
]);

const DISCOUNT_SLUGS = new Set([
  "acca-accelerate-malaysia",
  "pmi-student-membership-capm",
]);

const QUICK_CERT_CHIPS = [
  "AWS",
  "Oracle",
  "Google",
  "Microsoft",
  "ACCA",
  "CFA",
  "MICPA",
  "SolidWorks",
  "WHO",
];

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

function getCertAccessType(b: MatchedBenefit): Exclude<AccessFilter, "ALL"> {
  if (SPONSORED_SLUGS.has(b.slug)) return "SPONSORED";
  if (DISCOUNT_SLUGS.has(b.slug)) return "DISCOUNT";
  return "FREE";
}

function getFacultyLabel(id: Exclude<CertFaculty, "ALL">, lang: "en" | "ms"): string {
  const found = CERT_FACULTY_OPTIONS.find((f) => f.id === id);
  if (!found) return id;
  return lang === "ms" ? found.ms : found.en;
}

let cachedNowMs: number | null = null;
function subscribeNoop() {
  return () => {};
}
function getClientNowMs(): number {
  if (cachedNowMs === null) cachedNowMs = Date.now();
  return cachedNowMs;
}
function getServerNowMs(): null {
  return null;
}

export default function CertsHubClient() {
  const [lang, setLang] = useState<"en" | "ms">("en");
  const [certs, setCerts] = useState<MatchedBenefit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [faculty, setFaculty] = useState<CertFaculty>("ALL");
  const [accessFilter, setAccessFilter] = useState<AccessFilter>("ALL");
  const [savedOnly, setSavedOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortMode, setSortMode] = useState<SortMode>("relevance");

  const [savedSlugs, setSavedSlugs] = useState<string[]>([]);
  const [claimMap, setClaimMap] = useState<Record<string, ClaimStatus>>({});
  const [spotlightOpen, setSpotlightOpen] = useState(false);
  const [selectedBenefit, setSelectedBenefit] = useState<MatchedBenefit | null>(null);
  const [reportModal, setReportModal] = useState<{
    target: ReportTargetItem | null;
    mode: "OUTDATED" | "MISSING" | "FEEDBACK";
  } | null>(null);

  const nowMs = useSyncExternalStore(subscribeNoop, getClientNowMs, getServerNowMs);
  const savedSet = useMemo(() => new Set(savedSlugs), [savedSlugs]);

  useEffect(() => {
    try {
      const savedLang = localStorage.getItem(LANG_STORAGE_KEY);
      if (savedLang === "ms" || savedLang === "en") setLang(savedLang);
      const rawSaved = localStorage.getItem(SAVED_STORAGE_KEY);
      if (rawSaved) {
        const parsed = JSON.parse(rawSaved);
        if (Array.isArray(parsed)) setSavedSlugs(parsed);
      }
      const rawClaims = localStorage.getItem(CLAIM_STORAGE_KEY);
      if (rawClaims) {
        const parsed = JSON.parse(rawClaims);
        if (parsed && typeof parsed === "object") setClaimMap(parsed);
      }
    } catch {
      // Ignore storage errors
    }

    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const fac = params.get("faculty")?.toUpperCase() as CertFaculty | undefined;
      if (fac && CERT_FACULTY_SET.has(fac)) {
        setFaculty(fac);
      }
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function loadCerts() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/match", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(BROAD_STUDENT_PROFILE),
        });
        const json = await res.json();
        if (cancelled) return;
        if (!res.ok) {
          setError(json.error ?? "Failed to load certifications.");
        } else {
          const all: MatchedBenefit[] = json.benefits ?? [];
          setCerts(all.filter((b) => b.category === "CERTIFICATIONS_UPSKILLING"));
        }
      } catch {
        if (!cancelled) setError("Network error while loading certifications.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void loadCerts();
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

  function changeLang(next: "en" | "ms") {
    if (lang !== next) playUiSound("switch");
    setLang(next);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch {
      // Ignore
    }
  }

  function toggleSlug(slug: string) {
    playUiSound("tick");
    setSavedSlugs((prev) => {
      const next = prev.includes(slug)
        ? prev.filter((s) => s !== slug)
        : [...prev, slug];
      try {
        localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  }

  function cycleClaimStatus(slug: string) {
    playUiSound("switch");
    setClaimMap((prev) => {
      const cur: ClaimStatus = prev[slug] ?? "SAVED";
      const nextStatus: ClaimStatus =
        cur === "SAVED" ? "APPLIED" : cur === "APPLIED" ? "CLAIMED" : "SAVED";
      const next = { ...prev, [slug]: nextStatus };
      try {
        localStorage.setItem(CLAIM_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  }

  const facultyCounts = useMemo(() => {
    const counts: Record<CertFaculty, number> = {
      ALL: certs.length,
      GOV_ALL: 0,
      TECH_CLOUD: 0,
      FINANCE_ACC: 0,
      ENG_ARCH: 0,
      HEALTH_EDU: 0,
      LAW_BIZ: 0,
      CREATIVE_GAME: 0,
    };
    for (const c of certs) {
      counts[getCertFaculty(c)] += 1;
    }
    return counts;
  }, [certs]);

  const savedCertsCount = useMemo(
    () => certs.filter((c) => savedSet.has(c.slug)).length,
    [certs, savedSet]
  );

  const visibleCerts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = certs.filter((c) => {
      if (savedOnly && !savedSet.has(c.slug)) return false;
      if (faculty !== "ALL" && getCertFaculty(c) !== faculty) return false;
      if (accessFilter !== "ALL" && getCertAccessType(c) !== accessFilter) {
        return false;
      }
      if (!q) return true;
      const hay = [
        c.slug,
        c.provider_name,
        c.title_en,
        c.title_ms,
        ...(c.search_keywords ?? []),
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });

    if (sortMode === "value") {
      return [...filtered].sort(
        (a, b) => (b.estimated_value_rm ?? 0) - (a.estimated_value_rm ?? 0)
      );
    }
    if (sortMode === "az") {
      return [...filtered].sort((a, b) =>
        a.provider_name.localeCompare(b.provider_name)
      );
    }
    return filtered;
  }, [certs, savedOnly, savedSet, faculty, accessFilter, searchQuery, sortMode]);

  return (
    <div className="flex min-h-screen flex-col pb-16">
      {/* Shared Top Navbar with Benefits | Certs Switcher */}
      <header className="glass-panel sticky top-0 z-30 border-x-0 border-t-0">
        <div className="mx-auto flex w-full max-w-[1360px] items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          {/* Left: Brand Link Back to Main Hub */}
          <Link
            href="/"
            className="flex min-w-0 shrink-0 items-center gap-2.5 transition hover:opacity-90"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#020AFD] text-white shadow-xs dark:bg-[#4F6BFF]">
              <GraduationCap className="h-4 w-4" />
            </div>
            <div className="min-w-0 overflow-hidden leading-tight">
              <span className="block truncate text-base font-bold tracking-tight text-ink">
                SiswaMY
              </span>
              <p className="hidden truncate text-[10px] font-medium text-ink-muted sm:block">
                {lang === "ms"
                  ? "Direktori Sijil & Kemahiran Pelajar"
                  : "Student Certifications Directory"}
              </p>
            </div>
          </Link>

          {/* Center: Single Unified 4-Tab Switcher */}
          <div className="hidden md:flex">
            <WorkspaceNavSwitcher active="certs" lang={lang} />
          </div>

          {/* Right Controls */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => changeLang(lang === "en" ? "ms" : "en")}
              aria-label="Switch language"
              className="inline-flex h-8 items-center justify-center rounded-full border border-line bg-surface px-2.5 text-xs font-bold text-ink shadow-2xs sm:hidden cursor-pointer"
            >
              {lang.toUpperCase()}
            </button>

            <SoundToggle lang={lang} />
            <ThemeToggle compact />

            <div
              role="group"
              aria-label="Language"
              className="hidden items-center rounded-full border border-line bg-elevated/80 p-0.5 text-xs font-semibold sm:inline-flex"
            >
              <button
                type="button"
                onClick={() => changeLang("en")}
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
                onClick={() => changeLang("ms")}
                className={`rounded-full px-2.5 py-1 transition cursor-pointer ${
                  lang === "ms"
                    ? "bg-[#0B0E08] text-white shadow-xs dark:bg-[#F4F4F2] dark:text-[#0B0E08]"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                BM
              </button>
            </div>

            <a
              href="https://t.me/siswamy_reminders_bot"
              target="_blank"
              rel="noopener noreferrer"
              title="@siswamy_reminders_bot"
              aria-label="Telegram reminder bot"
              className="hidden h-8 items-center justify-center gap-1.5 rounded-full border border-line bg-surface px-3 text-xs font-medium text-ink-secondary shadow-2xs transition hover:border-[#020AFD]/40 hover:text-ink lg:inline-flex"
            >
              <Send className="h-3.5 w-3.5 text-[#020AFD] dark:text-[#7E96FF]" />
              <span>@siswamy_reminders_bot</span>
            </a>
          </div>
        </div>

        {/* Mobile Workspace Switcher Strip */}
        <div className="flex justify-center border-t border-line/70 px-4 py-2 md:hidden">
          <WorkspaceNavSwitcher active="certs" lang={lang} />
        </div>
      </header>

      {/* Dedicated Full-Width Certifications Workspace */}
      <main className="mx-auto w-full max-w-[1360px] flex-1 px-4 pt-6 sm:px-6 sm:pt-8">
        {/* Top Editorial Header + Quick Stats */}
        <div className="flex flex-col gap-4 border-b border-line pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#424E2D]/12 px-2.5 py-0.5 text-[11px] font-semibold text-[#424E2D] dark:bg-[#8B915C]/22 dark:text-[#CFD5A2]">
                <Sparkles className="h-3 w-3" />
                <span>
                  {loading ? "—" : certs.length}{" "}
                  {lang === "ms" ? "Sijil Disahkan" : "Verified Certs"}
                </span>
              </span>
            </div>

            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
              {lang === "ms"
                ? "Sijil Industri & Kemahiran Pelajar"
                : "Free & Sponsored Student Certifications"}
            </h1>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-muted sm:text-sm">
              {lang === "ms"
                ? "Baucar peperiksaan percuma, tajaan profesional dan sijil global untuk pelajar IPT Malaysia — tapis mengikut fakulti anda."
                : "Verified free exam vouchers, professional sponsorships and student exam discounts across every major faculty in Malaysia."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSavedOnly((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                savedOnly
                  ? "border-[#020AFD] bg-[#020AFD] text-white dark:border-[#4F6BFF] dark:bg-[#4F6BFF]"
                  : "border-line bg-surface text-ink-secondary hover:border-line-strong hover:text-ink"
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" />
              <span>
                {lang === "ms" ? "Disimpan" : "Saved"} ({savedCertsCount})
              </span>
            </button>

            <select
              aria-label="Sort certifications"
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              className="rounded-full border border-line bg-surface py-1.5 pl-3.5 pr-4 text-xs font-semibold text-ink-secondary focus:border-[#020AFD] focus:outline-none cursor-pointer"
            >
              <option value="relevance">
                {lang === "ms" ? "Susunan: Terbaik" : "Sort: Featured"}
              </option>
              <option value="value">
                {lang === "ms" ? "Nilai Tertinggi" : "Highest Value"}
              </option>
              <option value="az">A → Z</option>
            </select>
          </div>
        </div>

        {/* Search + Quick Brand Chips */}
        <section className="mt-5 space-y-3">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-1 items-center gap-2.5 rounded-2xl border border-line-strong bg-surface px-4 py-2.5 shadow-2xs transition focus-within:border-[#020AFD]/50 focus-within:ring-2 focus-within:ring-[#020AFD]/12 dark:focus-within:border-[#4F6BFF]/50 dark:focus-within:ring-[#4F6BFF]/18">
              <Search className="h-4 w-4 shrink-0 text-ink-muted" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  lang === "ms"
                    ? "Cari AWS, Oracle, ACCA, CFA, MICPA, SolidWorks, WHO..."
                    : "Search AWS, Oracle, ACCA, CFA, MICPA, SolidWorks, WHO..."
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

            {/* Access Type Segmented Filter */}
            <div className="flex shrink-0 items-center gap-1 rounded-2xl border border-line bg-surface p-1 text-xs font-semibold">
              {(
                [
                  { id: "ALL", en: "All", ms: "Semua" },
                  { id: "FREE", en: "100% Free", ms: "Percuma" },
                  { id: "SPONSORED", en: "Sponsored", ms: "Tajaan" },
                  { id: "DISCOUNT", en: "Discount", ms: "Diskaun" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setAccessFilter(opt.id)}
                  className={`rounded-xl px-3 py-1.5 transition cursor-pointer ${
                    accessFilter === opt.id
                      ? "bg-[#0B0E08] text-white shadow-2xs dark:bg-[#F4F4F2] dark:text-[#0B0E08]"
                      : "text-ink-muted hover:text-ink"
                  }`}
                >
                  {lang === "ms" ? opt.ms : opt.en}
                </button>
              ))}
            </div>
          </div>

        </section>

        {/* Faculty Filter Pills */}
        <section className="mt-5 flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar sm:flex-wrap sm:overflow-visible sm:pb-0">
          {CERT_FACULTY_OPTIONS.map((fac) => {
            const count = facultyCounts[fac.id];
            if (fac.id !== "ALL" && count === 0) return null;
            const active = faculty === fac.id;
            return (
              <button
                key={fac.id}
                type="button"
                onClick={() => setFaculty(fac.id)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  active
                    ? "bg-[#020AFD] text-white shadow-xs dark:bg-[#4F6BFF]"
                    : "border border-line bg-surface text-ink-secondary hover:border-line-strong hover:text-ink"
                }`}
              >
                {lang === "ms" ? fac.ms : fac.en} ({count})
              </button>
            );
          })}
        </section>

        {/* Error Banner */}
        {error && (
          <div className="mt-5 flex items-center gap-2.5 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-700 dark:text-rose-300">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Spacious 3-Column Watermark-Only Certifications Grid */}
        <section className="mt-6">
          {loading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 9 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-56 animate-pulse rounded-2xl border border-line bg-surface p-5"
                >
                  <div className="h-3.5 w-28 rounded bg-elevated" />
                  <div className="mt-2 h-3 w-44 rounded bg-elevated" />
                  <div className="mt-5 h-6 w-40 rounded bg-elevated" />
                  <div className="mt-3 h-4 w-32 rounded-full bg-elevated" />
                  <div className="mt-6 h-9 w-full rounded-xl bg-elevated" />
                </div>
              ))}
            </div>
          ) : visibleCerts.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-line bg-surface px-6 py-16 text-center">
              <Award className="h-7 w-7 text-ink-muted" />
              <p className="mt-3 text-sm font-semibold text-ink">
                {lang === "ms"
                  ? "Tiada sijil sepadan dengan tapisan ini"
                  : "No certifications match this filter"}
              </p>
              <button
                type="button"
                onClick={() => {
                  setFaculty("ALL");
                  setAccessFilter("ALL");
                  setSavedOnly(false);
                  setSearchQuery("");
                }}
                className="mt-4 rounded-full bg-[#020AFD] px-4 py-2 text-xs font-semibold text-white hover:bg-[#020AFD]/90 dark:bg-[#4F6BFF] cursor-pointer"
              >
                {lang === "ms" ? "Reset Tapisan" : "Reset Filters"}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {visibleCerts.map((cert, index) => {
                const title = lang === "ms" ? cert.title_ms : cert.title_en;
                const highlight = localizeValueHighlight(cert, lang);
                const isSaved = savedSet.has(cert.slug);
                const claimStatus: ClaimStatus = claimMap[cert.slug] ?? "SAVED";
                const windowBadge = isClosingOrUpcoming(cert, nowMs);
                const facId = getCertFaculty(cert);
                const access = getCertAccessType(cert);

                return (
                  <motion.article
                    key={cert.id}
                    layout
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    whileTap={{ scale: 0.99 }}
                    transition={{
                      duration: 0.22,
                      delay: Math.min(index * 0.02, 0.22),
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    onClick={() => setSelectedBenefit(cert)}
                    className="group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border border-line bg-surface shadow-2xs transition hover:-translate-y-0.5 hover:border-[#020AFD]/45 hover:shadow-md"
                  >
                    {/* Upper Credential Body */}
                    <div className="p-4 pb-3.5">
                      {/* Top Row: Frosted Brand Tile + Access Status Dot + Bookmark */}
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="flex items-center gap-2.5">
                          <CertLogoTile
                            slug={cert.slug}
                            providerName={cert.provider_name}
                          />

                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                              access === "SPONSORED"
                                ? "bg-[#020AFD]/10 text-[#020AFD] dark:bg-[#4F6BFF]/20 dark:text-[#A5B8FF]"
                                : access === "DISCOUNT"
                                  ? "bg-amber-500/14 text-amber-700 dark:text-amber-300"
                                  : "bg-emerald-500/14 text-emerald-700 dark:text-emerald-300"
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                access === "SPONSORED"
                                  ? "bg-[#020AFD] dark:bg-[#6C8CFF]"
                                  : access === "DISCOUNT"
                                    ? "bg-amber-500"
                                    : "bg-emerald-500"
                              }`}
                            />
                            <span>
                              {access === "SPONSORED"
                                ? lang === "ms"
                                  ? "Tajaan"
                                  : "Sponsored"
                                : access === "DISCOUNT"
                                  ? lang === "ms"
                                    ? "Diskaun"
                                    : "Discount"
                                  : lang === "ms"
                                    ? "100% Percuma"
                                    : "100% Free"}
                            </span>
                          </span>
                        </div>

                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.84 }}
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleSlug(cert.slug);
                          }}
                          aria-pressed={isSaved}
                          aria-label={isSaved ? "Remove bookmark" : "Save cert"}
                          className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition cursor-pointer ${
                            isSaved
                              ? "bg-[#020AFD]/12 text-[#020AFD] dark:bg-[#4F6BFF]/22 dark:text-[#7E96FF]"
                              : "text-ink-muted hover:bg-elevated/80 hover:text-ink"
                          }`}
                        >
                          <Bookmark
                            className={`h-4 w-4 ${isSaved ? "fill-current" : ""}`}
                          />
                        </motion.button>
                      </div>

                      {/* Provider + Verified Check + 1-Line Title */}
                      <div className="mt-3.5">
                        <div className="flex items-center gap-1.5">
                          <p className="truncate text-sm font-bold tracking-tight text-ink">
                            {cert.provider_name}
                          </p>
                          <span
                            title={
                              cert.status === "ACTIVE"
                                ? lang === "ms"
                                  ? "Rasmi Disahkan"
                                  : "Verified Official"
                                : getStatusLabel(cert.status, lang)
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

                      {/* Prominent Cobalt Perk Headline */}
                      <p className="mt-2.5 line-clamp-2 text-[16px] font-bold leading-snug tracking-tight text-[#020AFD] dark:text-[#7E96FF]">
                        {highlight}
                      </p>

                      {isSaved && (
                        <div className="mt-2.5">
                          <button
                            type="button"
                            data-no-auto-tick="true"
                            onClick={(e) => {
                              e.stopPropagation();
                              cycleClaimStatus(cert.slug);
                            }}
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition cursor-pointer ${
                              claimStatus === "CLAIMED"
                                ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                                : claimStatus === "APPLIED"
                                  ? "border-amber-500/40 bg-amber-500/15 text-amber-700 dark:text-amber-300"
                                  : "border-[#020AFD]/30 bg-[#020AFD]/10 text-[#020AFD] dark:border-[#4F6BFF]/35 dark:bg-[#4F6BFF]/16 dark:text-[#A5B8FF]"
                            }`}
                          >
                            <CheckCircle2 className="h-3 w-3" />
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
                    </div>

                    {/* Dashed Ticket Perforation + Voucher Stub Footer */}
                    <div className="relative border-t border-dashed border-line/90 bg-elevated/30 px-4 py-3">
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -left-2 -top-2 h-4 w-4 rounded-full border border-line bg-canvas"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-2 -top-2 h-4 w-4 rounded-full border border-line bg-canvas"
                      />

                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                          <span className="inline-flex items-center rounded-md border border-line bg-surface/85 px-2 py-0.5 text-[10px] font-medium text-ink-secondary">
                            {getFacultyLabel(facId, lang)}
                          </span>

                          {windowBadge.match && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-amber-100/95 px-2 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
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
                          <span>
                            {lang === "ms" ? "Lihat Sijil" : "View Cert"}
                          </span>
                          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                        </span>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}
        </section>

        <CommunityUpdateBanner
          route="/certs"
          lang={lang}
          onOpenModal={(mode) => setReportModal({ target: null, mode })}
        />

        {/* Footer */}
        <footer className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6 text-[11px] text-ink-muted">
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            <span>
              SiswaMY ·{" "}
              {lang === "ms"
                ? "Direktori sijil & kemahiran pelajar Malaysia"
                : "Verified student certifications directory for Malaysia"}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/benefits" className="hover:text-ink">
              {lang === "ms" ? "Bantuan & Peta Koridor" : "Student Benefits & Map"}
            </Link>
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
          </div>
        </footer>
      </main>

      <SpotlightSearchModal
        open={spotlightOpen}
        onClose={() => setSpotlightOpen(false)}
        benefits={certs}
        lang={lang}
        onSelectBenefit={(b) => setSelectedBenefit(b)}
      />

      <BenefitDetailDrawer
        benefit={selectedBenefit}
        profile={BROAD_STUDENT_PROFILE}
        lang={lang}
        isSaved={selectedBenefit ? savedSet.has(selectedBenefit.slug) : false}
        onToggleSave={toggleSlug}
        onClose={() => setSelectedBenefit(null)}
        onReport={(b) => {
          setSelectedBenefit(null);
          setReportModal({
            mode: "OUTDATED",
            target: {
              id: b.id,
              slug: b.slug,
              title_en: b.title_en,
              title_ms: b.title_ms,
              official_url: b.official_url,
            },
          });
        }}
      />

      <PortalReturnToast
        route="/certs"
        lang={lang}
        onFlagUpdate={(visit) =>
          setReportModal({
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

      {reportModal && (
        <ReportBenefitModal
          benefit={reportModal.target}
          sourceRoute="/certs"
          initialMode={reportModal.mode}
          lang={lang}
          onClose={() => setReportModal(null)}
        />
      )}

      {loading && certs.length > 0 && (
        <div className="fixed bottom-5 right-4 z-30 inline-flex items-center gap-2 rounded-full border border-line bg-surface/95 px-3 py-1.5 text-xs font-medium text-ink shadow-lg backdrop-blur-xs">
          <Loader2 className="h-3.5 w-3.5 animate-spin text-[#020AFD] dark:text-[#7E96FF]" />
          <span>{lang === "ms" ? "Memuatkan..." : "Loading certs..."}</span>
        </div>
      )}
    </div>
  );
}
