"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { ArrowLeftRight, MapPin, Plane } from "lucide-react";
import { STATE_OPTIONS, type MalaysianState } from "@/lib/benefits/types";

interface MalaysiaCorridorMapProps {
  homeState: MalaysianState;
  campusState: MalaysianState;
  onChangeHome: (state: MalaysianState) => void;
  onChangeCampus: (state: MalaysianState) => void;
  onSwapStates: () => void;
  lang: "en" | "ms";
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

function getStateLabel(code: MalaysianState): string {
  return STATE_OPTIONS.find((s) => s.code === code)?.label ?? code;
}

export default function MalaysiaCorridorMap({
  homeState,
  campusState,
  onChangeHome,
  onChangeCampus,
  onSwapStates,
  lang,
}: MalaysiaCorridorMapProps) {
  const [selectTarget, setSelectTarget] = useState<"home" | "campus">("campus");
  const [hoveredState, setHoveredState] = useState<MalaysianState | null>(null);

  const homePos = STATE_COORDS[homeState];
  const campusPos = STATE_COORDS[campusState];
  const sameState = homeState === campusState;

  const isInterRegion =
    EAST_MALAYSIA.has(homeState) !== EAST_MALAYSIA.has(campusState);

  const dx = campusPos.x - homePos.x;
  const dy = campusPos.y - homePos.y;
  const dist = Math.hypot(dx, dy);
  const midX = (homePos.x + campusPos.x) / 2;
  const midY = Math.min(homePos.y, campusPos.y) - Math.min(72, Math.max(24, dist * 0.28));
  const arcPath = `M ${homePos.x} ${homePos.y} Q ${midX} ${midY} ${campusPos.x} ${campusPos.y}`;

  function handleStateClick(code: MalaysianState) {
    if (selectTarget === "home") {
      onChangeHome(code);
    } else {
      onChangeCampus(code);
    }
  }

  return (
    <div className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-line bg-surface p-4 shadow-xs sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
              <MapPin className="h-3 w-3" />
              {lang === "ms" ? "Koridor Negeri" : "State Corridor"}
            </span>
            {isInterRegion && (
              <span className="inline-flex items-center gap-1 rounded-full bg-indigo-500/12 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300">
                <Plane className="h-3 w-3" />
                FlySiswa
              </span>
            )}
          </div>
          <h2 className="mt-1.5 text-sm font-bold tracking-tight text-ink sm:text-base">
            {getStateLabel(homeState)} ({homeState}) → {getStateLabel(campusState)} ({campusState})
          </h2>
        </div>

        <button
          type="button"
          onClick={onSwapStates}
          title={lang === "ms" ? "Tukar negeri asal dan kampus" : "Swap home and campus state"}
          className="inline-flex items-center gap-1.5 rounded-full border border-line bg-elevated/80 px-2.5 py-1 text-xs font-medium text-ink-secondary transition hover:border-line-strong hover:text-ink cursor-pointer"
        >
          <ArrowLeftRight className="h-3.5 w-3.5" />
          <span>{lang === "ms" ? "Tukar" : "Swap"}</span>
        </button>
      </div>

      {/* Interactive SVG Malaysia Map */}
      <div className="relative my-3 overflow-hidden rounded-xl border border-line/80 bg-elevated/55 px-2 py-2 dark:bg-[#090d14]">
        <svg
          viewBox="0 0 640 235"
          className="h-auto w-full select-none"
          role="img"
          aria-label={`Malaysia map showing ${homeState} to ${campusState}`}
        >
          <defs>
            <linearGradient id="corridorGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#6366f1" />
            </linearGradient>
            <filter id="arcGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Subtle dot grid backdrop */}
          <pattern id="mapDots" width="16" height="16" patternUnits="userSpaceOnUse">
            <circle
              cx="2"
              cy="2"
              r="0.8"
              className="fill-slate-400/25 dark:fill-slate-500/20"
            />
          </pattern>
          <rect width="640" height="235" fill="url(#mapDots)" />

          {/* Peninsular Malaysia silhouette */}
          <path
            d="M 48 22 L 72 24 L 96 36 L 128 36 L 146 48 L 168 78 L 178 118 L 182 152 L 204 188 L 194 214 L 166 214 L 142 194 L 118 176 L 94 152 L 82 126 L 66 96 L 54 72 L 50 44 Z"
            className="fill-slate-200/85 stroke-slate-300 dark:fill-slate-800/75 dark:stroke-slate-700"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />

          {/* Sabah & Sarawak silhouette */}
          <path
            d="M 332 184 L 368 182 L 398 164 L 444 148 L 484 118 L 516 96 L 542 62 L 566 40 L 584 48 L 612 76 L 606 96 L 588 112 L 570 116 L 538 118 L 516 144 L 478 166 L 442 186 L 396 198 L 352 204 Z"
            className="fill-slate-200/85 stroke-slate-300 dark:fill-slate-800/75 dark:stroke-slate-700"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />

          {/* Region micro labels */}
          <text
            x="24"
            y="222"
            className="fill-slate-400 font-mono text-[9px] uppercase tracking-wider dark:fill-slate-500"
          >
            {lang === "ms" ? "Semenanjung" : "Peninsular"}
          </text>
          <text
            x="520"
            y="222"
            className="fill-slate-400 font-mono text-[9px] uppercase tracking-wider dark:fill-slate-500"
          >
            {lang === "ms" ? "Sabah & Sarawak" : "Borneo MY"}
          </text>

          {/* Animated corridor arc or single-state pulse */}
          {sameState ? (
            <motion.circle
              key={`pulse-${homeState}`}
              cx={homePos.x}
              cy={homePos.y}
              r={14}
              fill="none"
              stroke="url(#corridorGrad)"
              strokeWidth="2"
              initial={{ scale: 0.5, opacity: 0.9 }}
              animate={{ scale: 1.5, opacity: 0 }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
            />
          ) : (
            <motion.path
              key={`arc-${homeState}-${campusState}`}
              d={arcPath}
              fill="none"
              stroke="url(#corridorGrad)"
              strokeWidth="2.5"
              strokeLinecap="round"
              filter="url(#arcGlow)"
              initial={{ pathLength: 0, opacity: 0.4 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            />
          )}

          {/* Interactive state nodes */}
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
                {highlighted && (
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r={8}
                    className={
                      isHome
                        ? "fill-emerald-500/25"
                        : "fill-indigo-500/25"
                    }
                  />
                )}
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={highlighted ? 4.8 : isHovered ? 4.2 : 3}
                  className={
                    isHome && isCampus
                      ? "fill-emerald-500 stroke-indigo-500"
                      : isHome
                        ? "fill-emerald-500 stroke-white dark:stroke-slate-950"
                        : isCampus
                          ? "fill-indigo-500 stroke-white dark:stroke-slate-950"
                          : isHovered
                            ? "fill-slate-700 dark:fill-slate-200"
                            : "fill-slate-400/90 dark:fill-slate-500"
                  }
                  strokeWidth={highlighted ? 1.8 : 0}
                />
                {(highlighted || isHovered) && (
                  <text
                    x={pos.x}
                    y={pos.y - 10}
                    textAnchor="middle"
                    className="pointer-events-none fill-slate-900 font-mono text-[10px] font-bold dark:fill-white"
                  >
                    {state.code}
                  </text>
                )}
              </g>
            );
          })}
        </svg>

        {hoveredState && (
          <div className="pointer-events-none absolute right-2.5 top-2 rounded-full border border-line bg-surface/90 px-2.5 py-0.5 text-[11px] font-medium text-ink shadow-xs backdrop-blur-xs">
            {getStateLabel(hoveredState)} ({hoveredState})
          </div>
        )}
      </div>

      {/* Mode selector: click map to set Home or Campus */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="inline-flex rounded-full border border-line bg-elevated/80 p-0.5">
          <button
            type="button"
            onClick={() => setSelectTarget("home")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-medium transition cursor-pointer ${
              selectTarget === "home"
                ? "bg-emerald-600 text-white shadow-xs"
                : "text-ink-secondary hover:text-ink"
            }`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {lang === "ms" ? `Asal: ${homeState}` : `Home: ${homeState}`}
          </button>
          <button
            type="button"
            onClick={() => setSelectTarget("campus")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-medium transition cursor-pointer ${
              selectTarget === "campus"
                ? "bg-indigo-600 text-white shadow-xs"
                : "text-ink-secondary hover:text-ink"
            }`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {lang === "ms" ? `Kampus: ${campusState}` : `Campus: ${campusState}`}
          </button>
        </div>

        <span className="text-[11px] text-ink-muted">
          {lang === "ms"
            ? "Klik mana-mana negeri di peta"
            : "Click any state node on the map"}
        </span>
      </div>
    </div>
  );
}