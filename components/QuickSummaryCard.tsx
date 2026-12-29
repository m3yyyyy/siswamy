"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { animate } from "motion/react";
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  Copy,
  Send,
  Share2,
} from "lucide-react";
import type { MatchedBenefit } from "@/lib/benefits/types";
import { playUiSound } from "@/lib/ui/sound";

interface QuickSummaryCardProps {
  benefits: MatchedBenefit[];
  loading: boolean;
  lang: "en" | "ms";
  closingSoonActive: boolean;
  onToggleClosingSoon: () => void;
  homeStateLabel?: string;
  campusStateLabel?: string;
  shareUrl?: string;
  variant?: "default" | "floatingDark";
  onOpenShareCard?: () => void;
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

  const CASH_AND_SUBSIDY_CATEGORIES = new Set([
    "FEDERAL_EDUCATION_AID",
    "STATE_GRANTS_ZAKAT",
    "TRANSPORT_FLIGHTS_LICENSE",
    "DEVICES_CONNECTIVITY",
    "BANKING_INSURANCE_WELFARE",
  ]);

  const SPECIALIST_EXCLUDED_SLUGS = new Set([
    "kpt-bkoku-allowance",
    "kpt-bkpkk-kolej-komuniti",
    "kpt-bka-ua-foundation",
    "kpt-bka-tvet-polytechnic",
  ]);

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
      continue;
    }

    // Only count stackable cash grants, Zakat, transit & direct subsidies
    if (
      !CASH_AND_SUBSIDY_CATEGORIES.has(b.category) ||
      SPECIALIST_EXCLUDED_SLUGS.has(b.slug)
    ) {
      continue;
    }

    stackableRm += Math.min(b.estimated_value_rm || 0, 2500);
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
  homeStateLabel,
  campusStateLabel,
  shareUrl,
  variant = "default",
  onOpenShareCard,
}: QuickSummaryCardProps) {
  const nowMs = useSyncExternalStore(
    subscribeNoop,
    getClientNowMs,
    getServerNowMs
  );
  const [copied, setCopied] = useState(false);

  const summary = useMemo(() => calculateStackableSummary(benefits), [benefits]);

  const certCount = useMemo(
    () =>
      benefits.filter((b) => b.category === "CERTIFICATIONS_UPSKILLING").length,
    [benefits]
  );

  const closingSoonCount = useMemo(
    () => benefits.filter((b) => isClosingOrUpcoming(b, nowMs).match).length,
    [benefits, nowMs]
  );

  const shareText = useMemo(() => {
    const rmText = Math.round(summary.stackableRm).toLocaleString("en-MY");
    const corridor =
      homeStateLabel && campusStateLabel
        ? `${homeStateLabel} → ${campusStateLabel}`
        : lang === "ms"
          ? "Koridor Pelajar Malaysia"
          : "Malaysia Student Corridor";

    const targetUrl = shareUrl || "https://siswamy.vercel.app";

    if (lang === "ms") {
      const certNote =
        certCount > 0 ? ` (termasuk ${certCount} sijil percuma/diskaun)` : "";
      return `Koridor ${corridor}: aku layak ${summary.matchedCount} manfaat pelajar ~RM${rmText}+${certNote} kat SiswaMY.\n\nCuba check koridor korang secara percuma (tak perlu login): ${targetUrl}`;
    }

    const certNote =
      certCount > 0 ? ` (incl. ${certCount} free/discounted certs)` : "";
    return `${corridor} corridor: I matched ${summary.matchedCount} Malaysian student benefits (~RM${rmText}+${certNote}) on SiswaMY.\n\nCheck what you qualify for free (no sign-up): ${targetUrl}`;
  }, [
    summary.matchedCount,
    summary.stackableRm,
    certCount,
    homeStateLabel,
    campusStateLabel,
    shareUrl,
    lang,
  ]);

  const threadsShareUrl = useMemo(
    () => `https://www.threads.net/intent/post?text=${encodeURIComponent(shareText)}`,
    [shareText]
  );

  async function handleCopyShare() {
    if (loading) return;
    try {
      await navigator.clipboard.writeText(shareText);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = shareText;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    playUiSound("success");
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  }

  if (variant === "floatingDark") {
    const threadsHref = `https://www.threads.net/intent/post?text=${encodeURIComponent(shareText)}`;

    async function handleFloatingCopy() {
      try {
        await navigator.clipboard.writeText(shareText);
      } catch {
        // Ignore clipboard errors in restricted browsers
      }
      playUiSound("success");
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }

    return (
      <div className="rounded-2xl border border-line-strong bg-white/95 p-4 text-ink shadow-xl backdrop-blur-md dark:border-white/12 dark:bg-[#0B0E08]/95 dark:text-[#F4F4F2] dark:shadow-2xl">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[11px] font-semibold text-ink-secondary dark:text-white/75">
            <span>{lang === "ms" ? "Ringkasan Pantas" : "Quick Summary"}</span>
            <span className="text-ink-muted/60 dark:text-white/35">/</span>
            <span className="tabular-nums text-ink dark:text-white">
              {loading ? "-" : summary.matchedCount}{" "}
              {lang === "ms" ? "Padanan" : "Matches"}
            </span>
          </div>

          {closingSoonCount > 0 && (
            <button
              type="button"
              onClick={onToggleClosingSoon}
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold transition cursor-pointer ${
                closingSoonActive
                  ? "bg-amber-500 text-white dark:bg-amber-400 dark:text-[#0B0E08]"
                  : "bg-amber-500/15 text-amber-800 hover:bg-amber-500/25 dark:bg-amber-500/20 dark:text-amber-300 dark:hover:bg-amber-500/30"
              }`}
            >
              <AlertTriangle className="h-3 w-3" />
              <span>
                {closingSoonCount}{" "}
                {lang === "ms" ? "Segera" : "Closing"}
              </span>
            </button>
          )}
        </div>

        <div className="mt-1.5 flex items-baseline gap-2">
          <p className="font-mono text-2xl font-extrabold tracking-tight text-[#020AFD] dark:text-[#6C8CFF]">
            {loading ? (
              "RM-"
            ) : (
              <>
                RM <AnimatedRm value={summary.stackableRm} />+
              </>
            )}
          </p>
        </div>

        <p className="mt-0.5 text-[11px] text-ink-muted dark:text-white/70">
          {lang === "ms"
            ? "Tunai & Bantuan Boleh Digabung (Anggaran)"
            : "Stackable Cash & Aid (Estimated)"}
        </p>
        {certCount > 0 && (
          <p className="mt-0.5 text-[11px] font-medium text-[#424E2D] dark:text-[#CFC2A4]">
            {lang === "ms"
              ? `+ ${certCount} Sijil & Kemahiran Layak`
              : `+ ${certCount} Free & Discounted Certs Eligible`}
          </p>
        )}

        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleFloatingCopy}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0B0E08] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#0B0E08]/90 dark:bg-white dark:text-[#0B0E08] dark:hover:bg-[#F4F4F2] cursor-pointer"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-400 dark:text-emerald-600" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            <span>
              {copied
                ? lang === "ms"
                  ? "Disalin!"
                  : "Copied!"
                : lang === "ms"
                  ? "Salin Padanan"
                  : "Copy Matches"}
            </span>
          </button>

          {onOpenShareCard ? (
            <button
              type="button"
              onClick={() => {
                playUiSound("tick");
                onOpenShareCard();
              }}
              className="relative inline-flex items-center justify-center gap-1.5 rounded-xl border border-line-strong bg-elevated/70 px-3 py-2 text-xs font-semibold text-ink transition hover:border-[#020AFD]/50 hover:bg-elevated dark:border-white/18 dark:bg-white/8 dark:text-white dark:hover:border-[#6C8CFF]/70 dark:hover:bg-white/14 cursor-pointer"
            >
              <Share2 className="h-3.5 w-3.5" />
              <span>{lang === "ms" ? "Kongsi Kad" : "Share Card"}</span>
              <span className="absolute -right-1 -top-2 rounded-full bg-[#020AFD] px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wider text-white shadow-xs">
                NEW
              </span>
            </button>
          ) : (
            <a
              href={threadsHref}
              target="_blank"
              rel="noopener noreferrer"
              className="relative inline-flex items-center justify-center gap-1.5 rounded-xl border border-line-strong bg-elevated/70 px-3 py-2 text-xs font-semibold text-ink transition hover:border-[#020AFD]/50 hover:bg-elevated dark:border-white/18 dark:bg-white/8 dark:text-white dark:hover:border-[#6C8CFF]/70 dark:hover:bg-white/14"
            >
              <Share2 className="h-3.5 w-3.5" />
              <span>{lang === "ms" ? "Kongsi Threads" : "Share Threads"}</span>
            </a>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-line bg-surface p-5 shadow-xs">
      <div className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold tracking-tight text-ink sm:text-[15px]">
            {lang === "ms" ? "Ringkasan Pantas" : "Quick Summary"}
          </h2>
          <span className="rounded-full bg-emerald-500/12 px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
            {loading ? "-" : summary.matchedCount}{" "}
            {lang === "ms" ? "padanan" : "matched"}
          </span>
        </div>

        {/* Realistic Stackable Cash & Aid Figure */}
        <div>
          <p className="font-mono text-3xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400">
            {loading ? "RM-" : <>RM<AnimatedRm value={summary.stackableRm} />+</>}
          </p>
          <p className="mt-1 text-xs font-medium text-ink-secondary">
            {lang === "ms"
              ? "Tunai, Sijil & Bantuan Boleh Digabung (Anggaran)"
              : "Stackable Aid, Perks & Certs (Estimated)"}
          </p>
          {summary.majorAidCount > 0 && (
            <p className="mt-0.5 text-[11px] text-ink-muted">
              {lang === "ms"
                ? `+ ${summary.majorAidCount} biasiswa / pinjaman penuh turut layak`
                : `+ ${summary.majorAidCount} major scholarships / loans also eligible`}
            </p>
          )}
          {certCount > 0 && (
            <p className="mt-0.5 text-[11px] font-medium text-indigo-600 dark:text-indigo-300">
              {lang === "ms"
                ? `+ ${certCount} sijil & kemahiran percuma / diskaun layak`
                : `+ ${certCount} free & discounted certifications eligible`}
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
              {loading ? "-" : closingSoonCount}{" "}
              {lang === "ms"
                ? "Tutup / Dibuka Terdekat"
                : "Closing Soon & Opening"}
            </span>
          </span>
          <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-75" />
        </button>

        {/* Share My Matches Row */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleCopyShare}
            disabled={loading}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-[11px] font-semibold transition cursor-pointer disabled:opacity-50 ${
              copied
                ? "border-emerald-500/40 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
                : "border-line bg-elevated/60 text-ink-secondary hover:border-line-strong hover:text-ink"
            }`}
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 shrink-0" />
            ) : (
              <Copy className="h-3.5 w-3.5 shrink-0" />
            )}
            <span className="truncate">
              {copied
                ? lang === "ms"
                  ? "Disalin!"
                  : "Copied!"
                : lang === "ms"
                  ? "Salin Padanan"
                  : "Copy Matches"}
            </span>
          </button>

          {onOpenShareCard ? (
            <button
              type="button"
              onClick={() => {
                playUiSound("tick");
                onOpenShareCard();
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#020AFD]/35 bg-[#020AFD]/10 px-2.5 py-2 text-[11px] font-semibold text-[#020AFD] transition hover:bg-[#020AFD] hover:text-white dark:border-[#4F6BFF]/45 dark:bg-[#4F6BFF]/16 dark:text-[#A5B8FF] dark:hover:bg-[#4F6BFF] dark:hover:text-white cursor-pointer"
            >
              <Share2 className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">
                {lang === "ms" ? "Kongsi Kad" : "Share Card"}
              </span>
            </button>
          ) : (
            <a
              href={threadsShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-line bg-elevated/60 px-2.5 py-2 text-[11px] font-semibold text-ink-secondary transition hover:border-line-strong hover:text-ink"
            >
              <Share2 className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">
                {lang === "ms" ? "Kongsi Threads" : "Share Threads"}
              </span>
            </a>
          )}
        </div>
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
            @siswamy_reminders_bot:{" "}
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
