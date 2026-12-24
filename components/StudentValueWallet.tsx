"use client";

import { useEffect, useMemo, useRef } from "react";
import { animate } from "motion/react";
import { CheckCircle2, Database, SlidersHorizontal, Sparkles } from "lucide-react";
import { getEducationLabel, getInstitutionLabel } from "@/lib/benefits/i18n";
import type { MatchedBenefit, StudentProfile } from "@/lib/benefits/types";

interface StudentValueWalletProps {
  benefits: MatchedBenefit[];
  totalCatalog: number;
  profile: StudentProfile;
  dataSource: string;
  loading: boolean;
  freshieDoneCount: number;
  freshieTotalCount: number;
  lang: "en" | "ms";
  onOpenProfile: () => void;
  onOpenRoadmap: () => void;
}

function AnimatedRmNumber({ value }: { value: number }) {
  const spanRef = useRef<HTMLSpanElement>(null);
  const prevRef = useRef(value);

  useEffect(() => {
    const controls = animate(prevRef.current, value, {
      duration: 0.55,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => {
        if (spanRef.current) {
          spanRef.current.textContent = Math.round(latest).toLocaleString("en-MY");
        }
      },
    });
    prevRef.current = value;
    return () => controls.stop();
  }, [value]);

  return (
    <span ref={spanRef} className="tabular-nums">
      {Math.round(value).toLocaleString("en-MY")}
    </span>
  );
}

export default function StudentValueWallet({
  benefits,
  totalCatalog,
  profile,
  dataSource,
  loading,
  freshieDoneCount,
  freshieTotalCount,
  lang,
  onOpenProfile,
  onOpenRoadmap,
}: StudentValueWalletProps) {
  const estimatedTotalRm = useMemo(
    () => benefits.reduce((acc, item) => acc + (item.estimated_value_rm || 0), 0),
    [benefits]
  );

  const cashCount = useMemo(
    () =>
      benefits.filter(
        (b) =>
          b.category === "FEDERAL_EDUCATION_AID" ||
          b.category === "STATE_GRANTS_ZAKAT" ||
          b.category === "FINANCING_SCHOLARSHIPS_TAX"
      ).length,
    [benefits]
  );

  const perkCount = Math.max(0, benefits.length - cashCount);
  const readyPct =
    freshieTotalCount > 0
      ? Math.round((freshieDoneCount / freshieTotalCount) * 100)
      : 0;
  const ringCircumference = 2 * Math.PI * 18;
  const ringOffset = ringCircumference - (readyPct / 100) * ringCircumference;

  return (
    <div className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-line bg-surface p-4 shadow-xs sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/12 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
            <Sparkles className="h-3 w-3" />
            {lang === "ms" ? "Dompet Nilai Pelajar" : "Student Value Wallet"}
          </span>
          <div className="mt-2.5 flex items-baseline gap-1.5">
            <span className="font-mono text-sm font-semibold text-ink-muted">RM</span>
            <p className="font-mono text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              <AnimatedRmNumber value={estimatedTotalRm} />
              <span className="text-emerald-600 dark:text-emerald-400">+</span>
            </p>
          </div>
          <p className="mt-1 text-xs text-ink-muted">
            {lang === "ms"
              ? "Anggaran nilai bantuan dan manfaat yang layak dituntut"
              : "Estimated potential aid and savings matched to your profile"}
          </p>
        </div>

        {/* Mini Freshie Readiness Ring */}
        <button
          type="button"
          onClick={onOpenRoadmap}
          className="group flex shrink-0 flex-col items-center rounded-xl border border-line bg-elevated/70 px-3 py-2 text-center transition hover:border-emerald-500/40 cursor-pointer"
        >
          <div className="relative flex h-11 w-11 items-center justify-center">
            <svg className="h-11 w-11 -rotate-90" viewBox="0 0 44 44">
              <circle
                cx="22"
                cy="22"
                r="18"
                fill="none"
                strokeWidth="4"
                className="stroke-slate-200 dark:stroke-slate-800"
              />
              <circle
                cx="22"
                cy="22"
                r="18"
                fill="none"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
                className="stroke-emerald-500 transition-all duration-500"
              />
            </svg>
            <span className="absolute font-mono text-[10px] font-bold text-ink">
              {freshieDoneCount}/{freshieTotalCount || 7}
            </span>
          </div>
          <span className="mt-1 text-[10px] font-semibold text-ink-secondary group-hover:text-emerald-600 dark:group-hover:text-emerald-400">
            {lang === "ms" ? "Pelan Baharu" : "Freshie Ready"}
          </span>
        </button>
      </div>

      {/* Stat mini tiles */}
      <div className="mt-4 grid grid-cols-3 gap-2">
        <div className="rounded-xl border border-line bg-elevated/60 p-2.5">
          <p className="font-mono text-lg font-bold text-ink tabular-nums">
            {loading ? "—" : benefits.length}
          </p>
          <p className="text-[11px] text-ink-muted">
            {lang === "ms"
              ? `drpd ${totalCatalog || 57} skim`
              : `of ${totalCatalog || 57} schemes`}
          </p>
        </div>
        <div className="rounded-xl border border-line bg-elevated/60 p-2.5">
          <p className="font-mono text-lg font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
            {loading ? "—" : cashCount}
          </p>
          <p className="text-[11px] text-ink-muted">
            {lang === "ms" ? "Tunai & Zakat" : "Aid & Zakat"}
          </p>
        </div>
        <div className="rounded-xl border border-line bg-elevated/60 p-2.5">
          <p className="font-mono text-lg font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
            {loading ? "—" : perkCount}
          </p>
          <p className="text-[11px] text-ink-muted">
            {lang === "ms" ? "Pas & Perk" : "Transit & Tech"}
          </p>
        </div>
      </div>

      {/* Active profile summary + edit button */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-ink-secondary">
          <span className="inline-flex items-center gap-1 rounded-full bg-elevated px-2 py-0.5 font-medium">
            <CheckCircle2 className="h-3 w-3 text-emerald-500" />
            {getEducationLabel(profile.education_level, lang)} · {getInstitutionLabel(profile.institution_type, lang)} · {profile.income_tier}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-elevated px-2 py-0.5 font-mono text-[10px] text-ink-muted">
            <Database className="h-2.5 w-2.5" />
            {dataSource === "supabase" ? (lang === "ms" ? "Data Langsung" : "Live DB") : (lang === "ms" ? "Katalog" : "Catalog")}
          </span>
        </div>

        <button
          type="button"
          onClick={onOpenProfile}
          className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-1.5 text-xs font-semibold text-canvas transition hover:opacity-90 cursor-pointer"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          <span>{lang === "ms" ? "Ubah Profil" : "Edit Profile"}</span>
        </button>
      </div>
    </div>
  );
}