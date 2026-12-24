"use client";

import Link from "next/link";
import { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertTriangle,
  ArrowUpRight,
  Bookmark,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  FileText,
  Flag,
  Send,
  ShieldCheck,
  X,
} from "lucide-react";
import {
  getDeadlineTypeLabel,
  getEducationLabel,
  getInstitutionLabel,
  localizeRequiredDocuments,
  localizeValueHighlight,
  localizeVerificationMethod,
} from "@/lib/benefits/i18n";
import {
  CATEGORY_LABELS,
  STATE_OPTIONS,
  type MatchedBenefit,
  type StudentProfile,
} from "@/lib/benefits/types";

interface BenefitDetailDrawerProps {
  benefit: MatchedBenefit | null;
  profile: StudentProfile;
  lang: "en" | "ms";
  isSaved: boolean;
  onToggleSave: (slug: string) => void;
  onClose: () => void;
  onReport: (benefit: MatchedBenefit) => void;
}

function safeHref(raw: string): string | null {
  try {
    const u = new URL(raw);
    return u.protocol === "http:" || u.protocol === "https:" ? u.href : null;
  } catch {
    return null;
  }
}

function stateName(code: string): string {
  return STATE_OPTIONS.find((s) => s.code === code)?.label ?? code;
}

export default function BenefitDetailDrawer({
  benefit,
  profile,
  lang,
  isSaved,
  onToggleSave,
  onClose,
  onReport,
}: BenefitDetailDrawerProps) {
  useEffect(() => {
    if (!benefit) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [benefit, onClose]);

  const title = benefit ? (lang === "ms" ? benefit.title_ms : benefit.title_en) : "";
  const summary = benefit
    ? lang === "ms"
      ? benefit.summary_ms
      : benefit.summary_en
    : "";
  const warning = benefit
    ? lang === "ms"
      ? benefit.warnings_ms
      : benefit.warnings_en
    : null;
  const href = benefit ? safeHref(benefit.official_url) : null;

  return (
    <AnimatePresence>
      {benefit && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs"
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 360, damping: 34 }}
            className="relative z-10 flex h-full w-full max-w-xl flex-col border-l border-line-strong bg-surface shadow-2xl"
          >
            {/* Top Bar */}
            <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
              <div className="min-w-0">
                <p className="truncate font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  {benefit.provider_name} · {CATEGORY_LABELS[benefit.category][lang]}
                </p>
                <h2 className="mt-0.5 truncate text-base font-bold text-ink">
                  {title}
                </h2>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onToggleSave(benefit.slug)}
                  aria-pressed={isSaved}
                  title={lang === "ms" ? "Simpan bantuan" : "Save benefit"}
                  className={`inline-flex h-9 w-9 items-center justify-center rounded-full border transition cursor-pointer ${
                    isSaved
                      ? "border-emerald-500/40 bg-emerald-500/12 text-emerald-600 dark:text-emerald-400"
                      : "border-line bg-elevated/70 text-ink-muted hover:text-ink"
                  }`}
                >
                  <Bookmark className={`h-4 w-4 ${isSaved ? "fill-current" : ""}`} />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close details"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line bg-elevated/70 text-ink-muted transition hover:text-ink cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
              {/* Highlight Value Banner */}
              <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.07] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {lang === "ms" ? "Layak untuk profil anda" : "Matched to your profile"}
                  </span>
                  <span className="font-mono text-[11px] text-ink-muted">
                    {lang === "ms" ? "Disahkan:" : "Verified:"}{" "}
                    {benefit.last_verified_at?.slice(0, 10) || "2026"}
                  </span>
                </div>

                <p className="mt-2.5 font-mono text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                  {localizeValueHighlight(benefit, lang)}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
                  {summary}
                </p>

                {/* Primary Actions */}
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  {href && (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-500 sm:flex-none"
                    >
                      <span>
                        {lang === "ms" ? "Buka Portal Rasmi" : "Visit Official Portal"}
                      </span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                  <Link
                    href={`/benefits/${benefit.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 py-2.5 text-xs font-semibold text-ink transition hover:border-line-strong"
                  >
                    <span>{lang === "ms" ? "Halaman Penuh" : "Full Page"}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              {/* Match Context Checkmarks */}
              <div className="rounded-2xl border border-line bg-elevated/45 p-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                  {lang === "ms" ? "Ringkasan Padanan Profil" : "Profile Match Summary"}
                </h3>
                <div className="mt-2.5 grid grid-cols-2 gap-2 text-xs">
                  <div className="flex items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                    <div className="min-w-0">
                      <p className="text-[10px] text-ink-muted">
                        {lang === "ms" ? "Koridor" : "Corridor"}
                      </p>
                      <p className="truncate font-semibold text-ink">
                        {stateName(profile.home_state)} → {stateName(profile.campus_state)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                    <div className="min-w-0">
                      <p className="text-[10px] text-ink-muted">
                        {lang === "ms" ? "Pengajian" : "Study"}
                      </p>
                      <p className="truncate font-semibold text-ink">
                        {getEducationLabel(profile.education_level, lang)} · {getInstitutionLabel(profile.institution_type, lang)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                    <div className="min-w-0">
                      <p className="text-[10px] text-ink-muted">
                        {lang === "ms" ? "Isi Rumah" : "Household"}
                      </p>
                      <p className="truncate font-semibold text-ink">
                        {profile.income_tier} · {profile.age}{lang === "ms" ? " thn" : "y"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                    <div className="min-w-0">
                      <p className="text-[10px] text-ink-muted">
                        {lang === "ms" ? "Pengesahan" : "Verification"}
                      </p>
                      <p className="truncate font-semibold text-ink">
                        {localizeVerificationMethod(benefit, lang)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Warning Callout */}
              {warning && (
                <div className="flex items-start gap-2.5 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs leading-relaxed text-amber-800 dark:text-amber-200">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                  <p>{warning}</p>
                </div>
              )}

              {/* Deadlines */}
              {benefit.deadlines?.length > 0 && (
                <div>
                  <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ink-muted">
                    <CalendarClock className="h-3.5 w-3.5 text-amber-500" />
                    <span>{lang === "ms" ? "Tarikh & Kitaran" : "Deadlines & Windows"}</span>
                  </h3>
                  <div className="mt-2 space-y-2">
                    {benefit.deadlines.map((dl, i) => (
                      <div
                        key={i}
                        className="rounded-xl border border-line bg-elevated/50 px-3.5 py-2.5 text-xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono text-[11px] font-semibold uppercase text-ink">
                            {getDeadlineTypeLabel(dl.type, lang)}
                          </span>
                          {(dl.open_date || dl.close_date) && (
                            <span className="font-mono text-[11px] text-amber-700 dark:text-amber-300">
                              {dl.open_date ?? (lang === "ms" ? "Dibuka" : "Open")} → {dl.close_date ?? (lang === "ms" ? "Berterusan" : "Ongoing")}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-ink-secondary">
                          {lang === "ms" ? dl.notes_ms : dl.notes_en}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Application Steps */}
              {benefit.application_steps?.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                    {lang === "ms" ? "Langkah Permohonan" : "How to Apply"}
                  </h3>
                  <ol className="mt-2.5 space-y-2">
                    {benefit.application_steps.map((step, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-3 rounded-xl border border-line bg-elevated/40 px-3.5 py-2.5 text-xs leading-relaxed text-ink-secondary"
                      >
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 font-mono text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                          {idx + 1}
                        </span>
                        <span>{lang === "ms" ? step.step_ms : step.step_en}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {/* Required Documents */}
              {benefit.required_documents?.length > 0 && (
                <div>
                  <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ink-muted">
                    <FileText className="h-3.5 w-3.5 text-indigo-500" />
                    <span>{lang === "ms" ? "Dokumen Diperlukan" : "Required Documents"}</span>
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {localizeRequiredDocuments(benefit, lang).map((doc, idx) => (
                      <span
                        key={idx}
                        className="rounded-full border border-line bg-elevated/70 px-3 py-1 text-xs text-ink-secondary"
                      >
                        {doc}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Telegram Sync Banner */}
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-sky-500/25 bg-sky-500/8 p-3.5">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-ink">
                    {lang === "ms"
                      ? "Jangan terlepas tarikh tutup"
                      : "Never miss this window"}
                  </p>
                  <p className="mt-0.5 text-[11px] text-ink-muted">
                    {lang === "ms"
                      ? "Aktifkan peringatan harian melalui @siswamy_reminders_bot"
                      : "Get automated daily alerts via @siswamy_reminders_bot"}
                  </p>
                </div>
                <a
                  href="https://t.me/siswamy_reminders_bot"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-sky-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-sky-500"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Telegram</span>
                </a>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-line bg-elevated/45 px-5 py-3">
              <span className="font-mono text-[11px] text-ink-muted">
                ID: {benefit.slug}
              </span>
              <button
                type="button"
                onClick={() => onReport(benefit)}
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink-secondary transition hover:border-amber-500/40 hover:text-amber-600 dark:hover:text-amber-400 cursor-pointer"
              >
                <Flag className="h-3.5 w-3.5" />
                <span>{lang === "ms" ? "Lapor Isu" : "Report Issue"}</span>
              </button>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}