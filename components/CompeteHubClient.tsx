"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  BadgeCheck,
  Bookmark,
  Calendar,
  CheckCircle2,
  Cpu,
  ExternalLink,
  Flag,
  Share2,
  Globe,
  GraduationCap,
  MapPin,
  Rocket,
  Search,
  Send,
  Sparkles,
  Trophy,
  Users,
  X,
} from "lucide-react";
import SoundToggle from "@/components/SoundToggle";
import { ThemeToggle } from "@/components/ThemeProvider";
import CommunityUpdateBanner from "@/components/CommunityUpdateBanner";
import PortalReturnToast from "@/components/PortalReturnToast";
import ReportBenefitModal, { type ReportTargetItem } from "@/components/ReportBenefitModal";
import WorkspaceNavSwitcher from "@/components/WorkspaceNavSwitcher";
import { recordPortalVisit } from "@/lib/ui/portalVisit";
import {
  COMPETITIONS_DATA,
  type CompetitionFormat,
  type CompetitionItem,
  type CompetitionTrack,
} from "@/lib/compete/competitions";
import { playUiSound } from "@/lib/ui/sound";

const LANG_STORAGE_KEY = "siswamy_lang_v1";
const SAVED_COMP_KEY = "siswamy_saved_competitions_v1";

type TrackFilter = "ALL" | CompetitionTrack;
type FormatFilter = "ALL" | CompetitionFormat;

const TRACK_OPTIONS: Array<{
  id: TrackFilter;
  en: string;
  ms: string;
}> = [
  { id: "ALL", en: "All Tracks", ms: "Semua Trek" },
  { id: "TECH_AI", en: "Tech & AI", ms: "Tech & AI" },
  { id: "FINANCE_BIZ", en: "Finance & Business", ms: "Kewangan & Bisnes" },
  { id: "ENGINEERING", en: "Engineering", ms: "Kejuruteraan" },
  { id: "MULTI_FACULTY", en: "Multi-Faculty", ms: "Pelbagai Fakulti" },
];

function getTrackLabel(track: CompetitionTrack, lang: "en" | "ms"): string {
  const found = TRACK_OPTIONS.find((t) => t.id === track);
  if (!found) return track;
  return lang === "ms" ? found.ms : found.en;
}

function getFormatLabel(format: CompetitionFormat, lang: "en" | "ms"): string {
  if (format === "ONLINE") return lang === "ms" ? "Dalam Talian" : "Online";
  if (format === "HYBRID") return lang === "ms" ? "Hibrid" : "Hybrid";
  return lang === "ms" ? "Fizikal" : "Physical";
}

