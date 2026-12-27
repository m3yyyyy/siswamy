"use client";

import type { MouseEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, animate, motion } from "motion/react";
import { ArrowRight, GraduationCap, MapPin, Send } from "lucide-react";
import SoundToggle from "@/components/SoundToggle";
import { ThemeToggle } from "@/components/ThemeProvider";
import {
  MALAYSIA_STATE_GEOMETRIES,
  NEIGHBOR_LAND_PATHS,
  STATE_GEOMETRY_MAP,
} from "@/lib/benefits/malaysiaMapPaths";
import type { MalaysianState } from "@/lib/benefits/types";
import { playUiSound } from "@/lib/ui/sound";

const LANG_STORAGE_KEY = "siswamy_lang_v1";

interface CertLogoItem {
  name: string;
  src: string;
}

const MARQUEE_ROW_1: CertLogoItem[] = [
  {
    "name": "AWS",
    "src": "/logos/aws-student-rewards-builder-center.svg"
  },
  {
    "name": "Oracle",
    "src": "/logos/oracle-oci-ai-free-certifications.svg"
  },
  {
    "name": "Google",
    "src": "/logos/google-career-certificates-gemilang-my.png"
  },
  {
    "name": "Microsoft",
    "src": "/logos/microsoft-applied-skills-academic-certs.png"
  },
  {
    "name": "MongoDB",
    "src": "/logos/mongodb-associate-student-cert.svg"
  },
  {
    "name": "freeCodeCamp",
    "src": "/logos/freecodecamp-microsoft-csharp-certs.png"
  },
  {
    "name": "Huawei",
    "src": "/logos/huawei-ict-academy-hcia.svg"
  },
  {
    "name": "SolidWorks",
    "src": "/logos/solidworks-skillforce-cswa-my.png"
  },
  {
    "name": "Esri GIS",
    "src": "/logos/esri-training-gis-moocs.svg"
  },
  {
    "name": "ACCA",
    "src": "/logos/acca-accelerate-malaysia.svg"
  },
  {
    "name": "CFA",
    "src": "/logos/cfa-program-student-access-scholarships.png"
  }
];
const MARQUEE_ROW_2: CertLogoItem[] = [
  {
    "name": "MICPA",
    "src": "/logos/micpa-student-sponsorship-programme.svg"
  },
  {
    "name": "PMI",
    "src": "/logos/pmi-student-membership-capm.png"
  },
  {
    "name": "WHO",
    "src": "/logos/who-academy-openwho-health-certs.svg"
  },
  {
    "name": "UNICEF",
    "src": "/logos/unicef-agora-un-certificates.svg"
  },
  {
    "name": "WIPO",
    "src": "/logos/wipo-academy-dl101-ip-cert.svg"
  },
  {
    "name": "HubSpot",
    "src": "/logos/hubspot-academy-marketing-crm-certs.png"
  },
  {
    "name": "Unity",
    "src": "/logos/unity-learn-pathways-student-plan.svg"
  },
  {
    "name": "Canva",
    "src": "/logos/canva-design-school-certs.png"
  },
  {
    "name": "Forage",
    "src": "/logos/forage-virtual-job-simulations.svg"
  },
  {
    "name": "Yayasan Peneraju",
    "src": "/logos/yayasan-peneraju-tech-pro-certs.svg"
  },
  {
    "name": "Rakyat Digital",
    "src": "/logos/rakyat-digital-coursera-pass.png"
  }
];

interface RollingCorridor {
  from: MalaysianState;
  to: MalaysianState;
  labelEn: string;
  labelMs: string;
  highlightEn: string;
  highlightMs: string;
  viewBox: [number, number, number, number];
  bowFactor: number;
  isFlight: boolean;
}

