"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  Bookmark,
  CalendarPlus,
  Check,
  Loader2,
  Share2,
  X,
} from "lucide-react";
import CorridorShareModal from "@/components/CorridorShareModal";
import {
  STATE_OPTIONS,
  type MatchedBenefit,
  type StudentProfile,
} from "@/lib/benefits/types";
import {
  buildIcsCalendar,
  downloadIcsFile,
  resolveNextDeadlineDate,
  type IcsEventItem,
  type SavedPlanBenefit,
  type SavedPlanCompetition,
} from "@/lib/tools/savedPlanCatalog";
import { playUiSound } from "@/lib/ui/sound";

const SAVED_BENEFITS_KEY = "siswamy_saved_slugs_v1";
const SAVED_COMPS_KEY = "siswamy_saved_competitions_v1";
const DOC_CHECKS_KEY = "siswamy_master_docs_v1";
const PROFILE_KEY = "siswamy_profile_v1";

const DEFAULT_SHARE_PROFILE: StudentProfile = {
  education_level: "DEGREE",
  institution_type: "IPTA",
  student_stage: "CURRENT",
  study_mode: "FULL_TIME",
  home_state: "KTN",
  campus_state: "SGR",
  income_tier: "B40",
  age: 22,
  is_malaysian_citizen: true,
  is_muslim: true,
  is_bumiputera: true,
  is_oku: false,
  is_ekasih: false,
  is_str_household: true,
  is_working_student: false,
  has_edu_email: true,
  include_expired: false,
};

interface MySavedPlanSidebarProps {
  lang: "en" | "ms";
  catalogBenefits: SavedPlanBenefit[];
  catalogCompetitions: SavedPlanCompetition[];
}

function shortenCategory(category: string, lang: "en" | "ms"): string {
  switch (category) {
    case "STATE_GRANTS_ZAKAT":
      return lang === "ms" ? "Zakat / Negeri" : "State Aid";
    case "FEDERAL_EDUCATION_AID":
      return lang === "ms" ? "Bantuan Pusat" : "Federal Aid";
    case "TRANSPORT_FLIGHTS_LICENSE":
      return lang === "ms" ? "Transit" : "Transit";
    case "CERTIFICATIONS_UPSKILLING":
      return lang === "ms" ? "Sijil" : "Cert";
    case "FINANCING_SCHOLARSHIPS_TAX":
      return lang === "ms" ? "Biasiswa" : "Scholarship";
    case "DEVICES_CONNECTIVITY":
      return lang === "ms" ? "Peranti" : "Tech Aid";
    default:
      return lang === "ms" ? "Manfaat" : "Benefit";
  }
}

