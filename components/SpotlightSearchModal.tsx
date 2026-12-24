"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Search, Sparkles, X } from "lucide-react";
import { localizeValueHighlight } from "@/lib/benefits/i18n";
import { CATEGORY_LABELS, type MatchedBenefit } from "@/lib/benefits/types";

interface SpotlightSearchModalProps {
  open: boolean;
  onClose: () => void;
  benefits: MatchedBenefit[];
  lang: "en" | "ms";
  onSelectBenefit: (benefit: MatchedBenefit) => void;
}

const QUICK_SUGGESTIONS_EN = ["PTPTN", "FlySiswa", "MyRapid", "Zakat", "GitHub"];
const QUICK_SUGGESTIONS_MS = ["PTPTN", "FlySiswa", "MyRapid", "Zakat", "GitHub"];

export default function SpotlightSearchModal({
  open,
  onClose,
  benefits,
  lang,
  onSelectBenefit,
}: SpotlightSearchModalProps) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return benefits.slice(0, 8);
    return benefits
      .filter((b) => {
        const haystack = [
          b.title_en,
          b.title_ms,
          b.provider_name,
          b.summary_en,
          b.summary_ms,
          b.value_highlight,
          ...(b.search_keywords ?? []),
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(q);
      })
      .slice(0, 10);
  }, [benefits, query]);

  const safeIndex =
    filtered.length === 0 ? 0 : Math.min(activeIndex, filtered.length - 1);

  useEffect(() => {
    if (!open) return;
    const id = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => window.clearTimeout(id);
  }, [open]);

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (filtered.length > 0) {
        setActiveIndex((prev) => (prev + 1) % filtered.length);
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (filtered.length > 0) {
        setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
      }
    } else if (e.key === "Enter" && filtered[safeIndex]) {
      e.preventDefault();
      onSelectBenefit(filtered[safeIndex]);
      setQuery("");
      onClose();
    }
  }

  const suggestions = lang === "ms" ? QUICK_SUGGESTIONS_MS : QUICK_SUGGESTIONS_EN;

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]"
          onKeyDown={handleKeyDown}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/55 backdrop-blur-sm"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={lang === "ms" ? "Carian pantas bantuan" : "Quick benefit search"}
            initial={{ opacity: 0, scale: 0.96, y: -12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
            className="relative z-10 w-full max-w-2xl overflow-hidden rounded-2xl border border-line-strong bg-surface shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-line px-4 py-3.5">
              <Search className="h-5 w-5 shrink-0 text-emerald-500" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                placeholder={
                  lang === "ms"
                    ? "Cari bantuan, zakat, pas pengangkutan atau perk .edu.my..."
                    : "Search grants, Zakat, transit passes or .edu.my perks..."
                }
                className="w-full bg-transparent text-sm text-ink placeholder:text-ink-muted focus:outline-none sm:text-base"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="rounded-lg p-1 text-ink-muted hover:bg-elevated hover:text-ink cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
              <kbd className="hidden rounded-md border border-line bg-elevated px-1.5 py-0.5 font-mono text-[11px] text-ink-muted sm:inline-block">
                ESC
              </kbd>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto border-b border-line/70 px-4 py-2 no-scrollbar">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
              {suggestions.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => {
                    setQuery(tag);
                    setActiveIndex(0);
                  }}
                  className="shrink-0 rounded-full border border-line bg-elevated/70 px-2.5 py-0.5 text-xs font-medium text-ink-secondary transition hover:border-emerald-500/40 hover:text-ink cursor-pointer"
                >
                  {tag}
                </button>
              ))}
            </div>

            <div className="max-h-[52vh] overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <div className="px-4 py-10 text-center text-sm text-ink-muted">
                  {lang === "ms"
                    ? `Tiada padanan untuk "${query}". Cuba kata kunci lain.`
                    : `No matches found for "${query}". Try another keyword.`}
                </div>
              ) : (
                <ul className="space-y-1">
                  {filtered.map((benefit, idx) => {
                    const active = idx === safeIndex;
                    const title = lang === "ms" ? benefit.title_ms : benefit.title_en;
                    const category = CATEGORY_LABELS[benefit.category][lang];
                    return (
                      <li key={benefit.id}>
                        <button
                          type="button"
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => {
                            onSelectBenefit(benefit);
                            setQuery("");
                            onClose();
                          }}
                          className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition cursor-pointer ${
                            active
                              ? "bg-emerald-500/12 text-ink ring-1 ring-emerald-500/30"
                              : "text-ink-secondary hover:bg-elevated/70"
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-ink">
                              {title}
                            </p>
                            <p className="truncate text-xs text-ink-muted">
                              {benefit.provider_name} · {category}
                            </p>
                          </div>
                          <div className="flex shrink-0 items-center gap-2">
                            <span className="rounded-full bg-emerald-500/12 px-2.5 py-0.5 font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                              {localizeValueHighlight(benefit, lang)}
                            </span>
                            <ArrowUpRight className="h-4 w-4 text-ink-muted" />
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-line px-4 py-2 text-[11px] text-ink-muted">
              <span>
                {lang === "ms"
                  ? "Guna ↑↓ untuk pilih dan Enter untuk buka"
                  : "Use ↑↓ to navigate and Enter to inspect"}
              </span>
              <span className="font-mono">{filtered.length} {lang === "ms" ? "dipaparkan" : "shown"}</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}