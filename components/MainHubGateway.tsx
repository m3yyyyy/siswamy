"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  ArrowRight,
  Award,
  Compass,
  GraduationCap,
  MapPin,
  Send,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import SoundToggle from "@/components/SoundToggle";
import { ThemeToggle } from "@/components/ThemeProvider";
import { playUiSound } from "@/lib/ui/sound";

const LANG_STORAGE_KEY = "siswamy_lang_v1";

export default function MainHubGateway() {
  const router = useRouter();
  const [lang, setLang] = useState<"en" | "ms">("en");

  // Sync saved language & forward legacy shared query links seamlessly
  useEffect(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === "ms" || saved === "en") setLang(saved);
    } catch {
      // Ignore storage access issues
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

  return (
    <div className="flex min-h-screen flex-col">
      {/* Minimal Editorial Navbar */}
      <header className="glass-panel sticky top-0 z-30 border-x-0 border-t-0">
        <div className="mx-auto flex w-full max-w-[1280px] items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#020AFD] text-white shadow-xs dark:bg-[#4F6BFF]">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-base font-bold tracking-tight text-ink">
                SiswaMY
              </span>
              <span className="hidden text-[11px] text-ink-muted sm:block">
                {lang === "ms"
                  ? "Hab Bantuan & Sijil Pelajar Malaysia"
                  : "Malaysian Student Benefits & Certs Hub"}
              </span>
            </div>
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

      {/* Main Two-Pillar Selection Canvas */}
      <main className="mx-auto flex w-full max-w-[1160px] flex-1 flex-col justify-center px-4 py-10 sm:px-6 sm:py-14">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto max-w-2xl text-center"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/90 px-3.5 py-1 text-[11px] font-semibold text-ink-secondary shadow-2xs backdrop-blur-xs">
            <ShieldCheck className="h-3.5 w-3.5 text-[#020AFD] dark:text-[#7E96FF]" />
            <span>
              {lang === "ms"
                ? "83 Skim Rasmi Disahkan · Percuma · Tanpa Log Masuk"
                : "83 Verified Official Schemes · 100% Free · No Login"}
            </span>
          </div>

          <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
            {lang === "ms"
              ? "Pilih laluan manfaat pelajar anda."
              : "Choose where you want to start."}
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-[15px]">
            {lang === "ms"
              ? "Semak geran negeri, zakat IPT & subsidi mengikut koridor negeri anda, atau teroka sijil industri percuma mengikut fakulti."
              : "Match Malaysian state grants, Zakat & transit subsidies to your Home ⇄ Campus corridor, or explore free industry certifications by faculty."}
          </p>
        </motion.div>

        {/* Two Tactile Pillar Cards */}
        <div className="mt-9 grid grid-cols-1 gap-5 md:grid-cols-2 lg:gap-6">
          {/* Pillar 1: Student Benefits & Aid */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.36, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
          >
            <Link
              href="/benefits"
              onClick={() => playUiSound("tick")}
              className="group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-line bg-surface p-6 shadow-xs transition duration-200 hover:-translate-y-1 hover:border-[#020AFD]/50 hover:shadow-xl sm:p-7"
            >
              {/* Subtle Cartographic Dot Backdrop */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-45 transition-opacity duration-300 group-hover:opacity-70 dark:opacity-25"
                style={{
                  backgroundImage:
                    "radial-gradient(rgba(115, 115, 114, 0.22) 1px, transparent 1px)",
                  backgroundSize: "18px 18px",
                  maskImage:
                    "linear-gradient(to bottom left, rgba(0,0,0,0.8), transparent 72%)",
                  WebkitMaskImage:
                    "linear-gradient(to bottom left, rgba(0,0,0,0.8), transparent 72%)",
                }}
              />

              <div className="relative z-10">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#020AFD]/10 px-3 py-1 text-[11px] font-bold text-[#020AFD] dark:bg-[#4F6BFF]/20 dark:text-[#A5B8FF]">
                    <MapPin className="h-3.5 w-3.5" />
                    <span>
                      {lang === "ms"
                        ? "58+ Skim · Peta Koridor 16 Negeri"
                        : "58+ Schemes · 16-State Corridor Map"}
                    </span>
                  </span>
                  <span className="flex h-9 w-9 items-center justify-center rounded-2xl border border-line bg-elevated/80 text-ink transition group-hover:border-[#020AFD]/40 group-hover:bg-[#020AFD] group-hover:text-white dark:group-hover:bg-[#4F6BFF]">
                    <Compass className="h-4 w-4" />
                  </span>
                </div>

                <h2 className="mt-5 text-xl font-extrabold tracking-tight text-ink sm:text-2xl">
                  {lang === "ms"
                    ? "Bantuan, Geran & Zakat Pelajar"
                    : "Student Benefits & Financial Aid"}
                </h2>

                <p className="mt-2 text-xs leading-relaxed text-ink-muted sm:text-[13px]">
                  {lang === "ms"
                    ? "Bantuan persekutuan, semua 14 geran negeri & zakat IPT, baucar FlySiswa, pas MyRapid/KTMB, biasiswa JPA/MARA serta bantuan kecemasan."
                    : "Federal aid, all 14 state IPT grants & Zakat, FlySiswa flight vouchers, MyRapid/KTMB passes, JPA/MARA scholarships, and campus welfare."}
                </p>

                {/* Stylized Corridor Preview Strip */}
                <div className="mt-5 rounded-2xl border border-line bg-[#F7F6F2] p-3.5 dark:bg-[#121610]">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-ink">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-[#020AFD] dark:bg-[#4F6BFF]" />
                      <span>Kelantan (KTN)</span>
                    </span>
                    <span className="flex-1 border-t border-dashed border-[#020AFD]/50 dark:border-[#6C8CFF]/50" />
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-[#424E2D] dark:bg-[#8B915C]" />
                      <span>Selangor (SGR)</span>
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {[
                      lang === "ms" ? "Tunai & Zakat" : "Cash & Zakat",
                      "FlySiswa RM400",
                      "PTPTN & JPA",
                      "MyRapid & KTMB",
                      lang === "ms" ? "Kecemasan" : "Emergency Aid",
                    ].map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md border border-line bg-surface/90 px-2 py-0.5 text-[10px] font-semibold text-ink-secondary"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="relative z-10 mt-6 flex items-center justify-between rounded-2xl bg-[#0B0E08] px-4 py-3 text-xs font-bold text-white transition group-hover:bg-[#020AFD] dark:bg-[#F4F4F2] dark:text-[#0B0E08] dark:group-hover:bg-[#4F6BFF] dark:group-hover:text-white">
                <span>
                  {lang === "ms"
                    ? "Buka Peta & Bantuan Pelajar"
                    : "Explore Student Benefits Map"}
                </span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </div>
            </Link>
          </motion.div>

          {/* Pillar 2: Free & Sponsored Certifications */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.36, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
          >
            <Link
              href="/certs"
              onClick={() => playUiSound("tick")}
              className="group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-line bg-surface p-6 shadow-xs transition duration-200 hover:-translate-y-1 hover:border-[#020AFD]/50 hover:shadow-xl sm:p-7"
            >
              {/* Subtle Diagonal Grid Accent */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-40 transition-opacity duration-300 group-hover:opacity-65 dark:opacity-20"
                style={{
                  backgroundImage:
                    "radial-gradient(rgba(2, 10, 253, 0.18) 1px, transparent 1px)",
                  backgroundSize: "20px 20px",
                  maskImage:
                    "linear-gradient(to bottom left, rgba(0,0,0,0.75), transparent 72%)",
                  WebkitMaskImage:
                    "linear-gradient(to bottom left, rgba(0,0,0,0.75), transparent 72%)",
                }}
              />

              <div className="relative z-10">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#424E2D]/12 px-3 py-1 text-[11px] font-bold text-[#424E2D] dark:bg-[#8B915C]/22 dark:text-[#CFD5A2]">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>
                      {lang === "ms"
                        ? "25+ Sijil Industri · Semua Fakulti"
                        : "25+ Industry Certs · All Faculties"}
                    </span>
                  </span>
                  <span className="flex h-9 w-9 items-center justify-center rounded-2xl border border-line bg-elevated/80 text-ink transition group-hover:border-[#020AFD]/40 group-hover:bg-[#020AFD] group-hover:text-white dark:group-hover:bg-[#4F6BFF]">
                    <Award className="h-4 w-4" />
                  </span>
                </div>

                <h2 className="mt-5 text-xl font-extrabold tracking-tight text-ink sm:text-2xl">
                  {lang === "ms"
                    ? "Sijil Industri & Kemahiran Percuma"
                    : "Free & Sponsored Certifications"}
                </h2>

                <p className="mt-2 text-xs leading-relaxed text-ink-muted sm:text-[13px]">
                  {lang === "ms"
                    ? "Baucar peperiksaan awan & AI percuma, tajaan kertas perakaunan, lesen CAD dan sijil antarabangsa yang disusun mengikut fakulti."
                    : "100% free cloud & AI exam vouchers, sponsored accounting papers, CAD credentials, and global UN/WHO certificates — organized by faculty."}
                </p>

                {/* Faculty & Provider Preview Strip */}
                <div className="mt-5 rounded-2xl border border-line bg-[#F7F6F2] p-3.5 dark:bg-[#121610]">
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      lang === "ms" ? "Tech & Awan" : "Tech & Cloud",
                      lang === "ms" ? "Akaun & Kewangan" : "Accounting & Finance",
                      lang === "ms" ? "Kejuruteraan & GIS" : "Engineering & GIS",
                      lang === "ms" ? "Kesihatan & Medik" : "Health & Edu",
                      lang === "ms" ? "Undang-Undang & Biz" : "Law & Biz",
                      lang === "ms" ? "Kreatif & 3D" : "Creative & 3D",
                    ].map((fac) => (
                      <span
                        key={fac}
                        className="rounded-md border border-line bg-surface/90 px-2 py-0.5 text-[10px] font-semibold text-ink-secondary"
                      >
                        {fac}
                      </span>
                    ))}
                  </div>
                  <p className="mt-3 truncate font-mono text-[10px] font-medium text-ink-muted">
                    AWS · Oracle · Google · Microsoft · ACCA · CFA · MICPA · Yayasan Peneraju
                  </p>
                </div>
              </div>

              <div className="relative z-10 mt-6 flex items-center justify-between rounded-2xl border border-line-strong bg-elevated/80 px-4 py-3 text-xs font-bold text-ink transition group-hover:border-[#020AFD] group-hover:bg-[#020AFD] group-hover:text-white dark:group-hover:border-[#4F6BFF] dark:group-hover:bg-[#4F6BFF]">
                <span>
                  {lang === "ms"
                    ? "Teroka Direktori Sijil & Kemahiran"
                    : "Explore Certifications Directory"}
                </span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </div>
            </Link>
          </motion.div>
        </div>

        {/* Calm Footer Strip */}
        <footer className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5 text-[11px] text-ink-muted">
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            <span>
              SiswaMY ·{" "}
              {lang === "ms"
                ? "Direktori bantuan & sijil pelajar rasmi Malaysia"
                : "Official Malaysian student aid & certification directory"}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <a
              href="https://t.me/siswamy_reminders_bot"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-ink"
            >
              @siswamy_reminders_bot
            </a>
            <Link href="/admin/triage" className="hover:text-ink">
              Admin Triage
            </Link>
          </div>
        </footer>
      </main>
    </div>
  );
}