export default function MySavedPlanSidebar({
  lang,
  catalogBenefits,
  catalogCompetitions,
}: MySavedPlanSidebarProps) {
  const [savedBenefitSlugs, setSavedBenefitSlugs] = useState<string[]>([]);
  const [savedCompSlugs, setSavedCompSlugs] = useState<string[]>([]);
  const [checkedDocs, setCheckedDocs] = useState<Record<string, boolean>>({});
  const [exportedToast, setExportedToast] = useState(false);

  // Share Corridor Modal state (loads /api/match lazily on click)
  const [shareOpen, setShareOpen] = useState(false);
  const [shareLoading, setShareLoading] = useState(false);
  const [shareProfile, setShareProfile] = useState<StudentProfile>(DEFAULT_SHARE_PROFILE);
  const [shareMatches, setShareMatches] = useState<MatchedBenefit[]>([]);

  function readStorage() {
    try {
      const bRaw = localStorage.getItem(SAVED_BENEFITS_KEY);
      if (bRaw) {
        const parsed = JSON.parse(bRaw);
        if (Array.isArray(parsed)) {
          setSavedBenefitSlugs(parsed.filter((x): x is string => typeof x === "string"));
        }
      } else {
        setSavedBenefitSlugs([]);
      }
    } catch {
      setSavedBenefitSlugs([]);
    }

    try {
      const cRaw = localStorage.getItem(SAVED_COMPS_KEY);
      if (cRaw) {
        const parsed = JSON.parse(cRaw);
        if (Array.isArray(parsed)) {
          setSavedCompSlugs(parsed.filter((x): x is string => typeof x === "string"));
        }
      } else {
        setSavedCompSlugs([]);
      }
    } catch {
      setSavedCompSlugs([]);
    }

    try {
      const dRaw = localStorage.getItem(DOC_CHECKS_KEY);
      if (dRaw) {
        const parsed = JSON.parse(dRaw);
        if (parsed && typeof parsed === "object") {
          setCheckedDocs(parsed as Record<string, boolean>);
        }
      }
    } catch {
      // Ignore storage errors
    }

    try {
      const pRaw = localStorage.getItem(PROFILE_KEY);
      if (pRaw) {
        const parsed = JSON.parse(pRaw);
        if (parsed && typeof parsed === "object" && parsed.home_state && parsed.campus_state) {
          setShareProfile({ ...DEFAULT_SHARE_PROFILE, ...parsed });
        }
      }
    } catch {
      // Ignore storage errors
    }
  }

  useEffect(() => {
    readStorage();
    const onSync = () => readStorage();
    window.addEventListener("storage", onSync);
    window.addEventListener("focus", onSync);
    return () => {
      window.removeEventListener("storage", onSync);
      window.removeEventListener("focus", onSync);
    };
  }, []);

  const savedItems = useMemo(() => {
    const bMap = new Map(catalogBenefits.map((b) => [b.slug, b]));
    const cMap = new Map(catalogCompetitions.map((c) => [c.slug, c]));

    const rows: Array<{
      id: string;
      slug: string;
      kind: "benefit" | "competition";
      title: string;
      badge: string;
      href: string;
      officialUrl: string;
      deadlineText: string | null;
      icsDateYmd: string | null;
      docs: string[];
    }> = [];

    for (const slug of savedBenefitSlugs) {
      const b = bMap.get(slug);
      if (!b) continue;
      const firstExact = b.deadlines.find((d) => Boolean(d.close_date)) ?? b.deadlines[0];
      const dl = firstExact
        ? resolveNextDeadlineDate(firstExact.close_date, firstExact.typical_months ?? [], lang)
        : null;
      rows.push({
        id: `benefit:${slug}`,
        slug,
        kind: "benefit",
        title: lang === "ms" ? b.title_ms || b.title_en : b.title_en,
        badge: shortenCategory(b.category, lang),
        href: `/benefits/${slug}`,
        officialUrl: b.official_url,
        deadlineText: dl?.label ?? (lang === "ms" ? "Sepanjang tahun" : "Open rolling"),
        icsDateYmd: dl?.dateYmd ?? null,
        docs:
          lang === "ms" && b.required_documents_ms.length > 0
            ? b.required_documents_ms
            : b.required_documents,
      });
    }

    for (const slug of savedCompSlugs) {
      const c = cMap.get(slug);
      if (!c) continue;
      const dl = resolveNextDeadlineDate(c.closeDateIso, c.typicalMonths, lang);
      rows.push({
        id: `comp:${slug}`,
        slug,
        kind: "competition",
        title: c.title,
        badge: lang === "ms" ? "Pertandingan" : "Compete",
        href: "/compete",
        officialUrl: c.officialUrl,
        deadlineText: c.deadlineLabel || dl?.label || (lang === "ms" ? "Tahunan" : "Annual"),
        icsDateYmd: dl?.dateYmd ?? null,
        docs: [],
      });
    }

    return rows;
  }, [savedBenefitSlugs, savedCompSlugs, catalogBenefits, catalogCompetitions, lang]);

  const masterDocs = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const item of savedItems) {
      for (const rawDoc of item.docs) {
        const clean = rawDoc.trim();
        const key = clean.toLowerCase();
        if (!clean || seen.has(key)) continue;
        seen.add(key);
        list.push(clean);
      }
    }
    return list;
  }, [savedItems]);

  const doneCount = masterDocs.filter((d) => Boolean(checkedDocs[d.toLowerCase()])).length;

  function toggleDoc(doc: string) {
    playUiSound("tick");
    const key = doc.toLowerCase();
    setCheckedDocs((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        localStorage.setItem(DOC_CHECKS_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }

  function removeSaved(kind: "benefit" | "competition", slug: string) {
    playUiSound("tick");
    if (kind === "benefit") {
      setSavedBenefitSlugs((prev) => {
        const next = prev.filter((s) => s !== slug);
        try {
          localStorage.setItem(SAVED_BENEFITS_KEY, JSON.stringify(next));
        } catch {
          // Ignore
        }
        return next;
      });
    } else {
      setSavedCompSlugs((prev) => {
        const next = prev.filter((s) => s !== slug);
        try {
          localStorage.setItem(SAVED_COMPS_KEY, JSON.stringify(next));
        } catch {
          // Ignore
        }
        return next;
      });
    }
  }

  const exportableEvents = useMemo<IcsEventItem[]>(() => {
    const list: IcsEventItem[] = [];
    for (const item of savedItems) {
      if (!item.icsDateYmd) continue;
      list.push({
        uid: item.id.replace(":", "-"),
        title: `SiswaMY: ${item.title}`,
        description:
          item.docs.length > 0
            ? `${item.badge}. Prepare: ${item.docs.join(", ")}. Official link: ${item.officialUrl}`
            : `${item.badge}. Official link: ${item.officialUrl}`,
        url: item.officialUrl || `https://siswamy.vercel.app${item.href}`,
        dateYmd: item.icsDateYmd,
      });
    }
    return list;
  }, [savedItems]);

  function handleExportIcs() {
    if (exportableEvents.length === 0) return;
    playUiSound("success");
    const content = buildIcsCalendar(exportableEvents);
    downloadIcsFile("siswamy-deadlines.ics", content);
    setExportedToast(true);
    window.setTimeout(() => setExportedToast(false), 2400);
  }

  async function handleOpenShareModal() {
    playUiSound("tick");
    setShareLoading(true);
    try {
      const res = await fetch("/api/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(shareProfile),
      });
      if (res.ok) {
        const json = await res.json();
        const items: MatchedBenefit[] = Array.isArray(json)
          ? json
          : Array.isArray(json?.benefits)
            ? json.benefits
            : [];
        setShareMatches(items);
      }
    } catch {
      // Open modal gracefully even if offline
    } finally {
      setShareLoading(false);
      setShareOpen(true);
    }
  }

  const getStateLabel = (code: string) =>
    STATE_OPTIONS.find((s) => s.code === code)?.label ?? code;

  const shareUrl = `https://siswamy.vercel.app/benefits?from=${shareProfile.home_state}&to=${shareProfile.campus_state}&tier=${shareProfile.income_tier}`;

  return (
    <>
      <aside className="rounded-2xl border border-line bg-surface p-5 shadow-xs lg:sticky lg:top-[76px]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Bookmark className="h-4 w-4 text-[#020AFD] dark:text-[#7E96FF]" />
            <h2 className="text-sm font-bold tracking-tight text-ink">
              {lang === "ms" ? "Pelan Simpanan Saya" : "My Saved Plan"} (
              {savedItems.length})
            </h2>
          </div>
        </div>

        {/* Saved Items List */}
        {savedItems.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-line-strong bg-elevated/40 p-4 text-center">
            <p className="text-xs font-semibold text-ink">
              {lang === "ms"
                ? "Belum ada item disimpan"
                : "No saved items yet"}
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-ink-muted">
              {lang === "ms"
                ? "Tekan ikon simpan pada Bantuan, Sijil atau Pertandingan untuk bina senarai dokumen & kalendar di sini."
                : "Bookmark any item in Benefits, Certs, or Compete to build your document checklist and calendar here."}
            </p>
            <div className="mt-3 flex flex-wrap justify-center gap-1.5">
              <Link
                href="/benefits"
                className="rounded-full border border-line-strong bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink hover:border-[#020AFD]/50"
              >
                {lang === "ms" ? "Bantuan" : "Benefits"}
              </Link>
              <Link
                href="/certs"
                className="rounded-full border border-line-strong bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink hover:border-[#020AFD]/50"
              >
                {lang === "ms" ? "Sijil" : "Certs"}
              </Link>
              <Link
                href="/compete"
                className="rounded-full border border-line-strong bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink hover:border-[#020AFD]/50"
              >
                {lang === "ms" ? "Pertandingan" : "Compete"}
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-3.5 max-h-[240px] space-y-2 overflow-y-auto pr-0.5">
            {savedItems.map((item) => (
              <div
                key={item.id}
                className="group flex items-center justify-between gap-2 rounded-xl border border-line bg-elevated/55 px-3 py-2"
              >
                <div className="min-w-0 flex-1">
                  <Link
                    href={item.href}
                    className="block truncate text-xs font-semibold text-ink hover:text-[#020AFD] dark:hover:text-[#8BA0FF]"
                    title={item.title}
                  >
                    {item.title}
                  </Link>
                  <div className="mt-0.5 flex items-center gap-1.5">
                    <span className="rounded-full border border-line bg-surface px-1.5 py-0.5 text-[9px] font-semibold text-ink-muted">
                      {item.badge}
                    </span>
                    {item.deadlineText && (
                      <span className="truncate font-mono text-[10px] text-ink-secondary">
                        {item.deadlineText}
                      </span>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeSaved(item.kind, item.slug)}
                  aria-label={`Remove ${item.title}`}
                  className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-ink-muted opacity-70 transition hover:bg-surface hover:text-rose-500 hover:opacity-100 cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Master Document Checklist */}
        {masterDocs.length > 0 && (
          <div className="mt-5 border-t border-line pt-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold text-ink">
                {lang === "ms"
                  ? "Senarai Semak Dokumen Induk"
                  : "Master Document Checklist"}
              </h3>
              <span className="font-mono text-[10px] font-semibold text-ink-muted">
                {doneCount}/{masterDocs.length}
              </span>
            </div>

            <ul className="mt-2.5 max-h-[210px] space-y-2 overflow-y-auto pr-0.5">
              {masterDocs.map((doc) => {
                const checked = Boolean(checkedDocs[doc.toLowerCase()]);
                return (
                  <li key={doc}>
                    <label className="flex items-start gap-2 text-xs text-ink-secondary cursor-pointer">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleDoc(doc)}
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded accent-[#020AFD] dark:accent-[#4F6BFF]"
                      />
                      <span
                        className={
                          checked ? "line-through opacity-60" : "leading-snug"
                        }
                      >
                        {doc}
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-5 space-y-2 border-t border-line pt-4">
          <button
            type="button"
            disabled={exportableEvents.length === 0}
            onClick={handleExportIcs}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#020AFD] px-3.5 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#020AFD]/90 disabled:cursor-not-allowed disabled:opacity-45 dark:bg-[#4F6BFF] dark:hover:bg-[#5E77FF] cursor-pointer"
          >
            {exportedToast ? (
              <Check className="h-3.5 w-3.5" />
            ) : (
              <CalendarPlus className="h-3.5 w-3.5" />
            )}
            <span>
              {exportedToast
                ? lang === "ms"
                  ? "Fail .ics dimuat turun!"
                  : "Exported .ics calendar!"
                : lang === "ms"
                  ? `Eksport Tarikh Akhir (.ics)${exportableEvents.length > 0 ? ` (${exportableEvents.length})` : ""}`
                  : `Export Deadlines (.ics Calendar)${exportableEvents.length > 0 ? ` (${exportableEvents.length})` : ""}`}
            </span>
          </button>

          <button
            type="button"
            disabled={shareLoading}
            onClick={handleOpenShareModal}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-line-strong bg-elevated/75 px-3.5 py-2.5 text-xs font-semibold text-ink transition hover:border-[#020AFD]/50 dark:hover:border-[#4F6BFF]/55 cursor-pointer"
          >
            {shareLoading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Share2 className="h-3.5 w-3.5" />
            )}
            <span>
              {lang === "ms"
                ? "Kongsi Ringkasan Koridor"
                : "Share Corridor Summary"}
            </span>
          </button>
        </div>
      </aside>

      <CorridorShareModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        profile={shareProfile}
        benefits={shareMatches}
        homeStateLabel={getStateLabel(shareProfile.home_state)}
        campusStateLabel={getStateLabel(shareProfile.campus_state)}
        shareUrl={shareUrl}
        lang={lang}
      />
    </>
  );
}
