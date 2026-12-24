"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  ExternalLink,
  Flag,
  GraduationCap,
  Languages,
  Loader2,
  PhoneCall,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import FreshieChecklistTab from "@/components/FreshieChecklistTab";
import ReportBenefitModal from "@/components/ReportBenefitModal";
import {
  CATEGORY_LABELS,
  STATE_OPTIONS,
  type BenefitCategory,
  type EducationLevel,
  type IncomeTier,
  type InstitutionType,
  type MalaysianState,
  type MatchedBenefit,
  type StudentProfile,
  type StudentStage,
  type StudyMode,
} from "@/lib/benefits/types";

const DEFAULT_PROFILE: StudentProfile = {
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

const PERSONAS: Array<{
  id: string;
  label_en: string;
  label_ms: string;
  profile: StudentProfile;
}> = [
  {
    id: "ktn-sgr",
    label_en: "KTN → SGR IPTA (B40)",
    label_ms: "KTN → SGR IPTA (B40)",
    profile: DEFAULT_PROFILE,
  },
  {
    id: "sbh-kl",
    label_en: "SBH → KL Freshie (M40)",
    label_ms: "SBH → KL Baharu (M40)",
    profile: {
      education_level: "DEGREE",
      institution_type: "IPTA",
      student_stage: "FRESHIE_YR1",
      study_mode: "FULL_TIME",
      home_state: "SBH",
      campus_state: "WPKL",
      income_tier: "M40",
      age: 19,
      is_malaysian_citizen: true,
      is_muslim: false,
      is_bumiputera: true,
      is_oku: false,
      is_ekasih: false,
      is_str_household: false,
      is_working_student: false,
      has_edu_email: false,
      include_expired: false,
    },
  },
  {
    id: "oku-t20",
    label_en: "T20 Working OKU Student",
    label_ms: "Pelajar OKU Bekerja (T20)",
    profile: {
      education_level: "DEGREE",
      institution_type: "IPTA",
      student_stage: "FINAL_YEAR",
      study_mode: "PART_TIME",
      home_state: "SGR",
      campus_state: "SGR",
      income_tier: "T20",
      age: 28,
      is_malaysian_citizen: true,
      is_muslim: true,
      is_bumiputera: true,
      is_oku: true,
      is_ekasih: false,
      is_str_household: false,
      is_working_student: true,
      has_edu_email: true,
      include_expired: false,
    },
  },
];

function safeHref(raw: string): string | null {
  try {
    const u = new URL(raw);
    return u.protocol === "http:" || u.protocol === "https:" ? u.href : null;
  } catch {
    return null;
  }
}

export default function BenefitsHubClient() {
  const [lang, setLang] = useState<"en" | "ms">("en");
  const [activeTab, setActiveTab] = useState<"matches" | "checklist">("matches");
  const [profile, setProfile] = useState<StudentProfile>(DEFAULT_PROFILE);
  const [benefits, setBenefits] = useState<MatchedBenefit[]>([]);
  const [totalCatalog, setTotalCatalog] = useState(0);
  const [dataSource, setDataSource] = useState("local_json");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<BenefitCategory | "ALL">("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedSlug, setExpandedSlug] = useState<string | null>(null);
  const [reportTarget, setReportTarget] = useState<MatchedBenefit | null>(null);

  async function runMatch(nextProfile: StudentProfile) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nextProfile),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Failed to match benefits.");
        return;
      }
      setBenefits(json.benefits ?? []);
      setTotalCatalog(json.total_catalog ?? 0);
      setDataSource(json.source ?? "local_json");
    } catch {
      setError(
        lang === "en"
          ? "Network error while checking eligibility."
          : "Ralat rangkaian semasa menyemak kelayakan."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
runMatch(DEFAULT_PROFILE);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function updateField<K extends keyof StudentProfile>(
    key: K,
    value: StudentProfile[K]
  ) {
    const next = { ...profile, [key]: value };
    setProfile(next);
    runMatch(next);
  }

  const availableCategories = useMemo(() => {
    const set = new Set<BenefitCategory>(benefits.map((b) => b.category));
    return [...set];
  }, [benefits]);

  const filteredBenefits = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return benefits.filter((b) => {
      if (selectedCategory !== "ALL" && b.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        b.title_en,
        b.title_ms,
        b.provider_name,
        b.summary_en,
        b.summary_ms,
        b.value_highlight,
        ...b.search_keywords,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [benefits, selectedCategory, searchQuery]);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-xs">
              <GraduationCap className="size-5" />
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-tight text-slate-900 sm:text-base">
                SiswaMY Benefits Hub
              </h1>
              <p className="text-[11px] text-slate-500">
                {lang === "en"
                  ? "Malaysian Student Grants, Zakat & Perks"
                  : "Geran, Zakat & Keistimewaan Pelajar Malaysia"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 sm:inline-flex">
              {totalCatalog > 0 ? `${totalCatalog} Catalog` : "Local JSON"} &middot;{" "}
              {dataSource}
            </span>
            <Link
              href="/offline"
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
            >
              <PhoneCall className="size-3.5" />
              <span className="hidden sm:inline">
                {lang === "en" ? "HEAL / NSRC" : "Kecemasan"}
              </span>
            </Link>
            <button
              type="button"
              onClick={() => setLang((prev) => (prev === "en" ? "ms" : "en"))}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              <Languages className="size-3.5" />
              {lang === "en" ? "BM" : "EN"}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6">
        {/* Sample Persona Quick Bar */}
        <section className="mb-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-700">
              <Sparkles className="size-3.5 text-emerald-600" />
              {lang === "en" ? "Try demo persona:" : "Cuba profil contoh:"}
            </span>
            {PERSONAS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setProfile(p.profile);
                  setSelectedCategory("ALL");
                  setSearchQuery("");
                  runMatch(p.profile);
                }}
                className="rounded-full border border-slate-300 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-800 transition hover:border-emerald-600 hover:bg-emerald-50 hover:text-emerald-800"
              >
                {lang === "en" ? p.label_en : p.label_ms}
              </button>
            ))}
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
          {/* Left Profile Wizard */}
          <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <h2 className="mb-4 text-xs font-bold uppercase tracking-wide text-slate-500">
              {lang === "en" ? "Your Student Profile" : "Profil Pelajar Anda"}
            </h2>

            <div className="space-y-3.5 text-xs">
              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  {lang === "en" ? "Education Level" : "Peringkat Pengajian"}
                </label>
                <select
                  value={profile.education_level}
                  onChange={(e) =>
                    updateField("education_level", e.target.value as EducationLevel)
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2"
                >
                  <option value="FORM_6">Form 6 / STPM</option>
                  <option value="MATRICULATION">Matriculation / Matrikulasi</option>
                  <option value="FOUNDATION">Foundation / Asasi</option>
                  <option value="TVET_CERT">TVET Certificate / SKM</option>
                  <option value="DIPLOMA">Diploma</option>
                  <option value="DEGREE">Bachelor&apos;s Degree / Ijazah</option>
                  <option value="MASTERS">Master&apos;s / Sarjana</option>
                  <option value="PHD">PhD</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  {lang === "en" ? "Institution Type" : "Jenis Institusi"}
                </label>
                <select
                  value={profile.institution_type}
                  onChange={(e) =>
                    updateField("institution_type", e.target.value as InstitutionType)
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2"
                >
                  <option value="IPTA">IPTA (Public University)</option>
                  <option value="IPTS">IPTS (Private University)</option>
                  <option value="POLYTECHNIC">Polytechnic / Politeknik</option>
                  <option value="COMMUNITY_COLLEGE">Community College</option>
                  <option value="MATRIC_IPG">Matriculation / IPG</option>
                  <option value="PUBLIC_TVET">Public TVET / ILKA</option>
                  <option value="GOV_SCHOOL">Gov School (Form 6)</option>
                  <option value="OVERSEAS">Overseas / Luar Negara</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">
                    {lang === "en" ? "Stage" : "Fasa"}
                  </label>
                  <select
                    value={profile.student_stage}
                    onChange={(e) =>
                      updateField("student_stage", e.target.value as StudentStage)
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2"
                  >
                    <option value="PROSPECTIVE">Prospective</option>
                    <option value="FRESHIE_YR1">Freshie / Yr 1</option>
                    <option value="CURRENT">Current</option>
                    <option value="FINAL_YEAR">Final Year</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block font-semibold text-slate-700">
                    {lang === "en" ? "Study Mode" : "Mod"}
                  </label>
                  <select
                    value={profile.study_mode}
                    onChange={(e) =>
                      updateField("study_mode", e.target.value as StudyMode)
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2"
                  >
                    <option value="FULL_TIME">Full-Time</option>
                    <option value="PART_TIME">Part-Time</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">
                    {lang === "en" ? "Home State" : "Negeri Asal"}
                  </label>
                  <select
                    value={profile.home_state}
                    onChange={(e) =>
                      updateField("home_state", e.target.value as MalaysianState)
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2"
                  >
                    {STATE_OPTIONS.map((s) => (
                      <option key={s.code} value={s.code}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block font-semibold text-slate-700">
                    {lang === "en" ? "Campus State" : "Negeri Kampus"}
                  </label>
                  <select
                    value={profile.campus_state}
                    onChange={(e) =>
                      updateField("campus_state", e.target.value as MalaysianState)
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2"
                  >
                    {STATE_OPTIONS.map((s) => (
                      <option key={s.code} value={s.code}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">
                    {lang === "en" ? "Income Tier" : "Pendapatan"}
                  </label>
                  <select
                    value={profile.income_tier}
                    onChange={(e) =>
                      updateField("income_tier", e.target.value as IncomeTier)
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2"
                  >
                    <option value="B40">B40</option>
                    <option value="M40">M40</option>
                    <option value="T20">T20</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block font-semibold text-slate-700">
                    {lang === "en" ? "Age" : "Umur"}
                  </label>
                  <input
                    type="number"
                    min={13}
                    max={80}
                    value={profile.age}
                    onChange={(e) => {
                      const val = Number.parseInt(e.target.value, 10);
                      if (Number.isFinite(val) && val >= 13 && val <= 80) {
                        updateField("age", val);
                      }
                    }}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2"
                  />
                </div>
              </div>

              <div className="space-y-2 border-t border-slate-100 pt-3">
                {(
                  [
                    ["is_malaysian_citizen", "Malaysian Citizen", "Warganegara Malaysia"],
                    ["is_muslim", "Muslim (Zakat checks)", "Beragama Islam (Zakat)"],
                    ["is_bumiputera", "Bumiputera", "Bumiputera"],
                    ["has_edu_email", "Has .edu.my email", "Ada e-mel .edu.my"],
                    ["is_str_household", "STR / B40 household", "Isi rumah STR"],
                    ["is_oku", "OKU (JKM Card)", "OKU (Kad JKM)"],
                    ["is_working_student", "Working / EPF contributor", "Bekerja / Ahli KWSP"],
                    ["include_expired", "Show expired / closed schemes", "Papar skim ditutup"],
                  ] as const
                ).map(([key, en, ms]) => (
                  <label key={key} className="flex cursor-pointer items-center gap-2 text-slate-700">
                    <input
                      type="checkbox"
                      checked={Boolean(profile[key])}
                      onChange={(e) => updateField(key, e.target.checked)}
                      className="size-4 rounded border-slate-300 accent-emerald-600"
                    />
                    <span>{lang === "en" ? en : ms}</span>
                  </label>
                ))}
              </div>
            </div>
          </aside>

          {/* Right Main Area */}
          <section className="space-y-4">
            {/* Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-xs">
                <button
                  type="button"
                  onClick={() => setActiveTab("matches")}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                    activeTab === "matches"
                      ? "bg-slate-900 text-white"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Sparkles className="size-3.5" />
                  {lang === "en"
                    ? `Eligible Matches (${benefits.length})`
                    : `Padanan Layak (${benefits.length})`}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("checklist")}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                    activeTab === "checklist"
                      ? "bg-slate-900 text-white"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <ClipboardList className="size-3.5" />
                  {lang === "en" ? "Freshie Roadmap" : "Pelan Pelajar Baharu"}
                </button>
              </div>
            </div>

            {activeTab === "checklist" ? (
              <FreshieChecklistTab
                homeState={profile.home_state}
                campusState={profile.campus_state}
                isMuslim={profile.is_muslim}
                lang={lang}
              />
            ) : (
              <>
                {/* Search + Category Pills */}
                <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                  <div className="relative">
                    <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={
                        lang === "en"
                          ? "Search PTPTN, MAIK, FLYsiswa, GitHub, laptop..."
                          : "Cari PTPTN, MAIK, FLYsiswa, GitHub, komputer riba..."
                      }
                      className="w-full rounded-xl border border-slate-300 py-2 pr-3 pl-9 text-xs text-slate-900 focus:border-emerald-600 focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => setSelectedCategory("ALL")}
                      className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                        selectedCategory === "ALL"
                          ? "bg-emerald-600 text-white"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                      }`}
                    >
                      {lang === "en" ? "All" : "Semua"} ({benefits.length})
                    </button>
                    {availableCategories.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedCategory(cat)}
                        className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                          selectedCategory === cat
                            ? "bg-emerald-600 text-white"
                            : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                        }`}
                      >
                        {lang === "en"
                          ? CATEGORY_LABELS[cat].en
                          : CATEGORY_LABELS[cat].ms}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Results */}
                {loading ? (
                  <div className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white p-12 text-xs font-medium text-slate-500">
                    <Loader2 className="size-4 animate-spin text-emerald-600" />
                    {lang === "en" ? "Checking eligibility..." : "Menyemak kelayakan..."}
                  </div>
                ) : error ? (
                  <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-xs text-red-700">
                    {error}
                  </div>
                ) : filteredBenefits.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-xs text-slate-500">
                    {lang === "en"
                      ? "No benefits matched your current filters."
                      : "Tiada bantuan sepadan dengan penapis semasa."}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredBenefits.map((b) => {
                      const isExpanded = expandedSlug === b.slug;
                      const href = safeHref(b.official_url);
                      const catLabel =
                        lang === "en"
                          ? CATEGORY_LABELS[b.category].en
                          : CATEGORY_LABELS[b.category].ms;

                      return (
                        <article
                          key={b.slug}
                          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-slate-300"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                                {catLabel}
                              </span>
                              <span
                                className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                                  b.status === "ACTIVE"
                                    ? "bg-emerald-600 text-white"
                                    : b.status === "UPCOMING"
                                      ? "bg-sky-600 text-white"
                                      : "bg-slate-500 text-white"
                                }`}
                              >
                                {b.status}
                              </span>
                              {b.is_emergency_resource && (
                                <span className="rounded-md bg-red-600 px-2 py-0.5 text-[11px] font-bold text-white">
                                  {lang === "en" ? "Crisis Helpline" : "Talian Kecemasan"}
                                </span>
                              )}
                            </div>

                            <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                              <ShieldCheck className="size-3 text-emerald-600" />
                              {b.last_verified_at.slice(0, 10)}
                            </span>
                          </div>

                          <p className="mt-2 text-[11px] font-semibold text-slate-500">
                            {b.provider_name}
                          </p>
                          <h3 className="mt-0.5 text-base font-bold text-slate-900">
                            <Link
                              href={`/benefits/${b.slug}`}
                              className="hover:text-emerald-700 hover:underline"
                            >
                              {lang === "en" ? b.title_en : b.title_ms}
                            </Link>
                          </h3>

                          <div className="mt-2 inline-block rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800">
                            {b.value_highlight}
                          </div>

                          <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                            {lang === "en" ? b.summary_en : b.summary_ms}
                          </p>

                          {(lang === "en" ? b.warnings_en : b.warnings_ms) && (
                            <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-[11px] text-amber-950">
                              <AlertTriangle className="mt-0.5 size-3.5 shrink-0 text-amber-600" />
                              <span>
                                {lang === "en" ? b.warnings_en : b.warnings_ms}
                              </span>
                            </div>
                          )}

                          {isExpanded && (
                            <div className="mt-4 grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
                              <div>
                                <h4 className="mb-1.5 text-xs font-bold text-slate-900">
                                  {lang === "en" ? "How to Apply" : "Langkah Permohonan"}
                                </h4>
                                <ol className="list-decimal space-y-1.5 pl-4 text-xs text-slate-600">
                                  {b.application_steps.map((s, idx) => (
                                    <li key={idx}>
                                      {lang === "en" ? s.step_en : s.step_ms}
                                    </li>
                                  ))}
                                </ol>
                              </div>
                              <div>
                                <h4 className="mb-1.5 text-xs font-bold text-slate-900">
                                  {lang === "en" ? "Required Documents" : "Dokumen Diperlukan"}
                                </h4>
                                <ul className="list-disc space-y-1 pl-4 text-xs text-slate-600">
                                  {b.required_documents.map((doc, idx) => (
                                    <li key={idx}>{doc}</li>
                                  ))}
                                </ul>
                              </div>
                            </div>
                          )}

                          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                            <div className="flex flex-wrap items-center gap-2">
                              {href && (
                                <a
                                  href={href}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                                >
                                  {lang === "en" ? "Official Portal" : "Portal Rasmi"}
                                  <ExternalLink className="size-3.5" />
                                </a>
                              )}
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedSlug(isExpanded ? null : b.slug)
                                }
                                className="inline-flex items-center gap-1 rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                              >
                                {isExpanded
                                  ? lang === "en"
                                    ? "Hide Steps"
                                    : "Tutup Langkah"
                                  : lang === "en"
                                    ? "Steps & Docs"
                                    : "Langkah & Dokumen"}
                                {isExpanded ? (
                                  <ChevronUp className="size-3.5" />
                                ) : (
                                  <ChevronDown className="size-3.5" />
                                )}
                              </button>
                              <Link
                                href={`/benefits/${b.slug}`}
                                className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                              >
                                {lang === "en" ? "Details" : "Butiran"}
                              </Link>
                            </div>

                            <button
                              type="button"
                              onClick={() => setReportTarget(b)}
                              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                            >
                              <Flag className="size-3" />
                              {lang === "en" ? "Flag / Verify" : "Lapor / Sahkan"}
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      </main>

      {reportTarget && (
        <ReportBenefitModal
          benefit={{
            id: reportTarget.id,
            slug: reportTarget.slug,
            title_en: reportTarget.title_en,
            title_ms: reportTarget.title_ms,
          }}
          lang={lang}
          onClose={() => setReportTarget(null)}
        />
      )}

      <footer className="mt-10 border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-6 text-xs text-slate-600 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <span className="font-bold text-slate-800">
              {lang === "en" ? "Browse categories:" : "Kategori:"}
            </span>
            {(Object.keys(CATEGORY_LABELS) as BenefitCategory[]).map((cat) => (
              <Link
                key={cat}
                href={`/categories/${cat.toLowerCase().replace(/_/g, "-")}`}
                className="hover:text-emerald-700 hover:underline"
              >
                {lang === "en"
                  ? CATEGORY_LABELS[cat].en
                  : CATEGORY_LABELS[cat].ms}
              </Link>
            ))}
          </div>
          <Link
            href="/offline"
            className="shrink-0 font-semibold text-red-700 hover:underline"
          >
            HEAL 15555 &middot; NSRC 997 (Offline Card)
          </Link>
        </div>
      </footer>
    </div>
  );
}