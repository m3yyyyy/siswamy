"use client";

import { useEffect, useState, type FormEvent } from "react";
import { motion } from "motion/react";
import { CheckCircle2, Flag, Loader2, X } from "lucide-react";

type ReportType =
  | "STILL_WORKS"
  | "DEAD_LINK"
  | "POLICY_CHANGED"
  | "AMOUNT_CHANGED"
  | "EXPIRED"
  | "OTHER";

interface ReportBenefitModalProps {
  benefit: {
    id: string;
    slug: string;
    title_en: string;
    title_ms: string;
  };
  lang: "en" | "ms";
  onClose: () => void;
}

const REPORT_OPTIONS: Array<{ value: ReportType; en: string; ms: string }> = [
  { value: "STILL_WORKS", en: "Still works & accurate", ms: "Masih aktif & tepat" },
  { value: "DEAD_LINK", en: "Broken / dead official link", ms: "Pautan rasmi rosak" },
  { value: "POLICY_CHANGED", en: "Eligibility rule changed", ms: "Syarat kelayakan berubah" },
  { value: "AMOUNT_CHANGED", en: "Amount / value changed", ms: "Jumlah bantuan berubah" },
  { value: "EXPIRED", en: "Cycle closed / expired", ms: "Permohonan telah ditutup" },
  { value: "OTHER", en: "Other issue", ms: "Isu lain" },
];

export default function ReportBenefitModal({
  benefit,
  lang,
  onClose,
}: ReportBenefitModalProps) {
  const [reportType, setReportType] = useState<ReportType>("STILL_WORKS");
  const [details, setDetails] = useState("");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [doneMsg, setDoneMsg] = useState<string | null>(null);

  const needsDetails = reportType !== "STILL_WORKS";

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (needsDetails && details.trim().length < 10) {
      setError(
        lang === "en"
          ? "Please share at least 10 characters explaining what changed."
          : "Sila nyatakan sekurang-kurangnya 10 aksara tentang perubahan tersebut."
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          benefit_id: benefit.id,
          report_type: reportType,
          details: details.trim(),
          contact_email: email.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Failed to submit report.");
        return;
      }
      setDoneMsg(
        json.message ??
          (lang === "en"
            ? "Report received — thank you for keeping SiswaMY accurate."
            : "Laporan diterima — terima kasih kerana membantu mengemas kini SiswaMY.")
      );
    } catch {
      setError(
        lang === "en"
          ? "Network error while sending report."
          : "Ralat rangkaian semasa menghantar laporan."
      );
    } finally {
      setSubmitting(false);
    }
  }

  const fieldClass =
    "w-full rounded-xl border border-line bg-elevated/70 px-3 py-2 text-xs text-ink placeholder:text-ink-muted focus:border-emerald-500 focus:outline-none";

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
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 420, damping: 32 }}
        className="relative z-10 w-full max-w-md rounded-2xl border border-line-strong bg-surface p-5 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2
              id="report-modal-title"
              className="flex items-center gap-2 text-sm font-bold text-ink"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-500/12 text-emerald-600 dark:text-emerald-400">
                <Flag className="h-3.5 w-3.5" />
              </span>
              <span>
                {lang === "en"
                  ? "Flag or Verify Benefit"
                  : "Lapor atau Sahkan Bantuan"}
              </span>
            </h2>
            <p className="mt-1 truncate text-xs text-ink-muted">
              {lang === "en" ? benefit.title_en : benefit.title_ms}
            </p>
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
          <div className="mt-5 space-y-4">
            <div className="flex items-start gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs text-emerald-800 dark:text-emerald-200">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
              <p>{doneMsg}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-full bg-ink py-2.5 text-xs font-semibold text-canvas transition hover:opacity-90 cursor-pointer"
            >
              {lang === "en" ? "Done" : "Selesai"}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
            <div>
              <label
                htmlFor="report-type"
                className="mb-1 block text-xs font-semibold text-ink-secondary"
              >
                {lang === "en" ? "Update type" : "Jenis maklum balas"}
              </label>
              <select
                id="report-type"
                value={reportType}
                onChange={(e) => setReportType(e.target.value as ReportType)}
                className={fieldClass}
              >
                {REPORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {lang === "en" ? opt.en : opt.ms}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="report-details"
                className="mb-1 block text-xs font-semibold text-ink-secondary"
              >
                {lang === "en"
                  ? needsDetails
                    ? "What changed? (required)"
                    : "Optional note"
                  : needsDetails
                    ? "Apakah yang berubah? (wajib)"
                    : "Nota tambahan (pilihan)"}
              </label>
              <textarea
                id="report-details"
                rows={3}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder={
                  lang === "en"
                    ? "e.g., Portal moved to a new URL or 2027 intake reopened..."
                    : "cth., Pautan portal bertukar atau tarikh tutup baharu..."
                }
                className={fieldClass}
              />
            </div>

            <div>
              <label
                htmlFor="report-email"
                className="mb-1 block text-xs font-semibold text-ink-secondary"
              >
                {lang === "en"
                  ? "Email (optional, for follow-up)"
                  : "E-mel (pilihan)"}
              </label>
              <input
                id="report-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@student.edu.my"
                className={fieldClass}
              />
            </div>

            {error && (
              <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-700 dark:text-rose-300">
                {error}
              </p>
            )}

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-line bg-elevated/70 px-4 py-2 text-xs font-semibold text-ink-secondary transition hover:border-line-strong hover:text-ink cursor-pointer"
              >
                {lang === "en" ? "Cancel" : "Batal"}
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-500 disabled:opacity-60 cursor-pointer"
              >
                {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {lang === "en" ? "Submit Report" : "Hantar Laporan"}
              </button>
            </div>
          </form>
        )}
      </motion.div>
    </div>
  );
}