const ROLLING_CORRIDORS: RollingCorridor[] = [
  {
    from: "KTN",
    to: "SGR",
    labelEn: "Kelantan → Selangor",
    labelMs: "Kelantan → Selangor",
    highlightEn: "Zakat + State Grants",
    highlightMs: "Zakat + Geran Negeri",
    viewBox: [-18, -32, 315, 315],
    bowFactor: -0.26,
    isFlight: false,
  },
  {
    from: "SBH",
    to: "WPKL",
    labelEn: "Sabah → Kuala Lumpur",
    labelMs: "Sabah → Kuala Lumpur",
    highlightEn: "FlySiswa RM400 + BKNS",
    highlightMs: "FlySiswa RM400 + BKNS",
    viewBox: [-10, -88, 700, 442],
    bowFactor: -0.22,
    isFlight: true,
  },
  {
    from: "PNG",
    to: "JHR",
    labelEn: "Penang → Johor",
    labelMs: "P. Pinang → Johor",
    highlightEn: "IPT Aid + Transit",
    highlightMs: "Bantuan IPT + Transit",
    viewBox: [-8, -22, 310, 310],
    bowFactor: -0.24,
    isFlight: false,
  },
  {
    from: "SWK",
    to: "SGR",
    labelEn: "Sarawak → Selangor",
    labelMs: "Sarawak → Selangor",
    highlightEn: "FlySiswa + Yayasan Sarawak",
    highlightMs: "FlySiswa + Yayasan Sarawak",
    viewBox: [-10, -82, 695, 438],
    bowFactor: -0.25,
    isFlight: true,
  },
];

const BENEFIT_SHORTCUTS: Array<{
  en: string;
  ms: string;
  href: string;
}> = [
  { en: "Zakat", ms: "Zakat", href: "/benefits?tab=cash" },
  { en: "FlySiswa", ms: "FlySiswa", href: "/benefits?tab=transit" },
  { en: "PTPTN", ms: "PTPTN", href: "/benefits?tab=scholarships" },
  { en: "State Grants", ms: "Geran Negeri", href: "/benefits?tab=cash" },
  { en: "Transit Passes", ms: "Pas Transit", href: "/benefits?tab=transit" },
];

const CERT_SHORTCUTS: Array<{
  en: string;
  ms: string;
  href: string;
}> = [
  { en: "Tech & Cloud", ms: "Tech & Awan", href: "/certs?faculty=TECH_CLOUD" },
  { en: "Finance", ms: "Kewangan", href: "/certs?faculty=FINANCE_ACC" },
  { en: "Engineering", ms: "Kejuruteraan", href: "/certs?faculty=ENG_ARCH" },
  { en: "Creative", ms: "Kreatif", href: "/certs?faculty=CREATIVE_GAME" },
  { en: "Health & Edu", ms: "Kesihatan & Edu", href: "/certs?faculty=HEALTH_EDU" },
];

function updateSpotlightVars(e: MouseEvent<HTMLElement>) {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
}

