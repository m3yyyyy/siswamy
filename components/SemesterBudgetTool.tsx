"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import { AlertTriangle, ShieldCheck } from "lucide-react";
import { playUiSound } from "@/lib/ui/sound";

interface BudgetState {
  disbursement: number;
  weeks: number;
  monthlyRent: number;
  monthlyUtilities: number;
  transportAndBooks: number;
  bufferPct: number;
}

const STORAGE_KEY = "siswamy_sem_budget_v1";

const DEFAULT_BUDGET: BudgetState = {
  disbursement: 3500,
  weeks: 16,
  monthlyRent: 350,
  monthlyUtilities: 90,
  transportAndBooks: 250,
  bufferPct: 10,
};

const PRESETS: Array<{ id: string; en: string; ms: string; state: BudgetState }> = [
  {
    id: "ptptn",
    en: "PTPTN Off-Campus (RM3,500)",
    ms: "PTPTN Luar Kampus (RM3,500)",
    state: DEFAULT_BUDGET,
  },
  {
    id: "kolej",
    en: "On-Campus Kolej (RM2,000)",
    ms: "Dalam Kolej (RM2,000)",
    state: {
      disbursement: 2000,
      weeks: 16,
      monthlyRent: 0,
      monthlyUtilities: 60,
      transportAndBooks: 220,
      bufferPct: 10,
    },
  },
  {
    id: "monthly",
    en: "Monthly Allowance (RM800)",
    ms: "Elaun Bulanan (RM800)",
    state: {
      disbursement: 800,
      weeks: 4,
      monthlyRent: 0,
      monthlyUtilities: 50,
      transportAndBooks: 80,
      bufferPct: 10,
    },
  },
];

