"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  Check,
  ChevronDown,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import {
  getEducationLabel,
  getInstitutionLabel,
} from "@/lib/benefits/i18n";
import {
  STATE_OPTIONS,
  type EducationLevel,
  type IncomeTier,
  type InstitutionType,
  type MalaysianState,
  type StudentProfile,
  type StudentStage,
  type StudyMode,
} from "@/lib/benefits/types";

interface PersonaOption {
  id: string;
  label_en: string;
  label_ms: string;
  profile: StudentProfile;
}

interface ProfileDrawerProps {
  open: boolean;
  onClose: () => void;
  profile: StudentProfile;
  personas: PersonaOption[];
  lang: "en" | "ms";
  matchCount?: number;
  onUpdateField: <K extends keyof StudentProfile>(
    key: K,
    value: StudentProfile[K]
  ) => void;
  onApplyPersona: (profile: StudentProfile) => void;
}

const EDUCATION_LEVELS: Array<{ value: EducationLevel; label: string }> = [
  { value: "FORM_6", label: "Form 6 / STPM" },
  { value: "MATRICULATION", label: "Matriculation" },
  { value: "FOUNDATION", label: "Foundation / Asasi" },
  { value: "TVET_CERT", label: "TVET / Certificate" },
  { value: "DIPLOMA", label: "Diploma" },
  { value: "DEGREE", label: "Bachelor's Degree" },
  { value: "MASTERS", label: "Master's" },
  { value: "PHD", label: "PhD" },
];

const QUICK_EDUCATION_CHIPS: Array<{
  value: EducationLevel;
  matches: EducationLevel[];
  en: string;
  ms: string;
}> = [
  {
    value: "FOUNDATION",
    matches: ["FOUNDATION", "MATRICULATION", "FORM_6"],
    en: "Asasi",
    ms: "Asasi",
  },
  {
    value: "DIPLOMA",
    matches: ["DIPLOMA", "TVET_CERT"],
    en: "Diploma",
    ms: "Diploma",
  },
  {
    value: "DEGREE",
    matches: ["DEGREE"],
    en: "Degree",
    ms: "Ijazah",
  },
  {
    value: "MASTERS",
    matches: ["MASTERS", "PHD"],
    en: "Postgrad",
    ms: "Pascasiswazah",
  },
];

const QUICK_CAMPUS_CHIPS: Array<{
  value: InstitutionType;
  matches: InstitutionType[];
  en: string;
  ms: string;
}> = [
  { value: "IPTA", matches: ["IPTA"], en: "IPTA", ms: "IPTA" },
  { value: "IPTS", matches: ["IPTS"], en: "IPTS", ms: "IPTS" },
  {
    value: "POLYTECHNIC",
    matches: ["POLYTECHNIC", "PUBLIC_TVET", "COMMUNITY_COLLEGE"],
    en: "Poly / TVET",
    ms: "Poli / TVET",
  },
];

const INSTITUTION_TYPES: Array<{ value: InstitutionType; label: string }> = [
  { value: "IPTA", label: "IPTA (Public Univ)" },
  { value: "IPTS", label: "IPTS (Private Univ)" },
  { value: "POLYTECHNIC", label: "Polytechnic" },
  { value: "COMMUNITY_COLLEGE", label: "Community College" },
  { value: "MATRIC_IPG", label: "Matriculation / IPG" },
  { value: "PUBLIC_TVET", label: "Public TVET (ILP/IKBN)" },
  { value: "GOV_SCHOOL", label: "Government School" },
  { value: "OVERSEAS", label: "Overseas University" },
];

const STUDENT_STAGES: Array<{ value: StudentStage; en: string; ms: string }> = [
  { value: "PROSPECTIVE", en: "Prospective / Offer", ms: "Tawaran / Bakal" },
  { value: "FRESHIE_YR1", en: "Year 1 Freshie", ms: "Pelajar Tahun 1" },
  { value: "CURRENT", en: "Current Student", ms: "Pelajar Semasa" },
  { value: "FINAL_YEAR", en: "Final Year", ms: "Tahun Akhir" },
];

const STUDY_MODES: Array<{ value: StudyMode; en: string; ms: string }> = [
  { value: "FULL_TIME", en: "Full-Time", ms: "Sepenuh Masa" },
  { value: "PART_TIME", en: "Part-Time", ms: "Separuh Masa" },
];

const INCOME_TIERS: IncomeTier[] = ["B40", "M40", "T20"];

