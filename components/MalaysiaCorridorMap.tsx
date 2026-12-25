"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { ArrowLeftRight, Plane, SlidersHorizontal } from "lucide-react";
import { getEducationLabel, getInstitutionLabel } from "@/lib/benefits/i18n";
import {
  STATE_OPTIONS,
  type MalaysianState,
  type StudentProfile,
} from "@/lib/benefits/types";

interface MalaysiaCorridorMapProps {
  profile: StudentProfile;
  onChangeHome: (state: MalaysianState) => void;
  onChangeCampus: (state: MalaysianState) => void;
  onSwapStates: () => void;
  onOpenProfile: () => void;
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
  profile,
  onChangeHome,
  onChangeCampus,
  onSwapStates,
  onOpenProfile,
  lang,
}: MalaysiaCorridorMapProps) {
  const [selectTarget, setSelectTarget] = useState<"home" | "campus">("campus");
  const [hoveredState, setHoveredState] = useState<MalaysianState | null>(null);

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
    Math.min(homePos.y, campusPos.y) - Math.min(68, Math.max(22, dist * 0.26));
  const arcPath = `M ${homePos.x} ${homePos.y} Q ${midX} ${midY} ${campusPos.x} ${campusPos.y}`;

  function handleStateClick(code: MalaysianState) {
    if (selectTarget === "home") {
      onChangeHome(code);
    } else {
      onChangeCampus(code);
    }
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
              title={lang === "ms" ? "Klik untuk ubah negeri asal" : "Click to set home state on map"}
              className={`rounded-md px-1.5 py-0.5 transition cursor-pointer ${
                selectTarget === "home"
                  ? "bg-indigo-500/14 text-indigo-600 ring-1 ring-indigo-500/25 dark:text-indigo-400"
                  : "text-indigo-600 hover:bg-elevated dark:text-indigo-400"
              }`}
            >
              {homeState}
            </button>
            <span className="px-0.5 text-ink-muted">⇄</span>
            <span>{lang === "ms" ? "Kampus:" : "Campus:"}</span>
            <button
              type="button"
              onClick={() => setSelectTarget("campus")}
              title={lang === "ms" ? "Klik untuk ubah negeri kampus" : "Click to set campus state on map"}
              className={`rounded-md px-1.5 py-0.5 transition cursor-pointer ${
                selectTarget === "campus"
                  ? "bg-indigo-500/14 text-indigo-600 ring-1 ring-indigo-500/25 dark:text-indigo-400"
                  : "text-indigo-600 hover:bg-elevated dark:text-indigo-400"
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

      {/* Interactive Vector Map with Floating Bottom Controls */}
      <div className="relative mt-3.5 flex-1 overflow-hidden rounded-xl border border-line/80 bg-[#edf2f7] px-2 pt-2 pb-10 dark:bg-[#0b1018]">
        {hoveredState && (
          <div className="pointer-events-none absolute right-2.5 top-2 z-10 rounded-full border border-line bg-surface/95 px-2.5 py-0.5 text-[11px] font-medium text-ink shadow-xs">
            {getStateLabel(hoveredState)} ({hoveredState})
          </div>
        )}

        <svg
          viewBox="0 0 640 232"
          className="h-auto w-full select-none"
          role="img"
          aria-label={`Malaysia map showing ${homeState} to ${campusState}`}
        >
          <defs>
            <linearGradient id="corridorStroke" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#059669" />
            </linearGradient>
          </defs>

          {/* Peninsular Malaysia */}
          <path
            d="M 48 22 L 72 24 L 96 36 L 128 36 L 146 48 L 168 78 L 178 118 L 182 152 L 204 188 L 194 214 L 166 214 L 142 194 L 118 176 L 94 152 L 82 126 L 66 96 L 54 72 L 50 44 Z"
            className="fill-white/95 stroke-slate-300/90 dark:fill-slate-800/80 dark:stroke-slate-700"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />

          {/* Sabah & Sarawak */}
          <path
            d="M 332 184 L 368 182 L 398 164 L 444 148 L 484 118 L 516 96 L 542 62 L 566 40 L 584 48 L 612 76 L 606 96 L 588 112 L 570 116 L 538 118 L 516 144 L 478 166 L 442 186 L 396 198 L 352 204 Z"
            className="fill-white/95 stroke-slate-300/90 dark:fill-slate-800/80 dark:stroke-slate-700"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />

          {/* Dashed glowing route arc */}
          {sameState ? (
            <motion.circle
              key={`pulse-${homeState}`}
              cx={homePos.x}
              cy={homePos.y}
              r={14}
              fill="none"
              stroke="url(#corridorStroke)"
              strokeWidth="2.2"
              initial={{ scale: 0.5, opacity: 0.9 }}
              animate={{ scale: 1.5, opacity: 0 }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
            />
          ) : (
            <motion.path
              key={`arc-${homeState}-${campusState}`}
              d={arcPath}
              fill="none"
              stroke="url(#corridorStroke)"
              strokeWidth="2.4"
              strokeDasharray="6 5"
              strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0.4 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            />
          )}

          {/* State nodes */}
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
                    r={9}
                    className="fill-emerald-500/20"
                  />
                )}
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={highlighted ? 5 : isHovered ? 4.2 : 2.8}
                  className={
                    highlighted
                      ? "fill-emerald-500 stroke-white dark:stroke-slate-950"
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

        {/* Floating Bottom Overlay Bar */}
        <div className="absolute inset-x-2.5 bottom-2.5 flex items-center justify-between gap-2">
          {isInterRegion ? (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/25 bg-surface/95 px-2.5 py-1 text-[11px] font-semibold text-sky-700 shadow-xs backdrop-blur-xs dark:text-sky-300">
              <Plane className="h-3 w-3" />
              <span>{lang === "ms" ? "Laluan FlySiswa" : "FlySiswa Route"}</span>
            </span>
          ) : (
            <button
              type="button"
              onClick={() =>
                setSelectTarget((prev) => (prev === "home" ? "campus" : "home"))
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface/95 px-2.5 py-1 text-[11px] font-semibold text-ink-secondary shadow-xs backdrop-blur-xs transition hover:border-line-strong hover:text-ink cursor-pointer"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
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
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface/95 px-2.5 py-1 text-[11px] font-semibold text-ink shadow-xs backdrop-blur-xs transition hover:border-indigo-500/40 hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer"
          >
            <span>{lang === "ms" ? "Tukar Laluan" : "Swap Route"}</span>
            <ArrowLeftRight className="h-3 w-3" />
          </button>
        </div>
      </div>
    </div>
  );
}