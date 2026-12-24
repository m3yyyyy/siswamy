"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, SlidersHorizontal, Sparkles, X } from "lucide-react";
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

const FLAG_OPTIONS: Array<{ key: BooleanProfileKey; en: string; ms: string }> = [
  { key: "is_malaysian_citizen", en: "Malaysian Citizen", ms: "Warganegara" },
  { key: "is_muslim", en: "Muslim (Zakat)", ms: "Islam (Zakat)" },
  { key: "is_bumiputera", en: "Bumiputera", ms: "Bumiputera" },
  { key: "has_edu_email", en: "Has .edu.my Email", ms: "Ada Emel .edu.my" },
  { key: "is_str_household", en: "STR Household", ms: "Isi Rumah STR" },
  { key: "is_ekasih", en: "eKasih Registered", ms: "Berdaftar eKasih" },
  { key: "is_oku", en: "OKU Cardholder", ms: "Pemegang Kad OKU" },
  { key: "is_working_student", en: "Working / EPF", ms: "Bekerja / KWSP" },
  { key: "include_expired", en: "Show Closed Cycles", ms: "Papar Skim Ditutup" },
];

export default function ProfileDrawer({
  open,
  onClose,
  profile,
  personas,
  lang,
  onUpdateField,
  onApplyPersona,
}: ProfileDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const selectClass =
    "mt-1 w-full rounded-xl border border-line bg-elevated/70 px-3 py-2 text-xs font-medium text-ink focus:border-emerald-500 focus:outline-none";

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
            aria-label={lang === "ms" ? "Ubah profil pelajar" : "Edit student profile"}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 360, damping: 34 }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-line-strong bg-surface shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/12 text-emerald-600 dark:text-emerald-400">
                  <SlidersHorizontal className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-sm font-bold text-ink">
                    {lang === "ms" ? "Profil Kelayakan Anda" : "Your Eligibility Profile"}
                  </h2>
                  <p className="text-[11px] text-ink-muted">
                    {lang === "ms"
                      ? "Setiap perubahan mengemas kini padanan serta-merta"
                      : "Every change updates your matches live"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close profile drawer"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-line bg-elevated/70 text-ink-muted hover:text-ink cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
              {/* Quick Demo Personas */}
              <div>
                <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                  <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
                  <span>{lang === "ms" ? "Preset Pantas" : "Quick Presets"}</span>
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {personas.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => onApplyPersona(p.profile)}
                      className="rounded-full border border-line bg-elevated/80 px-3 py-1 text-xs font-medium text-ink-secondary transition hover:border-emerald-500/40 hover:text-ink cursor-pointer"
                    >
                      {lang === "ms" ? p.label_ms : p.label_en}
                    </button>
                  ))}
                </div>
              </div>

              {/* States */}
              <div className="grid grid-cols-2 gap-3">
                <label className="block text-xs font-semibold text-ink-secondary">
                  {lang === "ms" ? "Negeri Asal" : "Home State"}
                  <select
                    value={profile.home_state}
                    onChange={(e) =>
                      onUpdateField("home_state", e.target.value as MalaysianState)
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

                <label className="block text-xs font-semibold text-ink-secondary">
                  {lang === "ms" ? "Negeri Kampus" : "Campus State"}
                  <select
                    value={profile.campus_state}
                    onChange={(e) =>
                      onUpdateField("campus_state", e.target.value as MalaysianState)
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

              {/* Academic details */}
              <div className="grid grid-cols-2 gap-3">
                <label className="block text-xs font-semibold text-ink-secondary">
                  {lang === "ms" ? "Tahap Pengajian" : "Education Level"}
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

                <label className="block text-xs font-semibold text-ink-secondary">
                  {lang === "ms" ? "Jenis Institusi" : "Institution"}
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

                <label className="block text-xs font-semibold text-ink-secondary">
                  {lang === "ms" ? "Fasa Pelajar" : "Student Stage"}
                  <select
                    value={profile.student_stage}
                    onChange={(e) =>
                      onUpdateField("student_stage", e.target.value as StudentStage)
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

                <label className="block text-xs font-semibold text-ink-secondary">
                  {lang === "ms" ? "Mod Pengajian" : "Study Mode"}
                  <select
                    value={profile.study_mode}
                    onChange={(e) =>
                      onUpdateField("study_mode", e.target.value as StudyMode)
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
              </div>

              {/* Income Tier + Age */}
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <span className="block text-xs font-semibold text-ink-secondary">
                    {lang === "ms" ? "Kategori Pendapatan" : "Income Tier"}
                  </span>
                  <div className="mt-1 grid grid-cols-3 gap-1.5 rounded-xl border border-line bg-elevated/70 p-1">
                    {INCOME_TIERS.map((tier) => {
                      const active = profile.income_tier === tier;
                      return (
                        <button
                          key={tier}
                          type="button"
                          onClick={() => onUpdateField("income_tier", tier)}
                          className={`rounded-lg py-1.5 font-mono text-xs font-bold transition cursor-pointer ${
                            active
                              ? "bg-emerald-600 text-white shadow-xs"
                              : "text-ink-secondary hover:text-ink"
                          }`}
                        >
                          {tier}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <label className="block text-xs font-semibold text-ink-secondary">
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

              {/* Tappable Eligibility Chips */}
              <div>
                <span className="block text-xs font-semibold text-ink-secondary">
                  {lang === "ms" ? "Status & Ciri Kelayakan" : "Eligibility Flags"}
                </span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {FLAG_OPTIONS.map((flag) => {
                    const checked = Boolean(profile[flag.key]);
                    return (
                      <button
                        key={flag.key}
                        type="button"
                        aria-pressed={checked}
                        onClick={() => onUpdateField(flag.key, !checked)}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                          checked
                            ? "border-emerald-500/40 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
                            : "border-line bg-elevated/50 text-ink-muted hover:text-ink"
                        }`}
                      >
                        <span
                          className={`flex h-3.5 w-3.5 items-center justify-center rounded-full ${
                            checked
                              ? "bg-emerald-600 text-white"
                              : "border border-line-strong"
                          }`}
                        >
                          {checked && <Check className="h-2.5 w-2.5" />}
                        </span>
                        <span>{lang === "ms" ? flag.ms : flag.en}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="border-t border-line bg-elevated/45 px-5 py-3.5">
              <button
                type="button"
                onClick={onClose}
                className="w-full rounded-full bg-emerald-600 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-500 cursor-pointer"
              >
                {lang === "ms" ? "Selesai & Lihat Padanan" : "Done & View Matches"}
              </button>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}