type BooleanProfileKey =
  | "is_malaysian_citizen"
  | "is_muslim"
  | "is_bumiputera"
  | "is_oku"
  | "is_ekasih"
  | "is_str_household"
  | "is_working_student"
  | "has_edu_email"
  | "include_expired";

const PRIMARY_FLAGS: Array<{ key: BooleanProfileKey; en: string; ms: string }> = [
  { key: "is_muslim", en: "Muslim (Zakat)", ms: "Islam (Zakat)" },
  { key: "is_bumiputera", en: "Bumiputera", ms: "Bumiputera" },
  { key: "is_oku", en: "OKU Cardholder", ms: "Pemegang OKU" },
];

const SECONDARY_FLAGS: Array<{ key: BooleanProfileKey; en: string; ms: string }> = [
  { key: "is_malaysian_citizen", en: "Malaysian Citizen", ms: "Warganegara" },
  { key: "has_edu_email", en: "Has .edu.my Email", ms: "Ada Emel .edu.my" },
  { key: "is_str_household", en: "STR Household", ms: "Isi Rumah STR" },
  { key: "is_ekasih", en: "eKasih Registered", ms: "Berdaftar eKasih" },
  { key: "is_working_student", en: "Working / EPF", ms: "Bekerja / KWSP" },
  { key: "include_expired", en: "Show Closed Cycles", ms: "Papar Skim Ditutup" },
];

