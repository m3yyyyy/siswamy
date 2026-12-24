"use client";

import { useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import { animate } from "motion/react";
import { ArrowUpRight, Send } from "lucide-react";
import type { MatchedBenefit } from "@/lib/benefits/types";

interface QuickSummaryCardProps {
  benefits: MatchedBenefit[];
  totalCatalog: number;
  loading: boolean;
  lang: "en" | "ms";
  closingSoonActive: boolean;
  onToggleClosingSoon: () => void;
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
  totalCatalog,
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

  const estimatedTotalRm = useMemo(
    () => benefits.reduce((acc, item) => acc + (item.estimated_value_rm || 0), 0),
    [benefits]
  );

  const closingSoonCount = useMemo(
    () => benefits.filter((b) => isClosingOrUpcoming(b, nowMs).match).length,
    [benefits, nowMs]
  );

  return (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-line bg-surface p-5 shadow-xs">
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold tracking-tight text-ink sm:text-[15px]">
            {lang === "ms" ? "Ringkasan Pantas" : "Quick Summary"}
          </h2>
          <span className="font-mono text-[11px] text-ink-muted">
            {totalCatalog || 57} {lang === "ms" ? "skim" : "total"}
          </span>
        </div>

        {/* Stat Row 1: Matched Count & Value */}
        <div className="flex items-baseline gap-3">
          <span className="font-mono text-3xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400 tabular-nums">
            {loading ? "—" : benefits.length}
          </span>
          <div className="min-w-0">
            <p className="text-sm font-bold text-ink">
              {lang === "ms"
                ? "Bantuan Layak Dipadankan"
                : "Eligible Benefits Matched"}
            </p>
            <p className="font-mono text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              +RM<AnimatedRm value={estimatedTotalRm} />+{" "}
              <span className="font-sans font-normal text-ink-muted">
                {lang === "ms" ? "anggaran nilai" : "Est. value"}
              </span>
            </p>
          </div>
        </div>

        {/* Stat Row 2: Closing Soon / Upcoming (Clickable Filter) */}
        <button
          type="button"
          onClick={onToggleClosingSoon}
          className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3 py-2 text-left transition cursor-pointer ${
            closingSoonActive
              ? "border-amber-500/40 bg-amber-500/12"
              : "border-transparent bg-elevated/50 hover:border-line hover:bg-elevated"
          }`}
        >
          <div className="flex items-baseline gap-3">
            <span className="font-mono text-2xl font-bold text-amber-600 dark:text-amber-400 tabular-nums">
              {loading ? "—" : closingSoonCount}
            </span>
            <div>
              <p className="text-xs font-bold text-ink">
                {lang === "ms"
                  ? "Tutup / Dibuka Terdekat"
                  : "Closing Soon & Opening"}
              </p>
              <p className="text-[11px] text-ink-muted">
                {closingSoonActive
                  ? lang === "ms"
                    ? "Tapisan aktif — klik untuk batal"
                    : "Filter active — click to clear"
                  : lang === "ms"
                    ? "Klik untuk tapis tarikh terdekat"
                    : "Click to filter urgent windows"}
              </p>
            </div>
          </div>
          <ArrowUpRight className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
        </button>
      </div>

      {/* Bottom Telegram Bot Row */}
      <a
        href="https://t.me/siswamy_reminders_bot"
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 flex items-center justify-between gap-2.5 border-t border-line pt-3.5 transition hover:opacity-85"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sky-500 text-white shadow-xs">
            <Send className="h-3.5 w-3.5" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-ink">
              @siswamy_reminders_bot
            </p>
            <p className="truncate text-[11px] text-ink-muted">
              {lang === "ms"
                ? "Peringatan harian 9 pagi MYT"
                : "Daily 9 AM MYT deadline alerts"}
            </p>
          </div>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-sky-500/12 px-2.5 py-1 text-[11px] font-semibold text-sky-700 dark:text-sky-300">
          <span>{lang === "ms" ? "Aktifkan" : "Connect"}</span>
          <ArrowUpRight className="h-3 w-3" />
        </span>
      </a>
    </div>
  );
}