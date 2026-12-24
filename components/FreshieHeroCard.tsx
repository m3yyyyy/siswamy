"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, Check, Circle, Loader2 } from "lucide-react";
import { useFreshieDoneIds } from "@/components/FreshieChecklistTab";
import type {
  ChecklistItemResponse,
  ChecklistResponse,
  MalaysianState,
} from "@/lib/benefits/types";

interface FreshieHeroCardProps {
  homeState: MalaysianState;
  campusState: MalaysianState;
  isMuslim: boolean;
  lang: "en" | "ms";
  onOpenRoadmap: () => void;
}

export default function FreshieHeroCard({
  homeState,
  campusState,
  isMuslim,
  lang,
  onOpenRoadmap,
}: FreshieHeroCardProps) {
  const [items, setItems] = useState<ChecklistItemResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const { doneIds, toggleId } = useFreshieDoneIds();
  const doneSet = new Set(doneIds);

  useEffect(() => {
    let cancelled = false;
    async function loadChecklist() {
      setLoading(true);
      try {
        const qs = new URLSearchParams({
          home_state: homeState,
          campus_state: campusState,
          is_muslim: String(isMuslim),
        });
        const res = await fetch(`/api/checklist?${qs.toString()}`);
        if (!res.ok) return;
        const json: ChecklistResponse = await res.json();
        if (!cancelled) {
          const flattened = (json.phases ?? []).flatMap((p) => p.items);
          setItems(flattened);
        }
      } catch {
        // Silent fallback to existing state
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void loadChecklist();
    return () => {
      cancelled = true;
    };
  }, [homeState, campusState, isMuslim]);

  const totalCount = items.length || 7;
  const completedCount = items.filter((i) => doneSet.has(i.id)).length;
  const pct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (pct / 100) * circumference;

  const previewItems = items.slice(0, 5);

  return (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-line bg-surface p-5 shadow-xs">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-bold tracking-tight text-ink sm:text-[15px]">
          {lang === "ms" ? "Pelan Kesediaan Baharu" : "Freshie Readiness Roadmap"}
        </h2>
        <button
          type="button"
          onClick={onOpenRoadmap}
          className="inline-flex items-center gap-0.5 text-xs font-semibold text-indigo-600 transition hover:underline dark:text-indigo-400 cursor-pointer"
        >
          <span>{lang === "ms" ? "Semua" : "Full View"}</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Ring + Live Checklist Preview */}
      <div className="my-3 flex flex-col items-center gap-4 sm:flex-row sm:items-center">
        {/* Circular Progress Ring */}
        <button
          type="button"
          onClick={onOpenRoadmap}
          className="relative flex h-28 w-28 shrink-0 items-center justify-center transition hover:scale-[1.02] cursor-pointer"
          aria-label="Open full Freshie Roadmap"
        >
          <svg className="h-28 w-28 -rotate-90" viewBox="0 0 104 104">
            <defs>
              <linearGradient
                id="freshieRingGrad"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stopColor="#3b82f6" />
                <stop offset="55%" stopColor="#6366f1" />
                <stop offset="100%" stopColor="#8b5cf6" />
              </linearGradient>
            </defs>
            <circle
              cx="52"
              cy="52"
              r={radius}
              fill="none"
              strokeWidth="8"
              className="stroke-slate-200/85 dark:stroke-slate-800"
            />
            <circle
              cx="52"
              cy="52"
              r={radius}
              fill="none"
              strokeWidth="8"
              strokeLinecap="round"
              stroke="url(#freshieRingGrad)"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className="transition-all duration-500"
            />
          </svg>
          <div className="absolute flex flex-col items-center text-center">
            <span className="font-mono text-xl font-bold tracking-tight text-ink tabular-nums">
              {completedCount}/{totalCount}
            </span>
            <span className="text-[10px] font-semibold text-ink-muted">
              {lang === "ms" ? "Sedia" : "Freshie Ready"}
            </span>
            <span className="font-mono text-[10px] font-semibold text-indigo-600 dark:text-indigo-400">
              {pct}%
            </span>
          </div>
        </button>

        {/* Interactive Checklist Items */}
        <div className="w-full min-w-0 flex-1">
          {loading && previewItems.length === 0 ? (
            <div className="flex items-center gap-2 py-4 text-xs text-ink-muted">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-500" />
              <span>{lang === "ms" ? "Memuatkan..." : "Loading tasks..."}</span>
            </div>
          ) : (
            <ul className="space-y-2">
              {previewItems.map((item) => {
                const checked = doneSet.has(item.id);
                const label = lang === "ms" ? item.title_ms : item.title_en;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => toggleId(item.id)}
                      className="group flex w-full items-center gap-2 text-left text-xs transition cursor-pointer"
                    >
                      {checked ? (
                        <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                          <Check className="h-2.5 w-2.5 stroke-[3]" />
                        </span>
                      ) : (
                        <Circle className="h-3.5 w-3.5 shrink-0 text-indigo-400/75 group-hover:text-indigo-500" />
                      )}
                      <span
                        className={`truncate font-medium transition ${
                          checked
                            ? "text-ink-muted line-through"
                            : "text-ink group-hover:text-indigo-600 dark:group-hover:text-indigo-400"
                        }`}
                      >
                        {label}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {/* Footer note */}
      <p className="text-[11px] text-ink-muted">
        {lang === "ms"
          ? "Tandakan tugasan di atas — disimpan automatik pada peranti anda"
          : "Tick tasks directly above — progress saves automatically"}
      </p>
    </div>
  );
}