"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeftRight,
  ArrowUpRight,
  LocateFixed,
  Maximize2,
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
  EAST_MALAYSIA_SET,
  MALAYSIA_CITY_PINS,
  MALAYSIA_STATE_GEOMETRIES,
  MAP_VIEWBOX,
  NEIGHBOR_LAND_PATHS,
  STATE_GEOMETRY_MAP,
  type MapZoomMode,
} from "@/lib/benefits/malaysiaMapPaths";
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
  splitPane?: boolean;
}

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

const CALLOUT_STATES: MalaysianState[] = ["PNG", "PRK", "JHR", "SWK", "SBH"];

function getStateLabel(code: MalaysianState): string {
  return STATE_OPTIONS.find((s) => s.code === code)?.label ?? code;
}

function getShortStateLabel(code: MalaysianState): string {
  const full = getStateLabel(code);
  return full
    .replace("WP Kuala Lumpur", "KL")
    .replace("WP Putrajaya", "Putrajaya")
    .replace("WP Labuan", "Labuan")
    .replace("Negeri Sembilan", "N. Sembilan")
    .replace("Pulau Pinang", "Penang");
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
  splitPane = false,
}: MalaysiaCorridorMapProps) {
  const [selectTarget, setSelectTarget] = useState<"home" | "campus">("campus");
  const [hoveredState, setHoveredState] = useState<MalaysianState | null>(null);
  const [zoomMode, setZoomMode] = useState<MapZoomMode>("all");
  const [previewState, setPreviewState] = useState<MalaysianState | null>(null);
  const [expanded, setExpanded] = useState(false);

  const { home_state: homeState, campus_state: campusState } = profile;
  const homeGeo = STATE_GEOMETRY_MAP[homeState];
  const campusGeo = STATE_GEOMETRY_MAP[campusState];
  const sameState = homeState === campusState;

  const isInterRegion =
    EAST_MALAYSIA_SET.has(homeState) !== EAST_MALAYSIA_SET.has(campusState);

  const dx = campusGeo.labelX - homeGeo.labelX;
  const dy = campusGeo.labelY - homeGeo.labelY;
  const dist = Math.hypot(dx, dy);
  const midX = (homeGeo.labelX + campusGeo.labelX) / 2;
  const midY =
    Math.min(homeGeo.labelY, campusGeo.labelY) -
    Math.min(64, Math.max(24, dist * 0.28));
  const arcPath = `M ${homeGeo.labelX} ${homeGeo.labelY} Q ${midX} ${midY} ${campusGeo.labelX} ${campusGeo.labelY}`;

  // Ambient dotted FlySiswa arc preview when active route is intra-peninsular
  const flyOrigin = campusGeo;
  const flyDest = STATE_GEOMETRY_MAP.SWK;
  const flyMidX = (flyOrigin.labelX + flyDest.labelX) / 2;
  const flyMidY = Math.min(flyOrigin.labelY, flyDest.labelY) - 36;
  const flySiswaPath = `M ${flyOrigin.labelX} ${flyOrigin.labelY} Q ${flyMidX} ${flyMidY} ${flyDest.labelX} ${flyDest.labelY}`;

  const activePreviewState = previewState ?? (expanded ? homeState : null);

  const previewBenefit = useMemo(() => {
    if (!activePreviewState || !benefits.length) return null;
    return pickBenefitForState(benefits, activePreviewState);
  }, [benefits, activePreviewState]);

  useEffect(() => {
    if (!expanded) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setExpanded(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [expanded]);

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
      return EAST_MALAYSIA_SET.has(campusState) && EAST_MALAYSIA_SET.has(homeState)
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

  function renderMapCanvas(isFull: boolean) {
    const idPrefix = isFull ? "full" : "mini";

    return (
      <div
        className={`relative overflow-hidden rounded-xl border border-line/80 bg-[#eaf1f9] dark:bg-[#07101f] ${
          isFull
            ? "flex h-full min-h-[62vh] w-full flex-1 flex-col justify-center px-3 pt-12 pb-36 sm:pb-14"
            : splitPane
              ? "flex flex-1 flex-col justify-start px-3 pt-4 pb-44"
            : "mt-3.5 flex-1 px-2 pt-8 pb-11"
        }`}
      >
        {/* Soft Ambient Corridor Lighting */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-85 dark:opacity-100"
          style={{
            backgroundImage:
              "radial-gradient(22rem 14rem at 22% 42%, rgba(16,185,129,0.14), transparent 70%), radial-gradient(22rem 14rem at 74% 55%, rgba(59,130,246,0.14), transparent 70%)",
          }}
        />

        {/* Top-Left Floating Status Pill */}
        <div
          className={`pointer-events-none absolute left-2.5 top-2.5 z-10 flex max-w-[calc(100%-5.5rem)] items-center gap-1.5 rounded-full border border-line/90 bg-surface/92 px-3 py-1 font-semibold text-ink shadow-xs backdrop-blur-md ${
            isFull ? "text-xs" : "text-[10px]"
          }`}
        >
          <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
          <span className="truncate">
            {isFull
              ? `${lang === "ms" ? "Aktif" : "Active"}: ${getShortStateLabel(homeState)} (${lang === "ms" ? "Asal" : "Home"}) ⇄ ${getShortStateLabel(campusState)} (${lang === "ms" ? "Kampus" : "Campus"})`
              : `${homeState} ⇄ ${campusState}`}
            {benefits.length > 0 && (
              <span className="text-ink-muted">
                {" "}
                · {benefits.length} {lang === "ms" ? "Skim" : "Schemes"}
              </span>
            )}
          </span>
        </div>

        {/* Right Floating Map Controls */}
        <div className="absolute right-2.5 top-2.5 z-10 flex flex-col gap-1">
          {!isFull && (
            <button
              type="button"
              onClick={() => setExpanded(true)}
              title={lang === "ms" ? "Buka Peta Penuh" : "Expand Full Map"}
              aria-label="Expand full map"
              className="flex h-6 w-6 items-center justify-center rounded-md border border-line bg-surface/92 text-ink shadow-2xs backdrop-blur-xs transition hover:border-indigo-500/50 hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer"
            >
              <Maximize2 className="h-3 w-3" />
            </button>
          )}
          <button
            type="button"
            onClick={handleZoomIn}
            aria-label="Zoom in map"
            className={`flex items-center justify-center rounded-md border border-line bg-surface/92 text-ink-secondary shadow-2xs backdrop-blur-xs transition hover:border-line-strong hover:text-ink cursor-pointer ${
              isFull ? "h-8 w-8" : "h-6 w-6"
            }`}
          >
            <Plus className={isFull ? "h-4 w-4" : "h-3 w-3"} />
          </button>
          <button
            type="button"
            onClick={handleZoomOut}
            aria-label="Zoom out map"
            className={`flex items-center justify-center rounded-md border border-line bg-surface/92 text-ink-secondary shadow-2xs backdrop-blur-xs transition hover:border-line-strong hover:text-ink cursor-pointer ${
              isFull ? "h-8 w-8" : "h-6 w-6"
            }`}
          >
            <Minus className={isFull ? "h-4 w-4" : "h-3 w-3"} />
          </button>
          <button
            type="button"
            onClick={handleCycleRegion}
            title={lang === "ms" ? "Tukar fokus peta" : "Cycle map region focus"}
            aria-label="Cycle map region"
            className={`flex items-center justify-center rounded-md border border-line bg-surface/92 text-ink-secondary shadow-2xs backdrop-blur-xs transition hover:border-line-strong hover:text-ink cursor-pointer ${
              isFull ? "h-8 w-8" : "h-6 w-6"
            }`}
          >
            <LocateFixed className={isFull ? "h-4 w-4" : "h-3 w-3"} />
          </button>
        </div>

        {/* Hover State Badge */}
        {hoveredState && (
          <div
            className={`pointer-events-none absolute top-2.5 z-10 rounded-full border border-line bg-surface/95 px-2.5 py-0.5 font-semibold text-ink shadow-xs backdrop-blur-xs ${
              isFull ? "right-13 text-xs" : "right-10 text-[10px]"
            }`}
          >
            {getStateLabel(hoveredState)} ({hoveredState})
          </div>
        )}

        {/* 16-State Interactive Vector Map */}
        <svg
          viewBox={MAP_VIEWBOX[zoomMode]}
          className={`relative z-[1] w-full select-none transition-all duration-300 ${
            isFull ? "mx-auto max-h-[64vh] h-auto" : "h-auto"
          }`}
          role="img"
          aria-label={`Malaysia 16-state corridor map from ${homeState} to ${campusState}`}
        >
          <defs>
            <linearGradient
              id={`${idPrefix}-corridorGrad`}
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="50%" stopColor="#06b6d4" />
              <stop offset="100%" stopColor="#3b82f6" />
            </linearGradient>
            <filter
              id={`${idPrefix}-emeraldGlow`}
              x="-40%"
              y="-40%"
              width="180%"
              height="180%"
            >
              <feDropShadow
                dx="0"
                dy="0"
                stdDeviation="4.5"
                floodColor="#10b981"
                floodOpacity="0.6"
              />
            </filter>
            <filter
              id={`${idPrefix}-blueGlow`}
              x="-40%"
              y="-40%"
              width="180%"
              height="180%"
            >
              <feDropShadow
                dx="0"
                dy="0"
                stdDeviation="4.5"
                floodColor="#3b82f6"
                floodOpacity="0.6"
              />
            </filter>
            <filter
              id={`${idPrefix}-arcGlow`}
              x="-30%"
              y="-30%"
              width="160%"
              height="160%"
            >
              <feGaussianBlur stdDeviation="2.6" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Subtle Sea Label */}
          <text
            x="275"
            y="88"
            textAnchor="middle"
            className="pointer-events-none fill-slate-400/70 text-[9px] italic tracking-wider dark:fill-slate-500/70"
          >
            South China Sea
          </text>

          {/* Subtle Neighboring Landmasses (Thailand, Sumatra, Kalimantan, Brunei, SG) */}
          <g className="pointer-events-none">
            {NEIGHBOR_LAND_PATHS.map((d, idx) => (
              <path
                key={`nbr-${idx}`}
                d={d}
                className="fill-slate-200/55 stroke-slate-300/60 dark:fill-slate-900/55 dark:stroke-slate-800/70"
                strokeWidth="0.7"
                strokeLinejoin="round"
              />
            ))}
          </g>

          {/* Render Base States First (non-enclaves) */}
          {MALAYSIA_STATE_GEOMETRIES.filter((g) => !g.isEnclave).map((geo) => {
            const isHome = geo.code === homeState;
            const isCampus = geo.code === campusState;
            const isHovered = geo.code === hoveredState;

            const fillClass = isHome
              ? "fill-emerald-400/60 stroke-emerald-600 dark:fill-emerald-500/45 dark:stroke-emerald-300"
              : isCampus
                ? "fill-blue-400/60 stroke-blue-600 dark:fill-blue-500/45 dark:stroke-blue-300"
                : isHovered
                  ? "fill-indigo-100 stroke-indigo-400 dark:fill-slate-700/90 dark:stroke-indigo-400"
                  : "fill-white/95 stroke-slate-300/90 dark:fill-[#15233a] dark:stroke-slate-700/80";

            return (
              <path
                key={geo.code}
                d={geo.path}
                onClick={() => handleStateClick(geo.code)}
                onMouseEnter={() => setHoveredState(geo.code)}
                onMouseLeave={() => setHoveredState(null)}
                filter={
                  isHome
                    ? `url(#${idPrefix}-emeraldGlow)`
                    : isCampus
                      ? `url(#${idPrefix}-blueGlow)`
                      : undefined
                }
                strokeWidth={isHome || isCampus ? 1.8 : isHovered ? 1.4 : 1.05}
                strokeLinejoin="round"
                className={`cursor-pointer transition-colors duration-200 ${fillClass}`}
              />
            );
          })}

          {/* Render Enclave / Island Federal Territories Above Base States */}
          {MALAYSIA_STATE_GEOMETRIES.filter((g) => g.isEnclave).map((geo) => {
            const isHome = geo.code === homeState;
            const isCampus = geo.code === campusState;
            const isHovered = geo.code === hoveredState;
            const highlighted = isHome || isCampus;

            return (
              <g
                key={geo.code}
                onClick={() => handleStateClick(geo.code)}
                onMouseEnter={() => setHoveredState(geo.code)}
                onMouseLeave={() => setHoveredState(null)}
                className="cursor-pointer"
              >
                <circle
                  cx={geo.labelX}
                  cy={geo.labelY}
                  r={10}
                  fill="transparent"
                />
                <circle
                  cx={geo.labelX}
                  cy={geo.labelY}
                  r={
                    highlighted
                      ? (geo.enclaveRadius ?? 4.5) + 1.2
                      : geo.enclaveRadius ?? 4.2
                  }
                  filter={
                    isHome
                      ? `url(#${idPrefix}-emeraldGlow)`
                      : isCampus
                        ? `url(#${idPrefix}-blueGlow)`
                        : undefined
                  }
                  className={
                    isHome
                      ? "fill-emerald-500 stroke-white dark:stroke-slate-950"
                      : isCampus
                        ? "fill-blue-500 stroke-white dark:stroke-slate-950"
                        : isHovered
                          ? "fill-indigo-500 stroke-white dark:stroke-slate-950"
                          : "fill-slate-300 stroke-slate-500 dark:fill-slate-600 dark:stroke-slate-400"
                  }
                  strokeWidth={1.3}
                />
              </g>
            );
          })}

          {/* Ambient FlySiswa Flight Path when route is intra-peninsular */}
          {!isInterRegion && zoomMode === "all" && (
            <g opacity="0.72">
              <path
                d={flySiswaPath}
                fill="none"
                className="animate-flight-dash stroke-sky-500/70 dark:stroke-sky-400/60"
                strokeWidth="1.45"
                strokeDasharray="4 5"
                strokeLinecap="round"
              />
              <text
                x={flyMidX}
                y={flyMidY + 14}
                textAnchor="middle"
                className="pointer-events-none fill-slate-600 font-mono text-[8.5px] font-semibold dark:fill-slate-300"
              >
                ✈ FlySiswa
              </text>
            </g>
          )}

          {/* Active Corridor Glow + Traveling Pulse */}
          {sameState ? (
            <motion.circle
              key={`pulse-${homeState}`}
              cx={homeGeo.labelX}
              cy={homeGeo.labelY}
              r={16}
              fill="none"
              stroke={`url(#${idPrefix}-corridorGrad)`}
              strokeWidth="2.4"
              initial={{ scale: 0.5, opacity: 0.9 }}
              animate={{ scale: 1.55, opacity: 0 }}
              transition={{ duration: 2.1, repeat: Infinity, ease: "easeOut" }}
            />
          ) : (
            <g className="pointer-events-none">
              <motion.path
                key={`arc-base-${homeState}-${campusState}`}
                d={arcPath}
                fill="none"
                stroke={`url(#${idPrefix}-corridorGrad)`}
                strokeWidth={isFull ? 3.2 : 2.8}
                strokeLinecap="round"
                opacity="0.35"
                filter={`url(#${idPrefix}-arcGlow)`}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              />
              <path
                d={arcPath}
                fill="none"
                stroke={`url(#${idPrefix}-corridorGrad)`}
                strokeWidth={isFull ? 2.6 : 2.3}
                strokeDasharray="10 12"
                strokeLinecap="round"
                className="animate-corridor-flow"
              />
            </g>
          )}

          {/* Breathing Node Rings + Labels for Home & Campus */}
          {[
            { geo: homeGeo, role: "home" as const },
            ...(!sameState ? [{ geo: campusGeo, role: "campus" as const }] : []),
          ].map(({ geo, role }) => {
            const isHome = role === "home";
            return (
              <g key={`${role}-${geo.code}`} className="pointer-events-none">
                <motion.circle
                  cx={geo.labelX}
                  cy={geo.labelY}
                  r={isFull ? 11 : 9.5}
                  className={isHome ? "fill-emerald-500/25" : "fill-blue-500/25"}
                  animate={{ scale: [0.9, 1.35, 0.9], opacity: [0.7, 0.2, 0.7] }}
                  transition={{
                    duration: 2.5,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: isHome ? 0 : 0.75,
                  }}
                />
                <circle
                  cx={geo.labelX}
                  cy={geo.labelY}
                  r={isFull ? 4.8 : 4.2}
                  className={
                    isHome
                      ? "fill-emerald-500 stroke-white dark:stroke-slate-950"
                      : "fill-blue-500 stroke-white dark:stroke-slate-950"
                  }
                  strokeWidth="1.8"
                />
                <text
                  x={geo.labelX}
                  y={geo.labelY - 10}
                  textAnchor="middle"
                  className="fill-slate-900 font-mono text-[10px] font-bold dark:fill-white"
                  style={{ paintOrder: "stroke" }}
                  stroke="var(--bg-surface)"
                  strokeWidth="3"
                  strokeLinejoin="round"
                >
                  {isFull
                    ? `${getShortStateLabel(geo.code)} (${isHome ? (lang === "ms" ? "Asal" : "Home") : (lang === "ms" ? "Kampus" : "Campus")})`
                    : geo.code}
                </text>
              </g>
            );
          })}

          {/* Subtle Regional Labels in Full Map Mode */}
          {isFull &&
            CALLOUT_STATES.filter(
              (code) => code !== homeState && code !== campusState
            ).map((code) => {
              const g = STATE_GEOMETRY_MAP[code];
              return (
                <text
                  key={`lbl-${code}`}
                  x={g.labelX}
                  y={g.labelY + 3}
                  textAnchor="middle"
                  className="pointer-events-none fill-slate-600/85 font-sans text-[8.5px] font-semibold dark:fill-slate-300/80"
                >
                  {getShortStateLabel(code)}
                </text>
              );
            })}
          {/* Key Malaysian City Pins in Full Map View */}
          {isFull && (
            <g className="pointer-events-none">
              {MALAYSIA_CITY_PINS.map((city) => (
                <g key={city.name}>
                  <circle
                    cx={city.x}
                    cy={city.y}
                    r={2.1}
                    className="fill-slate-500 stroke-white dark:fill-slate-300 dark:stroke-slate-950"
                    strokeWidth="0.9"
                  />
                  <text
                    x={city.align === "right" ? city.x + 5 : city.x - 5}
                    y={city.y + 3}
                    textAnchor={city.align === "right" ? "start" : "end"}
                    className="fill-slate-500 font-sans text-[7.5px] font-medium dark:fill-slate-400"
                  >
                    {city.name}
                  </text>
                </g>
              ))}
            </g>
          )}
        </svg>

        {/* Docked Frosted State Benefit Preview Card */}
        <AnimatePresence>
          {activePreviewState && previewBenefit && (
            <motion.div
              key={`${idPrefix}-${activePreviewState}-${previewBenefit.slug}`}
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ type: "spring", stiffness: 360, damping: 28 }}
              onClick={() => {
                setExpanded(false);
                onSelectBenefit?.(previewBenefit);
              }}
              className={`group absolute z-20 cursor-pointer overflow-hidden rounded-2xl border border-line-strong bg-surface/94 shadow-xl backdrop-blur-md dark:bg-surface/92 ${
                isFull
                  ? "inset-x-3 bottom-14 p-4 sm:inset-x-auto sm:left-4 sm:bottom-14 sm:w-88"
                  : "inset-x-2 bottom-2 p-3"
              }`}
            >
              <AgencyLogoWatermark
                slug={previewBenefit.slug}
                className={
                  isFull
                    ? "-bottom-4 -right-4 h-28 w-28 sm:h-30 sm:w-30"
                    : "-bottom-4 -right-4 h-24 w-24 sm:h-24 sm:w-24"
                }
              />
              <div className="relative z-10">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p
                      className={`truncate font-bold text-ink ${
                        isFull ? "text-xs" : "text-[11px]"
                      }`}
                    >
                      {previewBenefit.provider_name}
                    </p>
                    <p
                      className={`truncate text-ink-muted ${
                        isFull ? "mt-0.5 text-[11px]" : "text-[10px]"
                      }`}
                    >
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
                    className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-line bg-surface/85 text-ink-muted hover:text-ink cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>

                <div className="mt-2 flex items-end justify-between gap-2">
                  <div className="min-w-0">
                    <p
                      className={`truncate font-bold text-ink ${
                        isFull ? "text-sm" : "text-xs"
                      }`}
                    >
                      {localizeValueHighlight(previewBenefit, lang)}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1">
                      <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/12 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-700 dark:text-emerald-300">
                        <ShieldCheck className="h-2.5 w-2.5" />
                        <span>
                          {lang === "ms" ? "Rasmi Disahkan" : "Verified Official"}
                        </span>
                      </span>
                      <span className="inline-flex items-center rounded-md border border-line bg-elevated/80 px-1.5 py-0.5 text-[9px] font-medium text-ink-secondary">
                        {getShortStateLabel(activePreviewState)}
                      </span>
                    </div>
                  </div>

                  <span className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-line bg-surface/90 px-2.5 py-1.5 text-[10px] font-semibold text-ink shadow-2xs backdrop-blur-xs transition group-hover:border-indigo-500/40 group-hover:bg-indigo-600 group-hover:text-white">
                    <span>{lang === "ms" ? "Lihat" : "View"}</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bottom Floating Corridor Controls */}
        <div className="absolute inset-x-2.5 bottom-2.5 z-10 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {isInterRegion && (
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/30 bg-surface/92 px-2.5 py-1 text-[11px] font-semibold text-sky-700 shadow-xs backdrop-blur-xs dark:text-sky-300">
                <Plane className="h-3 w-3" />
                <span>{lang === "ms" ? "FlySiswa" : "FlySiswa Route"}</span>
              </span>
            )}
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
                    ? "Klik: Asal"
                    : "Click: Home"
                  : lang === "ms"
                    ? "Klik: Kampus"
                    : "Click: Campus"}
              </span>
            </button>
          </div>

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
    );
  }

  return (
    <>
      <div className={splitPane ? "flex h-full flex-col p-4 bg-transparent" : "flex h-full flex-col justify-between rounded-2xl border border-line bg-surface p-5 shadow-xs"}>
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

        {renderMapCanvas(false)}
      </div>

      {/* Full-Screen Spacious Corridor Map Modal */}
      <AnimatePresence>
        {expanded && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label="Full Malaysia Corridor Map"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setExpanded(false)}
              className="fixed inset-0 bg-slate-950/65 backdrop-blur-sm"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ type: "spring", stiffness: 360, damping: 30 }}
              className="relative z-10 flex h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-line-strong bg-surface p-3.5 shadow-2xl sm:p-5"
            >
              <div className="mb-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="truncate text-sm font-bold text-ink sm:text-base">
                    {lang === "ms"
                      ? "Peta Koridor Manfaat SiswaMY"
                      : "SiswaMY Benefits Corridor Map"}
                  </h2>
                  <p className="truncate text-xs text-ink-muted">
                    {lang === "ms"
                      ? "Klik mana-mana daripada 16 negeri untuk kemas kini laluan & pratonton skim"
                      : "Click any of the 16 states to update your corridor & preview eligible aid"}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setExpanded(false)}
                  aria-label="Close full map"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line bg-elevated/80 text-ink-secondary transition hover:border-line-strong hover:text-ink cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {renderMapCanvas(true)}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
