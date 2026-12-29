"use client";

import { useEffect, useState, type FormEvent } from "react";
import { motion } from "motion/react";
import {
  ArrowRight,
  CheckCircle2,
  Link2,
  Loader2,
  X,
} from "lucide-react";
import type { UpdateSourceRoute } from "@/lib/ui/portalVisit";
import { playUiSound } from "@/lib/ui/sound";

type SubmissionMode = "OUTDATED" | "MISSING" | "FEEDBACK";
type ReportType =
  | "STILL_WORKS"
  | "DEAD_LINK"
  | "POLICY_CHANGED"
  | "AMOUNT_CHANGED"
  | "EXPIRED"
  | "OTHER";

export interface ReportTargetItem {
  id?: string;
  slug?: string;
  title_en: string;
  title_ms: string;
  official_url?: string;
}

interface ReportBenefitModalProps {
  benefit?: ReportTargetItem | null;
  sourceRoute?: UpdateSourceRoute;
  initialMode?: SubmissionMode;
  lang: "en" | "ms";
  onClose: () => void;
}

const OUTDATED_REASONS: Array<{ value: ReportType; en: string; ms: string }> = [
  { value: "POLICY_CHANGED", en: "Date / rule changed", ms: "Tarikh / syarat berubah" },
  { value: "DEAD_LINK", en: "Broken link", ms: "Pautan rosak" },
  { value: "EXPIRED", en: "Cycle closed", ms: "Sudah ditutup" },
  { value: "AMOUNT_CHANGED", en: "Amount changed", ms: "Jumlah berubah" },
  { value: "STILL_WORKS", en: "Still accurate", ms: "Masih tepat" },
];

