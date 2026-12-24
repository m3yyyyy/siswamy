"use client";

import { useState, type FormEvent } from "react";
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

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="report-modal-title"
              className="flex items-center gap-1.5 text-sm font-bold text-slate-900"
            >
              <Flag className="size-4 text-emerald-600" />
              {lang === "en" ? "Flag or Verify Benefit" : "Lapor atau Sahkan Bantuan"}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {lang === "en" ? benefit.title_en : benefit.title_ms}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="size-4" />
          </button>
        </div>

        {doneMsg ? (
          <div className="mt-5 space-y-4">
            <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-900">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" />
              <p>{doneMsg}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-xl bg-slate-900 py-2.5 text-xs font-semibold text-white hover:bg-slate-800"
            >
              {lang === "en" ? "Done" : "Selesai"}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
            <div>
              <label
                htmlFor="report-type"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                {lang === "en" ? "Update type" : "Jenis maklum balas"}
              </label>
              <select
                id="report-type"
                value={reportType}
                onChange={(e) => setReportType(e.target.value as ReportType)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-emerald-600 focus:outline-none"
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
                className="mb-1 block text-xs font-semibold text-slate-700"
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
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="report-email"
                className="mb-1 block text-xs font-semibold text-slate-700"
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
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-emerald-600 focus:outline-none"
              />
            </div>

            {error && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                {error}
              </p>
            )}

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                {lang === "en" ? "Cancel" : "Batal"}
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
              >
                {submitting && <Loader2 className="size-3.5 animate-spin" />}
                {lang === "en" ? "Submit Report" : "Hantar Laporan"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}