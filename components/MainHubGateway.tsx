"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  ArrowRight,
  GraduationCap,
  Send,
} from "lucide-react";
import SoundToggle from "@/components/SoundToggle";
import { ThemeToggle } from "@/components/ThemeProvider";
import { playUiSound } from "@/lib/ui/sound";

const LANG_STORAGE_KEY = "siswamy_lang_v1";

const FLOATING_CERT_LOGOS: Array<{
  name: string;
  src: string;
  pos: string;
}> = [
  {
    "name": "AWS",
    "src": "/logos/aws-student-rewards-builder-center.svg",
    "pos": "top-[16%] left-[14%]"
  },
  {
    "name": "Oracle",
    "src": "/logos/oracle-oci-ai-free-certifications.svg",
    "pos": "top-[11%] left-[47%]"
  },
  {
    "name": "Microsoft",
    "src": "/logos/microsoft-applied-skills-academic-certs.png",
    "pos": "top-[18%] right-[12%]"
  },
  {
    "name": "ACCA",
    "src": "/logos/acca-accelerate-malaysia.svg",
    "pos": "bottom-[15%] left-[15%]"
  },
  {
    "name": "Google",
    "src": "/logos/google-career-certificates-gemilang-my.png",
    "pos": "bottom-[14%] right-[14%]"
  },
  {
    "name": "CFA",
    "src": "/logos/cfa-program-student-access-scholarships.png",
    "pos": "bottom-[28%] right-[8%] hidden xl:flex"
  }
];

