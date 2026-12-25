import { getDeadlineTypeLabel } from "@/lib/benefits/i18n";
import type { BenefitDeadline } from "@/lib/benefits/types";

interface DeadlineCardProps {
  deadline: BenefitDeadline;
  lang: "en" | "ms";
  showBilingualNotes?: boolean;
}

const MONTHS_EN = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const MONTHS_MS = [
  "Jan", "Feb", "Mac", "Apr", "Mei", "Jun",
  "Jul", "Ogo", "Sep", "Okt", "Nov", "Dis",
];

type DeadlineTone = "open" | "urgent" | "recurring" | "scheduled";

function getTone(dl: BenefitDeadline): DeadlineTone {
  const key = dl.type.trim().toUpperCase();
  if (
    Boolean(dl.close_date) ||
    Boolean(dl.relative_days_limit) ||
    key.includes("FIXED") ||
    key === "RELATIVE"
  ) {
    return "urgent";
  }
  if (key === "ALWAYS_OPEN" || key === "ROLLING") {
    return "open";
  }
  if (
    key.includes("RECURRING") ||
    key === "ANNUAL" ||
    key === "SEASONAL" ||
    key === "INTAKE_BASED"
  ) {
    return "recurring";
  }
  return "scheduled";
}

const TONE_STYLES: Record<
  DeadlineTone,
  {
    card: string;
    stripe: string;
    pill: string;
    pillText: { en: string; ms: string };
  }
> = {
  open: {
    card: "border-line bg-elevated/50",
    stripe: "bg-emerald-500",
    pill: "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    pillText: { en: "Ongoing", ms: "Berterusan" },
  },
  recurring: {
    card: "border-line bg-elevated/50",
    stripe: "bg-amber-500",
    pill: "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300",
    pillText: { en: "Recurring", ms: "Berkala" },
  },
  urgent: {
    card: "border-amber-500/35 bg-gradient-to-r from-amber-500/[0.11] via-amber-500/[0.04] to-transparent dark:from-amber-500/[0.14] dark:via-amber-500/[0.05] dark:to-elevated/40",
    stripe: "bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.5)]",
    pill: "border-amber-500/35 bg-amber-500/15 text-amber-800 dark:text-amber-200",
    pillText: { en: "Time-Sensitive", ms: "Tempoh Terhad" },
  },
  scheduled: {
    card: "border-line bg-elevated/50",
    stripe: "bg-indigo-500",
    pill: "border-indigo-500/25 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300",
    pillText: { en: "Scheduled", ms: "Dijadualkan" },
  },
};

export default function DeadlineCard({
  deadline,
  lang,
  showBilingualNotes = false,
}: DeadlineCardProps) {
  const tone = getTone(deadline);
  const style = TONE_STYLES[tone];
  const label = getDeadlineTypeLabel(deadline.type, lang);
  const months = lang === "ms" ? MONTHS_MS : MONTHS_EN;

  const formattedMonths =
    deadline.typical_months?.length > 0
      ? deadline.typical_months
          .map((m) => months[m - 1] ?? String(m))
          .join(", ")
      : null;

  const primaryNote = lang === "ms" ? deadline.notes_ms : deadline.notes_en;
  const secondaryNote =
    showBilingualNotes &&
    deadline.notes_ms &&
    deadline.notes_ms.trim() !== deadline.notes_en.trim()
      ? deadline.notes_ms
      : null;

  return (
    <div
      className={`relative overflow-hidden rounded-xl border py-3 pl-[18px] pr-3.5 transition-colors ${style.card}`}
    >
      {/* Editorial Left Accent Stripe */}
      <span
        aria-hidden="true"
        className={`absolute inset-y-2.5 left-1.5 w-[3px] rounded-full ${style.stripe}`}
      />

      {/* Header Row: Title-Case Heading + Status Pill + Date/Window Metadata */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[13px] font-semibold tracking-tight text-ink">
            {label}
          </span>
          <span
            className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-semibold leading-none ${style.pill}`}
          >
            {style.pillText[lang]}
          </span>
        </div>

        {(deadline.open_date || deadline.close_date) && (
          <span className="inline-flex items-center rounded-md border border-amber-500/25 bg-amber-500/10 px-2 py-0.5 font-mono text-[11px] font-medium text-amber-800 dark:text-amber-200">
            {deadline.open_date ?? (lang === "ms" ? "Dibuka" : "Open")}{" "}
            {"\u2192"}{" "}
            {deadline.close_date ?? (lang === "ms" ? "Berterusan" : "Ongoing")}
          </span>
        )}
      </div>

      {/* Optional Metadata Chips (Relative Limit / Typical Months) */}
      {(deadline.relative_days_limit || formattedMonths) && (
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px]">
          {deadline.relative_days_limit && (
            <span className="inline-flex items-center rounded-md border border-amber-500/25 bg-amber-500/10 px-2 py-0.5 font-medium text-amber-800 dark:text-amber-200">
              {lang === "ms"
                ? `Dalam ${deadline.relative_days_limit} hari pendaftaran`
                : `Within ${deadline.relative_days_limit} days of registration`}
            </span>
          )}
          {formattedMonths && (
            <span className="inline-flex items-center rounded-md border border-line bg-surface/75 px-2 py-0.5 font-medium text-ink-secondary">
              {lang === "ms" ? "Biasanya: " : "Typical: "}
              {formattedMonths}
            </span>
          )}
        </div>
      )}

      {/* Notes */}
      {primaryNote && (
        <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
          {primaryNote}
        </p>
      )}
      {secondaryNote && (
        <p className="mt-1 text-[11px] leading-relaxed text-ink-muted">
          {secondaryNote}
        </p>
      )}
    </div>
  );
}