function CenteredOrganizerWatermark({
  item,
  featured = false,
}: {
  item: CompetitionItem;
  featured?: boolean;
}) {
  const sizeClass = featured
    ? "h-24 w-28 sm:h-28 sm:w-36"
    : "h-14 w-24 sm:h-16 sm:w-28";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
    >
      <div
        className={`flex items-center justify-center transition duration-300 ${
          featured
            ? "opacity-[0.16] group-hover:scale-105 group-hover:opacity-[0.26] dark:opacity-[0.22] dark:group-hover:opacity-[0.32]"
            : "opacity-[0.14] group-hover:scale-105 group-hover:opacity-[0.24] dark:opacity-[0.18] dark:group-hover:opacity-[0.28]"
        }`}
      >
        {item.logo_src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.logo_src}
            alt=""
            className={`${sizeClass} object-contain ${
              item.logo_dark_invert
                ? "dark:invert dark:hue-rotate-180 dark:brightness-110"
                : ""
            }`}
          />
        ) : item.emblem_key === "nasa" ? (
          <svg viewBox="0 0 120 120" className="h-20 w-20" fill="none">
            <circle cx="60" cy="60" r="46" fill="#0B3D91" />
            <ellipse
              cx="60"
              cy="60"
              rx="52"
              ry="16"
              transform="rotate(-24 60 60)"
              stroke="#FC3D21"
              strokeWidth="4.5"
            />
            <text
              x="60"
              y="66"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="20"
              fontWeight="800"
              letterSpacing="2"
            >
              NASA
            </text>
          </svg>
        ) : item.emblem_key === "usm" ? (
          <svg viewBox="0 0 120 120" className="h-20 w-20" fill="none">
            <path
              d="M60 12L100 28V62C100 86 82 103 60 110C38 103 20 86 20 62V28L60 12Z"
              fill="#4C1D95"
              stroke="#F59E0B"
              strokeWidth="4"
            />
            <text
              x="60"
              y="60"
              textAnchor="middle"
              fill="#FDE68A"
              fontSize="20"
              fontWeight="800"
            >
              USM
            </text>
            <text
              x="60"
              y="78"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="10"
              fontWeight="700"
              letterSpacing="1.5"
            >
              V HACK
            </text>
          </svg>
        ) : item.emblem_key === "um" ? (
          <svg viewBox="0 0 120 120" className="h-20 w-20" fill="none">
            <rect
              x="16"
              y="16"
              width="88"
              height="88"
              rx="22"
              fill="#1E3A8A"
              stroke="#FACC15"
              strokeWidth="4"
            />
            <text
              x="60"
              y="64"
              textAnchor="middle"
              fill="#FACC15"
              fontSize="26"
              fontWeight="900"
              letterSpacing="1"
            >
              UM
            </text>
            <text
              x="60"
              y="82"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="9"
              fontWeight="700"
              letterSpacing="1.4"
            >
              HACKATHON
            </text>
          </svg>
        ) : item.emblem_key === "dyson" ? (
          <svg viewBox="0 0 140 80" className="h-16 w-28" fill="none">
            <rect
              x="8"
              y="14"
              width="124"
              height="52"
              rx="14"
              fill="#18181B"
              stroke="#4F6BFF"
              strokeWidth="3"
            />
            <text
              x="70"
              y="47"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="22"
              fontWeight="800"
              letterSpacing="1.5"
            >
              dyson
            </text>
          </svg>
        ) : (
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#020AFD]/20 text-[#020AFD] dark:bg-[#4F6BFF]/25 dark:text-[#7E96FF]">
            <Trophy className="h-8 w-8" />
          </div>
        )}
      </div>
    </div>
  );
}