export default function MainHubGateway() {
  const router = useRouter();
  const [lang, setLang] = useState<"en" | "ms">("en");
  const [hovered, setHovered] = useState<"benefits" | "certs" | null>(null);
  const [entering, setEntering] = useState<"benefits" | "certs" | null>(null);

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

  function handleEnter(target: "benefits" | "certs") {
    if (entering) return;
    playUiSound("tick");
    setEntering(target);
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const href = target === "benefits" ? "/benefits" : "/certs";
    if (reduced) {
      router.push(href);
      return;
    }
    window.setTimeout(() => {
      router.push(href);
    }, 170);
  }

  const leftFlexClass =
    entering === "benefits"
      ? "md:flex-[3.2]"
      : entering === "certs"
        ? "md:flex-[0.25] opacity-0"
        : hovered === "benefits"
          ? "md:flex-[1.24]"
          : hovered === "certs"
            ? "md:flex-[0.76]"
            : "md:flex-1";

  const rightFlexClass =
    entering === "certs"
      ? "md:flex-[3.2]"
      : entering === "benefits"
        ? "md:flex-[0.25] opacity-0"
        : hovered === "certs"
          ? "md:flex-[1.24]"
          : hovered === "benefits"
            ? "md:flex-[0.76]"
            : "md:flex-1";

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
        {/* LEFT HALF: Student Benefits & Aid (Warm Sand Cartographic Tint) */}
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
          onClick={() => handleEnter("benefits")}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleEnter("benefits");
            }
          }}
          className={`group relative flex min-h-[44dvh] flex-1 cursor-pointer items-center justify-center overflow-hidden bg-[#F7F5EE] px-6 py-12 text-center outline-none transition-[flex-grow,opacity,background-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#020AFD] dark:bg-[#11140E] md:min-h-0 ${leftFlexClass} ${
            hovered === "certs" && !entering ? "opacity-80" : "opacity-100"
          }`}
        >
          {/* Subtle Topographic Contours & Glowing Corridor Arc Backdrop */}
          <svg
            aria-hidden="true"
            viewBox="0 0 720 760"
            fill="none"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover text-[#8C8572]/35 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03] dark:text-[#8B915C]/20"
            preserveAspectRatio="xMidYMid slice"
          >
            {/* Subtle cartographic contour waves */}
            <path
              d="M-30 90 C 90 140, 140 240, 110 350 C 80 460, 170 550, 290 610 C 390 660, 480 650, 610 560 C 660 520, 710 470, 760 440"
              stroke="currentColor"
              strokeWidth="1.2"
            />
            <path
              d="M-50 175 C 60 220, 105 305, 85 415 C 65 520, 165 620, 310 665 C 440 705, 550 675, 670 570"
              stroke="currentColor"
              strokeWidth="1"
            />
            <path
              d="M35 -20 C 130 80, 190 190, 175 310 C 160 420, 235 495, 360 540 C 485 585, 615 510, 740 385"
              stroke="currentColor"
              strokeWidth="0.9"
              strokeDasharray="4 6"
            />
            <path
              d="M420 770 C 460 660, 560 605, 650 510 C 690 465, 725 430, 760 390"
              stroke="currentColor"
              strokeWidth="1.1"
            />

            {/* Stylized KTN -> SGR glowing cobalt corridor curve on the left flank */}
            <path
              d="M 88 308 Q 134 388 122 478"
              stroke="#020AFD"
              strokeOpacity="0.22"
              strokeWidth="9"
              strokeLinecap="round"
            />
            <path
              d="M 88 308 Q 134 388 122 478"
              stroke="#020AFD"
              strokeWidth="2.6"
              strokeLinecap="round"
              className="dark:stroke-[#4F6BFF]"
            />

            {/* Home Pin (KTN) */}
            <circle cx="88" cy="308" r="11" fill="#020AFD" fillOpacity="0.16" />
            <circle cx="88" cy="308" r="4.5" fill="#020AFD" className="dark:fill-[#4F6BFF]" />
            <circle cx="88" cy="308" r="2" fill="#FFFFFF" />

            {/* Campus Pin (SGR) */}
            <circle cx="122" cy="478" r="10" fill="#424E2D" fillOpacity="0.18" />
            <circle cx="122" cy="478" r="4.5" fill="#424E2D" className="dark:fill-[#8B915C]" />
            <circle cx="122" cy="478" r="2" fill="#FFFFFF" />
          </svg>

          {/* Subtle Corridor Pin Labels on Wide Desktop */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-8 top-[37%] hidden rounded-md border border-line/80 bg-surface/85 px-2 py-0.5 font-mono text-[10px] font-semibold text-ink-secondary shadow-2xs backdrop-blur-xs xl:inline-flex"
          >
            KTN · {lang === "ms" ? "Asal" : "Home"}
          </span>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-14 top-[65%] hidden rounded-md border border-line/80 bg-surface/85 px-2 py-0.5 font-mono text-[10px] font-semibold text-ink-secondary shadow-2xs backdrop-blur-xs xl:inline-flex"
          >
            SGR · {lang === "ms" ? "Kampus" : "Campus"}
          </span>

          {/* Centered Editorial Content */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex max-w-md flex-col items-center"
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

            <div className="mt-5 flex flex-wrap justify-center gap-1.5">
              {[
                "Zakat",
                "FlySiswa",
                "PTPTN",
                lang === "ms" ? "Geran Negeri" : "State Grants",
                lang === "ms" ? "Pas Transit" : "Transit Passes",
              ].map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-line bg-surface/95 px-2.5 py-1 text-[11px] font-medium text-ink-secondary shadow-2xs backdrop-blur-xs"
                >
                  {tag}
                </span>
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

        {/* RIGHT HALF: Free & Sponsored Certifications (Cool Slate-Blue Dot-Grid Tint) */}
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
          onClick={() => handleEnter("certs")}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleEnter("certs");
            }
          }}
          className={`group relative flex min-h-[44dvh] flex-1 cursor-pointer items-center justify-center overflow-hidden bg-[#F4F7FC] px-6 py-12 text-center outline-none transition-[flex-grow,opacity,background-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#020AFD] dark:bg-[#0D111A] md:min-h-0 ${rightFlexClass} ${
            hovered === "benefits" && !entering ? "opacity-80" : "opacity-100"
          }`}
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

          {/* Faint Floating Monochrome Provider Marks */}
          {FLOATING_CERT_LOGOS.map((brand) => (
            <div
              key={brand.name}
              aria-hidden="true"
              className={`pointer-events-none absolute hidden items-center justify-center rounded-2xl border border-line/50 bg-white/55 px-3 py-2 opacity-[0.34] grayscale transition duration-500 group-hover:opacity-[0.55] dark:border-white/10 dark:bg-white/6 dark:opacity-[0.26] dark:group-hover:opacity-[0.45] lg:flex ${brand.pos}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={brand.src}
                alt=""
                className="h-5 w-auto max-w-[68px] object-contain dark:invert"
              />
            </div>
          ))}

          {/* Centered Editorial Content */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.34, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex max-w-md flex-col items-center"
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

            <div className="mt-5 flex flex-wrap justify-center gap-1.5">
              {[
                lang === "ms" ? "Tech & Awan" : "Tech & Cloud",
                lang === "ms" ? "Kewangan" : "Finance",
                lang === "ms" ? "Kejuruteraan" : "Engineering",
                lang === "ms" ? "Kreatif" : "Creative",
                lang === "ms" ? "Kesihatan & Edu" : "Health & Edu",
              ].map((fac) => (
                <span
                  key={fac}
                  className="rounded-full border border-line bg-surface/95 px-2.5 py-1 text-[11px] font-medium text-ink-secondary shadow-2xs backdrop-blur-xs"
                >
                  {fac}
                </span>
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
