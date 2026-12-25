"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeftRight,
  ArrowUpRight,
  LocateFixed,
  Minus,
  Plane,
  Plus,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { AgencyLogoWatermark } from "@/components/AgencyLogo";
import {
  getEducationLabel,
  getInstitutionLabel,
  localizeValueHighlight,
} from "@/lib/benefits/i18n";
import {
  STATE_OPTIONS,
  type MalaysianState,
  type MatchedBenefit,
  type StudentProfile,
} from "@/lib/benefits/types";

interface MalaysiaCorridorMapProps {
  profile: StudentProfile;
  onChangeHome: (state: MalaysianState) => void;
  onChangeCampus: (state: MalaysianState) => void;
  onSwapStates: () => void;
  onOpenProfile: () => void;
  lang: "en" | "ms";
  benefits?: MatchedBenefit[];
  onSelectBenefit?: (benefit: MatchedBenefit) => void;
}

const EAST_MALAYSIA = new Set<MalaysianState>(["SBH", "SWK", "WPLB"]);

const STATE_COORDS: Record<MalaysianState, { x: number; y: number }> = {
  PLS: { x: 56, y: 30 },
  KDH: { x: 74, y: 48 },
  PNG: { x: 60, y: 68 },
  PRK: { x: 90, y: 96 },
  KTN: { x: 128, y: 56 },
  TRG: { x: 158, y: 86 },
  PHG: { x: 148, y: 132 },
  SGR: { x: 102, y: 140 },
  WPKL: { x: 115, y: 145 },
  WPPJ: { x: 115, y: 158 },
  NSN: { x: 130, y: 168 },
  MLK: { x: 138, y: 184 },
  JHR: { x: 176, y: 196 },
  SWK: { x: 422, y: 166 },
  WPLB: { x: 506, y: 98 },
  SBH: { x: 560, y: 78 },
};

const STATE_KEYWORDS: Record<MalaysianState, string[]> = {
  PLS: ["perlis", "maips"],
  KDH: ["kedah", "zakat kedah"],
  PNG: ["penang", "pulau pinang", "zakat pulau pinang"],
  PRK: ["perak", "maipk"],
  KTN: ["kelantan", "maik", "yakin"],
  TRG: ["terengganu", "maidam", "yt"],
  PHG: ["pahang", "muip", "yayasan pahang"],
  SGR: ["selangor", "lzs", "rapid", "myrapid", "smart selangor", "ipr"],
  WPKL: ["kuala lumpur", "maiwp", "rapid", "myrapid", "wilayah"],
  WPPJ: ["putrajaya", "maiwp", "wilayah"],
  NSN: ["negeri sembilan", "mains"],
  MLK: ["melaka", "maim", "tapem"],
  JHR: ["johor", "ypj", "mainj"],
  SWK: ["sarawak", "yayasan sarawak", "flysiswa", "kenyalang"],
  WPLB: ["labuan", "maiwp", "flysiswa"],
  SBH: ["sabah", "budi", "bkns", "flysiswa", "sentosa"],
};

type ZoomMode = "all" | "peninsular" | "borneo";

const VIEWBOX_BY_ZOOM: Record<ZoomMode, string> = {
  all: "0 0 640 232",
  peninsular: "26 8 214 216",
  borneo: "316 20 314 198",
};

function getStateLabel(code: MalaysianState): string {
  return STATE_OPTIONS.find((s) => s.code === code)?.label ?? code;
}

function pickBenefitForState(
  benefits: MatchedBenefit[],
  code: MalaysianState
): MatchedBenefit | null {
  if (!benefits.length) return null;
  const keywords = STATE_KEYWORDS[code] ?? [getStateLabel(code).toLowerCase()];

  const direct = benefits.find((b) => {
    const blob = `${b.slug} ${b.provider_name} ${b.title_en} ${b.summary_en}`.toLowerCase();
    return keywords.some((kw) => blob.includes(kw));
  });
  return direct ?? benefits[0];
}

