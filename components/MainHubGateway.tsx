"use client";

import type { MouseEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, animate, motion } from "motion/react";
import {
  ArrowRight,
  Award,
  Briefcase,
  Calculator,
  Cloud,
  Coins,
  Compass,
  GraduationCap,
  HeartPulse,
  Landmark,
  MapPin,
  Palette,
  Plane,
  Send,
  TrainFront,
  Trophy,
} from "lucide-react";
import SoundToggle from "@/components/SoundToggle";
import WorkspaceNavSwitcher from "@/components/WorkspaceNavSwitcher";
import { ThemeToggle } from "@/components/ThemeProvider";
import {
  MALAYSIA_STATE_GEOMETRIES,
  NEIGHBOR_LAND_PATHS,
  STATE_GEOMETRY_MAP,
} from "@/lib/benefits/malaysiaMapPaths";
import type { MalaysianState } from "@/lib/benefits/types";
import { playUiSound } from "@/lib/ui/sound";

const LANG_STORAGE_KEY = "siswamy_lang_v1";

type FacultyId =
  | "TECH_CLOUD"
  | "FINANCE_ACC"
  | "ENG_ARCH"
  | "CREATIVE_GAME"
  | "HEALTH_EDU";

type BenefitShortcutId = "zakat" | "flysiswa" | "ptptn" | "grants" | "transit";

interface CertLogoItem {
  name: string;
  src: string;
  faculties: FacultyId[];
  darkInvert: boolean;
}

const MARQUEE_ROW_1: CertLogoItem[] = [
  {
    "name": "AWS",
    "src": "/logos/aws-student-rewards-builder-center.svg",
    "faculties": [
      "TECH_CLOUD"
    ],
    "darkInvert": true
  },
  {
    "name": "Oracle",
    "src": "/logos/oracle-oci-ai-free-certifications.svg",
    "faculties": [
      "TECH_CLOUD"
    ],
    "darkInvert": false
  },
  {
    "name": "Google",
    "src": "/logos/google-career-certificates-gemilang-my.png",
    "faculties": [
      "TECH_CLOUD",
      "CREATIVE_GAME"
    ],
    "darkInvert": false
  },
  {
    "name": "Microsoft",
    "src": "/logos/microsoft-applied-skills-academic-certs.png",
    "faculties": [
      "TECH_CLOUD"
    ],
    "darkInvert": false
  },
  {
    "name": "MongoDB",
    "src": "/logos/mongodb-associate-student-cert.svg",
    "faculties": [
      "TECH_CLOUD"
    ],
    "darkInvert": true
  },
  {
    "name": "Huawei",
    "src": "/logos/huawei-ict-academy-hcia.svg",
    "faculties": [
      "TECH_CLOUD",
      "ENG_ARCH"
    ],
    "darkInvert": false
  },
  {
    "name": "freeCodeCamp",
    "src": "/logos/freecodecamp-microsoft-csharp-certs.png",
    "faculties": [
      "TECH_CLOUD"
    ],
    "darkInvert": true
  },
  {
    "name": "Esri GIS",
    "src": "/logos/esri-training-gis-moocs.svg",
    "faculties": [
      "ENG_ARCH"
    ],
    "darkInvert": false
  },
  {
    "name": "CFA",
    "src": "/logos/cfa-program-student-access-scholarships.png",
    "faculties": [
      "FINANCE_ACC"
    ],
    "darkInvert": true
  },
  {
    "name": "WIPO",
    "src": "/logos/wipo-academy-dl101-ip-cert.svg",
    "faculties": [
      "FINANCE_ACC",
      "HEALTH_EDU"
    ],
    "darkInvert": true
  },
  {
    "name": "Yayasan Peneraju",
    "src": "/logos/yayasan-peneraju-tech-pro-certs.svg",
    "faculties": [
      "TECH_CLOUD",
      "FINANCE_ACC"
    ],
    "darkInvert": false
  }
];
const MARQUEE_ROW_2: CertLogoItem[] = [
  {
    "name": "ACCA",
    "src": "/logos/acca-accelerate-malaysia.svg",
    "faculties": [
      "FINANCE_ACC"
    ],
    "darkInvert": false
  },
  {
    "name": "SolidWorks",
    "src": "/logos/solidworks-skillforce-cswa-my.png",
    "faculties": [
      "ENG_ARCH"
    ],
    "darkInvert": false
  },
  {
    "name": "WHO",
    "src": "/logos/who-academy-openwho-health-certs.svg",
    "faculties": [
      "HEALTH_EDU"
    ],
    "darkInvert": false
  },
  {
    "name": "Canva",
    "src": "/logos/canva-design-school-certs.png",
    "faculties": [
      "CREATIVE_GAME"
    ],
    "darkInvert": false
  },
  {
    "name": "MICPA",
    "src": "/logos/micpa-student-sponsorship-programme.svg",
    "faculties": [
      "FINANCE_ACC"
    ],
    "darkInvert": true
  },
  {
    "name": "UNICEF",
    "src": "/logos/unicef-agora-un-certificates.svg",
    "faculties": [
      "HEALTH_EDU"
    ],
    "darkInvert": false
  },
  {
    "name": "HubSpot",
    "src": "/logos/hubspot-academy-marketing-crm-certs.png",
    "faculties": [
      "CREATIVE_GAME",
      "FINANCE_ACC"
    ],
    "darkInvert": false
  },
  {
    "name": "Unity",
    "src": "/logos/unity-learn-pathways-student-plan.svg",
    "faculties": [
      "CREATIVE_GAME",
      "TECH_CLOUD"
    ],
    "darkInvert": true
  },
  {
    "name": "PMI",
    "src": "/logos/pmi-student-membership-capm.png",
    "faculties": [
      "FINANCE_ACC",
      "ENG_ARCH"
    ],
    "darkInvert": false
  },
  {
    "name": "Forage",
    "src": "/logos/forage-virtual-job-simulations.svg",
    "faculties": [
      "FINANCE_ACC",
      "TECH_CLOUD"
    ],
    "darkInvert": true
  },
  {
    "name": "Rakyat Digital",
    "src": "/logos/rakyat-digital-coursera-pass.png",
    "faculties": [
      "TECH_CLOUD",
      "HEALTH_EDU"
    ],
    "darkInvert": false
  }
];

