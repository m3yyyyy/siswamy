"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  Coins,
  GraduationCap,
  Info,
  Landmark,
  Send,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import SoundToggle from "@/components/SoundToggle";
import { ThemeToggle } from "@/components/ThemeProvider";
import CommunityUpdateBanner from "@/components/CommunityUpdateBanner";
import ReportBenefitModal from "@/components/ReportBenefitModal";
import WorkspaceNavSwitcher from "@/components/WorkspaceNavSwitcher";
import SemesterGpaTool from "@/components/SemesterGpaTool";
import SemesterBudgetTool from "@/components/SemesterBudgetTool";
import MySavedPlanSidebar from "@/components/MySavedPlanSidebar";
import type { SavedPlanBenefit, SavedPlanCompetition } from "@/lib/tools/savedPlanCatalog";
import { STATE_OPTIONS, type IncomeTier, type MalaysianState } from "@/lib/benefits/types";
import { playUiSound } from "@/lib/ui/sound";

const LANG_STORAGE_KEY = "siswamy_lang_v1";
const PROFILE_STORAGE_KEY = "siswamy_profile_v1";

type ToolTab = "cgpa" | "gpa" | "income" | "ptptn" | "budget";

// DOSM Household Income Survey 2024 state T20 thresholds (verified key states + national fallback RM12,680)
const STATE_T20_RM: Record<MalaysianState, number> = {
  WPPJ: 19030,
  WPKL: 17030,
  SGR: 16040,
  JHR: 13560,
  PNG: 12680,
  MLK: 12350,
  WPLB: 12100,
  NSN: 11250,
  TRG: 10900,
  PHG: 10300,
  SWK: 9710,
  SBH: 9450,
  PRK: 9350,
  PLS: 9100,
  KDH: 8950,
  KTN: 7000,
};

interface DecileResult {
  tier: IncomeTier;
  decile: string;
  legacyCode: string;
  rangeLabel: string;
}

function classifyDosm2024(rm: number): DecileResult {
  if (rm < 2890)
    return { tier: "B40", decile: "D1", legacyCode: "B1", rangeLabel: "< RM2,890" };
  if (rm < 3810)
    return { tier: "B40", decile: "D2", legacyCode: "B2", rangeLabel: "RM2,890 – RM3,809" };
  if (rm < 4840)
    return { tier: "B40", decile: "D3", legacyCode: "B3", rangeLabel: "RM3,810 – RM4,839" };
  if (rm < 5860)
    return { tier: "B40", decile: "D4", legacyCode: "B4", rangeLabel: "RM4,840 – RM5,859" };
  if (rm < 7020)
    return { tier: "M40", decile: "D5", legacyCode: "M1", rangeLabel: "RM5,860 – RM7,019" };
  if (rm < 8600)
    return { tier: "M40", decile: "D6", legacyCode: "M2", rangeLabel: "RM7,020 – RM8,599" };
  if (rm < 10280)
    return { tier: "M40", decile: "D7", legacyCode: "M3", rangeLabel: "RM8,600 – RM10,279" };
  if (rm < 12680)
    return { tier: "M40", decile: "D8", legacyCode: "M4", rangeLabel: "RM10,280 – RM12,679" };
  if (rm < 16520)
    return { tier: "T20", decile: "D9", legacyCode: "T1", rangeLabel: "RM12,680 – RM16,519" };
  return { tier: "T20", decile: "D10", legacyCode: "T2", rangeLabel: "≥ RM16,520" };
}

interface ToolsHubClientProps {
  savedBenefits?: SavedPlanBenefit[];
  savedCompetitions?: SavedPlanCompetition[];
}

