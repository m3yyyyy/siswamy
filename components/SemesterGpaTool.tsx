"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import { CheckCircle2, Plus, RotateCcw, Trash2 } from "lucide-react";
import { playUiSound } from "@/lib/ui/sound";

type ScaleId = "standard_367" | "um_370" | "upm_375";

interface GradeOption {
  letter: string;
  points: number;
}

interface CourseRow {
  id: string;
  name: string;
  credits: number;
  grade: string;
}

const STORAGE_KEY = "siswamy_sem_gpa_v1";

const GRADE_SCALES: Record<
  ScaleId,
  {
    labelEn: string;
    labelMs: string;
    grades: GradeOption[];
  }
> = {
  standard_367: {
    labelEn: "UiTM / UKM / UTM / IIUM (A- 3.67)",
    labelMs: "UiTM / UKM / UTM / UIAM (A- 3.67)",
    grades: [
      { letter: "A+", points: 4.0 },
      { letter: "A", points: 4.0 },
      { letter: "A-", points: 3.67 },
      { letter: "B+", points: 3.33 },
      { letter: "B", points: 3.0 },
      { letter: "B-", points: 2.67 },
      { letter: "C+", points: 2.33 },
      { letter: "C", points: 2.0 },
      { letter: "C-", points: 1.67 },
      { letter: "D+", points: 1.33 },
      { letter: "D", points: 1.0 },
      { letter: "F", points: 0.0 },
    ],
  },
  um_370: {
    labelEn: "UM / UMK / UTeM (A- 3.70)",
    labelMs: "UM / UMK / UTeM (A- 3.70)",
    grades: [
      { letter: "A+", points: 4.0 },
      { letter: "A", points: 4.0 },
      { letter: "A-", points: 3.7 },
      { letter: "B+", points: 3.3 },
      { letter: "B", points: 3.0 },
      { letter: "B-", points: 2.7 },
      { letter: "C+", points: 2.3 },
      { letter: "C", points: 2.0 },
      { letter: "C-", points: 1.7 },
      { letter: "D+", points: 1.3 },
      { letter: "D", points: 1.0 },
      { letter: "F", points: 0.0 },
    ],
  },
  upm_375: {
    labelEn: "UPM / UMT / UPSI (A- 3.75)",
    labelMs: "UPM / UMT / UPSI (A- 3.75)",
    grades: [
      { letter: "A", points: 4.0 },
      { letter: "A-", points: 3.75 },
      { letter: "B+", points: 3.5 },
      { letter: "B", points: 3.0 },
      { letter: "B-", points: 2.75 },
      { letter: "C+", points: 2.5 },
      { letter: "C", points: 2.0 },
      { letter: "C-", points: 1.75 },
      { letter: "D+", points: 1.5 },
      { letter: "D", points: 1.0 },
      { letter: "F", points: 0.0 },
    ],
  },
};

const DEFAULT_COURSES: CourseRow[] = [
  { id: "c1", name: "Database Systems", credits: 3, grade: "A" },
  { id: "c2", name: "Applied Statistics", credits: 3, grade: "A-" },
  { id: "c3", name: "Web Engineering", credits: 3, grade: "B+" },
  { id: "c4", name: "Workplace English", credits: 2, grade: "A" },
];