interface RollingCorridor {
  from: MalaysianState;
  to: MalaysianState;
  fromShort: string;
  toShort: string;
  labelEn: string;
  labelMs: string;
  highlightEn: string;
  highlightMs: string;
  originCardTitleEn: string;
  originCardTitleMs: string;
  originCardSubEn: string;
  originCardSubMs: string;
  destCardTitleEn: string;
  destCardTitleMs: string;
  destCardSubEn: string;
  destCardSubMs: string;
  extraCardTitleEn: string;
  extraCardTitleMs: string;
  extraCardSubEn: string;
  extraCardSubMs: string;
  viewBox: [number, number, number, number];
  bowFactor: number;
  isFlight: boolean;
}

const ROLLING_CORRIDORS: RollingCorridor[] = [
  {
    from: "KTN",
    to: "SGR",
    fromShort: "Kelantan",
    toShort: "Selangor",
    labelEn: "Kelantan → Selangor",
    labelMs: "Kelantan → Selangor",
    highlightEn: "Zakat + State Grants",
    highlightMs: "Zakat + Geran Negeri",
    originCardTitleEn: "Kelantan",
    originCardTitleMs: "Kelantan",
    originCardSubEn: "MAIK Zakat, YAKIN IPT Aid",
    originCardSubMs: "Zakat MAIK, Bantuan YAKIN",
    destCardTitleEn: "Selangor",
    destCardTitleMs: "Selangor",
    destCardSubEn: "LZS Zakat, My50 Transit",
    destCardSubMs: "Zakat LZS, Pas My50",
    extraCardTitleEn: "PTPTN & Federal",
    extraCardTitleMs: "PTPTN & Persekutuan",
    extraCardSubEn: "RM1,500 WPP, Tuition Track",
    extraCardSubMs: "WPP RM1,500, Laluan Yuran",
    viewBox: [-28, -32, 336, 316],
    bowFactor: -0.26,
    isFlight: false,
  },
  {
    from: "SBH",
    to: "WPKL",
    fromShort: "Sabah",
    toShort: "KL",
    labelEn: "Sabah → Kuala Lumpur",
    labelMs: "Sabah → Kuala Lumpur",
    highlightEn: "FlySiswa RM400 + BKNS",
    highlightMs: "FlySiswa RM400 + BKNS",
    originCardTitleEn: "Sabah",
    originCardTitleMs: "Sabah",
    originCardSubEn: "BUDI RM2,000, BKNS Grant",
    originCardSubMs: "BUDI RM2,000, Geran BKNS",
    destCardTitleEn: "Kuala Lumpur",
    destCardTitleMs: "Kuala Lumpur",
    destCardSubEn: "MAIWP Aid, RapidKL Pass",
    destCardSubMs: "Bantuan MAIWP, Pas RapidKL",
    extraCardTitleEn: "FlySiswa",
    extraCardTitleMs: "FlySiswa",
    extraCardSubEn: "RM400 Student Flight Voucher",
    extraCardSubMs: "Baucar Penerbangan RM400",
    viewBox: [-10, -88, 700, 442],
    bowFactor: -0.22,
    isFlight: true,
  },
  {
    from: "PNG",
    to: "JHR",
    fromShort: "Penang",
    toShort: "Johor",
    labelEn: "Penang → Johor",
    labelMs: "P. Pinang → Johor",
    highlightEn: "IPT Aid + Transit",
    highlightMs: "Bantuan IPT + Transit",
    originCardTitleEn: "Penang",
    originCardTitleMs: "Pulau Pinang",
    originCardSubEn: "i-Bita IPT Aid, Zakat PP",
    originCardSubMs: "Bantuan i-Bita, Zakat PP",
    destCardTitleEn: "Johor",
    destCardTitleMs: "Johor",
    destCardSubEn: "MAINJ Zakat, YPJ Support",
    destCardSubMs: "Zakat MAINJ, Sokongan YPJ",
    extraCardTitleEn: "Student Perks",
    extraCardTitleMs: "Manfaat Pelajar",
    extraCardSubEn: "Federal Grants, .edu.my Tools",
    extraCardSubMs: "Geran Pusat, Alat .edu.my",
    viewBox: [-22, -24, 332, 314],
    bowFactor: -0.24,
    isFlight: false,
  },
  {
    from: "SWK",
    to: "SGR",
    fromShort: "Sarawak",
    toShort: "Selangor",
    labelEn: "Sarawak → Selangor",
    labelMs: "Sarawak → Selangor",
    highlightEn: "FlySiswa + Yayasan Sarawak",
    highlightMs: "FlySiswa + Yayasan Sarawak",
    originCardTitleEn: "Sarawak",
    originCardTitleMs: "Sarawak",
    originCardSubEn: "Yayasan Sarawak, Laptop Aid",
    originCardSubMs: "Yayasan Sarawak, Baucar Laptop",
    destCardTitleEn: "Selangor",
    destCardTitleMs: "Selangor",
    destCardSubEn: "Campus Transit, Student Pass",
    destCardSubMs: "Transit Kampus, Pas Pelajar",
    extraCardTitleEn: "FlySiswa",
    extraCardTitleMs: "FlySiswa",
    extraCardSubEn: "RM400 Student Flight Voucher",
    extraCardSubMs: "Baucar Penerbangan RM400",
    viewBox: [-10, -82, 695, 438],
    bowFactor: -0.25,
    isFlight: true,
  },
];

