"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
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
    const isEdgeCanvas = splitPane && !isFull;

    return (
      <div
        className={`relative overflow-hidden bg-[#F7F6F2] dark:bg-[#0E110C] ${
          isFull
            ? "flex h-full min-h-[62vh] w-full flex-1 flex-col justify-center rounded-xl border border-line/80 px-3 pt-12 pb-36 sm:pb-14"
            : isEdgeCanvas
              ? "flex h-full w-full flex-1 flex-col justify-start px-3 pt-14 pb-52"
              : "mt-3.5 flex-1 rounded-xl border border-line/80 px-2 pt-8 pb-11"
        }`}
      >
        {/* Subtle Cartographic Paper Dot & Topographic Texture */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-60 dark:opacity-30"
          style={{
            backgroundImage:
              "radial-gradient(rgba(115, 115, 114, 0.16) 1px, transparent 1px)",
            backgroundSize: "18px 18px",
          }}
        />

        {/* Top-Left Floating Map Controls */}
        <div className="absolute left-3 top-3 z-10 flex max-w-[calc(100%-4.5rem)] flex-wrap items-center gap-1.5">
          {isEdgeCanvas ? (
            <>
              <button
                type="button"
                onClick={() =>
                  setSelectTarget((prev) =>
                    prev === "home" ? "campus" : "home"
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface/92 px-3 py-1 text-[11px] font-semibold text-ink shadow-xs backdrop-blur-md transition hover:border-line-strong cursor-pointer"
              >
                <span
                  className={`h-2 w-2 shrink-0 rounded-full ${
                    selectTarget === "home" ? "bg-[#020AFD] dark:bg-[#4F6BFF]" : "bg-[#424E2D] dark:bg-[#8B915C]"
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

              <button
                type="button"
                onClick={onSwapStates}
                className="inline-flex items-center gap-1 rounded-full border border-line bg-surface/92 px-2.5 py-1 text-[11px] font-semibold text-ink-secondary shadow-xs backdrop-blur-md transition hover:border-[#020AFD]/40 hover:text-ink cursor-pointer"
              >
                <ArrowLeftRight className="h-3 w-3" />
                <span>{lang === "ms" ? "Tukar" : "Swap"}</span>
              </button>

              {isInterRegion && (
                <span className="inline-flex items-center gap-1 rounded-full border border-[#020AFD]/25 bg-[#020AFD]/8 px-2.5 py-1 text-[11px] font-semibold text-[#020AFD] backdrop-blur-md dark:border-[#4F6BFF]/35 dark:bg-[#4F6BFF]/18 dark:text-[#A5B8FF]">
                  <Plane className="h-3 w-3" />
                  <span>FlySiswa</span>
                </span>
              )}
            </>
          ) : (
            <div
              className={`pointer-events-none flex items-center gap-1.5 rounded-full border border-line/90 bg-surface/92 px-3 py-1 font-semibold text-ink shadow-xs backdrop-blur-md ${
                isFull ? "text-xs" : "text-[10px]"
              }`}
            >
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#020AFD] dark:bg-[#4F6BFF]" />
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
          )}
        </div>

        {/* Right Floating Map Controls */}
        <div className="absolute right-3 top-3 z-10 flex flex-col gap-1.5">
          {!isFull && (
            <button
              type="button"
              onClick={() => setExpanded(true)}
              title={lang === "ms" ? "Buka Peta Penuh" : "Expand Full Map"}
              aria-label="Expand full map"
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-line bg-surface/92 text-ink shadow-2xs backdrop-blur-xs transition hover:border-[#020AFD]/50 hover:text-[#020AFD] dark:hover:text-[#7E96FF] cursor-pointer"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={handleZoomIn}
            aria-label="Zoom in map"
            className={`flex items-center justify-center rounded-lg border border-line bg-surface/92 text-ink-secondary shadow-2xs backdrop-blur-xs transition hover:border-line-strong hover:text-ink cursor-pointer ${
              isFull ? "h-8 w-8" : "h-7 w-7"
            }`}
          >
            <Plus className={isFull ? "h-4 w-4" : "h-3.5 w-3.5"} />
          </button>
          <button
            type="button"
            onClick={handleZoomOut}
            aria-label="Zoom out map"
            className={`flex items-center justify-center rounded-lg border border-line bg-surface/92 text-ink-secondary shadow-2xs backdrop-blur-xs transition hover:border-line-strong hover:text-ink cursor-pointer ${
              isFull ? "h-8 w-8" : "h-7 w-7"
            }`}
          >
            <Minus className={isFull ? "h-4 w-4" : "h-3.5 w-3.5"} />
          </button>
          <button
            type="button"
            onClick={handleCycleRegion}
            title={lang === "ms" ? "Tukar fokus peta" : "Cycle map region focus"}
            aria-label="Cycle map region"
            className={`flex items-center justify-center rounded-lg border border-line bg-surface/92 text-ink-secondary shadow-2xs backdrop-blur-xs transition hover:border-line-strong hover:text-ink cursor-pointer ${
              isFull ? "h-8 w-8" : "h-7 w-7"
            }`}
          >
            <LocateFixed className={isFull ? "h-4 w-4" : "h-3.5 w-3.5"} />
          </button>
        </div>

        {/* Hover State Badge */}
        {hoveredState && (
          <div
            className={`pointer-events-none absolute top-3 z-10 rounded-full border border-line bg-surface/95 px-2.5 py-1 font-semibold text-ink shadow-xs backdrop-blur-xs ${
              isFull ? "right-14 text-xs" : "right-12 text-[11px]"
            }`}
          >
            {getStateLabel(hoveredState)} ({hoveredState})
          </div>
        )}

        {/* 16-State Interactive Cartographic Vector Map */}
        <svg
          viewBox={MAP_VIEWBOX[zoomMode]}
          className={`relative z-[1] my-auto w-full select-none transition-all duration-300 ${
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
              <stop offset="0%" stopColor="#020AFD" />
              <stop offset="55%" stopColor="#2563EB" />
              <stop offset="100%" stopColor="#4F6BFF" />
            </linearGradient>
            <filter
              id={`${idPrefix}-cobaltGlow`}
              x="-40%"
              y="-40%"
              width="180%"
              height="180%"
            >
              <feDropShadow
                dx="0"
                dy="0"
                stdDeviation="3.5"
                floodColor="#020AFD"
                floodOpacity="0.35"
              />
            </filter>
            <filter
              id={`${idPrefix}-arcGlow`}
              x="-30%"
              y="-30%"
              width="160%"
              height="160%"
            >
              <feGaussianBlur stdDeviation="2.4" result="blur" />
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
            className="pointer-events-none fill-[#A8A498] text-[8.5px] italic tracking-widest dark:fill-[#4B5046]"
          >
            South China Sea
          </text>

          {/* Warm Stone Neighboring Landmasses (Thailand, Sumatra, Kalimantan, Brunei, SG) */}
          <g className="pointer-events-none">
            {NEIGHBOR_LAND_PATHS.map((d, idx) => (
              <path
                key={`nbr-${idx}`}
                d={d}
                className="fill-[#EAE6DC] stroke-[#D7D2C5] dark:fill-[#171B14] dark:stroke-[#262B21]"
                strokeWidth="0.7"
                strokeLinejoin="round"
              />
            ))}
          </g>

          {/* Base Malaysian States (Clean Cartographic Stone-White + Cobalt Active) */}
          {MALAYSIA_STATE_GEOMETRIES.filter((g) => !g.isEnclave).map((geo) => {
            const isHome = geo.code === homeState;
            const isCampus = geo.code === campusState;
            const isHovered = geo.code === hoveredState;

            const fillClass = isHome
              ? "fill-[#020AFD]/14 stroke-[#020AFD] dark:fill-[#4F6BFF]/24 dark:stroke-[#7E96FF]"
              : isCampus
                ? "fill-[#2563EB]/16 stroke-[#2563EB] dark:fill-[#6C8CFF]/26 dark:stroke-[#9DB2FF]"
                : isHovered
                  ? "fill-[#E5DFD0] stroke-[#737372] dark:fill-[#262C21] dark:stroke-[#8B915C]"
                  : "fill-[#FBFBF8] stroke-[#C9C4B6] dark:fill-[#1D221A] dark:stroke-[#343B2E]";

            return (
              <path
                key={geo.code}
                d={geo.path}
                onClick={() => handleStateClick(geo.code)}
                onMouseEnter={() => setHoveredState(geo.code)}
                onMouseLeave={() => setHoveredState(null)}
                filter={
                  isHome || isCampus
                    ? `url(#${idPrefix}-cobaltGlow)`
                    : undefined
                }
                strokeWidth={isHome || isCampus ? 1.6 : isHovered ? 1.3 : 0.95}
                strokeLinejoin="round"
                className={`cursor-pointer transition-colors duration-200 ${fillClass}`}
              />
            );
          })}

          {/* Enclave / Island Federal Territories */}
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
                    highlighted ? `url(#${idPrefix}-cobaltGlow)` : undefined
                  }
                  className={
                    isHome || isCampus
                      ? "fill-[#020AFD] stroke-white dark:fill-[#4F6BFF] dark:stroke-[#0E110C]"
                      : isHovered
                        ? "fill-[#424E2D] stroke-white dark:fill-[#8B915C] dark:stroke-[#0E110C]"
                        : "fill-[#D6D2C7] stroke-[#737372] dark:fill-[#383F32] dark:stroke-[#8B915C]"
                  }
                  strokeWidth={1.3}
                />
              </g>
            );
          })}

          {/* Subtle Ambient FlySiswa Flight Path when route is intra-peninsular */}
          {!isInterRegion && zoomMode === "all" && (
            <g opacity="0.55">
              <path
                d={flySiswaPath}
                fill="none"
                className="animate-flight-dash stroke-[#8B915C] dark:stroke-[#8B915C]/70"
                strokeWidth="1.25"
                strokeDasharray="4 5"
                strokeLinecap="round"
              />
              <text
                x={flyMidX}
                y={flyMidY + 13}
                textAnchor="middle"
                className="pointer-events-none fill-[#737372] font-mono text-[8px] font-semibold dark:fill-[#9A9A96]"
              >
                ✈ FlySiswa
              </text>
            </g>
          )}

          {/* Active Electric Cobalt Route Arc */}
          {sameState ? (
            <motion.circle
              key={`pulse-${homeState}`}
              cx={homeGeo.labelX}
              cy={homeGeo.labelY}
              r={15}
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
                strokeWidth={isFull || isEdgeCanvas ? 3.2 : 2.6}
                strokeLinecap="round"
                opacity="0.32"
                filter={`url(#${idPrefix}-arcGlow)`}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              />
              <path
                d={arcPath}
                fill="none"
                stroke={`url(#${idPrefix}-corridorGrad)`}
                strokeWidth={isFull || isEdgeCanvas ? 2.5 : 2.1}
                strokeLinecap="round"
              />
              <path
                d={arcPath}
                fill="none"
                stroke="#FFFFFF"
                strokeOpacity="0.65"
                strokeWidth="1.2"
                strokeDasharray="6 14"
                strokeLinecap="round"
                className="animate-corridor-flow"
              />
            </g>
          )}

          {/* Electric Cobalt Pins + Clean Callout Labels for Home & Campus */}
          {[
            { geo: homeGeo, role: "home" as const },
            ...(!sameState ? [{ geo: campusGeo, role: "campus" as const }] : []),
          ].map(({ geo, role }) => {
            const isHome = role === "home";
            const labelText =
              isFull || isEdgeCanvas
                ? `${getShortStateLabel(geo.code)} (${geo.code}) · ${isHome ? (lang === "ms" ? "Asal" : "Home") : lang === "ms" ? "Kampus" : "Campus"}`
                : geo.code;

            return (
              <g key={`${role}-${geo.code}`} className="pointer-events-none">
                <motion.circle
                  cx={geo.labelX}
                  cy={geo.labelY}
                  r={isFull || isEdgeCanvas ? 10.5 : 9}
                  className="fill-[#020AFD]/22 dark:fill-[#4F6BFF]/30"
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
                  r={isFull || isEdgeCanvas ? 4.6 : 4}
                  className="fill-[#020AFD] stroke-white dark:fill-[#4F6BFF] dark:stroke-[#0E110C]"
                  strokeWidth="1.8"
                />
                <text
                  x={geo.labelX}
                  y={isHome ? geo.labelY - 10 : geo.labelY + 17}
                  textAnchor="middle"
                  className="fill-[#0B0E08] font-sans text-[9.5px] font-bold dark:fill-[#F4F4F2]"
                  style={{ paintOrder: "stroke" }}
                  stroke="var(--bg-surface)"
                  strokeWidth="3.5"
                  strokeLinejoin="round"
                >
                  {labelText}
                </text>
              </g>
            );
          })}

          {/* Subtle Regional Labels in Full & Split-Pane Modes */}
          {(isFull || isEdgeCanvas) &&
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
                  className="pointer-events-none fill-[#737372]/85 font-sans text-[8px] font-semibold dark:fill-[#9A9A96]/75"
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
                    className="fill-[#737372] stroke-white dark:fill-[#9A9A96] dark:stroke-[#0E110C]"
                    strokeWidth="0.9"
                  />
                  <text
                    x={city.align === "right" ? city.x + 5 : city.x - 5}
                    y={city.y + 3}
                    textAnchor={city.align === "right" ? "start" : "end"}
                    className="fill-[#737372] font-sans text-[7.5px] font-medium dark:fill-[#9A9A96]"
                  >
                    {city.name}
                  </text>
                </g>
              ))}
            </g>
          )}
        </svg>

        {/* Docked State Benefit Preview Card (Clear of Bottom Floating Summary in Split-Pane) */}
        <AnimatePresence>
          {activePreviewState && previewBenefit && (
            <motion.div
              key={`${idPrefix}-${activePreviewState}-${previewBenefit.slug}`}
              initial={{ opacity: 0, y: isEdgeCanvas ? -10 : 14, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: isEdgeCanvas ? -8 : 10, scale: 0.98 }}
              transition={{ type: "spring", stiffness: 360, damping: 28 }}
              onClick={() => {
                setExpanded(false);
                onSelectBenefit?.(previewBenefit);
              }}
              className={`group absolute z-20 cursor-pointer overflow-hidden rounded-2xl border border-line-strong bg-surface/96 shadow-xl backdrop-blur-md ${
                isFull
                  ? "inset-x-3 bottom-14 p-4 sm:inset-x-auto sm:left-4 sm:bottom-14 sm:w-88"
                  : isEdgeCanvas
                    ? "left-3 right-12 top-13 p-3"
                    : "inset-x-2 bottom-2 p-3"
              }`}
            >
              <AgencyLogoWatermark
                slug={previewBenefit.slug}
                className={
                  isFull
                    ? "-bottom-4 -right-4 h-28 w-28 sm:h-30 sm:w-30"
                    : "-bottom-4 -right-4 h-20 w-20"
                }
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
                    className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-line bg-surface/85 text-ink-muted hover:text-ink cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>

                <div className="mt-2 flex items-end justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-[#020AFD] dark:text-[#7E96FF]">
                      {localizeValueHighlight(previewBenefit, lang)}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-1">
                      <span className="inline-flex items-center gap-1 rounded-md bg-[#424E2D]/12 px-1.5 py-0.5 text-[9px] font-semibold text-[#424E2D] dark:bg-[#8B915C]/20 dark:text-[#CFD5A2]">
                        <ShieldCheck className="h-2.5 w-2.5" />
                        <span>
                          {lang === "ms" ? "Rasmi Disahkan" : "Verified Official"}
                        </span>
                      </span>
                      <span className="inline-flex items-center rounded-md border border-[#CFC2A4]/50 bg-[#CFC2A4]/25 px-1.5 py-0.5 text-[9px] font-medium text-[#4A4331] dark:text-[#E5DBC4]">
                        {getShortStateLabel(activePreviewState)}
                      </span>
                    </div>
                  </div>

                  <span className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-line bg-surface/90 px-2.5 py-1 text-[10px] font-semibold text-ink shadow-2xs transition group-hover:border-[#0B0E08] group-hover:bg-[#0B0E08] group-hover:text-white">
                    <span>{lang === "ms" ? "Lihat" : "View"}</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bottom Floating Corridor Controls (Hidden in Split-Pane since they sit cleanly at Top-Left) */}
        {!isEdgeCanvas && (
          <div className="absolute inset-x-2.5 bottom-2.5 z-10 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {isInterRegion && (
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#020AFD]/25 bg-surface/92 px-2.5 py-1 text-[11px] font-semibold text-[#020AFD] shadow-xs backdrop-blur-xs dark:text-[#A5B8FF]">
                  <Plane className="h-3 w-3" />
                  <span>{lang === "ms" ? "FlySiswa" : "FlySiswa Route"}</span>
                </span>
              )}
              <button
                type="button"
                onClick={() =>
                  setSelectTarget((prev) =>
                    prev === "home" ? "campus" : "home"
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface/92 px-2.5 py-1 text-[11px] font-semibold text-ink-secondary shadow-xs backdrop-blur-xs transition hover:border-line-strong hover:text-ink cursor-pointer"
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    selectTarget === "home" ? "bg-[#020AFD]" : "bg-[#424E2D]"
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
              className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface/92 px-2.5 py-1 text-[11px] font-semibold text-ink shadow-xs backdrop-blur-xs transition hover:border-[#020AFD]/40 hover:text-[#020AFD] dark:hover:text-[#7E96FF] cursor-pointer"
            >
              <span>{lang === "ms" ? "Tukar Laluan" : "Swap Route"}</span>
              <ArrowLeftRight className="h-3 w-3" />
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <>
      {splitPane ? (
        <div className="flex h-full w-full flex-col">
          {renderMapCanvas(false)}
        </div>
      ) : (
        <div className="flex h-full flex-col justify-between rounded-2xl border border-line bg-surface p-5 shadow-xs">
          {/* Header (Mobile / Standalone Card) */}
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
                      ? "bg-[#020AFD]/12 text-[#020AFD] ring-1 ring-[#020AFD]/30 dark:text-[#A5B8FF]"
                      : "text-[#020AFD] hover:bg-elevated dark:text-[#7E96FF]"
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
                      ? "bg-[#424E2D]/14 text-[#424E2D] ring-1 ring-[#424E2D]/30 dark:text-[#CFD5A2]"
                      : "text-[#424E2D] hover:bg-elevated dark:text-[#CFD5A2]"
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
      )}

      {/* Full-Screen Spacious Corridor Map Modal (Portaled to body to prevent sticky overlap) */}
      {expanded &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[80] flex items-center justify-center p-2 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label="Full Malaysia Corridor Map"
          >
            <div
              onClick={() => setExpanded(false)}
              className="fixed inset-0 bg-[#0B0E08]/65 backdrop-blur-sm"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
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
          </div>,
          document.body
        )}
    </>
  );
}