export default function ToolsHubClient({
  savedBenefits = [],
  savedCompetitions = [],
}: ToolsHubClientProps) {
  const [lang, setLang] = useState<"en" | "ms">("en");
  const [activeTab, setActiveTab] = useState<ToolTab>("cgpa");
  const [feedbackOpen, setFeedbackOpen] = useState(false);

  // Tab 1: CGPA Waiver Planner state
  const [currentCgpa, setCurrentCgpa] = useState(3.42);
  const [completedCredits, setCompletedCredits] = useState(78);
  const [remainingCredits, setRemainingCredits] = useState(42);
  const [targetCgpa, setTargetCgpa] = useState(3.5);
  const [isIptaFullTime, setIsIptaFullTime] = useState(true);
  const [isB40M40, setIsB40M40] = useState(true);

  // Tab 2: DOSM Income Bracket state
  const [monthlyIncome, setMonthlyIncome] = useState(4800);
  const [selectedState, setSelectedState] = useState<MalaysianState>("SGR");
  const [appliedToast, setAppliedToast] = useState(false);

  // Tab 3: PTPTN 1% Ujrah state
  const [loanAmount, setLoanAmount] = useState(24000);
  const [tenureYears, setTenureYears] = useState(15);

  useEffect(() => {
    try {
      const savedLang = localStorage.getItem(LANG_STORAGE_KEY);
      if (savedLang === "ms" || savedLang === "en") setLang(savedLang);
    } catch {
      // Ignore storage errors
    }

    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const tab = params.get("tool")?.toLowerCase();
      if (tab === "income" || tab === "b40") setActiveTab("income");
      else if (tab === "ptptn" || tab === "ujrah") setActiveTab("ptptn");
      else if (tab === "gpa" || tab === "semester") setActiveTab("gpa");
      else if (tab === "budget" || tab === "allowance") setActiveTab("budget");
    }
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

  // CGPA math
  const cgpaCalc = useMemo(() => {
    const safeRem = Math.max(1, remainingCredits);
    const totalCredits = completedCredits + safeRem;
    const reqGpa =
      (targetCgpa * totalCredits - currentCgpa * completedCredits) / safeRem;
    const clampedPct =
      reqGpa <= 2.0
        ? 100
        : reqGpa > 4.0
          ? 6
          : Math.round(100 - ((reqGpa - 2.0) / 2.0) * 88);

    let status: "MET" | "ACHIEVABLE" | "STRETCH" | "IMPOSSIBLE";
    if (reqGpa <= 0) status = "MET";
    else if (reqGpa <= 3.75) status = "ACHIEVABLE";
    else if (reqGpa <= 4.0) status = "STRETCH";
    else status = "IMPOSSIBLE";

    const maxPossibleCgpa =
      (currentCgpa * completedCredits + 4.0 * safeRem) / totalCredits;

    return {
      reqGpa,
      totalCredits,
      status,
      clampedPct: status === "IMPOSSIBLE" ? 100 : status === "MET" ? 100 : Math.max(18, 100 - clampedPct * 0.45),
      maxPossibleCgpa,
    };
  }, [currentCgpa, completedCredits, remainingCredits, targetCgpa]);

  // DOSM 2024 classification
  const incomeResult = useMemo(
    () => classifyDosm2024(monthlyIncome),
    [monthlyIncome]
  );

  // PTPTN 1% Ujrah math
  const ptptnCalc = useMemo(() => {
    const totalUjrah = loanAmount * 0.01 * tenureYears;
    const totalPayable = loanAmount + totalUjrah;
    const monthlyPayment = totalPayable / (tenureYears * 12);
    return { totalUjrah, totalPayable, monthlyPayment };
  }, [loanAmount, tenureYears]);

  function applyTierToProfile(tier: IncomeTier, homeState?: MalaysianState) {
    playUiSound("tick");
    try {
      const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          parsed.income_tier = tier;
          if (homeState) parsed.home_state = homeState;
          localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(parsed));
        }
      }
    } catch {
      // Ignore storage errors
    }
    setAppliedToast(true);
    window.setTimeout(() => setAppliedToast(false), 2400);
  }

  const stateLabel =
    STATE_OPTIONS.find((s) => s.code === selectedState)?.label ?? selectedState;
  const stateT20Threshold = STATE_T20_RM[selectedState] ?? 12680;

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
            <WorkspaceNavSwitcher active="tools" lang={lang} />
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
          <WorkspaceNavSwitcher active="tools" lang={lang} />
        </div>
      </header>

      {/* Main Calculator Workspace */}
      <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-7 sm:px-6 sm:py-9">
        {/* Header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
              {lang === "ms" ? "Kalkulator Pelajar" : "Student Calculators"}
            </h1>
            <p className="mt-1 text-xs text-ink-secondary sm:text-sm">
              {lang === "ms"
                ? "Kiraan PNGK, GPA semester, kategori DOSM, PTPTN & pembahagi bajet"
                : "CGPA waiver math, semester GPA, DOSM income tier, PTPTN & budget splitter"}
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1 text-[11px] font-medium text-ink-secondary">
            <Sparkles className="h-3.5 w-3.5 text-[#020AFD] dark:text-[#7E96FF]" />
            <span>
              {lang === "ms"
                ? "Dikemas kini untuk syarat 2026"
                : "Updated for 2026 thresholds"}
            </span>
          </span>
        </div>

        {/* 5-Tab Segmented Switcher */}
        <div className="mt-6 mb-5 flex items-center gap-1.5 overflow-x-auto py-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <div className="inline-flex min-w-max items-center gap-1 rounded-full border border-line bg-elevated/80 p-1 shadow-2xs">
            {(
              [
                { id: "cgpa", en: "First-Class CGPA", ms: "PNGK Kelas Pertama" },
                { id: "gpa", en: "Semester GPA", ms: "GPA Semester" },
                { id: "income", en: "DOSM B40 / M40", ms: "DOSM B40 / M40" },
                { id: "ptptn", en: "PTPTN Loan", ms: "Pinjaman PTPTN" },
                { id: "budget", en: "Semester Budget", ms: "Bajet Semester" },
              ] as Array<{ id: ToolTab; en: string; ms: string }>
            ).map((tabItem) => {
              const active = activeTab === tabItem.id;
              return (
                <button
                  key={tabItem.id}
                  type="button"
                  onClick={() => {
                    playUiSound("switch");
                    setActiveTab(tabItem.id);
                  }}
                  aria-pressed={active}
                  className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    active
                      ? "bg-[#020AFD] text-white shadow-xs dark:bg-[#4F6BFF]"
                      : "text-ink-secondary hover:text-ink"
                  }`}
                >
                  {lang === "ms" ? tabItem.ms : tabItem.en}
                </button>
              );
            })}
          </div>
        </div>

        {/* TAB 1: CGPA -> FIRST-CLASS WAIVER PLANNER */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
          <div className="min-w-0">
        {activeTab === "cgpa" && (
          <motion.div
            key="tab-cgpa"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22 }}
            className="grid grid-cols-1 gap-5 lg:grid-cols-2"
          >
            {/* Left Card: Inputs */}
            <section className="rounded-2xl border border-line bg-surface p-5 shadow-2xs sm:p-6">
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.1em] text-ink-muted">
                <Calculator className="h-3.5 w-3.5 text-[#020AFD] dark:text-[#7E96FF]" />
                <span>
                  {lang === "ms" ? "INPUT SEMESTER ANDA" : "YOUR SEMESTER INPUTS"}
                </span>
              </div>

              <div className="mt-5 space-y-5">
                {/* Current CGPA */}
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <label
                      htmlFor="cgpa-input"
                      className="text-xs font-semibold text-ink"
                    >
                      {lang === "ms" ? "PNGK Semasa" : "Current CGPA"}
                    </label>
                    <input
                      id="cgpa-input"
                      type="number"
                      step={0.01}
                      min={0}
                      max={4}
                      value={currentCgpa}
                      onChange={(e) => {
                        const v = Number(e.target.value);
                        if (!Number.isNaN(v)) setCurrentCgpa(Math.max(0, Math.min(4, v)));
                      }}
                      className="w-20 rounded-xl border border-line bg-elevated/70 px-2.5 py-1.5 text-center font-mono text-xs font-bold tabular-nums text-ink focus:border-[#020AFD] focus:outline-none dark:focus:border-[#4F6BFF] [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                    />
                  </div>
                  <input
                    type="range"
                    min={2.0}
                    max={4.0}
                    step={0.01}
                    value={currentCgpa}
                    onChange={(e) => setCurrentCgpa(Number(e.target.value))}
                    className="mt-2.5 h-1.5 w-full cursor-pointer accent-[#020AFD] dark:accent-[#4F6BFF]"
                  />
                  <div className="mt-1 flex justify-between font-mono text-[10px] text-ink-muted">
                    <span>2.00</span>
                    <span>4.00</span>
                  </div>
                </div>

                {/* Completed Credits */}
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <label
                      htmlFor="completed-credits"
                      className="text-xs font-semibold text-ink"
                    >
                      {lang === "ms" ? "Kredit Telah Lulus" : "Completed Credits"}
                    </label>
                    <input
                      id="completed-credits"
                      type="number"
                      min={0}
                      max={180}
                      value={completedCredits}
                      onChange={(e) => {
                        const v = Number(e.target.value);
                        if (!Number.isNaN(v)) setCompletedCredits(Math.max(0, Math.min(180, v)));
                      }}
                      className="w-20 rounded-xl border border-line bg-elevated/70 px-2.5 py-1.5 text-center font-mono text-xs font-bold tabular-nums text-ink focus:border-[#020AFD] focus:outline-none dark:focus:border-[#4F6BFF] [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                    />
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={140}
                    step={1}
                    value={Math.min(140, completedCredits)}
                    onChange={(e) => setCompletedCredits(Number(e.target.value))}
                    className="mt-2.5 h-1.5 w-full cursor-pointer accent-[#020AFD] dark:accent-[#4F6BFF]"
                  />
                  <div className="mt-1 flex justify-between font-mono text-[10px] text-ink-muted">
                    <span>0</span>
                    <span>140</span>
                  </div>
                </div>

                {/* Remaining Credits */}
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <label
                      htmlFor="remaining-credits"
                      className="text-xs font-semibold text-ink"
                    >
                      {lang === "ms" ? "Baki Kredit" : "Remaining Credits"}
                    </label>
                    <input
                      id="remaining-credits"
                      type="number"
                      min={1}
                      max={120}
                      value={remainingCredits}
                      onChange={(e) => {
                        const v = Number(e.target.value);
                        if (!Number.isNaN(v)) setRemainingCredits(Math.max(1, Math.min(120, v)));
                      }}
                      className="w-20 rounded-xl border border-line bg-elevated/70 px-2.5 py-1.5 text-center font-mono text-xs font-bold tabular-nums text-ink focus:border-[#020AFD] focus:outline-none dark:focus:border-[#4F6BFF] [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                    />
                  </div>
                  <input
                    type="range"
                    min={3}
                    max={80}
                    step={1}
                    value={Math.min(80, remainingCredits)}
                    onChange={(e) => setRemainingCredits(Number(e.target.value))}
                    className="mt-2.5 h-1.5 w-full cursor-pointer accent-[#020AFD] dark:accent-[#4F6BFF]"
                  />
                  <div className="mt-1 flex justify-between font-mono text-[10px] text-ink-muted">
                    <span>3</span>
                    <span>80</span>
                  </div>
                </div>

                {/* Target CGPA Chips */}
                <div>
                  <span className="block text-[10px] font-bold uppercase tracking-[0.1em] text-ink-muted">
                    {lang === "ms"
                      ? "SASARAN PNGK KELAS PERTAMA"
                      : "TARGET CGPA FOR LOAN WAIVER"}
                  </span>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {[
                      { val: 3.5, label: "3.50 (First Class)" },
                      { val: 3.67, label: "3.67" },
                      { val: 3.75, label: "3.75" },
                    ].map((opt) => {
                      const active = Math.abs(targetCgpa - opt.val) < 0.001;
                      return (
                        <button
                          key={opt.val}
                          type="button"
                          onClick={() => {
                            playUiSound("tick");
                            setTargetCgpa(opt.val);
                          }}
                          className={`rounded-xl border py-2.5 text-xs font-semibold transition cursor-pointer ${
                            active
                              ? "border-[#020AFD] bg-[#020AFD] text-white shadow-xs dark:border-[#4F6BFF] dark:bg-[#4F6BFF]"
                              : "border-line bg-elevated/55 text-ink-secondary hover:text-ink"
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Eligibility Quick Toggles */}
                <div>
                  <span className="block text-[10px] font-bold uppercase tracking-[0.1em] text-ink-muted">
                    {lang === "ms"
                      ? "SEMAKAN SYARAT PTPTN 2026"
                      : "PTPTN 2026 WAIVER ELIGIBILITY"}
                  </span>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setIsIptaFullTime((v) => !v)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                        isIptaFullTime
                          ? "border-[#020AFD]/45 bg-[#020AFD]/10 text-[#020AFD] dark:border-[#4F6BFF]/50 dark:bg-[#4F6BFF]/18 dark:text-[#A5B8FF]"
                          : "border-line bg-elevated/55 text-ink-muted"
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>IPTA Full-Time</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsB40M40((v) => !v)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                        isB40M40
                          ? "border-[#020AFD]/45 bg-[#020AFD]/10 text-[#020AFD] dark:border-[#4F6BFF]/50 dark:bg-[#4F6BFF]/18 dark:text-[#A5B8FF]"
                          : "border-line bg-elevated/55 text-ink-muted"
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>B40 / M40 Household</span>
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* Right Card: Live Forecast */}
            <section className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-5 shadow-2xs sm:p-6">
              <div>
                <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.1em] text-ink-muted">
                  <TrendingUp className="h-3.5 w-3.5 text-[#020AFD] dark:text-[#7E96FF]" />
                  <span>
                    {lang === "ms"
                      ? "RAMALAN PENGECUALIAN LANGSUNG"
                      : "LIVE WAIVER FORECAST"}
                  </span>
                </div>

                <div className="mt-6 text-center">
                  <p
                    className={`font-mono text-5xl font-extrabold tracking-tight ${
                      cgpaCalc.status === "IMPOSSIBLE"
                        ? "text-rose-500"
                        : "text-[#020AFD] dark:text-[#6C8CFF]"
                    }`}
                  >
                    {cgpaCalc.status === "MET"
                      ? "≤ 0.00"
                      : cgpaCalc.reqGpa.toFixed(2)}
                  </p>
                  <p className="mt-2 text-sm font-bold text-ink">
                    {lang === "ms"
                      ? "Purata GPA Diperlukan Untuk Baki Kredit"
                      : "Required GPA Across Remaining Credits"}
                  </p>
                  <p className="mt-1 text-xs text-ink-muted">
                    {cgpaCalc.status === "IMPOSSIBLE"
                      ? lang === "ms"
                        ? `PNGK maksimum yang boleh dicapai dengan 4.00 ialah ${cgpaCalc.maxPossibleCgpa.toFixed(2)}`
                        : `Max achievable CGPA with a 4.00 run is ${cgpaCalc.maxPossibleCgpa.toFixed(2)}`
                      : lang === "ms"
                        ? `Diperlukan merentas ${remainingCredits} baki kredit untuk mencapai PNGK ${targetCgpa.toFixed(2)}`
                        : `Needed across ${remainingCredits} remaining credits to reach ${targetCgpa.toFixed(2)} CGPA`}
                  </p>
                </div>

                {/* Feasibility Bar */}
                <div className="mt-6 rounded-xl border border-line bg-elevated/55 p-3.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold uppercase tracking-wider text-ink-muted">
                      {lang === "ms" ? "KEBOLEHCAPAIAN" : "FEASIBILITY"}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-semibold ${
                        cgpaCalc.status === "IMPOSSIBLE"
                          ? "bg-rose-500/15 text-rose-600 dark:text-rose-300"
                          : cgpaCalc.status === "STRETCH"
                            ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                            : "bg-[#020AFD]/12 text-[#020AFD] dark:bg-[#4F6BFF]/22 dark:text-[#A5B8FF]"
                      }`}
                    >
                      {cgpaCalc.status === "MET"
                        ? lang === "ms"
                          ? "Sasaran Dicapai"
                          : "Target Already Met"
                        : cgpaCalc.status === "ACHIEVABLE"
                          ? lang === "ms"
                            ? "Boleh Dicapai"
                            : "Achievable"
                          : cgpaCalc.status === "STRETCH"
                            ? lang === "ms"
                              ? "Mencabar (3.76 – 4.00)"
                              : "Stretch Target (3.76 – 4.00)"
                            : lang === "ms"
                              ? "Melebihi 4.00"
                              : "Above 4.00 Limit"}
                    </span>
                  </div>
                  <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full border border-line/70 bg-canvas/80">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        cgpaCalc.status === "MET"
                          ? "bg-emerald-500"
                          : cgpaCalc.status === "IMPOSSIBLE"
                            ? "bg-rose-500"
                            : cgpaCalc.status === "STRETCH"
                              ? "bg-amber-500"
                              : "bg-[#020AFD] dark:bg-[#4F6BFF]"
                      }`}
                      style={{ width: `${cgpaCalc.clampedPct}%` }}
                    />
                  </div>
                </div>

                {/* PTPTN 2026 Waiver Checklist */}
                <div className="mt-5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-ink-muted">
                    {lang === "ms"
                      ? "SEMAKAN SYARAT PENGECUALIAN PTPTN 2026"
                      : "PTPTN 2026 WAIVER CHECK"}
                  </p>
                  <ul className="mt-2 divide-y divide-line text-xs">
                    <li className="flex items-center justify-between gap-2 py-2.5">
                      <span className="flex items-center gap-2 text-ink-secondary">
                        <CheckCircle2
                          className={`h-3.5 w-3.5 shrink-0 ${
                            isIptaFullTime
                              ? "text-[#020AFD] dark:text-[#6C8CFF]"
                              : "text-rose-500"
                          }`}
                        />
                        <span>
                          {lang === "ms"
                            ? "Ijazah Sarjana Muda Sepenuh Masa IPTA"
                            : "IPTA Full-Time Bachelor's Degree"}
                        </span>
                      </span>
                      <span className="text-[11px] font-semibold text-ink-muted">
                        {isIptaFullTime
                          ? lang === "ms"
                            ? "Layak"
                            : "Pass"
                          : lang === "ms"
                            ? "IPTS tidak diliputi"
                            : "IPTS excluded"}
                      </span>
                    </li>
                    <li className="flex items-center justify-between gap-2 py-2.5">
                      <span className="flex items-center gap-2 text-ink-secondary">
                        <CheckCircle2
                          className={`h-3.5 w-3.5 shrink-0 ${
                            isB40M40
                              ? "text-[#020AFD] dark:text-[#6C8CFF]"
                              : "text-rose-500"
                          }`}
                        />
                        <span>
                          {lang === "ms"
                            ? "Keluarga B40 atau M40 (DOSM)"
                            : "B40 or M40 Household (DOSM)"}
                        </span>
                      </span>
                      <span className="text-[11px] font-semibold text-ink-muted">
                        {isB40M40
                          ? lang === "ms"
                            ? "Layak"
                            : "Pass"
                          : lang === "ms"
                            ? "T20 tidak diliputi"
                            : "T20 excluded"}
                      </span>
                    </li>
                    <li className="flex items-center justify-between gap-2 py-2.5">
                      <span className="flex items-center gap-2 text-ink-secondary">
                        <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#020AFD] dark:text-[#6C8CFF]" />
                        <span>
                          {lang === "ms"
                            ? "Mohon melalui myPTPTN dalam 3 bulan selepas konvo (Dis 2026+)"
                            : "Apply via myPTPTN within 3 months of convocation (Dec 2026+)"}
                        </span>
                      </span>
                    </li>
                  </ul>
                </div>
              </div>

              <div className="mt-5">
                <Link
                  href="/benefits?tab=scholarships"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#020AFD] py-3 text-xs font-bold text-white shadow-sm transition hover:bg-[#020AFD]/90 dark:bg-[#4F6BFF] dark:hover:bg-[#5E77FF]"
                >
                  <span>
                    {lang === "ms"
                      ? "Lihat Biasiswa & Pengecualian PTPTN"
                      : "Explore Scholarships & PTPTN Waiver"}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </section>
          </motion.div>
        )}

        {/* TAB 2: DOSM 2024 B40 / M40 / T20 CHECKER */}
        {activeTab === "income" && (
          <motion.div
            key="tab-income"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22 }}
            className="grid grid-cols-1 gap-5 lg:grid-cols-2"
          >
            <section className="rounded-2xl border border-line bg-surface p-5 shadow-2xs sm:p-6">
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.1em] text-ink-muted">
                <Landmark className="h-3.5 w-3.5 text-[#020AFD] dark:text-[#7E96FF]" />
                <span>
                  {lang === "ms"
                    ? "PENDAPATAN KASAR ISI RUMAH (BULANAN)"
                    : "GROSS MONTHLY HOUSEHOLD INCOME"}
                </span>
              </div>

              <div className="mt-5 space-y-5">
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <label
                      htmlFor="income-rm"
                      className="text-xs font-semibold text-ink"
                    >
                      {lang === "ms"
                        ? "Jumlah Pendapatan Ibu Bapa / Isi Rumah"
                        : "Combined Household Income (Before Tax/EPF)"}
                    </label>
                    <div className="flex items-center rounded-xl border border-line bg-elevated/70 px-2.5 py-1.5">
                      <span className="mr-1 font-mono text-xs text-ink-muted">
                        RM
                      </span>
                      <input
                        id="income-rm"
                        type="number"
                        step={100}
                        min={0}
                        max={50000}
                        value={monthlyIncome}
                        onChange={(e) => {
                          const v = Number(e.target.value);
                          if (!Number.isNaN(v))
                            setMonthlyIncome(Math.max(0, Math.min(50000, v)));
                        }}
                        className="w-20 bg-transparent text-right font-mono text-xs font-bold text-ink focus:outline-none"
                      />
                    </div>
                  </div>
                  <input
                    type="range"
                    min={500}
                    max={22000}
                    step={100}
                    value={Math.min(22000, monthlyIncome)}
                    onChange={(e) => setMonthlyIncome(Number(e.target.value))}
                    className="mt-3 h-1.5 w-full cursor-pointer accent-[#020AFD] dark:accent-[#4F6BFF]"
                  />
                  <div className="mt-1 flex justify-between font-mono text-[10px] text-ink-muted">
                    <span>RM500</span>
                    <span>RM5,860 (M40)</span>
                    <span>RM12,680 (T20)</span>
                    <span>RM22,000+</span>
                  </div>
                </div>

                {/* State selector */}
                <div>
                  <label className="block text-xs font-semibold text-ink">
                    {lang === "ms"
                      ? "Negeri Asal (Perbandingan Ambang T20 Negeri)"
                      : "Home State (State T20 Benchmark Comparison)"}
                    <select
                      value={selectedState}
                      onChange={(e) =>
                        setSelectedState(e.target.value as MalaysianState)
                      }
                      className="mt-2 w-full rounded-xl border border-line bg-elevated/70 px-3 py-2.5 text-xs font-medium text-ink focus:border-[#020AFD] focus:outline-none dark:focus:border-[#4F6BFF]"
                    >
                      {STATE_OPTIONS.map((s) => (
                        <option key={s.code} value={s.code}>
                          {s.label} ({s.code})
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                {/* Official DOSM 2024 National Reference Table */}
                <div className="rounded-xl border border-line bg-elevated/45 p-3.5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-ink-muted">
                    {lang === "ms"
                      ? "AMBANG NASIONAL DOSM (HIS 2024)"
                      : "OFFICIAL DOSM NATIONAL THRESHOLDS (HIS 2024)"}
                  </p>
                  <div className="mt-2.5 grid grid-cols-3 gap-2 text-center">
                    {[
                      { tier: "B40", range: "< RM5,860", sub: "D1 – D4" },
                      { tier: "M40", range: "RM5,860 – 12,679", sub: "D5 – D8" },
                      { tier: "T20", range: "≥ RM12,680", sub: "D9 – D10" },
                    ].map((b) => {
                      const active = incomeResult.tier === b.tier;
                      return (
                        <div
                          key={b.tier}
                          className={`rounded-xl border px-2 py-2.5 transition ${
                            active
                              ? "border-[#020AFD]/50 bg-[#020AFD]/10 dark:border-[#4F6BFF]/60 dark:bg-[#4F6BFF]/18"
                              : "border-line bg-surface/60"
                          }`}
                        >
                          <p className="font-mono text-xs font-extrabold text-ink">
                            {b.tier}
                          </p>
                          <p className="mt-0.5 text-[10px] font-medium text-ink-secondary">
                            {b.range}
                          </p>
                          <p className="text-[9px] text-ink-muted">{b.sub}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>

            {/* Right Card: Classification Result */}
            <section className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-5 shadow-2xs sm:p-6">
              <div>
                <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.1em] text-ink-muted">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#020AFD] dark:text-[#7E96FF]" />
                  <span>
                    {lang === "ms" ? "KATEGORI ISI RUMAH ANDA" : "YOUR HOUSEHOLD TIER"}
                  </span>
                </div>

                <div className="mt-6 text-center">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#020AFD]/10 px-3 py-1 font-mono text-[11px] font-bold text-[#020AFD] dark:bg-[#4F6BFF]/20 dark:text-[#A5B8FF]">
                    {incomeResult.decile} ({incomeResult.legacyCode}),{" "}
                    {incomeResult.rangeLabel}
                  </span>
                  <p className="mt-3 font-mono text-5xl font-extrabold tracking-tight text-[#020AFD] dark:text-[#6C8CFF]">
                    {incomeResult.tier}
                  </p>
                  <p className="mt-2 text-xs text-ink-muted">
                    {lang === "ms"
                      ? `Berdasarkan Laporan Survei Pendapatan Isi Rumah DOSM 2024 (median nasional RM7,017)`
                      : `Based on DOSM Household Income Survey 2024 (national median RM7,017)`}
                  </p>
                </div>

                <div className="mt-6 divide-y divide-line rounded-xl border border-line bg-elevated/45 px-4 text-xs">
                  <div className="flex items-center justify-between py-3">
                    <span className="text-ink-secondary">
                      {lang === "ms"
                        ? `Ambang T20 di ${stateLabel}`
                        : `State T20 Start (${stateLabel})`}
                    </span>
                    <span className="font-mono font-bold text-ink">
                      RM{stateT20Threshold.toLocaleString("en-MY")}+
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-3">
                    <span className="text-ink-secondary">
                      {lang === "ms"
                        ? "Kelayakan PTPTN Kelas Pertama"
                        : "PTPTN 2026 First-Class Waiver"}
                    </span>
                    <span
                      className={`font-semibold ${
                        incomeResult.tier === "T20"
                          ? "text-rose-500"
                          : "text-emerald-600 dark:text-emerald-400"
                      }`}
                    >
                      {incomeResult.tier === "T20"
                        ? lang === "ms"
                          ? "Tidak Layak (T20)"
                          : "Not Eligible (T20)"
                        : lang === "ms"
                          ? "Layak (B40/M40 IPTA)"
                          : "Eligible (B40/M40 IPTA)"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-3">
                    <span className="text-ink-secondary">
                      {lang === "ms"
                        ? "Bantuan STR / SARA / Zakat"
                        : "STR / SARA / State Aid Priority"}
                    </span>
                    <span className="font-semibold text-ink">
                      {monthlyIncome <= 5000
                        ? lang === "ms"
                          ? "Keutamaan Tinggi (≤ RM5,000)"
                          : "High Priority (≤ RM5,000)"
                        : incomeResult.tier === "B40"
                          ? lang === "ms"
                            ? "Layak B40"
                            : "B40 Eligible"
                          : lang === "ms"
                            ? "Semak syarat negeri"
                            : "Check state criteria"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-6 space-y-2">
                <Link
                  href={`/benefits?tier=${incomeResult.tier}&from=${selectedState}`}
                  onClick={() => applyTierToProfile(incomeResult.tier, selectedState)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#020AFD] py-3 text-xs font-bold text-white shadow-sm transition hover:bg-[#020AFD]/90 dark:bg-[#4F6BFF] dark:hover:bg-[#5E77FF]"
                >
                  <span>
                    {lang === "ms"
                      ? `Guna ${incomeResult.tier} (${selectedState}) di Profil Bantuan`
                      : `Apply ${incomeResult.tier} (${selectedState}) to My Benefits Profile`}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                {appliedToast && (
                  <p className="text-center text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                    {lang === "ms"
                      ? "Profil disimpan, membuka padanan bantuan..."
                      : "Saved to profile, opening matching benefits..."}
                  </p>
                )}
              </div>
            </section>
          </motion.div>
        )}

        {/* TAB 3: PTPTN 1% UJRAH ESTIMATOR */}
        {activeTab === "ptptn" && (
          <motion.div
            key="tab-ptptn"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22 }}
            className="grid grid-cols-1 gap-5 lg:grid-cols-2"
          >
            <section className="rounded-2xl border border-line bg-surface p-5 shadow-2xs sm:p-6">
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.1em] text-ink-muted">
                <Coins className="h-3.5 w-3.5 text-[#020AFD] dark:text-[#7E96FF]" />
                <span>
                  {lang === "ms" ? "BUTIRAN PINJAMAN PTPTN" : "PTPTN LOAN DETAILS"}
                </span>
              </div>

              <div className="mt-5 space-y-6">
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <label
                      htmlFor="loan-rm"
                      className="text-xs font-semibold text-ink"
                    >
                      {lang === "ms" ? "Jumlah Pinjaman" : "Total Loan Principal"}
                    </label>
                    <div className="flex items-center rounded-xl border border-line bg-elevated/70 px-2.5 py-1.5">
                      <span className="mr-1 font-mono text-xs text-ink-muted">
                        RM
                      </span>
                      <input
                        id="loan-rm"
                        type="number"
                        step={500}
                        min={1000}
                        max={80000}
                        value={loanAmount}
                        onChange={(e) => {
                          const v = Number(e.target.value);
                          if (!Number.isNaN(v))
                            setLoanAmount(Math.max(1000, Math.min(80000, v)));
                        }}
                        className="w-20 bg-transparent text-right font-mono text-xs font-bold text-ink focus:outline-none"
                      />
                    </div>
                  </div>
                  <input
                    type="range"
                    min={5000}
                    max={60000}
                    step={500}
                    value={Math.min(60000, loanAmount)}
                    onChange={(e) => setLoanAmount(Number(e.target.value))}
                    className="mt-3 h-1.5 w-full cursor-pointer accent-[#020AFD] dark:accent-[#4F6BFF]"
                  />
                  <div className="mt-1 flex justify-between font-mono text-[10px] text-ink-muted">
                    <span>RM5,000</span>
                    <span>RM25,000</span>
                    <span>RM60,000</span>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between gap-3">
                    <label
                      htmlFor="tenure-yr"
                      className="text-xs font-semibold text-ink"
                    >
                      {lang === "ms" ? "Tempoh Bayaran Balik" : "Repayment Tenure"}
                    </label>
                    <span className="rounded-xl border border-line bg-elevated/70 px-3 py-1.5 font-mono text-xs font-bold text-ink">
                      {tenureYears} {lang === "ms" ? "tahun" : "years"}
                    </span>
                  </div>
                  <input
                    id="tenure-yr"
                    type="range"
                    min={5}
                    max={20}
                    step={1}
                    value={tenureYears}
                    onChange={(e) => setTenureYears(Number(e.target.value))}
                    className="mt-3 h-1.5 w-full cursor-pointer accent-[#020AFD] dark:accent-[#4F6BFF]"
                  />
                  <div className="mt-1 flex justify-between font-mono text-[10px] text-ink-muted">
                    <span>5 yrs</span>
                    <span>10 yrs</span>
                    <span>15 yrs</span>
                    <span>20 yrs</span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 rounded-xl border border-line bg-elevated/45 p-3.5 text-[11px] leading-relaxed text-ink-secondary">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#020AFD] dark:text-[#7E96FF]" />
                  <span>
                    {lang === "ms"
                      ? "PTPTN mengenakan kos pentadbiran Ujrah kadar rata 1% setahun ke atas baki prinsipal. Bayaran balik bermula 12 bulan selepas tamat pengajian."
                      : "PTPTN charges a 1% per annum flat Ujrah administrative fee on the principal. Repayment typically starts 12 months after graduation."}
                  </span>
                </div>
              </div>
            </section>

            {/* Right Card: Repayment Breakdown */}
            <section className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-5 shadow-2xs sm:p-6">
              <div>
                <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.1em] text-ink-muted">
                  <Calculator className="h-3.5 w-3.5 text-[#020AFD] dark:text-[#7E96FF]" />
                  <span>
                    {lang === "ms" ? "ANGGARAN ANSURAN BULANAN" : "MONTHLY ESTIMATE"}
                  </span>
                </div>

                <div className="mt-6 text-center">
                  <p className="font-mono text-5xl font-extrabold tracking-tight text-[#020AFD] dark:text-[#6C8CFF]">
                    RM{Math.round(ptptnCalc.monthlyPayment).toLocaleString("en-MY")}
                    <span className="text-base font-semibold text-ink-muted">/mo</span>
                  </p>
                  <p className="mt-2 text-xs text-ink-muted">
                    {lang === "ms"
                      ? `Selama ${tenureYears * 12} bulan pada kadar Ujrah 1% setahun`
                      : `Over ${tenureYears * 12} months at 1% flat Ujrah rate`}
                  </p>
                </div>

                <div className="mt-6 divide-y divide-line rounded-xl border border-line bg-elevated/45 px-4 text-xs">
                  <div className="flex items-center justify-between py-3">
                    <span className="text-ink-secondary">
                      {lang === "ms" ? "Prinsipal Pinjaman" : "Loan Principal"}
                    </span>
                    <span className="font-mono font-bold text-ink">
                      RM{loanAmount.toLocaleString("en-MY")}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-3">
                    <span className="text-ink-secondary">
                      {lang === "ms" ? "Jumlah Kos Ujrah (1%)" : "Total 1% Ujrah Fee"}
                    </span>
                    <span className="font-mono font-bold text-ink">
                      RM{Math.round(ptptnCalc.totalUjrah).toLocaleString("en-MY")}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-3">
                    <span className="text-ink-secondary">
                      {lang === "ms" ? "Jumlah Perlu Dibayar" : "Total Payable"}
                    </span>
                    <span className="font-mono font-bold text-ink">
                      RM{Math.round(ptptnCalc.totalPayable).toLocaleString("en-MY")}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-3">
                    <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                      {lang === "ms"
                        ? "Penjimatan Kelas Pertama"
                        : "First-Class Waiver Savings"}
                    </span>
                    <span className="font-mono font-extrabold text-emerald-700 dark:text-emerald-400">
                      RM{Math.round(ptptnCalc.totalPayable).toLocaleString("en-MY")}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <button
                  type="button"
                  onClick={() => {
                    playUiSound("switch");
                    setActiveTab("cgpa");
                  }}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#020AFD] py-3 text-xs font-bold text-white shadow-sm transition hover:bg-[#020AFD]/90 dark:bg-[#4F6BFF] dark:hover:bg-[#5E77FF] cursor-pointer"
                >
                  <span>
                    {lang === "ms"
                      ? "Kira PNGK Untuk Pengecualian 100%"
                      : "Plan CGPA for 100% Waiver"}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </section>
          </motion.div>
        )}
        {activeTab === "gpa" && <SemesterGpaTool lang={lang} />}

        {activeTab === "budget" && <SemesterBudgetTool lang={lang} />}
          </div>

          <MySavedPlanSidebar
            lang={lang}
            catalogBenefits={savedBenefits}
            catalogCompetitions={savedCompetitions}
          />
        </div>

        <CommunityUpdateBanner
          route="/tools"
          lang={lang}
          compact
          onOpenModal={() => setFeedbackOpen(true)}
        />
      </main>

      {feedbackOpen && (
        <ReportBenefitModal
          benefit={null}
          sourceRoute="/tools"
          initialMode="FEEDBACK"
          lang={lang}
          onClose={() => setFeedbackOpen(false)}
        />
      )}

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-line bg-surface/80 backdrop-blur-xs">
        <div className="mx-auto flex w-full max-w-[1280px] flex-wrap items-center justify-between gap-2 px-4 py-3 text-[11px] text-ink-muted sm:px-6">
          <span className="font-semibold text-ink-secondary">SiswaMY</span>
          <div className="flex items-center gap-2.5">
            <Link href="/benefits" className="hover:text-ink">
              {lang === "ms" ? "Bantuan" : "Benefits"}
            </Link>
            <span aria-hidden="true" className="h-1 w-1 rounded-full bg-ink-muted/50" />
            <Link href="/certs" className="hover:text-ink">
              {lang === "ms" ? "Sijil" : "Certs"}
            </Link>
            <span aria-hidden="true" className="h-1 w-1 rounded-full bg-ink-muted/50" />
            <Link href="/compete" className="hover:text-ink">
              {lang === "ms" ? "Pertandingan" : "Compete"}
            </Link>
            <span aria-hidden="true" className="h-1 w-1 rounded-full bg-ink-muted/50" />
            <Link href="/career" className="hover:text-ink">
              {lang === "ms" ? "Kerjaya" : "Career"}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