export default function CompeteHubClient() {
  const [lang, setLang] = useState<"en" | "ms">("en");
  const [track, setTrack] = useState<TrackFilter>("ALL");
  const [format, setFormat] = useState<FormatFilter>("ALL");
  const [savedOnly, setSavedOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [savedSlugs, setSavedSlugs] = useState<string[]>([]);
  const [selected, setSelected] = useState<CompetitionItem | null>(null);
  const [reportModal, setReportModal] = useState<{
    target: ReportTargetItem | null;
    mode: "OUTDATED" | "MISSING" | "FEEDBACK";
  } | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const savedSet = useMemo(() => new Set(savedSlugs), [savedSlugs]);

  useEffect(() => {
    try {
      const savedLang = localStorage.getItem(LANG_STORAGE_KEY);
      if (savedLang === "ms" || savedLang === "en") setLang(savedLang);
      const rawSaved = localStorage.getItem(SAVED_COMP_KEY);
      if (rawSaved) {
        const parsed = JSON.parse(rawSaved);
        if (Array.isArray(parsed)) setSavedSlugs(parsed);
      }
    } catch {
      // Ignore storage errors
    }

    try {
      const params = new URLSearchParams(window.location.search);
      const itemSlug = params.get("item");
      if (itemSlug) {
        const match = COMPETITIONS_DATA.find((c) => c.slug === itemSlug);
        if (match) setSelected(match);
      }
    } catch {
      // Ignore URL parse errors
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === "Escape") {
        setSelected(null);
      }
    };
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

  function toggleSaved(slug: string) {
    playUiSound("tick");
    setSavedSlugs((prev) => {
      const next = prev.includes(slug)
        ? prev.filter((s) => s !== slug)
        : [...prev, slug];
      try {
        localStorage.setItem(SAVED_COMP_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  }

  const trackCounts = useMemo(() => {
    const counts: Record<TrackFilter, number> = {
      ALL: COMPETITIONS_DATA.length,
      TECH_AI: 0,
      FINANCE_BIZ: 0,
      ENGINEERING: 0,
      MULTI_FACULTY: 0,
    };
    for (const c of COMPETITIONS_DATA) {
      counts[c.track] += 1;
    }
    return counts;
  }, []);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return COMPETITIONS_DATA.filter((item) => {
      if (savedOnly && !savedSet.has(item.slug)) return false;
      if (track !== "ALL" && item.track !== track) return false;
      if (format !== "ALL" && item.format !== format) return false;
      if (q) {
        const hay = `${item.organizer} ${item.title_en} ${item.title_ms} ${item.highlight_en} ${item.summary_en} ${item.cycle_en}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [track, format, savedOnly, savedSet, searchQuery]);

  const featuredItem = useMemo(() => {
    if (savedOnly || searchQuery.trim() || track !== "ALL" || format !== "ALL") {
      return null;
    }
    return filtered.find((i) => i.featured) ?? null;
  }, [filtered, savedOnly, searchQuery, track, format]);

  const rowItems = useMemo(() => {
    if (!featuredItem) return filtered;
    return filtered.filter((i) => i.id !== featuredItem.id);
  }, [filtered, featuredItem]);

  return (
    <div className="flex min-h-[100dvh] flex-col bg-canvas">
      {/* Unified Frosted Top Navbar */}
      <header className="glass-panel sticky top-0 z-30 border-x-0 border-t-0">
        <div className="mx-auto flex w-full max-w-[1280px] items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#020AFD] text-white shadow-xs dark:bg-[#4F6BFF]">
              <GraduationCap className="h-4 w-4" />
            </div>
            <div className="leading-tight">
              <span className="block text-base font-bold tracking-tight text-ink">
                SiswaMY
              </span>
              <span className="hidden text-[10px] font-medium text-ink-muted sm:block">
                {lang === "ms" ? "Hab Pelajar Malaysia" : "Malaysian Student Hub"}
              </span>
            </div>
          </Link>

          <div className="hidden md:flex">
            <WorkspaceNavSwitcher active="compete" lang={lang} />
          </div>

          <div className="flex items-center gap-2">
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
              className="hidden h-8 items-center gap-1.5 rounded-full border border-line bg-surface px-3 text-xs font-medium text-ink-secondary shadow-2xs transition hover:border-[#020AFD]/40 hover:text-ink lg:inline-flex"
            >
              <Send className="h-3.5 w-3.5 text-[#020AFD] dark:text-[#7E96FF]" />
              <span>@siswamy_reminders_bot</span>
            </a>
          </div>
        </div>

        {/* Mobile Workspace Switcher Strip */}
        <div className="flex justify-center border-t border-line/70 px-4 py-2 md:hidden">
          <WorkspaceNavSwitcher active="compete" lang={lang} />
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-[1160px] flex-1 px-4 py-7 sm:px-6 sm:py-9">
        {/* Header Row */}
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
              {lang === "ms"
                ? "Hackathon & Cabaran Kes"
                : "Hackathons & Case Challenges"}
            </h1>
            <p className="mt-1 text-xs text-ink-secondary sm:text-sm">
              {lang === "ms"
                ? "Pertandingan pelajar Malaysia dalam teknologi, kewangan, kejuruteraan & penyelidikan"
                : "Curated Malaysian university competitions across AI, finance, engineering & research"}
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-secondary">
            <span className="h-2 w-2 rounded-full bg-[#020AFD] dark:bg-[#6C8CFF]" />
            <span>
              {COMPETITIONS_DATA.length}{" "}
              {lang === "ms" ? "pertandingan disahkan" : "verified competitions"}
            </span>
          </span>
        </div>

        {/* Search Input */}
        <div className="relative mt-5">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              lang === "ms"
                ? "Cari hackathon, cabaran AI, CFA, USM, NASA..."
                : "Search hackathons, AI challenges, CFA case competitions..."
            }
            className="w-full rounded-2xl border border-line bg-surface py-3 pl-10 pr-16 text-xs text-ink placeholder:text-ink-muted focus:border-[#020AFD] focus:outline-none dark:focus:border-[#4F6BFF] sm:text-sm"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-ink-muted hover:text-ink cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            <kbd className="pointer-events-none absolute right-3.5 top-1/2 hidden -translate-y-1/2 rounded-md border border-line bg-elevated px-1.5 py-0.5 font-mono text-[10px] font-semibold text-ink-muted sm:inline-block">
              ⌘K
            </kbd>
          )}
        </div>

        {/* Track Filter Pills + Format & Saved Controls */}
        <div className="mt-4 flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar lg:flex-wrap lg:overflow-visible lg:pb-0">
            {TRACK_OPTIONS.map((opt) => {
              const active = track === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    playUiSound("tick");
                    setTrack(opt.id);
                  }}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    active
                      ? "bg-[#020AFD] text-white shadow-xs dark:bg-[#4F6BFF]"
                      : "border border-line bg-surface text-ink-secondary hover:border-line-strong hover:text-ink"
                  }`}
                >
                  {lang === "ms" ? opt.ms : opt.en} ({trackCounts[opt.id]})
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <select
              aria-label="Filter by format"
              value={format}
              onChange={(e) => setFormat(e.target.value as FormatFilter)}
              className="rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink-secondary focus:border-[#020AFD] focus:outline-none dark:focus:border-[#4F6BFF] cursor-pointer"
            >
              <option value="ALL">
                {lang === "ms" ? "Format: Semua" : "Format: All"}
              </option>
              <option value="HYBRID">
                {lang === "ms" ? "Format: Hibrid" : "Format: Hybrid"}
              </option>
              <option value="ONLINE">
                {lang === "ms" ? "Format: Dalam Talian" : "Format: Online"}
              </option>
              <option value="PHYSICAL">
                {lang === "ms" ? "Format: Fizikal" : "Format: Physical"}
              </option>
            </select>

            <button
              type="button"
              onClick={() => {
                playUiSound("tick");
                setSavedOnly((v) => !v);
              }}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                savedOnly
                  ? "border-[#020AFD]/50 bg-[#020AFD]/12 text-[#020AFD] dark:border-[#4F6BFF]/60 dark:bg-[#4F6BFF]/22 dark:text-[#A5B8FF]"
                  : "border-line bg-surface text-ink-secondary hover:text-ink"
              }`}
            >
              <Bookmark
                className={`h-3.5 w-3.5 ${savedOnly ? "fill-current" : ""}`}
              />
              <span>
                {lang === "ms" ? "Disimpan" : "Saved"} ({savedSlugs.length})
              </span>
            </button>
          </div>
        </div>

        {/* FEATURED SPOTLIGHT BANNER */}
        {featuredItem && (
          <motion.article
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setSelected(featuredItem)}
            className="group relative mt-6 cursor-pointer overflow-hidden rounded-2xl border border-[#020AFD]/35 bg-surface p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[#020AFD]/70 hover:shadow-md dark:border-[#4F6BFF]/40 dark:hover:border-[#6C8CFF]/80 sm:p-6"
          >
            <CenteredOrganizerWatermark item={featuredItem} featured />

            <div className="relative z-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="min-w-0 max-w-xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/14 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    <span>{lang === "ms" ? "DIBUKA" : "OPEN NOW"}</span>
                  </span>
                  <span className="text-[11px] font-medium text-ink-muted">
                    {lang === "ms"
                      ? featuredItem.cycle_ms
                      : featuredItem.cycle_en}
                  </span>
                </div>

                <div className="mt-3 flex items-center gap-1.5">
                  <p className="text-sm font-bold tracking-tight text-ink">
                    {featuredItem.organizer}
                  </p>
                  <BadgeCheck className="h-4 w-4 shrink-0 fill-[#020AFD]/15 text-[#020AFD] dark:fill-[#4F6BFF]/25 dark:text-[#6C8CFF]" />
                </div>

                <h2 className="mt-0.5 text-xs text-ink-muted sm:text-sm">
                  {lang === "ms" ? featuredItem.title_ms : featuredItem.title_en}
                </h2>

                <p className="mt-2.5 text-xl font-extrabold tracking-tight text-[#020AFD] dark:text-[#7E96FF] sm:text-2xl">
                  {lang === "ms"
                    ? featuredItem.highlight_ms
                    : featuredItem.highlight_en}
                </p>

                <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
                  <span className="rounded-md border border-line bg-elevated/80 px-2 py-0.5 text-[10px] font-semibold text-ink-secondary">
                    {getTrackLabel(featuredItem.track, lang)}
                  </span>
                  <span className="rounded-md border border-line bg-elevated/80 px-2 py-0.5 text-[10px] font-medium text-ink-secondary">
                    {lang === "ms" ? featuredItem.team_ms : featuredItem.team_en},{" "}
                    {getFormatLabel(featuredItem.format, lang)}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 sm:flex-col sm:items-end sm:justify-between sm:self-stretch">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleSaved(featuredItem.slug);
                  }}
                  aria-pressed={savedSet.has(featuredItem.slug)}
                  aria-label="Save competition"
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-xl border transition cursor-pointer ${
                    savedSet.has(featuredItem.slug)
                      ? "border-[#020AFD]/45 bg-[#020AFD]/12 text-[#020AFD] dark:border-[#4F6BFF]/50 dark:bg-[#4F6BFF]/22 dark:text-[#7E96FF]"
                      : "border-line bg-surface/85 text-ink-muted hover:text-ink"
                  }`}
                >
                  <Bookmark
                    className={`h-4 w-4 ${
                      savedSet.has(featuredItem.slug) ? "fill-current" : ""
                    }`}
                  />
                </button>

                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#020AFD] px-4 py-2 text-xs font-bold text-white shadow-xs transition group-hover:bg-[#020AFD]/90 dark:bg-[#4F6BFF] dark:group-hover:bg-[#5E77FF]">
                  <span>
                    {lang === "ms" ? "Lihat Butiran" : "View details"}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                </span>
              </div>
            </div>
          </motion.article>
        )}

        {/* LUMA-STYLE HORIZONTAL EVENT PASS ROWS */}
        {rowItems.length === 0 && !featuredItem ? (
          <div className="mt-8 rounded-2xl border border-line bg-surface px-6 py-12 text-center">
            <Trophy className="mx-auto h-8 w-8 text-ink-muted" />
            <p className="mt-3 text-sm font-bold text-ink">
              {lang === "ms"
                ? "Tiada pertandingan sepadan"
                : "No matching competitions"}
            </p>
            <p className="mt-1 text-xs text-ink-muted">
              {lang === "ms"
                ? "Cuba kosongkan carian atau tukar tapisan trek."
                : "Try clearing your search or switching track filters."}
            </p>
            <button
              type="button"
              onClick={() => {
                setTrack("ALL");
                setFormat("ALL");
                setSavedOnly(false);
                setSearchQuery("");
              }}
              className="mt-4 rounded-full bg-[#020AFD] px-4 py-2 text-xs font-semibold text-white dark:bg-[#4F6BFF] cursor-pointer"
            >
              {lang === "ms" ? "Reset Tapisan" : "Reset Filters"}
            </button>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {rowItems.map((item, idx) => {
              const isSaved = savedSet.has(item.slug);
              const FormatIcon =
                item.format === "ONLINE"
                  ? Globe
                  : item.format === "PHYSICAL"
                    ? MapPin
                    : Calendar;
              return (
                <motion.article
                  key={item.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.2,
                    delay: Math.min(idx * 0.03, 0.24),
                  }}
                  onClick={() => setSelected(item)}
                  className="group relative flex cursor-pointer flex-col gap-3 overflow-hidden rounded-2xl border border-line bg-surface p-4 shadow-2xs transition hover:-translate-y-0.5 hover:border-[#020AFD]/45 hover:shadow-md md:flex-row md:items-center md:gap-5 md:px-5 md:py-4"
                >
                  {/* Centered Full-Color Organizer Watermark */}
                  <CenteredOrganizerWatermark item={item} />

                  {/* Left Fixed-Width Date & Format Column */}
                  <div className="relative z-10 flex shrink-0 items-center justify-between gap-2 md:w-40 md:flex-col md:items-start md:border-r md:border-line/70 md:pr-4">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-ink-secondary">
                      <FormatIcon className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
                      <span>{lang === "ms" ? item.cycle_ms : item.cycle_en}</span>
                    </div>
                    <span className="text-[11px] text-ink-muted">
                      {getFormatLabel(item.format, lang)},{" "}
                      {lang === "ms" ? item.team_ms : item.team_en}
                    </span>
                  </div>

                  {/* Middle Organizer, Title & Cobalt Prize Highlight */}
                  <div className="relative z-10 min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <p className="truncate text-sm font-bold tracking-tight text-ink">
                        {item.organizer}
                      </p>
                      <BadgeCheck className="h-4 w-4 shrink-0 fill-[#020AFD]/15 text-[#020AFD] dark:fill-[#4F6BFF]/25 dark:text-[#6C8CFF]" />
                      {item.status === "OPEN" && (
                        <span className="rounded-md bg-emerald-500/14 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                          {lang === "ms" ? "Dibuka" : "Open"}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-0.5 line-clamp-1 text-xs text-ink-muted">
                      {lang === "ms" ? item.title_ms : item.title_en}
                    </h3>
                    <p className="mt-1.5 text-base font-bold tracking-tight text-[#020AFD] dark:text-[#7E96FF]">
                      {lang === "ms" ? item.highlight_ms : item.highlight_en}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <span className="rounded-md border border-line bg-elevated/75 px-2 py-0.5 text-[10px] font-medium text-ink-secondary backdrop-blur-[2px]">
                        {getTrackLabel(item.track, lang)}
                      </span>
                    </div>
                  </div>

                  {/* Right Bookmark + Sleek Inline Action */}
                  <div className="relative z-10 flex shrink-0 items-center justify-between gap-3 pt-1 md:justify-end md:pt-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleSaved(item.slug);
                      }}
                      aria-pressed={isSaved}
                      aria-label={isSaved ? "Remove bookmark" : "Save competition"}
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-xl border transition cursor-pointer ${
                        isSaved
                          ? "border-[#020AFD]/45 bg-[#020AFD]/12 text-[#020AFD] dark:border-[#4F6BFF]/50 dark:bg-[#4F6BFF]/22 dark:text-[#7E96FF]"
                          : "border-line bg-surface/85 text-ink-muted hover:text-ink"
                      }`}
                    >
                      <Bookmark
                        className={`h-4 w-4 ${isSaved ? "fill-current" : ""}`}
                      />
                    </button>

                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink-secondary transition group-hover:text-[#020AFD] dark:group-hover:text-[#7E96FF]">
                      <span>
                        {lang === "ms" ? "Lihat butiran" : "View details"}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
        <CommunityUpdateBanner
          route="/compete"
          lang={lang}
          onOpenModal={(mode) => setReportModal({ target: null, mode })}
        />
      </main>

      {/* Centered Editorial Detail Modal */}
      <AnimatePresence>
        {selected && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              onClick={() => setSelected(null)}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            />

            <motion.div
              role="dialog"
              aria-modal="true"
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 flex max-h-[86dvh] w-full max-w-xl flex-col overflow-hidden rounded-3xl border border-line-strong bg-surface shadow-2xl"
            >
              {/* Modal Header */}
              <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#020AFD] dark:text-[#7E96FF]">
                    {selected.organizer} / {getTrackLabel(selected.track, lang)}
                  </p>
                  <h2 className="mt-0.5 text-sm font-bold text-ink sm:text-base">
                    {lang === "ms" ? selected.title_ms : selected.title_en}
                  </h2>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => toggleSaved(selected.slug)}
                    aria-label="Bookmark competition"
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition cursor-pointer ${
                      savedSet.has(selected.slug)
                        ? "border-[#020AFD]/45 bg-[#020AFD]/12 text-[#020AFD] dark:border-[#4F6BFF]/50 dark:bg-[#4F6BFF]/20 dark:text-[#7E96FF]"
                        : "border-line bg-elevated/70 text-ink-muted hover:text-ink"
                    }`}
                  >
                    <Bookmark
                      className={`h-4 w-4 ${
                        savedSet.has(selected.slug) ? "fill-current" : ""
                      }`}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelected(null)}
                    aria-label="Close modal"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-line bg-elevated/70 text-ink-muted hover:text-ink cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Modal Body */}
              <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
                <div>
                  <p className="text-2xl font-extrabold tracking-tight text-[#020AFD] dark:text-[#7E96FF]">
                    {lang === "ms"
                      ? selected.highlight_ms
                      : selected.highlight_en}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-ink-secondary sm:text-sm">
                    {lang === "ms" ? selected.summary_ms : selected.summary_en}
                  </p>

                  {/* 1-Line Quick Pills */}
                  <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#020AFD]/25 bg-[#020AFD]/8 px-2.5 py-1 text-[11px] font-semibold text-[#020AFD] dark:border-[#4F6BFF]/35 dark:bg-[#4F6BFF]/16 dark:text-[#A5B8FF]">
                      <Calendar className="h-3 w-3" />
                      <span>
                        {lang === "ms" ? selected.cycle_ms : selected.cycle_en}
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-line bg-elevated/70 px-2.5 py-1 text-[11px] font-medium text-ink-secondary">
                      <Users className="h-3 w-3" />
                      <span>
                        {lang === "ms" ? selected.team_ms : selected.team_en}
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-line bg-elevated/70 px-2.5 py-1 text-[11px] font-medium text-ink-secondary">
                      <Cpu className="h-3 w-3" />
                      <span>{getFormatLabel(selected.format, lang)}</span>
                    </span>
                  </div>
                </div>

                <div className="border-t border-line pt-4">
                  <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.1em] text-ink-muted">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#020AFD] dark:text-[#7E96FF]" />
                    <span>{lang === "ms" ? "KELAYAKAN" : "ELIGIBILITY"}</span>
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                    {lang === "ms"
                      ? selected.eligibility_ms
                      : selected.eligibility_en}
                  </p>
                </div>

                {/* Connected Vertical Stepper */}
                <div className="border-t border-line pt-4">
                  <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.1em] text-ink-muted">
                    <Rocket className="h-3.5 w-3.5 text-[#020AFD] dark:text-[#7E96FF]" />
                    <span>{lang === "ms" ? "CARA MENYERTAI" : "HOW TO JOIN"}</span>
                  </p>
                  <ol className="mt-3 space-y-3">
                    {(lang === "ms" ? selected.steps_ms : selected.steps_en).map(
                      (step, i, arr) => (
                        <li key={i} className="relative flex gap-3">
                          <div className="flex flex-col items-center">
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#020AFD] text-[11px] font-bold text-white dark:bg-[#4F6BFF]">
                              {i + 1}
                            </span>
                            {i < arr.length - 1 && (
                              <span className="mt-1 w-px flex-1 bg-line-strong" />
                            )}
                          </div>
                          <p className="pb-1 text-xs leading-relaxed text-ink-secondary">
                            {step}
                          </p>
                        </li>
                      )
                    )}
                  </ol>
                </div>
              </div>

              {/* Sticky Modal Footer */}
              <div className="flex flex-wrap items-center gap-2 border-t border-line bg-surface/95 px-5 py-4">
                <a
                  href={selected.official_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    recordPortalVisit({
                      slug: selected.slug,
                      title_en: selected.title_en,
                      title_ms: selected.title_ms,
                      provider: selected.organizer,
                      route: "/compete",
                      official_url: selected.official_url,
                    })
                  }
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#020AFD] py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#020AFD]/90 dark:bg-[#4F6BFF] dark:hover:bg-[#5E77FF]"
                >
                  <span>
                    {lang === "ms"
                      ? "Lawati Portal Rasmi"
                      : "Visit Official Portal"}
                  </span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(
                    `${selected.organizer}: ${
                      lang === "ms" ? selected.title_ms : selected.title_en
                    } (${
                      lang === "ms"
                        ? selected.highlight_ms
                        : selected.highlight_en
                    }). Info & portal di SiswaMY: ${
                      typeof window !== "undefined"
                        ? `${window.location.origin}/compete?item=${encodeURIComponent(
                            selected.slug
                          )}`
                        : `/compete?item=${encodeURIComponent(selected.slug)}`
                    }`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => playUiSound("tick")}
                  className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/12 px-3.5 py-2.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-500/20 dark:text-emerald-300"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  <span>WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    const target = selected;
                    setSelected(null);
                    setReportModal({
                      mode: "OUTDATED",
                      target: {
                        slug: target.slug,
                        title_en: target.title_en,
                        title_ms: target.title_ms,
                        official_url: target.official_url,
                      },
                    });
                  }}
                  title={lang === "ms" ? "Lapor info lapuk" : "Flag outdated info"}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line bg-elevated/70 px-3.5 py-2.5 text-xs font-semibold text-ink-secondary transition hover:border-[#020AFD]/45 hover:text-ink cursor-pointer"
                >
                  <Flag className="h-3.5 w-3.5" />
                  <span>{lang === "ms" ? "Lapor" : "Flag"}</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <PortalReturnToast
        route="/compete"
        lang={lang}
        onFlagUpdate={(visit) =>
          setReportModal({
            mode: "OUTDATED",
            target: {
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
          sourceRoute="/compete"
          initialMode={reportModal.mode}
          lang={lang}
          onClose={() => setReportModal(null)}
        />
      )}

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-line bg-surface/80 backdrop-blur-xs">
        <div className="mx-auto flex w-full max-w-[1280px] flex-wrap items-center justify-between gap-2 px-4 py-3 text-[11px] text-ink-muted sm:px-6">
          <span>
            SiswaMY:{" "}
            {lang === "ms"
              ? "Direktori rasmi pertandingan pelajar Malaysia"
              : "Malaysian student competitions directory"}
          </span>
          <div className="flex items-center gap-4">
            <Link href="/benefits" className="hover:text-ink">
              {lang === "ms" ? "Bantuan" : "Benefits"}
            </Link>
            <Link href="/certs" className="hover:text-ink">
              {lang === "ms" ? "Sijil" : "Certs"}
            </Link>
            <Link href="/tools" className="hover:text-ink">
              {lang === "ms" ? "Kalkulator" : "Tools"}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
