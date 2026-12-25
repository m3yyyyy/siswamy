"use client";

import { useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import { animate } from "motion/react";
import { AlertTriangle, ArrowUpRight, Send } from "lucide-react";
import type { MatchedBenefit } from "@/lib/benefits/types";

interface QuickSummaryCardProps {
  benefits: MatchedBenefit[];
  loading: boolean;
  lang: "en" | "ms";
  closingSoonActive: boolean;
  onToggleClosingSoon: () => void;
}

export interface StackableSummary {
  stackableRm: number;
  majorAidCount: number;
  matchedCount: number;
}

const MAJOR_EXCLUSIVE_SLUGS = new Set([
  "mara-ytp-foundation",
  "mara-tesp-degree",
  "jpa-pkl-overseas",
  "jpa-pidn-degree",
  "jpa-jkpj-overseas",
  "jpa-db40-tvet-diploma",
  "petronas-pesp-scholarship",
  "yayasan-uem-global-spm",
  "yayasan-uem-wira-ipta",
  "ybr-ppbu-convertible-loan",
  "kpt-mybrain-2-postgrad",
  "ptpk-skill-training-loan",
]);

export function calculateStackableSummary(
  benefits: MatchedBenefit[]
): StackableSummary {
  let stackableRm = 0;
  let majorAidCount = 0;

  for (const b of benefits) {
    if (b.slug === "ptptn-wpp-first-class") {
      // Count RM1,500 WPP cash advance toward stackable aid; loan counts as major aid
      stackableRm += 1500;
      majorAidCount += 1;
      continue;
    }

    const isMajorExclusive =
      MAJOR_EXCLUSIVE_SLUGS.has(b.slug) ||
      (b.category === "FINANCING_SCHOLARSHIPS_TAX" &&
        (b.estimated_value_rm || 0) >= 5000);

    if (isMajorExclusive) {
      majorAidCount += 1;
    } else {
      stackableRm += b.estimated_value_rm || 0;
    }
  }

  return {
    stackableRm,
    majorAidCount,
    matchedCount: benefits.length,
  };
}

let cachedNowMs: number | null = null;
function subscribeNoop() {
  return () => {};
}
function getClientNowMs(): number {
  if (cachedNowMs === null) cachedNowMs = Date.now();
  return cachedNowMs;
}
function getServerNowMs(): null {
  return null;
}

function AnimatedRm({ value }: { value: number }) {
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

export function isClosingOrUpcoming(
  benefit: MatchedBenefit,
  nowMs: number | null
): { match: boolean; labelEn: string; labelMs: string; urgent: boolean } {
  if (nowMs === null) {
    return { match: false, labelEn: "", labelMs: "", urgent: false };
  }
  const now = new Date(nowMs);
  const currentMonth = now.getMonth() + 1;
  const nextMonth = (currentMonth % 12) + 1;
  const monthsEn = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];
  const monthsMs = [
    "Jan", "Feb", "Mac", "Apr", "Mei", "Jun",
    "Jul", "Ogo", "Sep", "Okt", "Nov", "Dis",
  ];

  for (const dl of benefit.deadlines ?? []) {
    if (dl.close_date) {
      const closeMs = Date.parse(dl.close_date);
      if (!Number.isNaN(closeMs)) {
        const daysLeft = Math.ceil((closeMs - nowMs) / 86_400_000);
        if (daysLeft >= 0 && daysLeft <= 60) {
          return {
            match: true,
            labelEn: daysLeft === 0 ? "Closes Today" : `Closes in ${daysLeft}d`,
            labelMs: daysLeft === 0 ? "Tutup Hari Ini" : `Tutup ${daysLeft} hari`,
            urgent: daysLeft <= 14,
          };
        }
      }
    }
    if (dl.typical_months?.length) {
      if (dl.typical_months.includes(currentMonth)) {
        return {
          match: true,
          labelEn: `Open ${monthsEn[currentMonth - 1]}`,
          labelMs: `Dibuka ${monthsMs[currentMonth - 1]}`,
          urgent: false,
        };
      }
      if (dl.typical_months.includes(nextMonth)) {
        return {
          match: true,
          labelEn: `Opens ${monthsEn[nextMonth - 1]}`,
          labelMs: `Dibuka ${monthsMs[nextMonth - 1]}`,
          urgent: false,
        };
      }
    }
  }
  return { match: false, labelEn: "", labelMs: "", urgent: false };
}

export default function QuickSummaryCard({
  benefits,
  loading,
  lang,
  closingSoonActive,
  onToggleClosingSoon,
}: QuickSummaryCardProps) {
  const nowMs = useSyncExternalStore(
    subscribeNoop,
    getClientNowMs,
    getServerNowMs
  );

  const summary = useMemo(() => calculateStackableSummary(benefits), [benefits]);

  const closingSoonCount = useMemo(
    () => benefits.filter((b) => isClosingOrUpcoming(b, nowMs).match).length,
    [benefits, nowMs]
  );

  return (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-line bg-surface p-5 shadow-xs">
      <div className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold tracking-tight text-ink sm:text-[15px]">
            {lang === "ms" ? "Ringkasan Pantas" : "Quick Summary"}
          </h2>
          <span className="rounded-full bg-emerald-500/12 px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
            {loading ? "—" : summary.matchedCount}{" "}
            {lang === "ms" ? "padanan" : "matched"}
          </span>
        </div>

        {/* Realistic Stackable Cash & Aid Figure */}
        <div>
          <p className="font-mono text-3xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400">
            {loading ? "RM—" : <>RM<AnimatedRm value={summary.stackableRm} />+</>}
          </p>
          <p className="mt-1 text-xs font-medium text-ink-secondary">
            {lang === "ms"
              ? "Tunai & Bantuan Boleh Digabung · Anggaran"
              : "Stackable Cash & Aid · Estimated total"}
          </p>
          {summary.majorAidCount > 0 && (
            <p className="mt-0.5 text-[11px] text-ink-muted">
              {lang === "ms"
                ? `+ ${summary.majorAidCount} biasiswa / pinjaman penuh turut layak`
                : `+ ${summary.majorAidCount} major scholarships / loans also eligible`}
            </p>
          )}
        </div>

        {/* Clickable Amber Closing Soon Pill */}
        <button
          type="button"
          onClick={onToggleClosingSoon}
          className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition cursor-pointer ${
            closingSoonActive
              ? "border-amber-500/50 bg-amber-500/18 text-amber-800 dark:text-amber-200"
              : "border-amber-500/20 bg-amber-500/10 text-amber-800 hover:border-amber-500/40 dark:text-amber-300"
          }`}
        >
          <span className="flex min-w-0 items-center gap-2 text-xs font-semibold">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
            <span className="truncate">
              {loading ? "—" : closingSoonCount}{" "}
              {lang === "ms"
                ? "Tutup / Dibuka Terdekat"
                : "Closing Soon & Opening"}
            </span>
          </span>
          <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-75" />
        </button>
      </div>

      {/* Calm Bottom Telegram Status Link */}
      <a
        href="https://t.me/siswamy_reminders_bot"
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3 text-xs text-ink-secondary transition hover:text-ink"
      >
        <span className="flex min-w-0 items-center gap-2">
          <Send className="h-3.5 w-3.5 shrink-0 text-sky-500" />
          <span className="truncate font-medium">
            @siswamy_reminders_bot ·{" "}
            <span className="text-ink-muted">
              {lang === "ms" ? "Peringatan 9 pagi" : "9 AM alerts"}
            </span>
          </span>
        </span>
        <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
      </a>
    </div>
  );
}