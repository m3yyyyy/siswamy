"use client";

import { useMemo, useSyncExternalStore } from "react";
import { ArrowUpRight, BellRing, CalendarClock, Send } from "lucide-react";
import { localizeValueHighlight } from "@/lib/benefits/i18n";
import type { MatchedBenefit } from "@/lib/benefits/types";

interface DeadlineRadarProps {
  benefits: MatchedBenefit[];
  lang: "en" | "ms";
  onSelectBenefit: (benefit: MatchedBenefit) => void;
  onOpenTelegram?: () => void;
}

interface RadarItem {
  benefit: MatchedBenefit;
  badge: string;
  detail: string;
  urgent: boolean;
  sortWeight: number;
}

const MONTH_SHORT_EN = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const MONTH_SHORT_MS = [
  "Jan",
  "Feb",
  "Mac",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Ogo",
  "Sep",
  "Okt",
  "Nov",
  "Dis",
];

let cachedClientNowMs: number | null = null;

function subscribeNoop() {
  return () => {};
}

function getClientNowMs(): number {
  if (cachedClientNowMs === null) {
    cachedClientNowMs = Date.now();
  }
  return cachedClientNowMs;
}

function getServerNowMs(): null {
  return null;
}

export default function DeadlineRadar({
  benefits,
  lang,
  onSelectBenefit,
  onOpenTelegram,
}: DeadlineRadarProps) {
  const nowMs = useSyncExternalStore(
    subscribeNoop,
    getClientNowMs,
    getServerNowMs
  );

  const radarItems = useMemo<RadarItem[]>(() => {
    if (nowMs === null) return [];

    const now = new Date(nowMs);
    const currentMonth = now.getMonth() + 1;
    const nextMonth = (currentMonth % 12) + 1;
    const months = lang === "ms" ? MONTH_SHORT_MS : MONTH_SHORT_EN;

    const results: RadarItem[] = [];

    for (const benefit of benefits) {
      let bestForBenefit: RadarItem | null = null;

      for (const dl of benefit.deadlines ?? []) {
        if (dl.close_date) {
          const closeMs = Date.parse(dl.close_date);
          if (!Number.isNaN(closeMs)) {
            const daysLeft = Math.ceil((closeMs - nowMs) / 86_400_000);
            if (daysLeft >= 0 && daysLeft <= 60) {
              const candidate: RadarItem = {
                benefit,
                badge:
                  daysLeft === 0
                    ? lang === "ms"
                      ? "Tutup hari ini"
                      : "Closes today"
                    : lang === "ms"
                      ? `${daysLeft} hari lagi`
                      : `${daysLeft}d left`,
                detail: dl.close_date,
                urgent: daysLeft <= 14,
                sortWeight: daysLeft,
              };
              if (!bestForBenefit || candidate.sortWeight < bestForBenefit.sortWeight) {
                bestForBenefit = candidate;
              }
            }
          }
        } else if (dl.typical_months?.length) {
          if (dl.typical_months.includes(currentMonth)) {
            const candidate: RadarItem = {
              benefit,
              badge:
                lang === "ms"
                  ? `Dibuka ${months[currentMonth - 1]}`
                  : `Open ${months[currentMonth - 1]}`,
              detail: lang === "ms" ? "Pengambilan semasa" : "Current window",
              urgent: false,
              sortWeight: 70,
            };
            if (!bestForBenefit || candidate.sortWeight < bestForBenefit.sortWeight) {
              bestForBenefit = candidate;
            }
          } else if (dl.typical_months.includes(nextMonth)) {
            const candidate: RadarItem = {
              benefit,
              badge:
                lang === "ms"
                  ? `Akan dibuka ${months[nextMonth - 1]}`
                  : `Opens ${months[nextMonth - 1]}`,
              detail: lang === "ms" ? "Sedia dokumen" : "Prep documents",
              urgent: false,
              sortWeight: 85,
            };
            if (!bestForBenefit || candidate.sortWeight < bestForBenefit.sortWeight) {
              bestForBenefit = candidate;
            }
          }
        }
      }

      if (bestForBenefit) {
        results.push(bestForBenefit);
      }
    }

    return results.sort((a, b) => a.sortWeight - b.sortWeight).slice(0, 6);
  }, [benefits, lang, nowMs]);

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-4 shadow-xs sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500/12 text-amber-600 dark:text-amber-400">
            <CalendarClock className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm font-bold tracking-tight text-ink">
              {lang === "ms" ? "Radar Tarikh Tutup" : "Deadline Radar"}
            </h2>
            <p className="text-[11px] text-ink-muted">
              {lang === "ms"
                ? "Tempoh permohonan terdekat untuk profil anda"
                : "Closest application windows for your profile"}
            </p>
          </div>
        </div>
        <span className="rounded-full bg-elevated px-2.5 py-0.5 font-mono text-[11px] font-semibold text-ink-secondary">
          {radarItems.length}
        </span>
      </div>

      {/* Horizontal / stacked radar items */}
      <div className="mt-3 space-y-2">
        {radarItems.length === 0 ? (
          <div className="rounded-xl border border-dashed border-line bg-elevated/40 px-3 py-5 text-center text-xs text-ink-muted">
            {lang === "ms"
              ? "Kebanyakan padanan anda dibuka sepanjang tahun."
              : "Most of your matched schemes are open year-round."}
          </div>
        ) : (
          radarItems.slice(0, 4).map((item) => {
            const title = lang === "ms" ? item.benefit.title_ms : item.benefit.title_en;
            return (
              <button
                key={item.benefit.id}
                type="button"
                onClick={() => onSelectBenefit(item.benefit)}
                className="group flex w-full items-center justify-between gap-2.5 rounded-xl border border-line bg-elevated/55 px-3 py-2 text-left transition hover:border-line-strong hover:bg-elevated cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-ink group-hover:text-emerald-600 dark:group-hover:text-emerald-400">
                    {title}
                  </p>
                  <p className="truncate text-[11px] text-ink-muted">
                    {localizeValueHighlight(item.benefit, lang)} · {item.detail}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
                      item.urgent
                        ? "bg-amber-500/15 text-amber-700 ring-1 ring-amber-500/30 dark:text-amber-300"
                        : "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
                    }`}
                  >
                    {item.badge}
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-ink-muted transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink" />
                </div>
              </button>
            );
          })
        )}
      </div>

      {/* Telegram Bot CTA footer */}
      <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-sky-500/20 bg-sky-500/8 px-3 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <BellRing className="h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" />
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-ink">
              @siswamy_reminders_bot
            </p>
            <p className="truncate text-[11px] text-ink-muted">
              {lang === "ms" ? "Peringatan harian 9 pagi MYT" : "Daily 9 AM MYT deadline alerts"}
            </p>
          </div>
        </div>
        {onOpenTelegram ? (
          <button
            type="button"
            onClick={onOpenTelegram}
            className="inline-flex shrink-0 items-center gap-1 rounded-full bg-sky-600 px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-sky-500 cursor-pointer"
          >
            <Send className="h-3 w-3" />
            <span>{lang === "ms" ? "Paut" : "Sync"}</span>
          </button>
        ) : (
          <a
            href="https://t.me/siswamy_reminders_bot"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1 rounded-full bg-sky-600 px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-sky-500"
          >
            <Send className="h-3 w-3" />
            <span>{lang === "ms" ? "Buka" : "Open"}</span>
          </a>
        )}
      </div>
    </div>
  );
}