export default function SemesterGpaTool({ lang }: { lang: "en" | "ms" }) {
  const [scaleId, setScaleId] = useState<ScaleId>("standard_367");
  const [courses, setCourses] = useState<CourseRow[]>(DEFAULT_COURSES);
  const [includePrevCgpa, setIncludePrevCgpa] = useState(false);
  const [prevCgpa, setPrevCgpa] = useState(3.42);
  const [prevCredits, setPrevCredits] = useState(45);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          scaleId?: ScaleId;
          courses?: CourseRow[];
          includePrevCgpa?: boolean;
          prevCgpa?: number;
          prevCredits?: number;
        };
        if (parsed.scaleId && GRADE_SCALES[parsed.scaleId]) {
          setScaleId(parsed.scaleId);
        }
        if (Array.isArray(parsed.courses) && parsed.courses.length > 0) {
          setCourses(parsed.courses);
        }
        if (typeof parsed.includePrevCgpa === "boolean") {
          setIncludePrevCgpa(parsed.includePrevCgpa);
        }
        if (typeof parsed.prevCgpa === "number" && Number.isFinite(parsed.prevCgpa)) {
          setPrevCgpa(parsed.prevCgpa);
        }
        if (typeof parsed.prevCredits === "number" && Number.isFinite(parsed.prevCredits)) {
          setPrevCredits(parsed.prevCredits);
        }
      }
    } catch {
      // Ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          scaleId,
          courses,
          includePrevCgpa,
          prevCgpa,
          prevCredits,
        })
      );
    } catch {
      // Ignore storage errors
    }
  }, [hydrated, scaleId, courses, includePrevCgpa, prevCgpa, prevCredits]);

  const activeScale = GRADE_SCALES[scaleId];

  const pointMap = useMemo(() => {
    const m = new Map<string, number>();
    for (const g of activeScale.grades) m.set(g.letter, g.points);
    return m;
  }, [activeScale]);

  const result = useMemo(() => {
    let totalCredits = 0;
    let totalQuality = 0;
    for (const row of courses) {
      const credits = Math.max(0, Number(row.credits) || 0);
      const pts =
        pointMap.get(row.grade) ??
        (row.grade === "A+" ? 4.0 : 0.0);
      totalCredits += credits;
      totalQuality += credits * pts;
    }
    const gpa = totalCredits > 0 ? totalQuality / totalCredits : 0;
    const combinedCredits = Math.max(0, prevCredits) + totalCredits;
    const combinedCgpa =
      includePrevCgpa && combinedCredits > 0
        ? (Math.max(0, prevCgpa) * Math.max(0, prevCredits) + totalQuality) /
          combinedCredits
        : null;

    let badgeEn = "Good Standing";
    let badgeMs = "Status Baik";
    let badgeClass =
      "border-[#020AFD]/30 bg-[#020AFD]/12 text-[#020AFD] dark:border-[#4F6BFF]/40 dark:bg-[#4F6BFF]/20 dark:text-[#A5B8FF]";
    if (gpa >= 3.5) {
      badgeEn = "Dean List Track";
      badgeMs = "Anugerah Dekan";
      badgeClass =
        "border-emerald-500/35 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300";
    } else if (gpa > 0 && gpa < 2.0) {
      badgeEn = "Academic Warning";
      badgeMs = "Amaran Akademik";
      badgeClass =
        "border-rose-500/35 bg-rose-500/15 text-rose-700 dark:text-rose-300";
    }

    return {
      totalCredits,
      totalQuality,
      gpa,
      combinedCgpa,
      combinedCredits,
      badgeEn,
      badgeMs,
      badgeClass,
    };
  }, [courses, pointMap, includePrevCgpa, prevCgpa, prevCredits]);

  function addCourse() {
    playUiSound("tick");
    setCourses((prev) => [
      ...prev,
      {
        id: `c-${Date.now()}-${prev.length}`,
        name: "",
        credits: 3,
        grade: "B+",
      },
    ]);
  }

  function updateCourse<K extends keyof CourseRow>(
    id: string,
    key: K,
    value: CourseRow[K]
  ) {
    setCourses((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [key]: value } : row))
    );
  }

  function removeCourse(id: string) {
    playUiSound("tick");
    setCourses((prev) => (prev.length > 1 ? prev.filter((r) => r.id !== id) : prev));
  }

  function resetAll() {
    playUiSound("switch");
    setScaleId("standard_367");
    setCourses(DEFAULT_COURSES);
    setIncludePrevCgpa(false);
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="rounded-2xl border border-line bg-surface p-5 shadow-xs sm:p-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-ink">
            {lang === "ms"
              ? "Kalkulator GPA Mengikut Subjek"
              : "Course-by-Course GPA Calculator"}
          </h2>
          <p className="mt-1 text-xs text-ink-muted">
            {lang === "ms"
              ? "Kira jangkaan GPA semester semasa dan semak status Anugerah Dekan."
              : "Calculate current semester GPA and track Dean List requirements."}
          </p>
        </div>

        <button
          type="button"
          onClick={resetAll}
          className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-line bg-elevated/70 px-3 py-1.5 text-[11px] font-semibold text-ink-secondary transition hover:border-line-strong hover:text-ink cursor-pointer"
        >
          <RotateCcw className="h-3 w-3" />
          <span>{lang === "ms" ? "Set Semula" : "Reset"}</span>
        </button>
      </div>

      {/* University Grading Scale Selector */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <label
          htmlFor="gpa-scale-select"
          className="text-[11px] font-semibold text-ink-muted"
        >
          {lang === "ms" ? "Skala Gred:" : "Grading Scale:"}
        </label>
        <select
          id="gpa-scale-select"
          value={scaleId}
          onChange={(e) => {
            playUiSound("switch");
            setScaleId(e.target.value as ScaleId);
          }}
          className="rounded-xl border border-line-strong bg-elevated px-3 py-1.5 text-xs font-medium text-ink focus:border-[#020AFD] focus:outline-none dark:focus:border-[#4F6BFF]"
        >
          {(Object.keys(GRADE_SCALES) as ScaleId[]).map((id) => (
            <option key={id} value={id}>
              {lang === "ms" ? GRADE_SCALES[id].labelMs : GRADE_SCALES[id].labelEn}
            </option>
          ))}
        </select>
      </div>

      {/* Header Labels (Desktop) */}
      <div className="mt-5 hidden grid-cols-[minmax(0,1fr)_78px_96px_62px_34px] gap-2.5 px-1 text-[11px] font-semibold text-ink-muted sm:grid">
        <span>{lang === "ms" ? "Subjek" : "Subject"}</span>
        <span>{lang === "ms" ? "Kredit" : "Credits"}</span>
        <span>{lang === "ms" ? "Gred" : "Grade"}</span>
        <span className="text-right">{lang === "ms" ? "Mata" : "Points"}</span>
        <span />
      </div>

      {/* Course Rows */}
      <div className="mt-2 space-y-2.5">
        {courses.map((row, idx) => {
          const pts =
            pointMap.get(row.grade) ??
            (row.grade === "A+" ? 4.0 : 0.0);
          return (
            <div
              key={row.id}
              className="grid grid-cols-1 gap-2 rounded-xl border border-line bg-elevated/45 p-2.5 sm:grid-cols-[minmax(0,1fr)_78px_96px_62px_34px] sm:items-center sm:gap-2.5 sm:border-transparent sm:bg-transparent sm:p-0"
            >
              <input
                type="text"
                value={row.name}
                onChange={(e) => updateCourse(row.id, "name", e.target.value)}
                placeholder={
                  lang === "ms" ? `Subjek ${idx + 1}` : `Subject ${idx + 1}`
                }
                aria-label={`Subject ${idx + 1}`}
                className="w-full rounded-xl border border-line bg-elevated px-3 py-2 text-xs font-medium text-ink placeholder:text-ink-muted focus:border-[#020AFD] focus:outline-none dark:focus:border-[#4F6BFF]"
              />

              <div className="grid grid-cols-[1fr_1fr_auto_auto] items-center gap-2 sm:contents">
                <input
                  type="number"
                  min={1}
                  max={12}
                  step={1}
                  value={row.credits}
                  onChange={(e) =>
                    updateCourse(
                      row.id,
                      "credits",
                      Math.max(0, Math.min(12, Number(e.target.value) || 0))
                    )
                  }
                  aria-label={`Credits for subject ${idx + 1}`}
                  className="w-full rounded-xl border border-line bg-elevated px-3 py-2 font-mono text-xs font-semibold text-ink focus:border-[#020AFD] focus:outline-none dark:focus:border-[#4F6BFF]"
                />

                <select
                  value={
                    pointMap.has(row.grade)
                      ? row.grade
                      : activeScale.grades[0].letter
                  }
                  onChange={(e) => updateCourse(row.id, "grade", e.target.value)}
                  aria-label={`Grade for subject ${idx + 1}`}
                  className="w-full rounded-xl border border-line bg-elevated px-2.5 py-2 font-mono text-xs font-semibold text-ink focus:border-[#020AFD] focus:outline-none dark:focus:border-[#4F6BFF]"
                >
                  {activeScale.grades.map((g) => (
                    <option key={g.letter} value={g.letter}>
                      {g.letter}
                    </option>
                  ))}
                </select>

                <span className="text-right font-mono text-xs font-bold tabular-nums text-ink">
                  {pts.toFixed(2)}
                </span>

                <button
                  type="button"
                  onClick={() => removeCourse(row.id)}
                  disabled={courses.length <= 1}
                  aria-label={`Remove subject ${idx + 1}`}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-ink-muted transition hover:border-line hover:bg-elevated hover:text-rose-500 disabled:opacity-30 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Subject Button */}
      <button
        type="button"
        onClick={addCourse}
        className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-line-strong bg-elevated/35 py-2.5 text-xs font-semibold text-[#020AFD] transition hover:border-[#020AFD]/60 hover:bg-[#020AFD]/8 dark:text-[#8BA0FF] dark:hover:border-[#4F6BFF]/60 dark:hover:bg-[#4F6BFF]/12 cursor-pointer"
      >
        <Plus className="h-3.5 w-3.5" />
        <span>{lang === "ms" ? "Tambah Subjek" : "Add Subject"}</span>
      </button>

      {/* Optional Cumulative CGPA Row */}
      <div className="mt-4 rounded-xl border border-line bg-elevated/45 p-3.5">
        <label className="flex items-center gap-2 text-xs font-semibold text-ink cursor-pointer">
          <input
            type="checkbox"
            checked={includePrevCgpa}
            onChange={(e) => setIncludePrevCgpa(e.target.checked)}
            className="h-4 w-4 rounded accent-[#020AFD] dark:accent-[#4F6BFF]"
          />
          <span>
            {lang === "ms"
              ? "Gabung dengan PNGK semester lepas (anggaran CGPA baharu)"
              : "Combine with previous CGPA (project new cumulative CGPA)"}
          </span>
        </label>

        {includePrevCgpa && (
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="prev-cgpa-input"
                className="mb-1 block text-[11px] font-medium text-ink-muted"
              >
                {lang === "ms" ? "PNGK Semasa" : "Current CGPA"}
              </label>
              <input
                id="prev-cgpa-input"
                type="number"
                min={0}
                max={4}
                step={0.01}
                value={prevCgpa}
                onChange={(e) =>
                  setPrevCgpa(Math.max(0, Math.min(4, Number(e.target.value) || 0)))
                }
                className="w-full rounded-xl border border-line bg-surface px-3 py-2 font-mono text-xs font-semibold text-ink focus:border-[#020AFD] focus:outline-none dark:focus:border-[#4F6BFF]"
              />
            </div>
            <div>
              <label
                htmlFor="prev-credits-input"
                className="mb-1 block text-[11px] font-medium text-ink-muted"
              >
                {lang === "ms" ? "Kredit Selesai" : "Credits Earned"}
              </label>
              <input
                id="prev-credits-input"
                type="number"
                min={0}
                max={250}
                step={1}
                value={prevCredits}
                onChange={(e) =>
                  setPrevCredits(Math.max(0, Math.min(250, Number(e.target.value) || 0)))
                }
                className="w-full rounded-xl border border-line bg-surface px-3 py-2 font-mono text-xs font-semibold text-ink focus:border-[#020AFD] focus:outline-none dark:focus:border-[#4F6BFF]"
              />
            </div>
          </div>
        )}
      </div>

      {/* Summary Bar */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#020AFD]/25 bg-[#020AFD]/[0.07] px-5 py-4 dark:border-[#4F6BFF]/35 dark:bg-[#4F6BFF]/[0.12]">
        <div>
          <p className="text-xl font-extrabold tracking-tight text-ink sm:text-2xl">
            {lang === "ms" ? "Jangkaan GPA: " : "Projected GPA: "}
            <span className="font-mono tabular-nums text-[#020AFD] dark:text-[#8BA0FF]">
              {result.gpa.toFixed(2)}
            </span>
          </p>
          <p className="mt-0.5 text-xs text-ink-muted">
            {result.totalCredits} {lang === "ms" ? "Kredit" : "Credits"} /{" "}
            {result.totalQuality.toFixed(2)}{" "}
            {lang === "ms" ? "Mata Nilai" : "Quality Points"}
            {result.combinedCgpa !== null && (
              <span className="ml-2 font-semibold text-ink-secondary">
                {lang === "ms" ? "(CGPA Baharu: " : "(New CGPA: "}
                {result.combinedCgpa.toFixed(2)})
              </span>
            )}
          </p>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold ${result.badgeClass}`}
        >
          <CheckCircle2 className="h-3.5 w-3.5" />
          <span>{lang === "ms" ? result.badgeMs : result.badgeEn}</span>
        </span>
      </div>
    </motion.section>
  );
}
