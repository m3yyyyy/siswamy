"use client";

import { playUiSound } from "@/lib/ui/sound";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { motion } from "motion/react";
import {
  ArrowUpRight,
  CheckCircle2,
  Circle,
  ExternalLink,
  Loader2,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { localizeHighlightText } from "@/lib/benefits/i18n";
import type {
  ChecklistPhaseGroup,
  ChecklistResponse,
  MalaysianState,
} from "@/lib/benefits/types";

interface FreshieChecklistTabProps {
  homeState: MalaysianState;
  campusState: MalaysianState;
  isMuslim: boolean;
  lang: "en" | "ms";
}

const STORAGE_KEY = "siswamy_checklist_done_v1";
const listeners = new Set<() => void>();

let cachedRaw: string | null = null;
let cachedIds: string[] = [];

function getSnapshot(): string[] {
  if (typeof window === "undefined") return cachedIds;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedIds;
    cachedRaw = raw;
    if (!raw) {
      cachedIds = [];
      return cachedIds;
    }
    const parsed = JSON.parse(raw);
    cachedIds = Array.isArray(parsed)
      ? parsed.filter((v): v is string => typeof v === "string")
      : [];
    return cachedIds;
  } catch {
    return cachedIds;
  }
}

const EMPTY_IDS: string[] = [];

function subscribe(callback: () => void) {
  listeners.add(callback);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) callback();
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", onStorage);
  }
  return () => {
    listeners.delete(callback);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", onStorage);
    }
  };
}

function writeDoneIds(next: string[]) {
  const serialized = JSON.stringify(next);
  cachedRaw = serialized;
  cachedIds = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, serialized);
    } catch {
      // Ignore storage errors
    }
  }
  listeners.forEach((fn) => fn());
}

export function useFreshieDoneIds() {
  const ids = useSyncExternalStore(subscribe, getSnapshot, () => EMPTY_IDS);

  function toggleId(id: string) {
    const set = new Set(ids);
    if (set.has(id)) {
      set.delete(id);
      playUiSound("unpop");
    } else {
      set.add(id);
      playUiSound("pop");
    }
    writeDoneIds([...set]);
  }

  function resetAll() {
    writeDoneIds([]);
  }

  return { doneIds: ids, toggleId, resetAll };
}

function safeHref(raw: string): string | null {
  try {
    const u = new URL(raw);
    return u.protocol === "http:" || u.protocol === "https:" ? u.href : null;
  } catch {
    return null;
  }
}