export default function ProfileDrawer({
  open,
  onClose,
  profile,
  personas,
  lang,
  matchCount,
  onUpdateField,
  onApplyPersona,
}: ProfileDrawerProps) {
  const [showMore, setShowMore] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const selectClass =
    "mt-1 w-full rounded-xl border border-line bg-elevated/70 px-3 py-2 text-xs font-medium text-ink focus:border-[#020AFD] dark:focus:border-[#4F6BFF] focus:outline-none";

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs"
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={
              lang === "ms" ? "Ubah profil pelajar" : "Edit student profile"
            }
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 360, damping: 34 }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-line-strong bg-surface shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#020AFD] text-white shadow-xs dark:bg-[#4F6BFF]">
                  <SlidersHorizontal className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-base font-bold tracking-tight text-ink">
                    {lang === "ms" ? "Profil Anda" : "Your Profile"}
                  </h2>
                  <p className="text-[11px] text-ink-muted">
                    {lang === "ms"
                      ? "Padanan dikemas kini serta-merta"
                      : "Matches update live"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close profile drawer"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-line bg-elevated/70 text-ink-muted transition hover:text-ink cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Fast 3-Second Tap Body */}
            <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
              {/* Quick Presets */}
              <div>
                <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.1em] text-ink-muted">
                  <Sparkles className="h-3 w-3 text-[#020AFD] dark:text-[#7E96FF]" />
                  <span>{lang === "ms" ? "Preset Pantas" : "Quick Presets"}</span>
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {personas.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => onApplyPersona(p.profile)}
                      className="rounded-full border border-line bg-elevated/60 px-3 py-1.5 text-[11px] font-medium text-ink-secondary transition hover:border-[#020AFD]/45 hover:text-ink dark:hover:border-[#4F6BFF]/50 cursor-pointer"
                    >
                      {lang === "ms" ? p.label_ms : p.label_en}
                    </button>
                  ))}
                </div>
              </div>

              {/* Education Level Tap-Chips */}
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-[0.1em] text-ink-muted">
                  {lang === "ms" ? "Tahap Pengajian" : "Education Level"}
                </span>
                <div className="mt-2 grid grid-cols-4 gap-1.5">
                  {QUICK_EDUCATION_CHIPS.map((opt) => {
                    const active = opt.matches.includes(profile.education_level);
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => onUpdateField("education_level", opt.value)}
                        className={`rounded-xl border py-2.5 text-xs font-semibold transition cursor-pointer ${
                          active
                            ? "border-[#020AFD] bg-[#020AFD] text-white shadow-xs dark:border-[#4F6BFF] dark:bg-[#4F6BFF]"
                            : "border-line bg-elevated/55 text-ink-secondary hover:border-line-strong hover:text-ink"
                        }`}
                      >
                        {lang === "ms" ? opt.ms : opt.en}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Campus Type Tap-Chips */}
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-[0.1em] text-ink-muted">
                  {lang === "ms" ? "Jenis Kampus" : "Campus Type"}
                </span>
                <div className="mt-2 grid grid-cols-3 gap-1.5">
                  {QUICK_CAMPUS_CHIPS.map((opt) => {
                    const active = opt.matches.includes(profile.institution_type);
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() =>
                          onUpdateField("institution_type", opt.value)
                        }
                        className={`rounded-xl border py-2.5 text-xs font-semibold transition cursor-pointer ${
                          active
                            ? "border-[#020AFD] bg-[#020AFD] text-white shadow-xs dark:border-[#4F6BFF] dark:bg-[#4F6BFF]"
                            : "border-line bg-elevated/55 text-ink-secondary hover:border-line-strong hover:text-ink"
                        }`}
                      >
                        {lang === "ms" ? opt.ms : opt.en}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Household Income Segmented Bar */}
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-[0.1em] text-ink-muted">
                  {lang === "ms" ? "Pendapatan Isi Rumah" : "Household Income"}
                </span>
                <div className="mt-2 grid grid-cols-3 gap-1 rounded-xl border border-line bg-elevated/60 p-1">
                  {INCOME_TIERS.map((tier) => {
                    const active = profile.income_tier === tier;
                    return (
                      <button
                        key={tier}
                        type="button"
                        onClick={() => onUpdateField("income_tier", tier)}
                        className={`rounded-lg py-2 font-mono text-xs font-bold transition cursor-pointer ${
                          active
                            ? "bg-[#020AFD] text-white shadow-xs dark:bg-[#4F6BFF]"
                            : "text-ink-secondary hover:text-ink"
                        }`}
                      >
                        {tier}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quick Eligibility (3 Core Toggles) */}
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-[0.1em] text-ink-muted">
                  {lang === "ms" ? "Kelayakan Utama" : "Quick Eligibility"}
                </span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {PRIMARY_FLAGS.map((flag) => {
                    const checked = Boolean(profile[flag.key]);
                    return (
                      <button
                        key={flag.key}
                        type="button"
                        aria-pressed={checked}
                        onClick={() => onUpdateField(flag.key, !checked)}
                        className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                          checked
                            ? "border-[#020AFD] bg-[#020AFD] text-white shadow-xs dark:border-[#4F6BFF] dark:bg-[#4F6BFF]"
                            : "border-line bg-elevated/55 text-ink-secondary hover:border-line-strong hover:text-ink"
                        }`}
                      >
                        {checked ? (
                          <Check className="h-3.5 w-3.5 shrink-0" />
                        ) : (
                          <span className="h-3.5 w-3.5 shrink-0 rounded-full border border-line-strong" />
                        )}
                        <span>{lang === "ms" ? flag.ms : flag.en}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Collapsed Advanced Filters Accordion */}
              <div className="overflow-hidden rounded-2xl border border-line bg-elevated/35">
                <button
                  type="button"
                  onClick={() => setShowMore((prev) => !prev)}
                  aria-expanded={showMore}
                  className="flex w-full items-center justify-between gap-2 px-3.5 py-3 text-left text-xs font-medium text-ink-secondary transition hover:text-ink cursor-pointer"
                >
                  <span>
                    {lang === "ms"
                      ? "Tapisan tambahan · Negeri, Umur, Fasa, eKasih"
                      : "More filters · State, Age, Stage, eKasih, Working"}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-ink-muted transition-transform duration-200 ${
                      showMore ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {showMore && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden border-t border-line"
                    >
                      <div className="space-y-4 px-3.5 py-4">
                        <div className="grid grid-cols-2 gap-3">
                          <label className="block text-[11px] font-semibold text-ink-secondary">
                            {lang === "ms" ? "Negeri Asal" : "Home State"}
                            <select
                              value={profile.home_state}
                              onChange={(e) =>
                                onUpdateField(
                                  "home_state",
                                  e.target.value as MalaysianState
                                )
                              }
                              className={selectClass}
                            >
                              {STATE_OPTIONS.map((s) => (
                                <option key={s.code} value={s.code}>
                                  {s.label} ({s.code})
                                </option>
                              ))}
                            </select>
                          </label>

                          <label className="block text-[11px] font-semibold text-ink-secondary">
                            {lang === "ms" ? "Negeri Kampus" : "Campus State"}
                            <select
                              value={profile.campus_state}
                              onChange={(e) =>
                                onUpdateField(
                                  "campus_state",
                                  e.target.value as MalaysianState
                                )
                              }
                              className={selectClass}
                            >
                              {STATE_OPTIONS.map((s) => (
                                <option key={s.code} value={s.code}>
                                  {s.label} ({s.code})
                                </option>
                              ))}
                            </select>
                          </label>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <label className="block text-[11px] font-semibold text-ink-secondary">
                            {lang === "ms"
                              ? "Tahap Tepat"
                              : "Exact Education"}
                            <select
                              value={profile.education_level}
                              onChange={(e) =>
                                onUpdateField(
                                  "education_level",
                                  e.target.value as EducationLevel
                                )
                              }
                              className={selectClass}
                            >
                              {EDUCATION_LEVELS.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                  {getEducationLabel(opt.value, lang)}
                                </option>
                              ))}
                            </select>
                          </label>

                          <label className="block text-[11px] font-semibold text-ink-secondary">
                            {lang === "ms"
                              ? "Institusi Tepat"
                              : "Exact Institution"}
                            <select
                              value={profile.institution_type}
                              onChange={(e) =>
                                onUpdateField(
                                  "institution_type",
                                  e.target.value as InstitutionType
                                )
                              }
                              className={selectClass}
                            >
                              {INSTITUTION_TYPES.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                  {getInstitutionLabel(opt.value, lang)}
                                </option>
                              ))}
                            </select>
                          </label>
                        </div>

                        <div className="grid grid-cols-3 gap-2.5">
                          <label className="block text-[11px] font-semibold text-ink-secondary">
                            {lang === "ms" ? "Fasa" : "Stage"}
                            <select
                              value={profile.student_stage}
                              onChange={(e) =>
                                onUpdateField(
                                  "student_stage",
                                  e.target.value as StudentStage
                                )
                              }
                              className={selectClass}
                            >
                              {STUDENT_STAGES.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                  {lang === "ms" ? opt.ms : opt.en}
                                </option>
                              ))}
                            </select>
                          </label>

                          <label className="block text-[11px] font-semibold text-ink-secondary">
                            {lang === "ms" ? "Mod" : "Mode"}
                            <select
                              value={profile.study_mode}
                              onChange={(e) =>
                                onUpdateField(
                                  "study_mode",
                                  e.target.value as StudyMode
                                )
                              }
                              className={selectClass}
                            >
                              {STUDY_MODES.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                  {lang === "ms" ? opt.ms : opt.en}
                                </option>
                              ))}
                            </select>
                          </label>

                          <label className="block text-[11px] font-semibold text-ink-secondary">
                            {lang === "ms" ? "Umur" : "Age"}
                            <input
                              type="number"
                              min={15}
                              max={65}
                              value={profile.age}
                              onChange={(e) => {
                                const val = Number(e.target.value);
                                if (!Number.isNaN(val) && val >= 15 && val <= 65) {
                                  onUpdateField("age", val);
                                }
                              }}
                              className={selectClass}
                            />
                          </label>
                        </div>

                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {SECONDARY_FLAGS.map((flag) => {
                            const checked = Boolean(profile[flag.key]);
                            return (
                              <button
                                key={flag.key}
                                type="button"
                                aria-pressed={checked}
                                onClick={() =>
                                  onUpdateField(flag.key, !checked)
                                }
                                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition cursor-pointer ${
                                  checked
                                    ? "border-[#020AFD]/45 bg-[#020AFD]/12 text-[#020AFD] dark:border-[#4F6BFF]/45 dark:bg-[#4F6BFF]/18 dark:text-[#A5B8FF]"
                                    : "border-line bg-surface/60 text-ink-muted hover:text-ink"
                                }`}
                              >
                                {checked && <Check className="h-3 w-3" />}
                                <span>{lang === "ms" ? flag.ms : flag.en}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Pinned Cobalt Action Footer */}
            <div className="border-t border-line bg-surface/95 px-5 py-4 backdrop-blur-xs">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#020AFD] py-3 text-xs font-bold text-white shadow-sm transition hover:bg-[#020AFD]/90 dark:bg-[#4F6BFF] dark:hover:bg-[#5E77FF] cursor-pointer"
              >
                <span>
                  {typeof matchCount === "number"
                    ? lang === "ms"
                      ? `Papar ${matchCount} Bantuan Sepadan`
                      : `Show ${matchCount} Matching Benefits`
                    : lang === "ms"
                      ? "Selesai & Lihat Padanan"
                      : "Done & View Matches"}
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