const BENEFIT_SHORTCUTS: Array<{
  id: BenefitShortcutId;
  en: string;
  ms: string;
  href: string;
  Icon: typeof Coins;
  previewCorridor?: number;
}> = [
  { id: "zakat", en: "Zakat", ms: "Zakat", href: "/benefits?tab=cash", Icon: Coins },
  {
    id: "flysiswa",
    en: "FlySiswa",
    ms: "FlySiswa",
    href: "/benefits?tab=transit",
    Icon: Plane,
    previewCorridor: 1,
  },
  {
    id: "ptptn",
    en: "PTPTN",
    ms: "PTPTN",
    href: "/benefits?tab=scholarships",
    Icon: GraduationCap,
  },
  {
    id: "grants",
    en: "State Grants",
    ms: "Geran Negeri",
    href: "/benefits?tab=cash",
    Icon: Landmark,
  },
  {
    id: "transit",
    en: "Transit Passes",
    ms: "Pas Transit",
    href: "/benefits?tab=transit",
    Icon: TrainFront,
    previewCorridor: 0,
  },
];

const CERT_SHORTCUTS: Array<{
  id: FacultyId;
  en: string;
  ms: string;
  href: string;
  Icon: typeof Cloud;
}> = [
  {
    id: "TECH_CLOUD",
    en: "Tech & Cloud",
    ms: "Tech & Awan",
    href: "/certs?faculty=TECH_CLOUD",
    Icon: Cloud,
  },
  {
    id: "FINANCE_ACC",
    en: "Finance",
    ms: "Kewangan",
    href: "/certs?faculty=FINANCE_ACC",
    Icon: Briefcase,
  },
  {
    id: "ENG_ARCH",
    en: "Engineering",
    ms: "Kejuruteraan",
    href: "/certs?faculty=ENG_ARCH",
    Icon: Compass,
  },
  {
    id: "CREATIVE_GAME",
    en: "Creative",
    ms: "Kreatif",
    href: "/certs?faculty=CREATIVE_GAME",
    Icon: Palette,
  },
  {
    id: "HEALTH_EDU",
    en: "Health & Edu",
    ms: "Kesihatan & Edu",
    href: "/certs?faculty=HEALTH_EDU",
    Icon: HeartPulse,
  },
];