export default function MainHubGateway() {
  const router = useRouter();
  const pathname = usePathname();
  const [lang, setLang] = useState<"en" | "ms">("en");
  const [hovered, setHovered] = useState<"benefits" | "certs" | null>(null);
  const [entering, setEntering] = useState<"benefits" | "certs" | null>(null);
  const [corridorIndex, setCorridorIndex] = useState(0);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const currentViewBoxRef = useRef<[number, number, number, number]>(
    ROLLING_CORRIDORS[0].viewBox
  );
  const navTimerRef = useRef<number | null>(null);
  const resetTimerRef = useRef<number | null>(null);

  const activeCorridor = ROLLING_CORRIDORS[corridorIndex];

  // Auto-roll Malaysian student corridors every 3.8s (pauses gently while entering)
  useEffect(() => {
    if (entering) return;
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const timer = window.setInterval(() => {
      setCorridorIndex((prev) => (prev + 1) % ROLLING_CORRIDORS.length);
    }, 3800);
    return () => window.clearInterval(timer);
  }, [entering]);

  // Smoothly interpolate SVG viewBox camera between Peninsular & Full-Malaysia views
  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl) return;

    const fromVb = [...currentViewBoxRef.current] as [number, number, number, number];
    const toVb = activeCorridor.viewBox;

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced) {
      currentViewBoxRef.current = [...toVb];
      svgEl.setAttribute("viewBox", toVb.join(" "));
      return;
    }

    const controls = animate(0, 1, {
      duration: 1.05,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (t) => {
        const next: [number, number, number, number] = [
          fromVb[0] + (toVb[0] - fromVb[0]) * t,
          fromVb[1] + (toVb[1] - fromVb[1]) * t,
          fromVb[2] + (toVb[2] - fromVb[2]) * t,
          fromVb[3] + (toVb[3] - fromVb[3]) * t,
        ];
        currentViewBoxRef.current = next;
        svgEl.setAttribute("viewBox", next.map((n) => n.toFixed(1)).join(" "));
      },
    });

    return () => controls.stop();
  }, [activeCorridor]);

  // Compute current corridor arc geometry
  const corridorGeom = useMemo(() => {
    const fromGeo = STATE_GEOMETRY_MAP[activeCorridor.from];
    const toGeo = STATE_GEOMETRY_MAP[activeCorridor.to];
    const dx = toGeo.labelX - fromGeo.labelX;
    const dy = toGeo.labelY - fromGeo.labelY;
    const dist = Math.hypot(dx, dy);

    const mx = (fromGeo.labelX + toGeo.labelX) / 2;
    const my = (fromGeo.labelY + toGeo.labelY) / 2;

    // Curve cleanly north over South China Sea for flights, gently west for Peninsular
    const cx = activeCorridor.isFlight ? mx : mx + dist * activeCorridor.bowFactor;
    const cy = activeCorridor.isFlight
      ? Math.min(fromGeo.labelY, toGeo.labelY) - Math.min(72, dist * 0.16)
      : my - dist * 0.05;

    const arcPath = `M ${fromGeo.labelX} ${fromGeo.labelY} Q ${cx} ${cy} ${toGeo.labelX} ${toGeo.labelY}`;
    const strokeBase = activeCorridor.isFlight ? 1.45 : 0.9;

    return { fromGeo, toGeo, arcPath, strokeBase };
  }, [activeCorridor]);

  // Reset split state cleanly on Back navigation (bfcache), route return or tab visibility
  useEffect(() => {
    setEntering(null);
    setHovered(null);

    const resetSplit = () => {
      if (navTimerRef.current) window.clearTimeout(navTimerRef.current);
      if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current);
      setEntering(null);
      setHovered(null);
    };

    const onVisibility = () => {
      if (document.visibilityState === "visible") resetSplit();
    };

    window.addEventListener("pageshow", resetSplit);
    window.addEventListener("popstate", resetSplit);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      if (navTimerRef.current) window.clearTimeout(navTimerRef.current);
      if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current);
      window.removeEventListener("pageshow", resetSplit);
      window.removeEventListener("popstate", resetSplit);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [pathname]);

  useEffect(() => {
    router.prefetch("/benefits");
    router.prefetch("/certs");

    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === "ms" || saved === "en") setLang(saved);
    } catch {
      // Ignore storage errors
    }

    if (typeof window !== "undefined" && window.location.search) {
      const params = new URLSearchParams(window.location.search);
      const tab = params.get("tab")?.toLowerCase();
      if (tab === "certifications" || tab === "certs") {
        router.replace(`/certs${window.location.search}`);
        return;
      }
      if (
        params.has("from") ||
        params.has("to") ||
        params.has("tier") ||
        params.has("tab")
      ) {
        router.replace(`/benefits${window.location.search}`);
      }
    }
  }, [router]);

  function changeLang(next: "en" | "ms") {
    if (lang !== next) playUiSound("switch");
    setLang(next);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch {
      // Ignore
    }
  }

  function handleEnter(target: "benefits" | "certs", customHref?: string) {
    if (entering) return;
    playUiSound("tick");
    setEntering(target);
    const href = customHref ?? (target === "benefits" ? "/benefits" : "/certs");
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced) {
      router.push(href);
      return;
    }

    navTimerRef.current = window.setTimeout(() => {
      router.push(href);
    }, 150);

    resetTimerRef.current = window.setTimeout(() => {
      setEntering(null);
      setHovered(null);
    }, 900);
  }

  const leftPaneClass =
    entering === "benefits"
      ? "md:flex-[1.55] opacity-100"
      : entering === "certs"
        ? "md:flex-[0.65] opacity-40"
        : hovered === "benefits"
          ? "md:flex-[1.15] opacity-100"
          : hovered === "certs"
            ? "md:flex-[0.85] opacity-85"
            : "md:flex-1 opacity-100";

  const rightPaneClass =
    entering === "certs"
      ? "md:flex-[1.55] opacity-100"
      : entering === "benefits"
        ? "md:flex-[0.65] opacity-40"
        : hovered === "certs"
          ? "md:flex-[1.15] opacity-100"
          : hovered === "benefits"
            ? "md:flex-[0.85] opacity-85"
            : "md:flex-1 opacity-100";

  const { fromGeo, toGeo, arcPath, strokeBase } = corridorGeom;

  return (
    <div className="flex min-h-[100dvh] flex-col overflow-x-clip bg-canvas">
      {/* Minimal Frosted Top Navbar */}
      <header className="glass-panel sticky top-0 z-30 border-x-0 border-t-0">
        <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#020AFD] text-white shadow-xs dark:bg-[#4F6BFF]">
              <GraduationCap className="h-4 w-4" />
            </div>
            <span className="text-base font-bold tracking-tight text-ink">
              SiswaMY
            </span>
            <span className="hidden rounded-full border border-line bg-elevated/80 px-2.5 py-0.5 text-[11px] font-medium text-ink-secondary sm:inline-flex">
              {lang === "ms" ? "Hab Pelajar Malaysia" : "Malaysian Student Hub"}
            </span>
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
              aria-label="Telegram reminder bot"
              className="hidden h-8 items-center gap-1.5 rounded-full border border-line bg-surface px-3 text-xs font-medium text-ink-secondary shadow-2xs transition hover:border-[#020AFD]/40 hover:text-ink md:inline-flex"
            >
              <Send className="h-3.5 w-3.5 text-[#020AFD] dark:text-[#7E96FF]" />
              <span className="hidden lg:inline">@siswamy_reminders_bot</span>
            </a>
          </div>
        </div>
      </header>

      {/* Full-Bleed 50/50 Adaptive Tonal Split Canvas */}
      <main className="flex flex-1 flex-col divide-y divide-line md:flex-row md:divide-x md:divide-y-0">
        {/* LEFT HALF: Rolling Malaysia Map + Student Benefits & Aid */}
        <section
          role="button"
          tabIndex={0}
          aria-label={
            lang === "ms"
              ? "Buka Peta & Bantuan Pelajar"
              : "Open Student Benefits & Aid"
          }
          onMouseEnter={() => setHovered("benefits")}
          onMouseLeave={() => setHovered(null)}
          onMouseMove={updateSpotlightVars}
          onClick={() => handleEnter("benefits")}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleEnter("benefits");
            }
          }}
          className={`group relative flex min-h-[46dvh] min-w-0 flex-1 cursor-pointer items-center justify-center overflow-hidden bg-[#F7F5EE] px-6 py-12 text-center outline-none transition-[flex-grow,opacity,background-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#020AFD] dark:bg-[#11140E] md:min-h-0 ${leftPaneClass}`}
        >
          {/* Rolling Real Malaysia Vector Map & Animated Route Arc */}
          <svg
            ref={svgRef}
            aria-hidden="true"
            viewBox={ROLLING_CORRIDORS[0].viewBox.join(" ")}
            fill="none"
            preserveAspectRatio="xMidYMid slice"
            className="pointer-events-none absolute inset-0 h-full w-full text-[#C7BFA8] dark:text-[#424E2D]"
          >
            {NEIGHBOR_LAND_PATHS.map((d, idx) => (
              <path
                key={idx}
                d={d}
                fill="currentColor"
                fillOpacity="0.14"
                stroke="currentColor"
                strokeOpacity="0.24"
                strokeWidth={strokeBase * 0.75}
              />
            ))}

            {MALAYSIA_STATE_GEOMETRIES.filter((g) => !g.isEnclave).map((geo) => {
              const isEndpoint =
                geo.code === activeCorridor.from ||
                geo.code === activeCorridor.to;
              return (
                <path
                  key={geo.code}
                  d={geo.path}
                  fill={isEndpoint ? "#020AFD" : "currentColor"}
                  fillOpacity={isEndpoint ? 0.16 : 0.22}
                  stroke={isEndpoint ? "#020AFD" : "currentColor"}
                  strokeOpacity={isEndpoint ? 0.62 : 0.44}
                  strokeWidth={isEndpoint ? strokeBase * 1.25 : strokeBase}
                  className={
                    isEndpoint
                      ? "transition-all duration-500 dark:fill-[#4F6BFF] dark:stroke-[#6C8CFF]"
                      : "transition-all duration-500"
                  }
                />
              );
            })}

            {/* Soft Cobalt Route Glow + Redrawing Corridor Curve */}
            <path
              key={`halo-${activeCorridor.from}-${activeCorridor.to}`}
              d={arcPath}
              stroke="#020AFD"
              strokeOpacity="0.22"
              strokeWidth={strokeBase * 6.5}
              strokeLinecap="round"
              className="dark:stroke-[#4F6BFF]"
            />
            <motion.path
              key={`arc-${activeCorridor.from}-${activeCorridor.to}`}
              d={arcPath}
              stroke="#020AFD"
              strokeWidth={strokeBase * 2.2}
              strokeLinecap="round"
              strokeDasharray={activeCorridor.isFlight ? "6 4" : undefined}
              initial={{ pathLength: 0, opacity: 0.4 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
              className="dark:stroke-[#6C8CFF]"
            />

            {/* Origin Pin */}
            <circle
              cx={fromGeo.labelX}
              cy={fromGeo.labelY}
              r={strokeBase * 7}
              fill="#020AFD"
              fillOpacity="0.18"
              className="dark:fill-[#4F6BFF]"
            />
            <circle
              cx={fromGeo.labelX}
              cy={fromGeo.labelY}
              r={strokeBase * 3.1}
              fill="#020AFD"
              stroke="#FFFFFF"
              strokeWidth={strokeBase * 1.2}
              className="dark:fill-[#4F6BFF] dark:stroke-[#11140E]"
            />

            {/* Destination Pin with Animated Radar Pulse */}
            <motion.circle
              key={`pulse-${activeCorridor.from}-${activeCorridor.to}`}
              cx={toGeo.labelX}
              cy={toGeo.labelY}
              fill="none"
              stroke="#424E2D"
              strokeWidth={strokeBase * 1.4}
              initial={{ r: strokeBase * 3, opacity: 0.85 }}
              animate={{ r: strokeBase * 12, opacity: 0 }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
              className="dark:stroke-[#8B915C]"
            />
            <circle
              cx={toGeo.labelX}
              cy={toGeo.labelY}
              r={strokeBase * 3.1}
              fill="#424E2D"
              stroke="#FFFFFF"
              strokeWidth={strokeBase * 1.2}
              className="dark:fill-[#8B915C] dark:stroke-[#11140E]"
            />
          </svg>

          {/* Subtle Cursor Spotlight Glow (zero re-render) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            style={{
              background:
                "radial-gradient(460px circle at var(--mx, 50%) var(--my, 50%), rgba(139, 145, 92, 0.16), transparent 65%)",
            }}
          />

          {/* Soft Center Radial Wash so Headline Stays Ultra-Crisp */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(247,245,238,0.72)_0%,rgba(247,245,238,0)_68%)] dark:bg-[radial-gradient(ellipse_at_center,rgba(17,20,14,0.78)_0%,rgba(17,20,14,0)_68%)]"
          />

          {/* Live Rolling Corridor Ticker Pill (Top-Left) */}
          <div className="absolute left-4 top-4 z-20 sm:left-6 sm:top-6">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleEnter(
                  "benefits",
                  `/benefits?from=${activeCorridor.from}&to=${activeCorridor.to}`
                );
              }}
              title={
                lang === "ms"
                  ? "Buka koridor ini di peta"
                  : "Open this corridor on the map"
              }
              className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/90 px-3 py-1.5 text-[11px] font-semibold text-ink shadow-xs backdrop-blur-md transition hover:border-[#020AFD]/50 hover:text-[#020AFD] dark:hover:text-[#7E96FF] cursor-pointer"
            >
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#020AFD] opacity-75 dark:bg-[#6C8CFF]" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#020AFD] dark:bg-[#6C8CFF]" />
              </span>
              <AnimatePresence mode="wait">
                <motion.span
                  key={`${activeCorridor.from}-${activeCorridor.to}`}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  transition={{ duration: 0.24 }}
                  className="flex items-center gap-1.5"
                >
                  <MapPin className="h-3 w-3 text-[#020AFD] dark:text-[#7E96FF]" />
                  <span>
                    {lang === "ms"
                      ? activeCorridor.labelMs
                      : activeCorridor.labelEn}
                  </span>
                  <span className="hidden text-ink-muted sm:inline">·</span>
                  <span className="hidden text-ink-muted sm:inline">
                    {lang === "ms"
                      ? activeCorridor.highlightMs
                      : activeCorridor.highlightEn}
                  </span>
                </motion.span>
              </AnimatePresence>
            </button>
          </div>

          {/* Centered Editorial Content */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
            className={`relative z-10 flex max-w-md flex-col items-center transition-opacity duration-150 ${
              entering === "certs" ? "opacity-0" : "opacity-100"
            }`}
          >
            <span className="inline-flex items-center rounded-full bg-[#424E2D]/12 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#424E2D] dark:bg-[#8B915C]/22 dark:text-[#CFD5A2]">
              {lang === "ms" ? "58+ SKIM DISAHKAN" : "58+ VERIFIED SCHEMES"}
            </span>

            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl lg:text-[42px]">
              {lang === "ms" ? "BANTUAN & GERAN" : "BENEFITS & AID"}
            </h1>

            <p className="mt-2.5 text-sm text-ink-secondary sm:text-[15px]">
              {lang === "ms"
                ? "Padankan geran negeri, zakat & pas transit mengikut koridor"
                : "Match grants, Zakat & transit by corridor"}
            </p>

            {/* Clickable Deep-Link Shortcut Pills */}
            <div className="mt-5 flex flex-wrap justify-center gap-1.5">
              {BENEFIT_SHORTCUTS.map((item) => (
                <button
                  key={item.en}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleEnter("benefits", item.href);
                  }}
                  className="rounded-full border border-line bg-surface/95 px-2.5 py-1 text-[11px] font-medium text-ink-secondary shadow-2xs backdrop-blur-xs transition hover:-translate-y-0.5 hover:border-[#020AFD]/50 hover:text-[#020AFD] dark:hover:text-[#7E96FF] cursor-pointer"
                >
                  {lang === "ms" ? item.ms : item.en}
                </button>
              ))}
            </div>

            <div className="mt-7">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#0B0E08] px-6 py-3 text-xs font-bold text-white shadow-md transition duration-200 group-hover:-translate-y-0.5 group-hover:bg-[#020AFD] group-hover:shadow-lg dark:bg-[#F4F4F2] dark:text-[#0B0E08] dark:group-hover:bg-[#4F6BFF] dark:group-hover:text-white sm:text-sm">
                <span>
                  {lang === "ms" ? "Teroka Bantuan" : "Explore Benefits"}
                </span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </span>
            </div>

            <p className="mt-4 text-[11px] text-ink-muted">
              {lang === "ms"
                ? "Skim bantuan persekutuan & 14 negeri di Malaysia"
                : "Federal & 14 state student aid schemes"}
            </p>
          </motion.div>
        </section>

        {/* RIGHT HALF: Dual Rolling Cert Icon Marquee + Certifications */}
        <section
          role="button"
          tabIndex={0}
          aria-label={
            lang === "ms"
              ? "Buka Direktori Sijil Industri"
              : "Open Student Certifications Directory"
          }
          onMouseEnter={() => setHovered("certs")}
          onMouseLeave={() => setHovered(null)}
          onMouseMove={updateSpotlightVars}
          onClick={() => handleEnter("certs")}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleEnter("certs");
            }
          }}
          className={`group relative flex min-h-[46dvh] min-w-0 flex-1 cursor-pointer items-center justify-center overflow-hidden bg-[#F4F7FC] px-6 py-12 text-center outline-none transition-[flex-grow,opacity,background-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#020AFD] dark:bg-[#0D111A] md:min-h-0 ${rightPaneClass}`}
        >
          {/* Architectural Dot-Grid Backdrop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-65 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03] dark:opacity-35"
            style={{
              backgroundImage:
                "radial-gradient(rgba(37, 99, 235, 0.16) 1px, transparent 1px)",
              backgroundSize: "22px 22px",
            }}
          />

          {/* Subtle Cursor Spotlight Glow (zero re-render) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            style={{
              background:
                "radial-gradient(460px circle at var(--mx, 50%) var(--my, 50%), rgba(79, 107, 255, 0.16), transparent 65%)",
            }}
          />

          {/* Top Rolling Cert Icon Marquee Ribbon (drifts left) */}
          {MARQUEE_ROW_1.length > 0 && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-5 overflow-hidden opacity-60 transition-opacity duration-300 group-hover:opacity-95 dark:opacity-40 dark:group-hover:opacity-80 sm:top-8"
              style={{
                maskImage:
                  "linear-gradient(to right, transparent, black 12%, black 88%, transparent)",
                WebkitMaskImage:
                  "linear-gradient(to right, transparent, black 12%, black 88%, transparent)",
              }}
            >
              <div className="animate-marquee-left flex w-max items-center gap-3">
                {[...MARQUEE_ROW_1, ...MARQUEE_ROW_1].map((brand, idx) => (
                  <div
                    key={`r1-${brand.name}-${idx}`}
                    className="flex h-10 shrink-0 items-center gap-2 rounded-xl border border-line/70 bg-white/92 px-3 shadow-2xs grayscale-[40%] transition duration-300 group-hover:grayscale-0"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={brand.src}
                      alt=""
                      className="h-4 w-auto max-w-[68px] object-contain"
                    />
                    <span className="text-[10px] font-semibold tracking-tight text-slate-600">
                      {brand.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Bottom Rolling Cert Icon Marquee Ribbon (drifts right) */}
          {MARQUEE_ROW_2.length > 0 && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-5 overflow-hidden opacity-60 transition-opacity duration-300 group-hover:opacity-95 dark:opacity-40 dark:group-hover:opacity-80 sm:bottom-8"
              style={{
                maskImage:
                  "linear-gradient(to right, transparent, black 12%, black 88%, transparent)",
                WebkitMaskImage:
                  "linear-gradient(to right, transparent, black 12%, black 88%, transparent)",
              }}
            >
              <div className="animate-marquee-right flex w-max items-center gap-3">
                {[...MARQUEE_ROW_2, ...MARQUEE_ROW_2].map((brand, idx) => (
                  <div
                    key={`r2-${brand.name}-${idx}`}
                    className="flex h-10 shrink-0 items-center gap-2 rounded-xl border border-line/70 bg-white/92 px-3 shadow-2xs grayscale-[40%] transition duration-300 group-hover:grayscale-0"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={brand.src}
                      alt=""
                      className="h-4 w-auto max-w-[68px] object-contain"
                    />
                    <span className="text-[10px] font-semibold tracking-tight text-slate-600">
                      {brand.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Centered Editorial Content */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.34, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
            className={`relative z-10 flex max-w-md flex-col items-center py-8 transition-opacity duration-150 ${
              entering === "benefits" ? "opacity-0" : "opacity-100"
            }`}
          >
            <span className="inline-flex items-center rounded-full bg-[#020AFD]/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#020AFD] dark:bg-[#4F6BFF]/22 dark:text-[#A5B8FF]">
              {lang === "ms" ? "25+ SIJIL INDUSTRI" : "25+ INDUSTRY CERTS"}
            </span>

            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl lg:text-[42px]">
              {lang === "ms" ? "SIJIL INDUSTRI" : "CERTIFICATIONS"}
            </h2>

            <p className="mt-2.5 text-sm text-ink-secondary sm:text-[15px]">
              {lang === "ms"
                ? "Baucar peperiksaan percuma & tajaan mengikut fakulti"
                : "Free exam vouchers & sponsorships by faculty"}
            </p>

            {/* Clickable Deep-Link Faculty Shortcut Pills */}
            <div className="mt-5 flex flex-wrap justify-center gap-1.5">
              {CERT_SHORTCUTS.map((fac) => (
                <button
                  key={fac.en}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleEnter("certs", fac.href);
                  }}
                  className="rounded-full border border-line bg-surface/95 px-2.5 py-1 text-[11px] font-medium text-ink-secondary shadow-2xs backdrop-blur-xs transition hover:-translate-y-0.5 hover:border-[#020AFD]/50 hover:text-[#020AFD] dark:hover:text-[#7E96FF] cursor-pointer"
                >
                  {lang === "ms" ? fac.ms : fac.en}
                </button>
              ))}
            </div>

            <div className="mt-7">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#020AFD] px-6 py-3 text-xs font-bold text-white shadow-md transition duration-200 group-hover:-translate-y-0.5 group-hover:bg-[#0B0E08] group-hover:shadow-lg dark:bg-[#4F6BFF] dark:group-hover:bg-[#F4F4F2] dark:group-hover:text-[#0B0E08] sm:text-sm">
                <span>
                  {lang === "ms" ? "Teroka Sijil" : "Explore Certs"}
                </span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </span>
            </div>

            <p className="mt-4 text-[11px] text-ink-muted">
              {lang === "ms"
                ? "Peperiksaan profesional tajaan & diskaun pelajar"
                : "Sponsored professional exams & student discounts"}
            </p>
          </motion.div>
        </section>
      </main>

      {/* Pinned Quiet Editorial Footer */}
      <footer className="border-t border-line bg-surface/80 backdrop-blur-xs">
        <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 text-[11px] text-ink-muted sm:px-6">
          <span>
            SiswaMY ·{" "}
            {lang === "ms"
              ? "Direktori Bantuan & Sijil Pelajar Rasmi Malaysia"
              : "Official Malaysian Student Aid & Certification Directory"}
          </span>
          <div className="flex items-center gap-3">
            <Link href="/benefits" className="hidden hover:text-ink sm:inline">
              {lang === "ms" ? "Bantuan" : "Benefits"}
            </Link>
            <span className="hidden text-line-strong sm:inline">·</span>
            <Link href="/certs" className="hidden hover:text-ink sm:inline">
              {lang === "ms" ? "Sijil" : "Certs"}
            </Link>
            <span className="hidden text-line-strong sm:inline">·</span>
            <span>
              {lang === "ms"
                ? "Direktori rasmi · Tanpa log masuk"
                : "Verified student directory · No login required"}
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