export default function FreshieChecklistTab({
  homeState,
  campusState,
  isMuslim,
  lang,
}: FreshieChecklistTabProps) {
  const [phases, setPhases] = useState<ChecklistPhaseGroup[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { doneIds, toggleId, resetAll } = useFreshieDoneIds();

  const doneSet = new Set(doneIds);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const qs = new URLSearchParams({
          home_state: homeState,
          campus_state: campusState,
          is_muslim: String(isMuslim),
        });
        const res = await fetch(`/api/checklist?${qs.toString()}`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json: ChecklistResponse = await res.json();
        if (!cancelled) {
          setPhases(json.phases ?? []);
          setTotalItems(json.total_items ?? 0);
        }
      } catch {
        if (!cancelled) {
          setError(
            lang === "en"
              ? "Could not load checklist right now."
              : "Gagal memuatkan senarai semak buat masa ini."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [homeState, campusState, isMuslim, lang]);

  const completedCount = phases
    .flatMap((p) => p.items)
    .filter((i) => doneSet.has(i.id)).length;
  const pct = totalItems > 0 ? Math.round((completedCount / totalItems) * 100) : 0;
  const circumference = 2 * Math.PI * 26;
  const dashOffset = circumference - (pct / 100) * circumference;

  return (
    <div className="space-y-5">
      {/* Readiness Header Bento */}
      <div className="rounded-2xl border border-line bg-surface p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="relative flex h-16 w-16 shrink-0 items-center justify-center">
              <svg className="h-16 w-16 -rotate-90" viewBox="0 0 64 64">
                <circle
                  cx="32"
                  cy="32"
                  r="26"
                  fill="none"
                  strokeWidth="5"
                  className="stroke-slate-200 dark:stroke-slate-800"
                />
                <circle
                  cx="32"
                  cy="32"
                  r="26"
                  fill="none"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  className="stroke-emerald-500 transition-all duration-500"
                />
              </svg>
              <span className="absolute font-mono text-xs font-bold text-ink">
                {pct}%
              </span>
            </div>

            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                <Sparkles className="h-3 w-3" />
                {lang === "en"
                  ? `Level ${completedCount}/${totalItems || 7} Freshie Ready`
                  : `Tahap ${completedCount}/${totalItems || 7} Sedia`}
              </span>
              <h2 className="mt-1 text-base font-bold tracking-tight text-ink">
                {lang === "en"
                  ? `Freshie Onboarding Roadmap (${homeState} → ${campusState})`
                  : `Pelan Pelajar Baharu (${homeState} → ${campusState})`}
              </h2>
              <p className="mt-0.5 text-xs text-ink-muted">
                {lang === "en"
                  ? "State grant and campus transit links automatically adapt to your corridor."
                  : "Pautan geran negeri dan pengangkutan kampus disesuaikan mengikut koridor anda."}
              </p>
            </div>
          </div>

          {completedCount > 0 && (
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-elevated px-3 py-1.5 text-xs font-medium text-ink-secondary transition hover:border-line-strong hover:text-ink cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{lang === "en" ? "Reset" : "Set Semula"}</span>
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center gap-2 rounded-2xl border border-line bg-surface p-10 text-xs font-medium text-ink-muted">
          <Loader2 className="h-4 w-4 animate-spin text-emerald-500" />
          <span>
            {lang === "en" ? "Loading your roadmap..." : "Memuatkan pelan anda..."}
          </span>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-5 text-sm text-rose-700 dark:text-rose-300">
          {error}
        </div>
      ) : (
        <div className="space-y-4">
          {phases.map((group) => {
            const phaseDone = group.items.filter((i) => doneSet.has(i.id)).length;
            const allPhaseDone =
              group.items.length > 0 && phaseDone === group.items.length;

            return (
              <section
                key={group.phase}
                className="overflow-hidden rounded-2xl border border-line bg-surface shadow-xs"
              >
                <div className="flex items-center justify-between border-b border-line bg-elevated/45 px-4 py-3 sm:px-5">
                  <h3 className="text-sm font-bold text-ink">
                    {lang === "en" ? group.label_en : group.label_ms}
                  </h3>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold ${
                      allPhaseDone
                        ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                        : "bg-elevated text-ink-secondary"
                    }`}
                  >
                    {phaseDone}/{group.items.length}
                  </span>
                </div>

                <ul className="divide-y divide-line">
                  {group.items.map((item) => {
                    const checked = doneSet.has(item.id);
                    const href = item.linked_benefit
                      ? safeHref(item.linked_benefit.official_url)
                      : null;

                    return (
                      <motion.li
                        key={item.id}
                        layout
                        className={`flex items-start gap-3.5 px-4 py-3.5 transition sm:px-5 ${
                          checked ? "bg-emerald-500/[0.04]" : ""
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => toggleId(item.id)}
                          aria-pressed={checked}
                          className="mt-0.5 shrink-0 text-emerald-600 transition hover:scale-105 dark:text-emerald-400 cursor-pointer"
                        >
                          {checked ? (
                            <CheckCircle2 className="h-5 w-5" />
                          ) : (
                            <Circle className="h-5 w-5 text-ink-muted hover:text-emerald-500" />
                          )}
                        </button>

                        <div className="min-w-0 flex-1">
                          <button
                            type="button"
                            onClick={() => toggleId(item.id)}
                            className="text-left cursor-pointer"
                          >
                            <p
                              className={`text-sm font-semibold transition ${
                                checked
                                  ? "text-ink-muted line-through"
                                  : "text-ink"
                              }`}
                            >
                              {lang === "en" ? item.title_en : item.title_ms}
                            </p>
                            <p className="mt-0.5 text-xs leading-relaxed text-ink-secondary">
                              {lang === "en"
                                ? item.description_en
                                : item.description_ms}
                            </p>
                          </button>

                          {item.linked_benefit && (
                            <div className="mt-2.5 flex flex-wrap items-center gap-2">
                              <Link
                                href={`/benefits/${item.linked_benefit.slug}`}
                                className="inline-flex items-center gap-1 rounded-full border border-line bg-elevated/80 px-2.5 py-1 text-[11px] font-semibold text-ink transition hover:border-emerald-500/40"
                              >
                                <span>
                                  {lang === "en"
                                    ? item.linked_benefit.title_en
                                    : item.linked_benefit.title_ms}
                                </span>
                                <span className="font-mono text-emerald-600 dark:text-emerald-400">
                                  ({item.linked_benefit.value_highlight_ms && lang === "ms" ? item.linked_benefit.value_highlight_ms : localizeHighlightText(item.linked_benefit.value_highlight, lang)})
                                </span>
                                <ArrowUpRight className="h-3 w-3 text-ink-muted" />
                              </Link>

                              {href && (
                                <a
                                  href={href}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 rounded-full bg-emerald-600/12 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 transition hover:bg-emerald-600/20 dark:text-emerald-300"
                                >
                                  <span>
                                    {lang === "en" ? "Official Portal" : "Portal Rasmi"}
                                  </span>
                                  <ExternalLink className="h-3 w-3" />
                                </a>
                              )}
                            </div>
                          )}
                        </div>
                      </motion.li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}