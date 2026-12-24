"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Circle, ExternalLink, Loader2 } from "lucide-react";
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
  const [doneIds, setDoneIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        // eslint-disable-next-line react-hooks/set-state-in-effect
if (Array.isArray(parsed)) setDoneIds(new Set(parsed));
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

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

  function toggleItem(id: string) {
    setDoneIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...next]));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }

  const completedCount = phases
    .flatMap((p) => p.items)
    .filter((i) => doneIds.has(i.id)).length;
  const pct = totalItems > 0 ? Math.round((completedCount / totalItems) * 100) : 0;

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              {lang === "en"
                ? `Freshie Roadmap (${homeState} → ${campusState})`
                : `Pelan Pelajar Baharu (${homeState} → ${campusState})`}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {lang === "en"
                ? "State grant and campus transit links automatically swap to match your profile."
                : "Pautan geran negeri dan pengangkutan kampus dikemas kini secara automatik."}
            </p>
          </div>
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
            {completedCount}/{totalItems} ({pct}%)
          </span>
        </div>

        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-emerald-600 transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white p-10 text-xs font-medium text-slate-500">
          <Loader2 className="size-4 animate-spin text-emerald-600" />
          {lang === "en" ? "Loading roadmap..." : "Memuatkan senarai semak..."}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-xs text-red-700">
          {error}
        </div>
      ) : (
        phases.map((group) => (
          <section
            key={group.phase}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
          >
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-500">
              {lang === "en" ? group.label_en : group.label_ms}
            </h3>
            <ul className="divide-y divide-slate-100">
              {group.items.map((item) => {
                const checked = doneIds.has(item.id);
                const href = item.linked_benefit
                  ? safeHref(item.linked_benefit.official_url)
                  : null;
                return (
                  <li key={item.id} className="flex items-start gap-3 py-3 first:pt-1 last:pb-1">
                    <button
                      type="button"
                      onClick={() => toggleItem(item.id)}
                      aria-label={checked ? "Mark incomplete" : "Mark complete"}
                      className="mt-0.5 shrink-0 text-emerald-600 hover:scale-105"
                    >
                      {checked ? (
                        <CheckCircle2 className="size-5" />
                      ) : (
                        <Circle className="size-5 text-slate-300" />
                      )}
                    </button>

                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-xs font-bold ${
                          checked ? "text-slate-400 line-through" : "text-slate-900"
                        }`}
                      >
                        {lang === "en" ? item.title_en : item.title_ms}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                        {lang === "en" ? item.description_en : item.description_ms}
                      </p>

                      {item.linked_benefit && (
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                            {lang === "en"
                              ? item.linked_benefit.title_en
                              : item.linked_benefit.title_ms}
                          </span>
                          {href && (
                            <a
                              href={href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-900 hover:text-emerald-700 hover:underline"
                            >
                              {lang === "en" ? "Open Portal" : "Buka Portal"}
                              <ExternalLink className="size-3" />
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        ))
      )}
    </div>
  );
}