export default function MalaysiaCorridorMap({
  profile,
  onChangeHome,
  onChangeCampus,
  onSwapStates,
  onOpenProfile,
  lang,
  benefits = [],
  onSelectBenefit,
}: MalaysiaCorridorMapProps) {
  const [selectTarget, setSelectTarget] = useState<"home" | "campus">("campus");
  const [hoveredState, setHoveredState] = useState<MalaysianState | null>(null);
  const [zoomMode, setZoomMode] = useState<ZoomMode>("all");
  const [previewState, setPreviewState] = useState<MalaysianState | null>(null);

  const { home_state: homeState, campus_state: campusState } = profile;
  const homePos = STATE_COORDS[homeState];
  const campusPos = STATE_COORDS[campusState];
  const sameState = homeState === campusState;

  const isInterRegion =
    EAST_MALAYSIA.has(homeState) !== EAST_MALAYSIA.has(campusState);

  const dx = campusPos.x - homePos.x;
  const dy = campusPos.y - homePos.y;
  const dist = Math.hypot(dx, dy);
  const midX = (homePos.x + campusPos.x) / 2;
  const midY =
    Math.min(homePos.y, campusPos.y) - Math.min(68, Math.max(24, dist * 0.28));
  const arcPath = `M ${homePos.x} ${homePos.y} Q ${midX} ${midY} ${campusPos.x} ${campusPos.y}`;

  // Ambient dotted FlySiswa route preview when active route is intra-peninsular
  const flySiswaOrigin = STATE_COORDS[campusState];
  const flySiswaDest = STATE_COORDS.SWK;
  const flyMidX = (flySiswaOrigin.x + flySiswaDest.x) / 2;
  const flyMidY = Math.min(flySiswaOrigin.y, flySiswaDest.y) - 34;
  const flySiswaPath = `M ${flySiswaOrigin.x} ${flySiswaOrigin.y} Q ${flyMidX} ${flyMidY} ${flySiswaDest.x} ${flySiswaDest.y}`;

  const previewBenefit = useMemo(() => {
    if (!previewState || !benefits.length) return null;
    return pickBenefitForState(benefits, previewState);
  }, [benefits, previewState]);

  function handleStateClick(code: MalaysianState) {
    if (selectTarget === "home") {
      onChangeHome(code);
    } else {
      onChangeCampus(code);
    }
    if (benefits.length > 0) {
      setPreviewState(code);
    }
  }

  function handleZoomIn() {
    setZoomMode((prev) => {
      if (prev !== "all") return prev;
      return EAST_MALAYSIA.has(campusState) && EAST_MALAYSIA.has(homeState)
        ? "borneo"
        : "peninsular";
    });
  }

  function handleZoomOut() {
    setZoomMode("all");
  }

  function handleCycleRegion() {
    setZoomMode((prev) =>
      prev === "all" ? "peninsular" : prev === "peninsular" ? "borneo" : "all"
    );
  }

  const shortEdu = getEducationLabel(profile.education_level, lang).split(" ")[0];
  const shortInst = getInstitutionLabel(profile.institution_type, lang).split(" ")[0];

  return (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-line bg-surface p-5 shadow-xs">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1 text-sm font-bold tracking-tight text-ink sm:text-[15px]">
            <span>{lang === "ms" ? "Asal:" : "Home:"}</span>
            <button
              type="button"
              onClick={() => setSelectTarget("home")}
              title={
                lang === "ms"
                  ? "Klik untuk ubah negeri asal"
                  : "Click to set home state on map"
              }
              className={`rounded-md px-1.5 py-0.5 transition cursor-pointer ${
                selectTarget === "home"
                  ? "bg-emerald-500/14 text-emerald-700 ring-1 ring-emerald-500/30 dark:text-emerald-300"
                  : "text-emerald-600 hover:bg-elevated dark:text-emerald-400"
              }`}
            >
              {homeState}
            </button>
            <span className="px-0.5 text-ink-muted">⇄</span>
            <span>{lang === "ms" ? "Kampus:" : "Campus:"}</span>
            <button
              type="button"
              onClick={() => setSelectTarget("campus")}
              title={
                lang === "ms"
                  ? "Klik untuk ubah negeri kampus"
                  : "Click to set campus state on map"
              }
              className={`rounded-md px-1.5 py-0.5 transition cursor-pointer ${
                selectTarget === "campus"
                  ? "bg-blue-500/14 text-blue-700 ring-1 ring-blue-500/30 dark:text-blue-300"
                  : "text-blue-600 hover:bg-elevated dark:text-blue-400"
              }`}
            >
              {campusState}
            </button>
          </div>
          <p className="mt-1 truncate text-xs text-ink-muted">
            {shortEdu} · {shortInst} · {profile.income_tier} ·{" "}
            {getStateLabel(homeState)} {lang === "ms" ? "ke" : "to"}{" "}
            {getStateLabel(campusState)}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenProfile}
          title={lang === "ms" ? "Ubah profil penuh" : "Edit full profile"}
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line bg-elevated/70 text-ink-secondary transition hover:border-line-strong hover:text-ink cursor-pointer"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Minimalist Corridor Vector Map */}
      <div className="relative mt-3.5 flex-1 overflow-hidden rounded-xl border border-line/80 bg-[#edf3fa] px-2 pt-8 pb-11 dark:bg-[#08101e]">
        {/* Subtle Ambient Radial Mesh */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-75 dark:opacity-100"
          style={{
            backgroundImage:
              "radial-gradient(14rem 10rem at 24% 48%, rgba(16,185,129,0.12), transparent 70%), radial-gradient(14rem 10rem at 76% 52%, rgba(59,130,246,0.12), transparent 70%)",
          }}
        />

        {/* Floating Top-Left Active Corridor Status Pill */}
        <div className="pointer-events-none absolute left-2.5 top-2 z-10 flex max-w-[calc(100%-3.5rem)] items-center gap-1.5 rounded-full border border-line/80 bg-surface/90 px-2.5 py-0.5 text-[10px] font-semibold text-ink shadow-2xs backdrop-blur-xs">
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
          <span className="truncate">
            {homeState} ⇄ {campusState}
            {benefits.length > 0 && (
              <span className="text-ink-muted">
                {" "}
                · {benefits.length} {lang === "ms" ? "Skim" : "Schemes"}
              </span>
            )}
          </span>
        </div>

        {/* Floating Right Zoom / Focus Controls */}
        <div className="absolute right-2 top-2 z-10 flex flex-col gap-1">
          <button
            type="button"
            onClick={handleZoomIn}
            aria-label="Zoom in map"
            className="flex h-6 w-6 items-center justify-center rounded-md border border-line bg-surface/90 text-ink-secondary shadow-2xs backdrop-blur-xs transition hover:border-line-strong hover:text-ink cursor-pointer"
          >
            <Plus className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={handleZoomOut}
            aria-label="Zoom out map"
            className="flex h-6 w-6 items-center justify-center rounded-md border border-line bg-surface/90 text-ink-secondary shadow-2xs backdrop-blur-xs transition hover:border-line-strong hover:text-ink cursor-pointer"
          >
            <Minus className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={handleCycleRegion}
            title={lang === "ms" ? "Tukar fokus peta" : "Cycle map region focus"}
            aria-label="Cycle map region"
            className="flex h-6 w-6 items-center justify-center rounded-md border border-line bg-surface/90 text-ink-secondary shadow-2xs backdrop-blur-xs transition hover:border-line-strong hover:text-ink cursor-pointer"
          >
            <LocateFixed className="h-3 w-3" />
          </button>
        </div>

        {/* Hover Tooltip */}
        {hoveredState && (
          <div className="pointer-events-none absolute right-10 top-2 z-10 rounded-full border border-line bg-surface/95 px-2.5 py-0.5 text-[10px] font-semibold text-ink shadow-xs backdrop-blur-xs">
            {getStateLabel(hoveredState)} ({hoveredState})
          </div>
        )}

        <svg
          viewBox={VIEWBOX_BY_ZOOM[zoomMode]}
          className="relative z-[1] h-auto w-full select-none transition-all duration-300"
          role="img"
          aria-label={`Malaysia map showing ${homeState} to ${campusState}`}
        >
          <defs>
            <linearGradient id="corridorGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="50%" stopColor="#06b6d4" />
              <stop offset="100%" stopColor="#3b82f6" />
            </linearGradient>
            <filter id="arcGlow" x="-25%" y="-25%" width="150%" height="150%">
              <feGaussianBlur stdDeviation="2.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Subtle Sea Caption */}
          <text
            x="296"
            y="84"
            textAnchor="middle"
            className="pointer-events-none fill-slate-400/65 text-[8.5px] italic tracking-wider dark:fill-slate-500/60"
          >
            South China Sea
          </text>

          {/* Peninsular Malaysia */}
          <path
            d="M 48 22 L 72 24 L 96 36 L 128 36 L 146 48 L 168 78 L 178 118 L 182 152 L 204 188 L 194 214 L 166 214 L 142 194 L 118 176 L 94 152 L 82 126 L 66 96 L 54 72 L 50 44 Z"
            className="fill-white/95 stroke-slate-300/90 dark:fill-[#152238] dark:stroke-slate-700/85"
            strokeWidth="1.35"
            strokeLinejoin="round"
          />

          {/* Subtle Internal Region Hairlines (Peninsular) */}
          <path
            d="M 96 36 L 104 94 L 148 112 M 104 94 L 82 126 M 102 140 L 146 154 L 182 152"
            fill="none"
            className="stroke-slate-200/80 dark:stroke-slate-700/45"
            strokeWidth="0.8"
          />

          {/* Sabah & Sarawak */}
          <path
            d="M 332 184 L 368 182 L 398 164 L 444 148 L 484 118 L 516 96 L 542 62 L 566 40 L 584 48 L 612 76 L 606 96 L 588 112 L 570 116 L 538 118 L 516 144 L 478 166 L 442 186 L 396 198 L 352 204 Z"
            className="fill-white/95 stroke-slate-300/90 dark:fill-[#152238] dark:stroke-slate-700/85"
            strokeWidth="1.35"
            strokeLinejoin="round"
          />

          {/* Subtle Internal Region Hairline (Sabah/Sarawak) */}
          <path
            d="M 508 104 L 538 118"
            fill="none"
            className="stroke-slate-200/80 dark:stroke-slate-700/45"
            strokeWidth="0.8"
          />

          {/* Ambient FlySiswa Flight Path Preview (when route is within Peninsular) */}
          {!isInterRegion && zoomMode === "all" && (
            <g opacity="0.65">
              <path
                d={flySiswaPath}
                fill="none"
                className="animate-flight-dash stroke-sky-500/65 dark:stroke-sky-400/55"
                strokeWidth="1.35"
                strokeDasharray="4 5"
                strokeLinecap="round"
              />
              <text
                x={flyMidX}
                y={flyMidY + 12}
                textAnchor="middle"
                className="pointer-events-none fill-slate-500 font-mono text-[8px] font-semibold dark:fill-slate-400"
              >
                ✈ FlySiswa
              </text>
            </g>
          )}

          {/* Active Corridor Glow + Flowing Pulse */}
          {sameState ? (
            <motion.circle
              key={`pulse-${homeState}`}
              cx={homePos.x}
              cy={homePos.y}
              r={15}
              fill="none"
              stroke="url(#corridorGrad)"
              strokeWidth="2.2"
              initial={{ scale: 0.5, opacity: 0.85 }}
              animate={{ scale: 1.55, opacity: 0 }}
              transition={{ duration: 2.1, repeat: Infinity, ease: "easeOut" }}
            />
          ) : (
            <g>
              {/* Soft base arc */}
              <motion.path
                key={`arc-base-${homeState}-${campusState}`}
                d={arcPath}
                fill="none"
                stroke="url(#corridorGrad)"
                strokeWidth="2.6"
                strokeLinecap="round"
                opacity="0.32"
                filter="url(#arcGlow)"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              />
              {/* Animated traveling pulse dash */}
              <path
                d={arcPath}
                fill="none"
                stroke="url(#corridorGrad)"
                strokeWidth="2.3"
                strokeDasharray="10 12"
                strokeLinecap="round"
                className="animate-corridor-flow"
              />
            </g>
          )}

          {/* State Nodes */}
          {STATE_OPTIONS.map((state) => {
            const pos = STATE_COORDS[state.code];
            const isHome = state.code === homeState;
            const isCampus = state.code === campusState;
            const isHovered = state.code === hoveredState;
            const highlighted = isHome || isCampus;

            return (
              <g
                key={state.code}
                onClick={() => handleStateClick(state.code)}
                onMouseEnter={() => setHoveredState(state.code)}
                onMouseLeave={() => setHoveredState(null)}
                className="cursor-pointer"
              >
                <circle cx={pos.x} cy={pos.y} r={11} fill="transparent" />

                {/* Breathing aura on Home (Emerald) & Campus (Blue) */}
                {highlighted && (
                  <motion.circle
                    cx={pos.x}
                    cy={pos.y}
                    r={10}
                    className={isHome ? "fill-emerald-500/25" : "fill-blue-500/25"}
                    animate={{ scale: [0.9, 1.35, 0.9], opacity: [0.65, 0.2, 0.65] }}
                    transition={{
                      duration: 2.6,
                      repeat: Infinity,
                      ease: "easeInOut",
                      delay: isCampus ? 0.8 : 0,
                    }}
                  />
                )}

                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={highlighted ? 5.2 : isHovered ? 4.3 : 2.7}
                  className={
                    isHome
                      ? "fill-emerald-500 stroke-white dark:stroke-slate-950"
                      : isCampus
                        ? "fill-blue-500 stroke-white dark:stroke-slate-950"
                        : isHovered
                          ? "fill-indigo-500"
                          : "fill-slate-400/75 dark:fill-slate-500"
                  }
                  strokeWidth={highlighted ? 2 : 0}
                />

                {(highlighted || isHovered) && (
                  <text
                    x={pos.x}
                    y={pos.y - 11}
                    textAnchor="middle"
                    className="pointer-events-none fill-slate-800 font-mono text-[10px] font-bold dark:fill-slate-100"
                  >
                    {state.code}
                  </text>
                )}
              </g>
            );
          })}
        </svg>

        {/* Slide-Up Frosted State Benefit Preview Card */}
        <AnimatePresence>
          {previewState && previewBenefit && (
            <motion.div
              key={`${previewState}-${previewBenefit.slug}`}
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ type: "spring", stiffness: 360, damping: 28 }}
              onClick={() => onSelectBenefit?.(previewBenefit)}
              className="group absolute inset-x-2 bottom-2 z-20 cursor-pointer overflow-hidden rounded-xl border border-line-strong bg-surface/92 p-3 shadow-lg backdrop-blur-md dark:bg-surface/90"
            >
              <AgencyLogoWatermark
                slug={previewBenefit.slug}
                className="-bottom-4 -right-4 h-24 w-24 sm:h-24 sm:w-24"
              />
              <div className="relative z-10">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-[11px] font-bold text-ink">
                      {previewBenefit.provider_name}
                    </p>
                    <p className="truncate text-[10px] text-ink-muted">
                      {lang === "ms"
                        ? previewBenefit.title_ms
                        : previewBenefit.title_en}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setPreviewState(null);
                    }}
                    aria-label="Close state preview"
                    className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-line bg-surface/80 text-ink-muted hover:text-ink cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>

                <div className="mt-1.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-ink">
                      {localizeValueHighlight(previewBenefit, lang)}
                    </p>
                    <span className="mt-1 inline-flex items-center gap-1 rounded-md bg-emerald-500/12 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-700 dark:text-emerald-300">
                      <ShieldCheck className="h-2.5 w-2.5" />
                      <span>
                        {getStateLabel(previewState)}
                      </span>
                    </span>
                  </div>

                  <span className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-line bg-surface/85 px-2.5 py-1 text-[10px] font-semibold text-ink shadow-2xs backdrop-blur-xs transition group-hover:border-indigo-500/40 group-hover:bg-indigo-600 group-hover:text-white">
                    <span>{lang === "ms" ? "Lihat" : "View"}</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Floating Bottom Overlay Controls */}
        <div className="absolute inset-x-2.5 bottom-2.5 z-10 flex items-center justify-between gap-2">
          {isInterRegion ? (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/30 bg-surface/92 px-2.5 py-1 text-[11px] font-semibold text-sky-700 shadow-xs backdrop-blur-xs dark:text-sky-300">
              <Plane className="h-3 w-3" />
              <span>{lang === "ms" ? "Laluan FlySiswa" : "FlySiswa Route"}</span>
            </span>
          ) : (
            <button
              type="button"
              onClick={() =>
                setSelectTarget((prev) => (prev === "home" ? "campus" : "home"))
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface/92 px-2.5 py-1 text-[11px] font-semibold text-ink-secondary shadow-xs backdrop-blur-xs transition hover:border-line-strong hover:text-ink cursor-pointer"
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  selectTarget === "home" ? "bg-emerald-500" : "bg-blue-500"
                }`}
              />
              <span>
                {selectTarget === "home"
                  ? lang === "ms"
                    ? "Klik Peta: Asal"
                    : "Map Click: Home"
                  : lang === "ms"
                    ? "Klik Peta: Kampus"
                    : "Map Click: Campus"}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={onSwapStates}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface/92 px-2.5 py-1 text-[11px] font-semibold text-ink shadow-xs backdrop-blur-xs transition hover:border-indigo-500/40 hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer"
          >
            <span>{lang === "ms" ? "Tukar Laluan" : "Swap Route"}</span>
            <ArrowLeftRight className="h-3 w-3" />
          </button>
        </div>
      </div>
    </div>
  );
}