export default function ReportBenefitModal({
  benefit = null,
  sourceRoute = "/benefits",
  initialMode,
  lang,
  onClose,
}: ReportBenefitModalProps) {
  const defaultMode: SubmissionMode =
    initialMode ?? (benefit ? "OUTDATED" : "MISSING");

  const [mode, setMode] = useState<SubmissionMode>(defaultMode);
  const [reason, setReason] = useState<ReportType>("POLICY_CHANGED");
  const [referenceUrl, setReferenceUrl] = useState(benefit?.official_url ?? "");
  const [details, setDetails] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [doneMsg, setDoneMsg] = useState<string | null>(null);

  const effectiveReportType: ReportType =
    mode === "OUTDATED" ? reason : "OTHER";
  const needsDetails =
    mode !== "OUTDATED" || effectiveReportType !== "STILL_WORKS";

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const linkedTitle = benefit
    ? lang === "ms"
      ? benefit.title_ms
      : benefit.title_en
    : "";

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (needsDetails && details.trim().length < 10) {
      setError(
        lang === "ms"
          ? "Sila tulis sekurang-kurangnya 10 aksara supaya kami boleh kemas kini dengan tepat."
          : "Please share at least 10 characters explaining what changed or should be added."
      );
      return;
    }

    const trimmedUrl = referenceUrl.trim();
    if (trimmedUrl && !/^https?:\/\//i.test(trimmedUrl)) {
      setError(
        lang === "ms"
          ? "Pautan rasmi mesti bermula dengan https:// atau http://"
          : "Official portal URL must start with https:// or http://"
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          benefit_id: mode === "OUTDATED" ? benefit?.id ?? null : null,
          submission_kind: mode,
          source_route: sourceRoute,
          entity_slug: mode === "OUTDATED" ? benefit?.slug ?? "" : "",
          entity_title: mode === "OUTDATED" ? linkedTitle : "",
          reference_url: trimmedUrl,
          report_type: effectiveReportType,
          details: details.trim(),
          website_hp: honeypot,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Failed to submit update.");
        return;
      }
      playUiSound("tick");
      setDoneMsg(
        lang === "ms"
          ? "Terima kasih! Kemas kini anda telah dihantar untuk semakan SiswaMY."
          : "Thanks! Your update is in the SiswaMY review queue."
      );
    } catch {
      setError(
        lang === "ms"
          ? "Ralat rangkaian semasa menghantar kemas kini."
          : "Network error while sending update."
      );
    } finally {
      setSubmitting(false);
    }
  }

  const fieldClass =
    "w-full rounded-xl border border-line bg-elevated/70 px-3.5 py-2.5 text-xs text-ink placeholder:text-ink-muted transition focus:border-[#020AFD] focus:outline-none dark:focus:border-[#4F6BFF]";

  const placeholderText =
    mode === "MISSING"
      ? lang === "ms"
        ? "cth., Bantuan Zakat IPT negeri atau hackathon universiti baharu beserta jumlah & tarikh..."
        : "e.g., Name of the missing grant, cert voucher, or hackathon + key deadline..."
      : mode === "FEEDBACK"
        ? lang === "ms"
          ? "cth., Cadangan ciri baharu untuk kalkulator PNGK/DOSM atau penambahbaikan UI..."
          : "e.g., Threshold update for PTPTN/DOSM or a feature idea for SiswaMY..."
        : lang === "ms"
          ? "cth., Tarikh tutup pusingan awal Malaysia berubah ke 15 Feb 2027 atau pautan baharu..."
          : "e.g., Registration deadline moved to 15 Feb 2027, or official portal moved to a new URL...";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-modal-title"
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        onClick={onClose}
        className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs"
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-lg overflow-hidden rounded-3xl border border-line-strong bg-surface shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#020AFD] dark:text-[#7E96FF]">
              {lang === "ms"
                ? "KEMAS KINI KOMUNITI · TANPA LOG MASUK"
                : "COMMUNITY UPDATE · ZERO LOGIN"}
            </p>
            <h2
              id="report-modal-title"
              className="mt-0.5 text-base font-bold tracking-tight text-ink sm:text-lg"
            >
              {lang === "ms"
                ? "Lapor Kemas Kini atau Cadang Senarai"
                : "Report an Update or Suggest a Listing"}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line bg-elevated/70 text-ink-muted transition hover:text-ink cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {doneMsg ? (
          <div className="space-y-4 p-5">
            <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs leading-relaxed text-emerald-800 dark:text-emerald-200">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
              <p>{doneMsg}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-full bg-[#020AFD] py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#020AFD]/90 dark:bg-[#4F6BFF] dark:hover:bg-[#5E77FF] cursor-pointer"
            >
              {lang === "ms" ? "Selesai" : "Done"}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="space-y-4 px-5 py-5">
              {/* Hidden honeypot field */}
              <div className="hidden" aria-hidden="true">
                <input
                  type="text"
                  name="website_hp"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              {/* 3-Segment Mode Selector */}
              <div className="grid grid-cols-3 gap-1 rounded-full border border-line bg-elevated/80 p-1">
                {(
                  [
                    { id: "OUTDATED", en: "Outdated Info", ms: "Info Lapuk" },
                    { id: "MISSING", en: "Missing Listing", ms: "Cadang Senarai" },
                    { id: "FEEDBACK", en: "Tool / Feedback", ms: "Alat / Cadangan" },
                  ] as const
                ).map((opt) => {
                  const active = mode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        playUiSound("switch");
                        setMode(opt.id);
                      }}
                      className={`rounded-full px-2.5 py-1.5 text-[11px] font-semibold transition cursor-pointer ${
                        active
                          ? "bg-[#020AFD] text-white shadow-xs dark:bg-[#4F6BFF]"
                          : "text-ink-secondary hover:text-ink"
                      }`}
                    >
                      {lang === "ms" ? opt.ms : opt.en}
                    </button>
                  );
                })}
              </div>

              {/* Linked Context Pill */}
              {mode === "OUTDATED" && linkedTitle && (
                <div className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-[#020AFD]/30 bg-[#020AFD]/10 px-3 py-1 text-[11px] font-semibold text-[#020AFD] dark:border-[#4F6BFF]/40 dark:bg-[#4F6BFF]/16 dark:text-[#A5B8FF]">
                  <Link2 className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">
                    {lang === "ms" ? "Dipautkan:" : "Linked to:"} {linkedTitle} ·{" "}
                    {sourceRoute}
                  </span>
                </div>
              )}

              {/* Slim Reason Pills (Outdated Info Mode Only) */}
              {mode === "OUTDATED" && (
                <div className="flex flex-wrap gap-1.5">
                  {OUTDATED_REASONS.map((opt) => {
                    const active = reason === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setReason(opt.value)}
                        className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition cursor-pointer ${
                          active
                            ? "border-[#020AFD]/50 bg-[#020AFD]/12 text-[#020AFD] dark:border-[#4F6BFF]/60 dark:bg-[#4F6BFF]/22 dark:text-[#A5B8FF]"
                            : "border-line bg-elevated/50 text-ink-muted hover:text-ink"
                        }`}
                      >
                        {lang === "ms" ? opt.ms : opt.en}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Field 1: Official URL (Optional) */}
              <div>
                <label
                  htmlFor="report-url"
                  className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.09em] text-ink-muted"
                >
                  {lang === "ms"
                    ? "PAUTAN PORTAL RASMI (PILIHAN)"
                    : "OFFICIAL PORTAL URL (OPTIONAL)"}
                </label>
                <input
                  id="report-url"
                  type="url"
                  value={referenceUrl}
                  onChange={(e) => setReferenceUrl(e.target.value)}
                  placeholder="https://..."
                  className={fieldClass}
                />
              </div>

              {/* Field 2: Note */}
              <div>
                <label
                  htmlFor="report-details"
                  className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.09em] text-ink-muted"
                >
                  {lang === "ms"
                    ? needsDetails
                      ? "APA YANG BERUBAH ATAU PATUT DITAMBAH?"
                      : "NOTA TAMBAHAN (PILIHAN)"
                    : needsDetails
                      ? "WHAT CHANGED OR SHOULD WE ADD?"
                      : "OPTIONAL NOTE"}
                </label>
                <textarea
                  id="report-details"
                  rows={3}
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder={placeholderText}
                  className={fieldClass}
                />
              </div>

              {error && (
                <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-700 dark:text-rose-300">
                  {error}
                </p>
              )}
            </div>

            {/* Sticky Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-surface/95 px-5 py-3.5">
              <span className="text-[11px] text-ink-muted">
                {lang === "ms"
                  ? "Disemak dalam triage SiswaMY · Tanpa akaun"
                  : "Reviewed in SiswaMY triage · No account needed"}
              </span>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#020AFD] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#020AFD]/90 disabled:opacity-60 dark:bg-[#4F6BFF] dark:hover:bg-[#5E77FF] cursor-pointer"
              >
                {submitting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : null}
                <span>
                  {lang === "ms" ? "Hantar Kemas Kini" : "Submit Update"}
                </span>
                {!submitting && <ArrowRight className="h-3.5 w-3.5" />}
              </button>
            </div>
          </form>
        )}
      </motion.div>
    </div>
  );
}