const GHOST_CERT_CARDS: Array<{
  label?: string;
  pos: string;
  rotate: string;
}> = [
  {
    label: "AWS Certified",
    pos: "top-[19%] left-[9%] w-44",
    rotate: "-rotate-6",
  },
  {
    label: "Professional Certification",
    pos: "top-[21%] right-[8%] w-48",
    rotate: "rotate-6",
  },
  {
    pos: "bottom-[22%] left-[10%] w-44",
    rotate: "-rotate-3",
  },
  {
    label: "SiswaMY Verified",
    pos: "bottom-[19%] right-[10%] w-44",
    rotate: "rotate-6",
  },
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
  const [hoveredBenefit, setHoveredBenefit] =
    useState<BenefitShortcutId | null>(null);
  const [hoveredFaculty, setHoveredFaculty] = useState<FacultyId | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const currentViewBoxRef = useRef<[number, number, number, number]>(
    ROLLING_CORRIDORS[0].viewBox
  );
  const navTimerRef = useRef<number | null>(null);
  const resetTimerRef = useRef<number | null>(null);

  const effectiveCorridorIndex =
    hoveredBenefit === "flysiswa"
      ? 1
      : hoveredBenefit === "transit"
        ? 0
        : corridorIndex;

  const activeCorridor = ROLLING_CORRIDORS[effectiveCorridorIndex];

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Auto-roll Malaysian student corridors every 4.2s (pauses while entering or hovering a pill)
  useEffect(() => {
    if (entering || hoveredBenefit || reducedMotion) return;

    const timer = window.setInterval(() => {
      setCorridorIndex((prev) => (prev + 1) % ROLLING_CORRIDORS.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [entering, hoveredBenefit, reducedMotion]);

  // Smoothly interpolate SVG viewBox camera between Peninsular & Full-Malaysia views
  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl) return;

    const fromVb = [...currentViewBoxRef.current] as [
      number,
      number,
      number,
      number,
    ];
    const toVb = activeCorridor.viewBox;

    if (reducedMotion) {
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
  }, [activeCorridor, reducedMotion]);

  // Compute current corridor arc geometry
  const corridorGeom = useMemo(() => {
    const fromGeo = STATE_GEOMETRY_MAP[activeCorridor.from];
    const toGeo = STATE_GEOMETRY_MAP[activeCorridor.to];
    const dx = toGeo.labelX - fromGeo.labelX;
    const dy = toGeo.labelY - fromGeo.labelY;
    const dist = Math.hypot(dx, dy);

    const mx = (fromGeo.labelX + toGeo.labelX) / 2;
    const my = (fromGeo.labelY + toGeo.labelY) / 2;

    const cx = activeCorridor.isFlight
      ? mx
      : mx + dist * activeCorridor.bowFactor;
    const cy = activeCorridor.isFlight
      ? Math.min(fromGeo.labelY, toGeo.labelY) - Math.min(72, dist * 0.16)
      : my - dist * 0.05;

    const arcPath = `M ${fromGeo.labelX} ${fromGeo.labelY} Q ${cx} ${cy} ${toGeo.labelX} ${toGeo.labelY}`;
    const strokeBase = activeCorridor.isFlight ? 1.45 : 0.92;

    return { fromGeo, toGeo, arcPath, strokeBase };
  }, [activeCorridor]);

  // Reset split state cleanly on Back navigation (bfcache), route return or tab visibility
  useEffect(() => {
    setEntering(null);
    setHovered(null);
    setHoveredBenefit(null);
    setHoveredFaculty(null);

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
    router.prefetch("/tools");
    router.prefetch("/compete");
    router.prefetch("/career");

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

    if (reducedMotion) {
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
  const emphasizeOrigin =
    hoveredBenefit === "zakat" || hoveredBenefit === "grants";
  const emphasizeDest = hoveredBenefit === "transit";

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

          <div className="hidden md:flex">
            <WorkspaceNavSwitcher active="home" lang={lang} />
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
      <main className="relative flex flex-1 flex-col divide-y divide-line md:flex-row md:divide-x md:divide-y-0">
        {/* LEFT HALF: Cartographic Rolling Malaysia Map + Student Benefits & Aid */}
        <section
          role="button"
          tabIndex={0}
          aria-label={
            lang === "ms"
              ? "Buka Peta & Bantuan Pelajar"
              : "Open Student Benefits & Aid"
          }
          onMouseEnter={() => setHovered("benefits")}
          onMouseLeave={() => {
            setHovered(null);
            setHoveredBenefit(null);
          }}
          onMouseMove={updateSpotlightVars}
          onClick={() => handleEnter("benefits")}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleEnter("benefits");
            }
          }}
          className={`group relative flex min-h-[48dvh] min-w-0 flex-1 cursor-pointer items-center justify-center overflow-hidden bg-[#F7F5EE] px-6 py-12 text-center outline-none transition-[flex-grow,opacity,background-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#020AFD] dark:bg-[#10130E] md:min-h-0 ${leftPaneClass}`}
        >
          {/* Subtle Cartographic Latitude/Longitude Grid & Reticle Labels */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-45 dark:opacity-30"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(139, 145, 92, 0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(139, 145, 92, 0.14) 1px, transparent 1px)",
              backgroundSize: "120px 120px",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden font-mono text-[9px] tracking-widest text-ink-muted/45 lg:block"
          >
            <span className="absolute left-[37%] top-4">102° E</span>
            <span className="absolute left-3 top-[28%]">5° N</span>
            <span className="absolute right-3 top-[28%]">5° N</span>
            <span className="absolute bottom-3 left-[36%]">102° E</span>
            <span className="absolute left-[18%] top-[52%] text-xs opacity-50">+</span>
            <span className="absolute right-[16%] top-[27%] text-xs opacity-50">+</span>
            <span className="absolute right-[14%] top-[54%] text-xs opacity-50">+</span>
          </div>

          {/* Rolling Real Malaysia Vector Map & Animated Corridor Pulse */}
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
                fillOpacity="0.13"
                stroke="currentColor"
                strokeOpacity="0.22"
                strokeWidth={strokeBase * 0.72}
              />
            ))}

            {MALAYSIA_STATE_GEOMETRIES.filter((g) => !g.isEnclave).map(
              (geo) => {
                const isOrigin = geo.code === activeCorridor.from;
                const isDest = geo.code === activeCorridor.to;
                const isEndpoint = isOrigin || isDest;
                const extraBoost =
                  (isOrigin && emphasizeOrigin) || (isDest && emphasizeDest);
                return (
                  <path
                    key={geo.code}
                    d={geo.path}
                    fill={isEndpoint ? "#020AFD" : "currentColor"}
                    fillOpacity={extraBoost ? 0.3 : isEndpoint ? 0.17 : 0.22}
                    stroke={isEndpoint ? "#020AFD" : "currentColor"}
                    strokeOpacity={extraBoost ? 0.92 : isEndpoint ? 0.65 : 0.44}
                    strokeWidth={
                      extraBoost
                        ? strokeBase * 1.9
                        : isEndpoint
                          ? strokeBase * 1.25
                          : strokeBase
                    }
                    className={
                      isEndpoint
                        ? "transition-all duration-500 dark:fill-[#4F6BFF] dark:stroke-[#7E96FF]"
                        : "transition-all duration-500"
                    }
                  />
                );
              }
            )}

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
              strokeWidth={strokeBase * 2.1}
              strokeLinecap="round"
              strokeDasharray={activeCorridor.isFlight ? "6 4" : undefined}
              initial={{ pathLength: 0, opacity: 0.4 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
              className="dark:stroke-[#6C8CFF]"
            />

            {/* Continuous Traveling Light Pulse Gliding Along the Route Arc */}
            {!reducedMotion && (
              <g key={`orb-${activeCorridor.from}-${activeCorridor.to}`}>
                <circle
                  r={strokeBase * 4.2}
                  fill="#6C8CFF"
                  fillOpacity="0.35"
                >
                  <animateMotion
                    dur="2.6s"
                    repeatCount="indefinite"
                    path={arcPath}
                  />
                </circle>
                <circle r={strokeBase * 2.1} fill="#FFFFFF">
                  <animateMotion
                    dur="2.6s"
                    repeatCount="indefinite"
                    path={arcPath}
                  />
                </circle>
              </g>
            )}

            {/* Origin Pin + State Micro-Label */}
            <circle
              cx={fromGeo.labelX}
              cy={fromGeo.labelY}
              r={strokeBase * (emphasizeOrigin ? 10 : 7)}
              fill="#020AFD"
              fillOpacity="0.2"
              className="transition-all duration-300 dark:fill-[#4F6BFF]"
            />
            <circle
              cx={fromGeo.labelX}
              cy={fromGeo.labelY}
              r={strokeBase * 3.1}
              fill="#020AFD"
              stroke="#FFFFFF"
              strokeWidth={strokeBase * 1.2}
              className="dark:fill-[#4F6BFF] dark:stroke-[#10130E]"
            />
            <text
              x={fromGeo.labelX + strokeBase * 9}
              y={fromGeo.labelY + strokeBase * 2.2}
              fontSize={strokeBase * 8.2}
              fontWeight="600"
              fill="currentColor"
              className="fill-ink-secondary/80"
            >
              {activeCorridor.fromShort}
            </text>

            {/* Destination Pin with Animated Radar Pulse + State Micro-Label */}
            <motion.circle
              key={`pulse-${activeCorridor.from}-${activeCorridor.to}`}
              cx={toGeo.labelX}
              cy={toGeo.labelY}
              fill="none"
              stroke="#020AFD"
              strokeWidth={strokeBase * 1.4}
              initial={{ r: strokeBase * 3, opacity: 0.85 }}
              animate={{ r: strokeBase * 13, opacity: 0 }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
              className="dark:stroke-[#7E96FF]"
            />
            <circle
              cx={toGeo.labelX}
              cy={toGeo.labelY}
              r={strokeBase * (emphasizeDest ? 4.4 : 3.2)}
              fill="#424E2D"
              stroke="#FFFFFF"
              strokeWidth={strokeBase * 1.2}
              className="dark:fill-[#8B915C] dark:stroke-[#10130E]"
            />
            <text
              x={toGeo.labelX + strokeBase * 9}
              y={toGeo.labelY + strokeBase * 2.2}
              fontSize={strokeBase * 8.2}
              fontWeight="600"
              fill="currentColor"
              className="fill-ink-secondary/80"
            >
              {activeCorridor.toShort}
            </text>
          </svg>

          {/* Subtle Ghost Corridor Callout Cards in Quiet Map Margins */}
          <AnimatePresence mode="wait">
            <motion.div
              key={`ghosts-${activeCorridor.from}-${activeCorridor.to}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 hidden xl:block"
            >
              {/* Top-Right Origin Aid Ghost Card */}
              <div className="absolute right-[7%] top-[23%] flex items-center gap-2.5 rounded-xl border border-line/65 bg-surface/65 px-3 py-2 text-left opacity-70 shadow-2xs backdrop-blur-md dark:border-white/8 dark:bg-[#171B14]/70 dark:opacity-65">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#020AFD]/10 text-[#020AFD] dark:bg-[#4F6BFF]/18 dark:text-[#8BA3FF]">
                  <Landmark className="h-3.5 w-3.5" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-ink">
                    {lang === "ms"
                      ? activeCorridor.originCardTitleMs
                      : activeCorridor.originCardTitleEn}
                  </p>
                  <p className="text-[10px] text-ink-muted">
                    {lang === "ms"
                      ? activeCorridor.originCardSubMs
                      : activeCorridor.originCardSubEn}
                  </p>
                </div>
              </div>

              {/* Mid-Left Corridor Perk Ghost Card */}
              <div className="absolute bottom-[30%] left-[6%] flex items-center gap-2.5 rounded-xl border border-line/65 bg-surface/65 px-3 py-2 text-left opacity-70 shadow-2xs backdrop-blur-md dark:border-white/8 dark:bg-[#171B14]/70 dark:opacity-65">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#020AFD]/10 text-[#020AFD] dark:bg-[#4F6BFF]/18 dark:text-[#8BA3FF]">
                  {activeCorridor.isFlight ? (
                    <Plane className="h-3.5 w-3.5" />
                  ) : (
                    <GraduationCap className="h-3.5 w-3.5" />
                  )}
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-ink">
                    {lang === "ms"
                      ? activeCorridor.extraCardTitleMs
                      : activeCorridor.extraCardTitleEn}
                  </p>
                  <p className="text-[10px] text-ink-muted">
                    {lang === "ms"
                      ? activeCorridor.extraCardSubMs
                      : activeCorridor.extraCardSubEn}
                  </p>
                </div>
              </div>

              {/* Bottom-Right Campus Aid Ghost Card */}
              <div className="absolute bottom-[14%] right-[8%] flex items-center gap-2.5 rounded-xl border border-line/65 bg-surface/65 px-3 py-2 text-left opacity-70 shadow-2xs backdrop-blur-md dark:border-white/8 dark:bg-[#171B14]/70 dark:opacity-65">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#424E2D]/14 text-[#424E2D] dark:bg-[#8B915C]/22 dark:text-[#CFD5A2]">
                  <TrainFront className="h-3.5 w-3.5" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-ink">
                    {lang === "ms"
                      ? activeCorridor.destCardTitleMs
                      : activeCorridor.destCardTitleEn}
                  </p>
                  <p className="text-[10px] text-ink-muted">
                    {lang === "ms"
                      ? activeCorridor.destCardSubMs
                      : activeCorridor.destCardSubEn}
                  </p>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Subtle Cursor Spotlight Glow (zero re-render) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            style={{
              background:
                "radial-gradient(460px circle at var(--mx, 50%) var(--my, 50%), rgba(139, 145, 92, 0.16), transparent 65%)",
            }}
          />

          {/* Soft Center Radial Wash so Headline & Bottom Caption Stay Crisp Over Route Arcs */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(247,245,238,0.82)_0%,rgba(247,245,238,0.42)_44%,rgba(247,245,238,0)_72%)] dark:bg-[radial-gradient(ellipse_at_center,rgba(16,19,14,0.86)_0%,rgba(16,19,14,0.46)_44%,rgba(16,19,14,0)_72%)]"
          />

          {/* Live Rolling Corridor Ticker Pill + 4 Interactive Route Dots (Top-Left) */}
          <div className="absolute left-4 top-4 z-20 flex flex-col items-start gap-2 sm:left-6 sm:top-6">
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
                  transition={{ duration: 0.22 }}
                  className="flex items-center gap-1.5"
                >
                  <MapPin className="h-3 w-3 text-[#020AFD] dark:text-[#7E96FF]" />
                  <span>
                    {lang === "ms"
                      ? activeCorridor.labelMs
                      : activeCorridor.labelEn}
                  </span>
                  <span className="hidden text-ink-muted sm:inline">/</span>
                  <span className="hidden text-ink-muted sm:inline">
                    {lang === "ms"
                      ? activeCorridor.highlightMs
                      : activeCorridor.highlightEn}
                  </span>
                </motion.span>
              </AnimatePresence>
            </button>

            <div
              className="flex items-center gap-1.5 pl-2"
              onClick={(e) => e.stopPropagation()}
            >
              {ROLLING_CORRIDORS.map((c, idx) => {
                const isActive = idx === effectiveCorridorIndex;
                return (
                  <button
                    key={`${c.from}-${c.to}`}
                    type="button"
                    aria-label={c.labelEn}
                    title={c.labelEn}
                    onClick={() => {
                      playUiSound("tick");
                      setCorridorIndex(idx);
                    }}
                    className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                      isActive
                        ? "w-4 bg-[#020AFD] dark:bg-[#6C8CFF]"
                        : "w-1.5 bg-ink-muted/35 hover:bg-ink-muted/70"
                    }`}
                  />
                );
              })}
            </div>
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

            {/* Clickable Deep-Link Shortcut Pills with Icons & Live Map Preview */}
            <div className="mt-5 flex flex-wrap justify-center gap-1.5">
              {BENEFIT_SHORTCUTS.map(({ id, en, ms, href, Icon }) => {
                const active = hoveredBenefit === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onMouseEnter={() => setHoveredBenefit(id)}
                    onMouseLeave={() => setHoveredBenefit(null)}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEnter("benefits", href);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium shadow-2xs backdrop-blur-xs transition duration-200 hover:-translate-y-0.5 cursor-pointer ${
                      active
                        ? "border-[#020AFD]/60 bg-[#020AFD]/10 text-[#020AFD] dark:border-[#6C8CFF]/70 dark:bg-[#4F6BFF]/22 dark:text-white"
                        : "border-line bg-surface/95 text-ink-secondary hover:border-[#020AFD]/50 hover:text-[#020AFD] dark:hover:text-[#7E96FF]"
                    }`}
                  >
                    <Icon className="h-3 w-3 opacity-80" />
                    <span>{lang === "ms" ? ms : en}</span>
                  </button>
                );
              })}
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

        {/* RIGHT HALF: Frosted Dual Logo Marquee + Certificate Wireframes + Interactive Faculty Spotlight */}
        <section
          role="button"
          tabIndex={0}
          aria-label={
            lang === "ms"
              ? "Buka Direktori Sijil Industri"
              : "Open Student Certifications Directory"
          }
          onMouseEnter={() => setHovered("certs")}
          onMouseLeave={() => {
            setHovered(null);
            setHoveredFaculty(null);
          }}
          onMouseMove={updateSpotlightVars}
          onClick={() => handleEnter("certs")}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleEnter("certs");
            }
          }}
          className={`group relative flex min-h-[48dvh] min-w-0 flex-1 cursor-pointer items-center justify-center overflow-hidden bg-[#F4F7FC] px-6 py-12 text-center outline-none transition-[flex-grow,opacity,background-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#020AFD] dark:bg-[#0B0F1A] md:min-h-0 ${rightPaneClass}`}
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

          {/* Subtle Radial Indigo Center Atmosphere */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(2,10,253,0.06)_0%,transparent_64%)] dark:bg-[radial-gradient(ellipse_at_center,rgba(79,107,255,0.14)_0%,transparent_62%)]"
          />

          {/* Faint Floating Tilted Certificate Wireframes Behind Center Space */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden lg:block"
          >
            {GHOST_CERT_CARDS.map((card, i) => (
              <div
                key={i}
                className={`absolute rounded-2xl border border-[#020AFD]/12 bg-white/40 p-3.5 text-center opacity-60 backdrop-blur-[2px] transition duration-500 group-hover:opacity-80 dark:border-[#6C8CFF]/14 dark:bg-[#141B2D]/45 dark:opacity-55 dark:group-hover:opacity-75 ${card.pos} ${card.rotate}`}
              >
                <div className="rounded-xl border border-dashed border-[#020AFD]/12 px-3 py-3 dark:border-white/8">
                  <div className="mx-auto flex h-6 w-6 items-center justify-center rounded-full border border-[#020AFD]/20 text-[#020AFD]/45 dark:border-white/15 dark:text-[#8BA3FF]/55">
                    <Award className="h-3 w-3" />
                  </div>
                  {card.label ? (
                    <p className="mt-2 truncate text-[10px] font-semibold tracking-tight text-ink-secondary/75 dark:text-slate-200/75">
                      {card.label}
                    </p>
                  ) : (
                    <div className="mx-auto mt-2.5 h-1.5 w-20 rounded-full bg-ink-muted/18 dark:bg-white/12" />
                  )}
                  <div className="mx-auto mt-2 h-1 w-24 rounded-full bg-ink-muted/14 dark:bg-white/8" />
                  <div className="mx-auto mt-1.5 h-1 w-14 rounded-full bg-ink-muted/10 dark:bg-white/6" />
                </div>
              </div>
            ))}
          </div>

          {/* Subtle Cursor Spotlight Glow (zero re-render) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            style={{
              background:
                "radial-gradient(460px circle at var(--mx, 50%) var(--my, 50%), rgba(79, 107, 255, 0.16), transparent 65%)",
            }}
          />

          {/* Top Rolling Logo-Only Frosted Marquee Ribbon (drifts left) */}
          {MARQUEE_ROW_1.length > 0 && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-5 overflow-hidden sm:top-7"
              style={{
                maskImage:
                  "linear-gradient(to right, transparent, black 10%, black 90%, transparent)",
                WebkitMaskImage:
                  "linear-gradient(to right, transparent, black 10%, black 90%, transparent)",
              }}
            >
              <div className="animate-marquee-left flex w-max items-center gap-3">
                {[...MARQUEE_ROW_1, ...MARQUEE_ROW_1].map((brand, idx) => {
                  const isMatch =
                    !hoveredFaculty ||
                    brand.faculties.includes(hoveredFaculty);
                  const isHighlighted =
                    Boolean(hoveredFaculty) &&
                    brand.faculties.includes(hoveredFaculty as FacultyId);
                  return (
                    <div
                      key={`r1-${brand.name}-${idx}`}
                      title={brand.name}
                      className={`flex h-11 w-[82px] shrink-0 items-center justify-center rounded-xl border px-3 backdrop-blur-md transition duration-300 ${
                        isHighlighted
                          ? "scale-105 border-[#020AFD]/60 bg-white shadow-[0_0_18px_rgba(2,10,253,0.22)] dark:border-[#6C8CFF]/80 dark:bg-[#19223A] dark:shadow-[0_0_18px_rgba(79,107,255,0.35)]"
                          : "border-line/70 bg-white/88 dark:border-white/10 dark:bg-[#131927]/82"
                      } ${isMatch ? "opacity-90 group-hover:opacity-100" : "opacity-20"}`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={brand.src}
                        alt=""
                        className={`h-5 w-auto max-w-[60px] object-contain transition duration-300 ${
                          brand.darkInvert
                            ? "dark:invert dark:hue-rotate-180 dark:brightness-110"
                            : "dark:brightness-110"
                        }`}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Bottom Rolling Logo-Only Frosted Marquee Ribbon (drifts right) */}
          {MARQUEE_ROW_2.length > 0 && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-5 overflow-hidden sm:bottom-7 md:bottom-20"
              style={{
                maskImage:
                  "linear-gradient(to right, transparent, black 10%, black 90%, transparent)",
                WebkitMaskImage:
                  "linear-gradient(to right, transparent, black 10%, black 90%, transparent)",
              }}
            >
              <div className="animate-marquee-right flex w-max items-center gap-3">
                {[...MARQUEE_ROW_2, ...MARQUEE_ROW_2].map((brand, idx) => {
                  const isMatch =
                    !hoveredFaculty ||
                    brand.faculties.includes(hoveredFaculty);
                  const isHighlighted =
                    Boolean(hoveredFaculty) &&
                    brand.faculties.includes(hoveredFaculty as FacultyId);
                  return (
                    <div
                      key={`r2-${brand.name}-${idx}`}
                      title={brand.name}
                      className={`flex h-11 w-[82px] shrink-0 items-center justify-center rounded-xl border px-3 backdrop-blur-md transition duration-300 ${
                        isHighlighted
                          ? "scale-105 border-[#020AFD]/60 bg-white shadow-[0_0_18px_rgba(2,10,253,0.22)] dark:border-[#6C8CFF]/80 dark:bg-[#19223A] dark:shadow-[0_0_18px_rgba(79,107,255,0.35)]"
                          : "border-line/70 bg-white/88 dark:border-white/10 dark:bg-[#131927]/82"
                      } ${isMatch ? "opacity-90 group-hover:opacity-100" : "opacity-20"}`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={brand.src}
                        alt=""
                        className={`h-5 w-auto max-w-[60px] object-contain transition duration-300 ${
                          brand.darkInvert
                            ? "dark:invert dark:hue-rotate-180 dark:brightness-110"
                            : "dark:brightness-110"
                        }`}
                      />
                    </div>
                  );
                })}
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

            {/* Clickable Deep-Link Faculty Shortcut Pills with Icons & Live Marquee Spotlight */}
            <div className="mt-5 flex flex-wrap justify-center gap-1.5">
              {CERT_SHORTCUTS.map(({ id, en, ms, href, Icon }) => {
                const active = hoveredFaculty === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onMouseEnter={() => setHoveredFaculty(id)}
                    onMouseLeave={() => setHoveredFaculty(null)}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEnter("certs", href);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium shadow-2xs backdrop-blur-xs transition duration-200 hover:-translate-y-0.5 cursor-pointer ${
                      active
                        ? "border-[#020AFD]/60 bg-[#020AFD]/10 text-[#020AFD] shadow-[0_0_14px_rgba(2,10,253,0.18)] dark:border-[#6C8CFF]/75 dark:bg-[#4F6BFF]/25 dark:text-white dark:shadow-[0_0_16px_rgba(79,107,255,0.3)]"
                        : "border-line bg-surface/95 text-ink-secondary hover:border-[#020AFD]/50 hover:text-[#020AFD] dark:hover:text-[#7E96FF]"
                    }`}
                  >
                    <Icon className="h-3 w-3 opacity-80" />
                    <span>{lang === "ms" ? ms : en}</span>
                  </button>
                );
              })}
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
        {/* Floating Frosted Quick-Launch Dock for /tools & /compete */}
        <div className="pointer-events-none z-20 flex justify-center border-t border-line bg-canvas/90 px-4 py-3 md:absolute md:inset-x-0 md:bottom-4 md:border-t-0 md:bg-transparent md:py-0">
          <div className="pointer-events-auto inline-flex flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-line-strong/80 bg-surface/92 p-1.5 shadow-lg backdrop-blur-md dark:bg-[#11151C]/90">
            <Link
              href="/tools"
              onClick={() => playUiSound("tick")}
              className="inline-flex items-center gap-2 rounded-xl border border-transparent px-3 py-1.5 text-[11px] font-semibold text-ink transition hover:border-[#020AFD]/35 hover:bg-[#020AFD]/8 hover:text-[#020AFD] dark:hover:border-[#4F6BFF]/45 dark:hover:bg-[#4F6BFF]/16 dark:hover:text-[#A5B8FF]"
            >
              <Calculator className="h-3.5 w-3.5 text-[#020AFD] dark:text-[#7E96FF]" />
              <span>
                {lang === "ms"
                  ? "Kalkulator PNGK & B40"
                  : "Student Calculators (CGPA & B40)"}
              </span>
              <ArrowRight className="h-3 w-3 opacity-70" />
            </Link>

            <span className="hidden h-4 w-px bg-line sm:inline-block" />

            <Link
              href="/compete"
              onClick={() => playUiSound("tick")}
              className="inline-flex items-center gap-2 rounded-xl border border-transparent px-3 py-1.5 text-[11px] font-semibold text-ink transition hover:border-[#020AFD]/35 hover:bg-[#020AFD]/8 hover:text-[#020AFD] dark:hover:border-[#4F6BFF]/45 dark:hover:bg-[#4F6BFF]/16 dark:hover:text-[#A5B8FF]"
            >
              <Trophy className="h-3.5 w-3.5 text-amber-500" />
              <span>
                {lang === "ms"
                  ? "Hackathon & Cabaran (10)"
                  : "Hackathons & Challenges (10)"}
              </span>
              <ArrowRight className="h-3 w-3 opacity-70" />
            </Link>

            <span className="hidden h-4 w-px bg-line sm:inline-block" />

            <Link
              href="/career"
              onClick={() => playUiSound("tick")}
              className="inline-flex items-center gap-2 rounded-xl border border-transparent px-3 py-1.5 text-[11px] font-semibold text-ink transition hover:border-[#020AFD]/35 hover:bg-[#020AFD]/8 hover:text-[#020AFD] dark:hover:border-[#4F6BFF]/45 dark:hover:bg-[#4F6BFF]/16 dark:hover:text-[#A5B8FF]"
            >
              <Briefcase className="h-3.5 w-3.5 text-emerald-500" />
              <span>
                {lang === "ms"
                  ? "LI & Templat Pelajar"
                  : "Internships & Templates"}
              </span>
              <ArrowRight className="h-3 w-3 opacity-70" />
            </Link>
          </div>
        </div>
      </main>

      {/* Pinned Quiet Editorial Footer */}
      <footer className="border-t border-line bg-surface/80 backdrop-blur-xs">
        <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 text-[11px] text-ink-muted sm:px-6">
          <span>
            SiswaMY:{" "}
            {lang === "ms"
              ? "Direktori Bantuan & Sijil Pelajar Rasmi Malaysia"
              : "Official Malaysian Student Aid & Certification Directory"}
          </span>
          <div className="flex items-center gap-2.5">
            <Link href="/benefits" className="hidden hover:text-ink sm:inline">
              {lang === "ms" ? "Bantuan" : "Benefits"}
            </Link>
            <span aria-hidden="true" className="hidden h-1 w-1 rounded-full bg-ink-muted/50 sm:inline-block" />
            <Link href="/certs" className="hidden hover:text-ink sm:inline">
              {lang === "ms" ? "Sijil" : "Certs"}
            </Link>
            <span aria-hidden="true" className="hidden h-1 w-1 rounded-full bg-ink-muted/50 sm:inline-block" />
            <Link href="/tools" className="hidden hover:text-ink sm:inline">
              {lang === "ms" ? "Kalkulator" : "Tools"}
            </Link>
            <span aria-hidden="true" className="hidden h-1 w-1 rounded-full bg-ink-muted/50 sm:inline-block" />
            <Link href="/compete" className="hidden hover:text-ink sm:inline">
              {lang === "ms" ? "Pertandingan" : "Compete"}
            </Link>
            <span aria-hidden="true" className="hidden h-1 w-1 rounded-full bg-ink-muted/50 sm:inline-block" />
            <Link href="/career" className="hidden hover:text-ink sm:inline">
              {lang === "ms" ? "Kerjaya" : "Career"}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