export default function SemesterBudgetTool({ lang }: { lang: "en" | "ms" }) {
  const [state, setState] = useState<BudgetState>(DEFAULT_BUDGET);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<BudgetState>;
        setState((prev) => ({
          disbursement:
            typeof parsed.disbursement === "number"
              ? parsed.disbursement
              : prev.disbursement,
          weeks: typeof parsed.weeks === "number" ? parsed.weeks : prev.weeks,
          monthlyRent:
            typeof parsed.monthlyRent === "number"
              ? parsed.monthlyRent
              : prev.monthlyRent,
          monthlyUtilities:
            typeof parsed.monthlyUtilities === "number"
              ? parsed.monthlyUtilities
              : prev.monthlyUtilities,
          transportAndBooks:
            typeof parsed.transportAndBooks === "number"
              ? parsed.transportAndBooks
              : prev.transportAndBooks,
          bufferPct:
            typeof parsed.bufferPct === "number"
              ? parsed.bufferPct
              : prev.bufferPct,
        }));
      }
    } catch {
      // Ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage errors
    }
  }, [hydrated, state]);

  const calc = useMemo(() => {
    const safeWeeks = Math.max(1, state.weeks);
    const months = safeWeeks / 4;
    const rentAndUtilities = (state.monthlyRent + state.monthlyUtilities) * months;
    const transportBooks = Math.max(0, state.transportAndBooks);
    const bufferRm = (Math.max(0, state.disbursement) * Math.max(0, state.bufferPct)) / 100;
    const livingRm = state.disbursement - rentAndUtilities - transportBooks - bufferRm;
    const weeklyLimit = livingRm / safeWeeks;
    const dailyLimit = livingRm / (safeWeeks * 7);

    const denom = Math.max(1, state.disbursement);
    const pctRent = Math.max(0, Math.min(100, (rentAndUtilities / denom) * 100));
    const pctTransport = Math.max(0, Math.min(100, (transportBooks / denom) * 100));
    const pctBuffer = Math.max(0, Math.min(100, (bufferRm / denom) * 100));
    const pctLiving = livingRm > 0 ? Math.max(0, (livingRm / denom) * 100) : 0;

    return {
      months,
      rentAndUtilities,
      transportBooks,
      bufferRm,
      livingRm,
      weeklyLimit,
      dailyLimit,
      pctRent,
      pctTransport,
      pctBuffer,
      pctLiving,
      isDeficit: livingRm < 0,
    };
  }, [state]);

  function setNum<K extends keyof BudgetState>(key: K, raw: string, max: number) {
    const num = Math.max(0, Math.min(max, Number(raw) || 0));
    setState((prev) => ({ ...prev, [key]: num }));
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="rounded-2xl border border-line bg-surface p-5 shadow-xs sm:p-6"
    >
      <div>
        <h2 className="text-lg font-bold tracking-tight text-ink">
          {lang === "ms" ? "Pembahagi Bajet Semester" : "Semester Budget Splitter"}
        </h2>
        <p className="mt-1 text-xs text-ink-muted">
          {lang === "ms"
            ? "Agihkan bayaran PTPTN, biasiswa atau elaun kepada had belanja mingguan selamat."
            : "Split your PTPTN, scholarship, or allowance into a safe weekly spending limit."}
        </p>
      </div>

      {/* Quick Presets */}
      <div className="mt-4 flex flex-wrap gap-1.5">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => {
              playUiSound("switch");
              setState(p.state);
            }}
            className="rounded-full border border-line bg-elevated/70 px-3 py-1 text-[11px] font-semibold text-ink-secondary transition hover:border-[#020AFD]/45 hover:text-ink dark:hover:border-[#4F6BFF]/50 cursor-pointer"
          >
            {lang === "ms" ? p.ms : p.en}
          </button>
        ))}
      </div>

      {/* 2-Column Numeric Inputs */}
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="budget-disbursement"
            className="mb-1.5 block text-xs font-medium text-ink-secondary"
          >
            {lang === "ms" ? "Jumlah Dana (RM)" : "Total Disbursement (RM)"}
          </label>
          <input
            id="budget-disbursement"
            type="number"
            min={0}
            max={50000}
            step={50}
            value={state.disbursement}
            onChange={(e) => setNum("disbursement", e.target.value, 50000)}
            className="w-full rounded-xl border border-line bg-elevated px-3.5 py-2.5 font-mono text-sm font-semibold text-ink focus:border-[#020AFD] focus:outline-none dark:focus:border-[#4F6BFF]"
          />
        </div>

        <div>
          <label
            htmlFor="budget-weeks"
            className="mb-1.5 block text-xs font-medium text-ink-secondary"
          >
            {lang === "ms" ? "Tempoh Semester (Minggu)" : "Semester Length (Weeks)"}
          </label>
          <input
            id="budget-weeks"
            type="number"
            min={1}
            max={30}
            step={1}
            value={state.weeks}
            onChange={(e) => setNum("weeks", e.target.value, 30)}
            className="w-full rounded-xl border border-line bg-elevated px-3.5 py-2.5 font-mono text-sm font-semibold text-ink focus:border-[#020AFD] focus:outline-none dark:focus:border-[#4F6BFF]"
          />
        </div>

        <div>
          <label
            htmlFor="budget-rent"
            className="mb-1.5 block text-xs font-medium text-ink-secondary"
          >
            {lang === "ms" ? "Sewa Bulanan (RM)" : "Monthly Rent (RM)"}
          </label>
          <input
            id="budget-rent"
            type="number"
            min={0}
            max={5000}
            step={10}
            value={state.monthlyRent}
            onChange={(e) => setNum("monthlyRent", e.target.value, 5000)}
            className="w-full rounded-xl border border-line bg-elevated px-3.5 py-2.5 font-mono text-sm font-semibold text-ink focus:border-[#020AFD] focus:outline-none dark:focus:border-[#4F6BFF]"
          />
        </div>

        <div>
          <label
            htmlFor="budget-utilities"
            className="mb-1.5 block text-xs font-medium text-ink-secondary"
          >
            {lang === "ms" ? "Utiliti & Data Bulanan (RM)" : "Utilities & Data / mo (RM)"}
          </label>
          <input
            id="budget-utilities"
            type="number"
            min={0}
            max={2000}
            step={10}
            value={state.monthlyUtilities}
            onChange={(e) => setNum("monthlyUtilities", e.target.value, 2000)}
            className="w-full rounded-xl border border-line bg-elevated px-3.5 py-2.5 font-mono text-sm font-semibold text-ink focus:border-[#020AFD] focus:outline-none dark:focus:border-[#4F6BFF]"
          />
        </div>

        <div>
          <label
            htmlFor="budget-transport"
            className="mb-1.5 block text-xs font-medium text-ink-secondary"
          >
            {lang === "ms"
              ? "Pengangkutan & Buku (1 Sem, RM)"
              : "Transport & Books (Semester, RM)"}
          </label>
          <input
            id="budget-transport"
            type="number"
            min={0}
            max={10000}
            step={10}
            value={state.transportAndBooks}
            onChange={(e) => setNum("transportAndBooks", e.target.value, 10000)}
            className="w-full rounded-xl border border-line bg-elevated px-3.5 py-2.5 font-mono text-sm font-semibold text-ink focus:border-[#020AFD] focus:outline-none dark:focus:border-[#4F6BFF]"
          />
        </div>

        <div>
          <label
            htmlFor="budget-buffer"
            className="mb-1.5 block text-xs font-medium text-ink-secondary"
          >
            {lang === "ms" ? "Simpanan Kecemasan (%)" : "Emergency Buffer (%)"}
          </label>
          <input
            id="budget-buffer"
            type="number"
            min={0}
            max={50}
            step={1}
            value={state.bufferPct}
            onChange={(e) => setNum("bufferPct", e.target.value, 50)}
            className="w-full rounded-xl border border-line bg-elevated px-3.5 py-2.5 font-mono text-sm font-semibold text-ink focus:border-[#020AFD] focus:outline-none dark:focus:border-[#4F6BFF]"
          />
        </div>
      </div>

      {/* Segmented Allocation Bar */}
      <div className="mt-6">
        <div className="flex h-4 w-full overflow-hidden rounded-lg border border-line bg-elevated">
          {calc.pctRent > 0 && (
            <div
              style={{ width: `${calc.pctRent}%` }}
              className="h-full bg-[#3155F0] transition-all duration-300"
              title="Rent & Utilities"
            />
          )}
          {calc.pctTransport > 0 && (
            <div
              style={{ width: `${calc.pctTransport}%` }}
              className="h-full bg-slate-500/80 transition-all duration-300"
              title="Transport & Books"
            />
          )}
          {calc.pctBuffer > 0 && (
            <div
              style={{ width: `${calc.pctBuffer}%` }}
              className="h-full bg-emerald-500 transition-all duration-300"
              title="Emergency Buffer"
            />
          )}
          {calc.pctLiving > 0 && (
            <div
              style={{ width: `${calc.pctLiving}%` }}
              className="h-full bg-sky-400 transition-all duration-300"
              title="Living Money"
            />
          )}
        </div>

        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[11px] text-ink-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#3155F0]" />
            <span>
              {lang === "ms" ? "Sewa & Utiliti" : "Rent & Utilities"}:{" "}
              <strong className="font-mono text-ink-secondary">
                RM{Math.round(calc.rentAndUtilities).toLocaleString("en-MY")}
              </strong>{" "}
              ({calc.months.toFixed(1)} mo)
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-500/80" />
            <span>
              {lang === "ms" ? "Transit & Buku" : "Transport & Books"}:{" "}
              <strong className="font-mono text-ink-secondary">
                RM{Math.round(calc.transportBooks).toLocaleString("en-MY")}
              </strong>
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            <span>
              {lang === "ms" ? "Simpanan" : "Buffer"}:{" "}
              <strong className="font-mono text-ink-secondary">
                RM{Math.round(calc.bufferRm).toLocaleString("en-MY")}
              </strong>
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-sky-400" />
            <span>
              {lang === "ms" ? "Belanja Hidup" : "Living Money"}:{" "}
              <strong className="font-mono text-ink-secondary">
                RM{Math.round(Math.max(0, calc.livingRm)).toLocaleString("en-MY")}
              </strong>
            </span>
          </span>
        </div>
      </div>

      {/* Bottom Summary Bar */}
      <div
        className={`mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-5 py-4 ${
          calc.isDeficit
            ? "border-rose-500/35 bg-rose-500/10"
            : "border-[#020AFD]/25 bg-[#020AFD]/[0.07] dark:border-[#4F6BFF]/35 dark:bg-[#4F6BFF]/[0.12]"
        }`}
      >
        <div>
          <p className="text-xl font-extrabold tracking-tight text-ink sm:text-2xl">
            {calc.isDeficit ? (
              <>
                {lang === "ms" ? "Kekurangan Bajet: " : "Budget Deficit: "}
                <span className="font-mono tabular-nums text-rose-600 dark:text-rose-400">
                  -RM{Math.round(Math.abs(calc.livingRm)).toLocaleString("en-MY")}
                </span>
              </>
            ) : (
              <>
                {lang === "ms" ? "Had Mingguan Selamat: " : "Safe Weekly Limit: "}
                <span className="font-mono tabular-nums text-[#020AFD] dark:text-[#8BA0FF]">
                  RM{Math.floor(calc.weeklyLimit).toLocaleString("en-MY")} / wk
                </span>
              </>
            )}
          </p>
          <p className="mt-0.5 text-xs text-ink-muted">
            {calc.isDeficit
              ? lang === "ms"
                ? "Kos tetap melebihi jumlah dana. Kurangkan sewa, peratusan simpanan atau semak bantuan Zakat di /benefits."
                : "Fixed costs exceed your disbursement. Adjust rent, buffer, or check extra Zakat aid in /benefits."
              : `~RM${Math.floor(calc.dailyLimit)} / ${lang === "ms" ? "hari" : "day"} (${Math.round(calc.livingRm).toLocaleString("en-MY")} ${lang === "ms" ? "baki belanja" : "total living pool"})`}
          </p>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold ${
            calc.isDeficit
              ? "border-rose-500/35 bg-rose-500/15 text-rose-700 dark:text-rose-300"
              : "border-emerald-500/35 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
          }`}
        >
          {calc.isDeficit ? (
            <AlertTriangle className="h-3.5 w-3.5" />
          ) : (
            <ShieldCheck className="h-3.5 w-3.5" />
          )}
          <span>
            {calc.isDeficit
              ? lang === "ms"
                ? "Perlu pelarasan"
                : "Over budget"
              : `${lang === "ms" ? "Simpanan" : "Buffer"}: RM${Math.round(calc.bufferRm).toLocaleString("en-MY")}`}
          </span>
        </span>
      </div>
    </motion.section>
  );
}
