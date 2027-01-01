"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  BadgeCheck,
  Bookmark,
  Briefcase,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileText,
  GraduationCap,
  Mail,
  MapPin,
  Printer,
  Scale,
  Search,
  Send,
  Share2,
  ShieldAlert,
  X,
} from "lucide-react";
import SoundToggle from "@/components/SoundToggle";
import { ThemeToggle } from "@/components/ThemeProvider";
import CommunityUpdateBanner from "@/components/CommunityUpdateBanner";
import ReportBenefitModal from "@/components/ReportBenefitModal";
import WorkspaceNavSwitcher from "@/components/WorkspaceNavSwitcher";
import {
  INTERNSHIPS_DATA,
  type CareerTrack,
  type InternshipOpportunity,
} from "@/lib/career/internships";
import { playUiSound } from "@/lib/ui/sound";

const LANG_STORAGE_KEY = "siswamy_lang_v1";
const SAVED_CAREER_KEY = "siswamy_saved_career_v1";

type FilterTab = "ALL" | CareerTrack | "SAVED";
type TemplateModalId = "surat_pendapatan" | "li_email" | "intern_rights" | null;
type EmailPresetId = "initial" | "followup" | "accept";

function CenteredEmployerWatermark({
  item,
  compact = false,
}: {
  item: InternshipOpportunity;
  compact?: boolean;
}) {
  const sizeClass = compact
    ? "h-12 w-32"
    : "h-14 w-36 sm:h-16 sm:w-44";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
    >
      <div
        className={`flex items-center justify-center transition duration-300 ${
          compact
            ? "opacity-[0.16] dark:opacity-[0.2]"
            : "opacity-[0.14] group-hover:scale-105 group-hover:opacity-[0.24] dark:opacity-[0.18] dark:group-hover:opacity-[0.28]"
        }`}
      >
        {item.logoSrc && item.logoSrcDark ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.logoSrc}
              alt=""
              className={`${sizeClass} object-contain dark:hidden`}
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.logoSrcDark}
              alt=""
              className={`${sizeClass} hidden object-contain dark:block`}
            />
          </>
        ) : item.logoSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.logoSrc}
            alt=""
            className={`${sizeClass} object-contain ${
              item.logoDarkInvert
                ? "dark:invert dark:hue-rotate-180 dark:brightness-110"
                : ""
            }`}
          />
        ) : item.watermarkKey === "maybank" ? (
          <svg viewBox="0 0 180 64" className={sizeClass} fill="none">
            <rect x="6" y="10" width="44" height="44" rx="11" fill="#FFC800" />
            <path d="M18 42V22L28 33L38 22V42" stroke="#111111" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
            <text x="60" y="40" fill="#FFC800" fontSize="24" fontWeight="800" letterSpacing="-0.5">
              Maybank
            </text>
          </svg>
        ) : item.watermarkKey === "grab" ? (
          <svg viewBox="0 0 160 64" className={sizeClass} fill="none">
            <text x="80" y="44" textAnchor="middle" fill="#00B14F" fontSize="38" fontWeight="900" letterSpacing="-1.5">
              Grab
            </text>
          </svg>
        ) : item.watermarkKey === "shell" ? (
          <svg viewBox="0 0 160 64" className={sizeClass} fill="none">
            <path d="M36 52C18 52 10 38 14 22C18 11 26 8 36 8C46 8 54 11 58 22C62 38 54 52 36 52Z" fill="#FBCE07" stroke="#DD1D21" strokeWidth="4" />
            <path d="M36 12V48M24 16L33 46M48 16L39 46" stroke="#DD1D21" strokeWidth="2.8" strokeLinecap="round" />
            <text x="72" y="41" fill="#FBCE07" fontSize="26" fontWeight="800">
              Shell
            </text>
          </svg>
        ) : item.watermarkKey === "shopee" ? (
          <svg viewBox="0 0 180 64" className={sizeClass} fill="none">
            <rect x="10" y="16" width="38" height="38" rx="8" fill="#EE4D2D" />
            <path d="M21 16C21 10 37 10 37 16" stroke="#EE4D2D" strokeWidth="3.5" strokeLinecap="round" />
            <text x="29" y="43" textAnchor="middle" fill="#FFFFFF" fontSize="23" fontWeight="900">
              S
            </text>
            <text x="58" y="42" fill="#EE4D2D" fontSize="26" fontWeight="800" letterSpacing="-0.5">
              Shopee
            </text>
          </svg>
        ) : item.watermarkKey === "big4" ? (
          <svg viewBox="0 0 176 64" className={sizeClass} fill="none">
            <rect x="10" y="14" width="16" height="16" rx="3" fill="#D04A02" />
            <rect x="30" y="14" width="16" height="16" rx="3" fill="#FFE600" />
            <rect x="10" y="34" width="16" height="16" rx="3" fill="#86BC25" />
            <rect x="30" y="34" width="16" height="16" rx="3" fill="#00338D" />
            <text x="60" y="42" fill="#D04A02" fontSize="28" fontWeight="900" letterSpacing="1">
              BIG 4
            </text>
          </svg>
        ) : item.watermarkKey === "intel" ? (
          <svg viewBox="0 0 160 64" className={sizeClass} fill="none">
            <ellipse cx="80" cy="32" rx="64" ry="22" stroke="#0071C5" strokeWidth="3.5" />
            <text x="80" y="41" textAnchor="middle" fill="#0094FF" fontSize="28" fontWeight="800" letterSpacing="1">
              intel.
            </text>
          </svg>
        ) : item.watermarkKey === "khazanah" ? (
          <svg viewBox="0 0 184 64" className={sizeClass} fill="none">
            <polygon points="30,10 50,32 30,54 10,32" fill="#1B6B93" stroke="#4FC0D0" strokeWidth="3" />
            <polygon points="30,21 40,32 30,43 20,32" fill="#4FC0D0" />
            <text x="62" y="40" fill="#4FC0D0" fontSize="21" fontWeight="800" letterSpacing="1">
              KHAZANAH
            </text>
          </svg>
        ) : item.watermarkKey === "tnb" ? (
          <svg viewBox="0 0 160 64" className={sizeClass} fill="none">
            <path d="M38 10L18 35H32L26 54L48 28H34L38 10Z" fill="#EF4444" stroke="#3B82F6" strokeWidth="2.5" strokeLinejoin="round" />
            <text x="60" y="43" fill="#3B82F6" fontSize="30" fontWeight="900" letterSpacing="1.5">
              TNB
            </text>
          </svg>
        ) : item.watermarkKey === "celcomdigi" ? (
          <svg viewBox="0 0 190 64" className={sizeClass} fill="none">
            <circle cx="26" cy="32" r="16" stroke="#0072CE" strokeWidth="5" />
            <circle cx="44" cy="32" r="16" stroke="#FFD100" strokeWidth="5" />
            <text x="72" y="39" fill="#38BDF8" fontSize="20" fontWeight="800" letterSpacing="-0.3">
              CelcomDigi
            </text>
          </svg>
        ) : item.watermarkKey === "cimb" ? (
          <svg viewBox="0 0 164 64" className={sizeClass} fill="none">
            <path d="M12 16H36L48 32L36 48H12L24 32L12 16Z" fill="#D71920" />
            <text x="58" y="42" fill="#EF4444" fontSize="30" fontWeight="900" letterSpacing="1.5">
              CIMB
            </text>
          </svg>
        ) : (
          <svg viewBox="0 0 180 64" className={sizeClass} fill="none">
            <path d="M28 12L46 20V36C46 47 38 54 28 57C18 54 10 47 10 36V20L28 12Z" fill="#2563EB" stroke="#FACC15" strokeWidth="2.8" />
            <text x="28" y="39" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="900">
              MY
            </text>
            <text x="58" y="41" fill="#60A5FA" fontSize="24" fontWeight="900" letterSpacing="0.5">
              MySTEP
            </text>
          </svg>
        )}
      </div>
    </div>
  );
}

const EMAIL_TEMPLATES: Record<
  EmailPresetId,
  {
    labelEn: string;
    labelMs: string;
    subjectEn: string;
    bodyEn: string;
    subjectMs: string;
    bodyMs: string;
  }
> = {
  initial: {
    labelEn: "Cold LI Application",
    labelMs: "Permohonan LI",
    subjectEn: "Application for Industrial Training (LI) - [Your Name] ([University])",
    bodyEn: `Dear Hiring Manager / HR Team at [Company Name],

I hope this email finds you well. My name is [Your Full Name], a [Year/Semester] [Course Name] student at [University Name]. I am writing to apply for an Industrial Training (Internship) placement in your [Department / Team] from [Start Date] to [End Date] ([Duration] weeks).

During my studies, I have worked on [1-2 key projects, tools or skills relevant to the role]. I am eager to contribute to your team while gaining hands-on industry experience.

I have attached my resume, university official LI placement letter and latest academic transcript for your review. I would welcome the opportunity to discuss how I can contribute to [Company Name].

Thank you for your time and consideration.

Best regards,
[Your Full Name]
[Phone Number] | [LinkedIn / Portfolio URL]`,
    subjectMs: "Permohonan Latihan Industri (LI) - [Nama Anda] ([Universiti])",
    bodyMs: `Tuan/Puan Pengurus Sumber Manusia [Nama Syarikat],

Salam sejahtera. Saya [Nama Penuh], pelajar Tahun [Tahun] program [Nama Kursus] di [Nama Universiti]. Saya ingin memohon penempatan Latihan Industri (LI) di bahagian [Jabatan / Pasukan] bermula [Tarikh Mula] hingga [Tarikh Tamat] ([Tempoh] minggu).

Sepanjang pengajian, saya telah membangunkan kemahiran dalam [1-2 projek atau kemahiran utama]. Saya amat berminat untuk menyumbang tenaga kepada pasukan [Nama Syarikat] sambil menimba pengalaman industri sebenar.

Bersama-sama emel ini saya lampirkan resume, surat rasmi pengesahan LI daripada universiti dan transkrip akademik terkini untuk rujukan pihak tuan/puan.

Sekian, terima kasih atas perhatian dan pertimbangan pihak tuan/puan.

Yang benar,
[Nama Penuh]
[No. Telefon] | [Pautan LinkedIn / Portfolio]`,
  },
  followup: {
    labelEn: "1-Week Follow-Up",
    labelMs: "Susulan 1 Minggu",
    subjectEn: "Following Up: Industrial Training Application - [Your Name]",
    bodyEn: `Dear [HR Name / Hiring Team],

I hope you are having a good week. I am writing to kindly follow up on my Industrial Training (LI) application submitted on [Date Sent] for the [Start Date] to [End Date] intake.

I remain very interested in joining [Company Name] and would be happy to provide any additional documents or attend a quick interview at your convenience.

Thank you again for your time.

Best regards,
[Your Full Name]
[Phone Number]`,
    subjectMs: "Susulan Permohonan Latihan Industri - [Nama Anda]",
    bodyMs: `Tuan/Puan [Nama HR / Pasukan Pengambilan],

Salam sejahtera. Saya ingin membuat susulan ringkas berkenaan permohonan Latihan Industri (LI) saya yang telah dihantar pada [Tarikh Hantar] bagi sesi [Tarikh Mula] hingga [Tarikh Tamat].

Saya masih amat berminat untuk menyertai [Nama Syarikat] dan bersedia mengemukakan dokumen tambahan atau menghadiri sesi temuduga mengikut kesesuaian masa pihak tuan/puan.

Terima kasih atas masa dan kerjasama pihak tuan/puan.

Yang benar,
[Nama Penuh]
[No. Telefon]`,
  },
  accept: {
    labelEn: "Accept Offer Letter",
    labelMs: "Terima Tawaran LI",
    subjectEn: "Acceptance of Industrial Training Offer - [Your Name]",
    bodyEn: `Dear [HR Name],

Thank you very much for offering me the Industrial Training placement as [Role Title] at [Company Name] from [Start Date] to [End Date]. I am pleased to formally accept the offer.

Please find attached the signed offer letter and university reply form. Kindly let me know if there are any onboarding documents or preparations needed before my first day.

I look forward to joining the team!

Best regards,
[Your Full Name]
[Phone Number]`,
    subjectMs: "Penerimaan Tawaran Latihan Industri - [Nama Anda]",
    bodyMs: `Tuan/Puan [Nama HR],

Terima kasih banyak atas tawaran penempatan Latihan Industri sebagai [Nama Jawatan] di [Nama Syarikat] bermula [Tarikh Mula] hingga [Tarikh Tamat]. Saya dengan sukacitanya menerima tawaran tersebut.

Bersama-sama ini saya lampirkan surat tawaran yang telah ditandatangani serta borang jawapan universiti. Mohon maklumkan sekiranya terdapat sebarang dokumen tambahan atau persediaan sebelum hari lapor diri.

Sekian, terima kasih.

Yang benar,
[Nama Penuh]
[No. Telefon]`,
  },
};

export default function CareerHubClient() {
  const [lang, setLang] = useState<"en" | "ms">("en");
  const [query, setQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<FilterTab>("ALL");
  const [savedSlugs, setSavedSlugs] = useState<string[]>([]);
  const [selectedItem, setSelectedItem] = useState<InternshipOpportunity | null>(null);
  const [activeTemplate, setActiveTemplate] = useState<TemplateModalId>(null);
  const [feedbackOpen, setFeedbackOpen] = useState(false);

  const [parentName, setParentName] = useState("AHMAD BIN ALI");
  const [parentIc, setParentIc] = useState("700101-03-5123");
  const [parentJob, setParentJob] = useState("Bekerja Sendiri / Peniaga Kecil");
  const [parentIncome, setParentIncome] = useState("1,800");
  const [studentName, setStudentName] = useState("MUHAMMAD AMIR BIN AHMAD");
  const [studentUni, setStudentUni] = useState("Universiti Teknologi MARA (UiTM) Shah Alam");

  const [emailPreset, setEmailPreset] = useState<EmailPresetId>("initial");
  const [emailLang, setEmailLang] = useState<"en" | "ms">("en");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    try {
      const savedLang = localStorage.getItem(LANG_STORAGE_KEY);
      if (savedLang === "ms" || savedLang === "en") {
        setLang(savedLang);
        setEmailLang(savedLang);
      }
      const rawSaved = localStorage.getItem(SAVED_CAREER_KEY);
      if (rawSaved) {
        const parsed = JSON.parse(rawSaved);
        if (Array.isArray(parsed)) {
          setSavedSlugs(parsed.filter((x): x is string => typeof x === "string"));
        }
      }
    } catch {
      // Ignore storage errors
    }

    try {
      const params = new URLSearchParams(window.location.search);
      const itemSlug = params.get("item");
      if (itemSlug) {
        const match = INTERNSHIPS_DATA.find((i) => i.slug === itemSlug);
        if (match) setSelectedItem(match);
      }
    } catch {
      // Ignore URL parse errors
    }
  }, []);

  useEffect(() => {
    if (!selectedItem && !activeTemplate) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedItem(null);
        setActiveTemplate(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedItem, activeTemplate]);

  function changeLang(next: "en" | "ms") {
    if (lang !== next) playUiSound("switch");
    setLang(next);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch {
      // Ignore
    }
  }

  function toggleSaved(slug: string) {
    playUiSound("tick");
    setSavedSlugs((prev) => {
      const exists = prev.includes(slug);
      const next = exists ? prev.filter((s) => s !== slug) : [...prev, slug];
      try {
        localStorage.setItem(SAVED_CAREER_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  }

  const savedSet = useMemo(() => new Set(savedSlugs), [savedSlugs]);

  const counts = useMemo(() => {
    const map: Record<FilterTab, number> = {
      ALL: INTERNSHIPS_DATA.length,
      TECH_CLOUD: 0,
      FINANCE_AUDIT: 0,
      ENGINEERING: 0,
      GOV_GLC: 0,
      SAVED: savedSlugs.length,
    };
    for (const item of INTERNSHIPS_DATA) {
      map[item.track] += 1;
    }
    return map;
  }, [savedSlugs.length]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return INTERNSHIPS_DATA.filter((item) => {
      if (activeFilter === "SAVED" && !savedSet.has(item.slug)) return false;
      if (
        activeFilter !== "ALL" &&
        activeFilter !== "SAVED" &&
        item.track !== activeFilter
      ) {
        return false;
      }
      if (!q) return true;
      const hay = `${item.company} ${item.programEn} ${item.programMs} ${item.trackLabelEn} ${item.location} ${item.allowanceEn}`.toLowerCase();
      return hay.includes(q);
    });
  }, [query, activeFilter, savedSet]);

  const suratText = useMemo(() => {
    return `SURAT AKUAN PENGESAHAN PENDAPATAN

Tarikh: _______________________

Kepada Pihak Yang Berkenaan,

Tuan/Puan,

PENGESAHAN PENDAPATAN IBU BAPA / PENJAGA

Saya, ${parentName || "[NAMA IBU BAPA / PENJAGA]"} (No. Kad Pengenalan: ${parentIc || "[NO. KP]"}) dengan ini mengaku bahawa saya bekerja sebagai ${parentJob || "[PEKERJAAN]"} dan tidak mempunyai slip gaji rasmi.

2. Anggaran pendapatan kasar bulanan saya adalah sebanyak RM${parentIncome || "[JUMLAH]"} sebulan.

3. Pengakuan ini dibuat bagi tujuan permohonan bantuan pendidikan / Zakat / PTPTN anak / tanggungan saya, ${studentName || "[NAMA PELAJAR]"}, yang sedang mengikuti pengajian di ${studentUni || "[NAMA INSTITUSI]"}.

4. Saya mengaku bahawa segala maklumat yang diberikan di atas adalah benar.

Sekian, terima kasih.

Yang benar,


______________________________
(${parentName || "NAMA PENUH"})
No. KP: ${parentIc || "______________"}

Disahkan oleh (Ketua Kampung / Penghulu / Pesuruhjaya Sumpah / Pegawai Kumpulan A):

______________________________
Nama & Cop Rasmi:
Tarikh:`;
  }, [parentName, parentIc, parentJob, parentIncome, studentName, studentUni]);

  async function copyText(key: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    playUiSound("success");
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 2200);
  }

  function printSuratPdf() {
    playUiSound("tick");
    const win = window.open("", "_blank", "width=820,height=960");
    if (!win) return;
    const escaped = suratText
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
    win.document.write(`<!DOCTYPE html>
<html>
  <head>
    <title>Surat Akuan Pengesahan Pendapatan</title>
    <style>
      body { font-family: Arial, Helvetica, sans-serif; padding: 48px; color: #111; line-height: 1.7; font-size: 13.5px; }
      pre { white-space: pre-wrap; font-family: inherit; margin: 0; }
      @media print { body { padding: 24px; } }
    </style>
  </head>
  <body><pre>${escaped}</pre></body>
</html>`);
    win.document.close();
    win.focus();
    win.print();
  }

  const currentEmail = EMAIL_TEMPLATES[emailPreset];
  const activeEmailFull =
    emailLang === "ms"
      ? `Subjek: ${currentEmail.subjectMs}\n\n${currentEmail.bodyMs}`
      : `Subject: ${currentEmail.subjectEn}\n\n${currentEmail.bodyEn}`;

  return (
    <div className="flex min-h-[100dvh] flex-col bg-canvas">
      {/* Unified Frosted Top Navbar */}
      <header className="glass-panel sticky top-0 z-30 border-x-0 border-t-0">
        <div className="mx-auto flex w-full max-w-[1280px] items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#020AFD] text-white shadow-xs dark:bg-[#4F6BFF]">
              <GraduationCap className="h-4 w-4" />
            </div>
            <div className="leading-tight">
              <span className="block text-base font-bold tracking-tight text-ink">
                SiswaMY
              </span>
              <span className="hidden text-[10px] font-medium text-ink-muted sm:block">
                {lang === "ms" ? "Hab Pelajar Malaysia" : "Malaysian Student Hub"}
              </span>
            </div>
          </Link>

          <div className="hidden md:flex">
            <WorkspaceNavSwitcher active="career" lang={lang} />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => changeLang(lang === "en" ? "ms" : "en")}
              aria-label="Switch language"
              className="inline-flex h-8 items-center justify-center rounded-full border border-line bg-surface px-2.5 text-xs font-bold text-ink shadow-2xs sm:hidden cursor-pointer"
            >
              {lang.toUpperCase()}
            </button>
            <SoundToggle lang={lang} />
            <ThemeToggle compact />
            <div
              role="group"
              aria-label="Language"
              className="hidden items-center rounded-full border border-line bg-elevated/80 p-0.5 text-xs font-semibold sm:inline-flex"
            >
              <button
                type="button"
                onClick={() => changeLang("en")}
                className={`rounded-full px-2.5 py-1 transition cursor-pointer ${
                  lang === "en"
                    ? "bg-[#0B0E08] text-white shadow-xs dark:bg-[#F4F4F2] dark:text-[#0B0E08]"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => changeLang("ms")}
                className={`rounded-full px-2.5 py-1 transition cursor-pointer ${
                  lang === "ms"
                    ? "bg-[#0B0E08] text-white shadow-xs dark:bg-[#F4F4F2] dark:text-[#0B0E08]"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                BM
              </button>
            </div>

            <a
              href="https://t.me/siswamy_reminders_bot"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink-secondary transition hover:border-line-strong hover:text-ink lg:inline-flex"
            >
              <Send className="h-3.5 w-3.5 text-sky-500" />
              <span>@siswamy_reminders_bot</span>
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-7 sm:px-6 sm:py-9">
        {/* Heading */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
              {lang === "ms"
                ? "Latihan Industri (LI) & Templat Pelajar"
                : "Internships, LI & Student Templates"}
            </h1>
            <p className="mt-1 text-xs text-ink-secondary sm:text-sm">
              {lang === "ms"
                ? "Trek latihan industri Malaysia, anggaran elaun, surat rasmi dan panduan hak pelatih."
                : "Curated Malaysian internship tracks, allowance ranges, official templates and intern rights."}
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1 text-[11px] font-semibold text-ink-secondary">
            <span className="h-1.5 w-1.5 rounded-full bg-[#020AFD] dark:bg-[#4F6BFF]" />
            <span>
              {INTERNSHIPS_DATA.length}{" "}
              {lang === "ms" ? "trek disahkan" : "curated tracks"}
            </span>
          </span>
        </div>

        {/* Search + Filter Pills */}
        <div className="mt-6 space-y-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                lang === "ms"
                  ? "Cari latihan industri, syarikat, lokasi atau elaun..."
                  : "Search internships, LI placements, employers or locations..."
              }
              className="w-full rounded-2xl border border-line bg-surface py-3 pl-10 pr-10 text-xs font-medium text-ink placeholder:text-ink-muted shadow-2xs focus:border-[#020AFD] focus:outline-none dark:focus:border-[#4F6BFF] sm:text-sm"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-ink-muted hover:text-ink cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {(
              [
                { id: "ALL", en: "All Tracks", ms: "Semua Trek" },
                { id: "TECH_CLOUD", en: "Tech & Cloud", ms: "Tech & Awan" },
                { id: "FINANCE_AUDIT", en: "Finance & Audit", ms: "Kewangan & Audit" },
                { id: "ENGINEERING", en: "Engineering", ms: "Kejuruteraan" },
                { id: "GOV_GLC", en: "Gov & GLC", ms: "Kerajaan & GLC" },
                { id: "SAVED", en: "Saved", ms: "Disimpan" },
              ] as Array<{ id: FilterTab; en: string; ms: string }>
            ).map((tab) => {
              const active = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    playUiSound("switch");
                    setActiveFilter(tab.id);
                  }}
                  className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    active
                      ? "border-[#020AFD] bg-[#020AFD] text-white shadow-xs dark:border-[#4F6BFF] dark:bg-[#4F6BFF]"
                      : "border-line bg-surface text-ink-secondary hover:border-line-strong hover:text-ink"
                  }`}
                >
                  {lang === "ms" ? tab.ms : tab.en} ({counts[tab.id]})
                </button>
              );
            })}
          </div>
        </div>

        {/* Internship Directory Rows (Compete-style centered watermark cards) */}
        <section className="mt-5 space-y-3">
          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-line-strong bg-surface/60 p-8 text-center">
              <p className="text-sm font-semibold text-ink">
                {lang === "ms"
                  ? "Tiada penempatan ditemui"
                  : "No matching tracks found"}
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                {lang === "ms"
                  ? "Cuba kata kunci lain atau pilih 'Semua Trek'."
                  : "Try a different search term or switch back to All Tracks."}
              </p>
            </div>
          ) : (
            filtered.map((item, idx) => {
              const isSaved = savedSet.has(item.slug);
              const intakeLabel = lang === "ms" ? item.intakeMs : item.intakeEn;
              const workModeLabel =
                lang === "ms" ? item.workModeMs : item.workModeEn;

              return (
                <motion.article
                  key={item.slug}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.2,
                    delay: Math.min(idx * 0.03, 0.24),
                  }}
                  onClick={() => {
                    playUiSound("tick");
                    setSelectedItem(item);
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedItem(item);
                    }
                  }}
                  className="group relative flex cursor-pointer flex-col gap-3 overflow-hidden rounded-2xl border border-line bg-surface p-4 shadow-2xs transition hover:-translate-y-0.5 hover:border-[#020AFD]/45 hover:shadow-md md:flex-row md:items-center md:gap-5 md:px-5 md:py-4"
                >
                  {/* Centered Full-Color Employer Watermark (matching /compete) */}
                  <CenteredEmployerWatermark item={item} />

                  {/* Left Fixed-Width Intake & Work Mode Column */}
                  <div className="relative z-10 flex shrink-0 items-center justify-between gap-2 md:w-44 md:flex-col md:items-start md:border-r md:border-line/70 md:pr-4">
                    <div
                      title={intakeLabel}
                      className="flex min-w-0 max-w-full items-center gap-1.5 text-xs font-semibold text-ink-secondary"
                    >
                      <Calendar className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
                      <span className="truncate">{intakeLabel}</span>
                    </div>
                    <span
                      title={workModeLabel}
                      className="flex min-w-0 max-w-full items-center gap-1.5 text-[11px] text-ink-muted"
                    >
                      <MapPin className="h-3 w-3 shrink-0 opacity-75" />
                      <span className="truncate">{workModeLabel}</span>
                    </span>
                  </div>

                  {/* Middle Company, Program & Cobalt Allowance Highlight */}
                  <div className="relative z-10 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className="truncate text-sm font-bold tracking-tight text-ink">
                        {item.company}
                      </p>
                      <BadgeCheck className="h-4 w-4 shrink-0 fill-[#020AFD]/15 text-[#020AFD] dark:fill-[#4F6BFF]/25 dark:text-[#6C8CFF]" />
                      {item.status === "OPEN" && (
                        <span className="rounded-md bg-emerald-500/14 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                          {lang === "ms" ? "Dibuka" : "Open"}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-0.5 line-clamp-1 text-xs text-ink-muted">
                      {lang === "ms" ? item.programMs : item.programEn}
                    </h3>
                    <p className="mt-1.5 text-base font-bold tracking-tight text-[#020AFD] dark:text-[#7E96FF]">
                      {lang === "ms" ? item.allowanceMs : item.allowanceEn}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span className="rounded-md border border-line bg-elevated/75 px-2 py-0.5 text-[10px] font-medium text-ink-secondary backdrop-blur-[2px]">
                        {lang === "ms" ? item.trackLabelMs : item.trackLabelEn}
                      </span>
                      <span className="text-[11px] text-ink-muted">
                        {item.location}
                      </span>
                    </div>
                  </div>

                  {/* Right Bookmark + Inline Action */}
                  <div className="relative z-10 flex shrink-0 items-center justify-between gap-3 pt-1 md:justify-end md:pt-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleSaved(item.slug);
                      }}
                      aria-pressed={isSaved}
                      aria-label={isSaved ? "Remove bookmark" : "Bookmark track"}
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-xl border transition cursor-pointer ${
                        isSaved
                          ? "border-[#020AFD]/45 bg-[#020AFD]/12 text-[#020AFD] dark:border-[#4F6BFF]/50 dark:bg-[#4F6BFF]/22 dark:text-[#7E96FF]"
                          : "border-line bg-surface/85 text-ink-muted hover:text-ink"
                      }`}
                    >
                      <Bookmark
                        className={`h-4 w-4 ${isSaved ? "fill-current" : ""}`}
                      />
                    </button>

                    <span className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-semibold text-ink-secondary transition group-hover:text-[#020AFD] dark:group-hover:text-[#7E96FF]">
                      <span>{lang === "ms" ? "Lihat butiran" : "View details"}</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </motion.article>
              );
            })
          )}
        </section>

        {/* Paperwork & Email Templates Section */}
        <section className="mt-10">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-ink sm:text-xl">
              {lang === "ms"
                ? "Templat Surat, Emel & Panduan Pelatih"
                : "Paperwork, Email Templates & Intern Guide"}
            </h2>
            <p className="mt-1 text-xs text-ink-muted">
              {lang === "ms"
                ? "Dokumen siap salin dan cetak PDF untuk permohonan LI, Zakat dan PTPTN."
                : "Ready-to-copy templates and print-to-PDF documents for LI, Zakat and PTPTN applications."}
            </p>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            {/* Card 1: Surat Akuan Pendapatan */}
            <div className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-5 shadow-2xs">
              <div>
                <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-elevated text-[#020AFD] dark:text-[#7E96FF]">
                  <FileText className="h-4 w-4" />
                </div>
                <h3 className="mt-3.5 text-sm font-bold text-ink">
                  Surat Akuan Pendapatan
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                  {lang === "ms"
                    ? "Untuk ibu bapa tanpa slip gaji rasmi (permohonan Zakat, Yayasan & PTPTN)."
                    : "Ready for parents without official payslips (Zakat, Yayasan & PTPTN)."}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  playUiSound("tick");
                  setActiveTemplate("surat_pendapatan");
                }}
                className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#020AFD]/40 bg-[#020AFD]/10 px-3 py-2 text-xs font-bold text-[#020AFD] transition hover:bg-[#020AFD] hover:text-white dark:border-[#4F6BFF]/45 dark:bg-[#4F6BFF]/14 dark:text-[#A5B8FF] dark:hover:bg-[#4F6BFF] dark:hover:text-white cursor-pointer"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>{lang === "ms" ? "Isi / Cetak PDF" : "Copy / PDF"}</span>
              </button>
            </div>

            {/* Card 2: LI Cold Email Pack */}
            <div className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-5 shadow-2xs">
              <div>
                <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-elevated text-[#020AFD] dark:text-[#7E96FF]">
                  <Mail className="h-4 w-4" />
                </div>
                <h3 className="mt-3.5 text-sm font-bold text-ink">
                  {lang === "ms" ? "Pek Emel Permohonan LI" : "LI Cold Email Pack"}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                  {lang === "ms"
                    ? "Templat emel EN & BM untuk permohonan terus, susulan dan penerimaan tawaran HR."
                    : "EN & BM outreach templates for HR managers, 1-week follow-ups and offer replies."}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  playUiSound("tick");
                  setActiveTemplate("li_email");
                }}
                className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#020AFD]/40 bg-[#020AFD]/10 px-3 py-2 text-xs font-bold text-[#020AFD] transition hover:bg-[#020AFD] hover:text-white dark:border-[#4F6BFF]/45 dark:bg-[#4F6BFF]/14 dark:text-[#A5B8FF] dark:hover:bg-[#4F6BFF] dark:hover:text-white cursor-pointer"
              >
                <Copy className="h-3.5 w-3.5" />
                <span>{lang === "ms" ? "Salin Templat" : "Copy Template"}</span>
              </button>
            </div>

            {/* Card 3: Intern Rights & SOCSO Guide */}
            <div className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-5 shadow-2xs">
              <div>
                <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-elevated text-[#020AFD] dark:text-[#7E96FF]">
                  <Scale className="h-4 w-4" />
                </div>
                <h3 className="mt-3.5 text-sm font-bold text-ink">
                  {lang === "ms"
                    ? "Panduan Hak Pelatih & PERKESO"
                    : "Intern Rights & SOCSO Guide"}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                  {lang === "ms"
                    ? "Penanda aras elaun LI Malaysia, perlindungan insurans dan tanda amaran surat tawaran."
                    : "Malaysia allowance benchmarks, SOCSO coverage and offer letter red flags."}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  playUiSound("tick");
                  setActiveTemplate("intern_rights");
                }}
                className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#020AFD]/40 bg-[#020AFD]/10 px-3 py-2 text-xs font-bold text-[#020AFD] transition hover:bg-[#020AFD] hover:text-white dark:border-[#4F6BFF]/45 dark:bg-[#4F6BFF]/14 dark:text-[#A5B8FF] dark:hover:bg-[#4F6BFF] dark:hover:text-white cursor-pointer"
              >
                <Briefcase className="h-3.5 w-3.5" />
                <span>{lang === "ms" ? "Baca Panduan" : "Read Guide"}</span>
              </button>
            </div>
          </div>
        </section>

        <CommunityUpdateBanner
          route="/career"
          lang={lang}
          compact
          onOpenModal={() => setFeedbackOpen(true)}
        />
      </main>

      {/* Internship Detail Modal */}
      <AnimatePresence>
        {selectedItem && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedItem(null)}
              className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.18 }}
              className="relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-line-strong bg-surface p-6 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-1.5">
                    <h2 className="text-lg font-extrabold tracking-tight text-ink">
                      {selectedItem.company}
                    </h2>
                    <BadgeCheck className="h-4 w-4 shrink-0 fill-[#020AFD]/15 text-[#020AFD] dark:fill-[#4F6BFF]/25 dark:text-[#6C8CFF]" />
                  </div>
                  <p className="mt-0.5 text-xs font-medium text-ink-secondary">
                    {lang === "ms"
                      ? selectedItem.programMs
                      : selectedItem.programEn}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedItem(null)}
                  aria-label="Close modal"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-line bg-elevated text-ink-muted hover:text-ink cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="relative mt-4 overflow-hidden rounded-2xl border border-[#020AFD]/25 bg-[#020AFD]/[0.07] p-4 dark:border-[#4F6BFF]/35 dark:bg-[#4F6BFF]/[0.12]">
                <CenteredEmployerWatermark item={selectedItem} compact />
                <div className="relative z-10">
                  <p className="text-base font-extrabold tracking-tight text-[#020AFD] dark:text-[#8BA0FF]">
                    {lang === "ms"
                      ? selectedItem.allowanceMs
                      : selectedItem.allowanceEn}
                  </p>
                  <p className="mt-1 text-xs text-ink-muted">
                    {selectedItem.location} /{" "}
                    {lang === "ms"
                      ? selectedItem.workModeMs
                      : selectedItem.workModeEn}
                  </p>
                </div>
              </div>

              <p className="mt-4 text-xs leading-relaxed text-ink-secondary sm:text-sm">
                {lang === "ms"
                  ? selectedItem.summaryMs
                  : selectedItem.summaryEn}
              </p>

              <ul className="mt-4 space-y-2">
                {(lang === "ms"
                  ? selectedItem.highlightsMs
                  : selectedItem.highlightsEn
                ).map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-2 text-xs text-ink-secondary"
                  >
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-6 flex flex-wrap items-center gap-2">
                <a
                  href={selectedItem.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#020AFD] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#020AFD]/90 dark:bg-[#4F6BFF] dark:hover:bg-[#5E77FF]"
                >
                  <span>
                    {lang === "ms" ? "Buka Portal Rasmi" : "Open Official Portal"}
                  </span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(
                    `${selectedItem.company} — ${
                      lang === "ms"
                        ? selectedItem.programMs
                        : selectedItem.programEn
                    } (${
                      lang === "ms"
                        ? selectedItem.allowanceMs
                        : selectedItem.allowanceEn
                    }). Portal & panduan LI di SiswaMY: ${
                      typeof window !== "undefined"
                        ? `${window.location.origin}/career?item=${encodeURIComponent(
                            selectedItem.slug
                          )}`
                        : `/career?item=${encodeURIComponent(
                            selectedItem.slug
                          )}`
                    }`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => playUiSound("tick")}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/12 px-3.5 py-2.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-500/20 dark:text-emerald-300"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  <span>WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => toggleSaved(selectedItem.slug)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-line-strong bg-elevated px-4 py-2.5 text-xs font-semibold text-ink hover:border-[#020AFD]/50 cursor-pointer"
                >
                  <Bookmark
                    className={`h-3.5 w-3.5 ${
                      savedSet.has(selectedItem.slug) ? "fill-current" : ""
                    }`}
                  />
                  <span>
                    {savedSet.has(selectedItem.slug)
                      ? lang === "ms"
                        ? "Disimpan"
                        : "Saved"
                      : lang === "ms"
                        ? "Simpan"
                        : "Save"}
                  </span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Interactive Template & Guide Modal */}
      <AnimatePresence>
        {activeTemplate && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveTemplate(null)}
              className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.18 }}
              className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-line-strong bg-surface p-6 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-3 border-b border-line pb-4">
                <div>
                  <h2 className="text-base font-bold tracking-tight text-ink sm:text-lg">
                    {activeTemplate === "surat_pendapatan"
                      ? "Surat Akuan Pengesahan Pendapatan"
                      : activeTemplate === "li_email"
                        ? lang === "ms"
                          ? "Pek Emel Permohonan LI"
                          : "LI Cold Email Pack"
                        : lang === "ms"
                          ? "Panduan Hak Pelatih & PERKESO"
                          : "Intern Rights & SOCSO Guide"}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTemplate(null)}
                  aria-label="Close template modal"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-line bg-elevated text-ink-muted hover:text-ink cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {activeTemplate === "surat_pendapatan" && (
                <div className="mt-4 space-y-4">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      value={parentName}
                      onChange={(e) => setParentName(e.target.value)}
                      placeholder="Nama Ibu Bapa / Penjaga"
                      className="rounded-xl border border-line bg-elevated px-3 py-2 text-xs text-ink focus:border-[#020AFD] focus:outline-none"
                    />
                    <input
                      type="text"
                      value={parentIc}
                      onChange={(e) => setParentIc(e.target.value)}
                      placeholder="No. KP Ibu Bapa"
                      className="rounded-xl border border-line bg-elevated px-3 py-2 font-mono text-xs text-ink focus:border-[#020AFD] focus:outline-none"
                    />
                    <input
                      type="text"
                      value={parentJob}
                      onChange={(e) => setParentJob(e.target.value)}
                      placeholder="Pekerjaan"
                      className="rounded-xl border border-line bg-elevated px-3 py-2 text-xs text-ink focus:border-[#020AFD] focus:outline-none"
                    />
                    <input
                      type="text"
                      value={parentIncome}
                      onChange={(e) => setParentIncome(e.target.value)}
                      placeholder="Anggaran Pendapatan (RM)"
                      className="rounded-xl border border-line bg-elevated px-3 py-2 font-mono text-xs text-ink focus:border-[#020AFD] focus:outline-none"
                    />
                    <input
                      type="text"
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      placeholder="Nama Pelajar"
                      className="rounded-xl border border-line bg-elevated px-3 py-2 text-xs text-ink focus:border-[#020AFD] focus:outline-none"
                    />
                    <input
                      type="text"
                      value={studentUni}
                      onChange={(e) => setStudentUni(e.target.value)}
                      placeholder="Universiti / Kolej"
                      className="rounded-xl border border-line bg-elevated px-3 py-2 text-xs text-ink focus:border-[#020AFD] focus:outline-none"
                    />
                  </div>

                  <pre className="max-h-[260px] overflow-y-auto whitespace-pre-wrap rounded-2xl border border-line bg-elevated/60 p-4 font-mono text-[11px] leading-relaxed text-ink-secondary">
                    {suratText}
                  </pre>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => copyText("surat", suratText)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-line-strong bg-elevated px-4 py-2.5 text-xs font-bold text-ink hover:border-[#020AFD]/50 cursor-pointer"
                    >
                      {copiedKey === "surat" ? (
                        <Check className="h-3.5 w-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      <span>
                        {copiedKey === "surat"
                          ? lang === "ms"
                            ? "Disalin!"
                            : "Copied!"
                          : lang === "ms"
                            ? "Salin Teks Surat"
                            : "Copy Letter Text"}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={printSuratPdf}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#020AFD] px-4 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-[#020AFD]/90 dark:bg-[#4F6BFF] dark:hover:bg-[#5E77FF] cursor-pointer"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      <span>
                        {lang === "ms" ? "Cetak / Simpan PDF" : "Print / Save PDF"}
                      </span>
                    </button>
                  </div>
                </div>
              )}

              {activeTemplate === "li_email" && (
                <div className="mt-4 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      {(["initial", "followup", "accept"] as EmailPresetId[]).map(
                        (id) => (
                          <button
                            key={id}
                            type="button"
                            onClick={() => {
                              playUiSound("switch");
                              setEmailPreset(id);
                            }}
                            className={`rounded-full border px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                              emailPreset === id
                                ? "border-[#020AFD] bg-[#020AFD] text-white dark:border-[#4F6BFF] dark:bg-[#4F6BFF]"
                                : "border-line bg-elevated text-ink-secondary hover:text-ink"
                            }`}
                          >
                            {lang === "ms"
                              ? EMAIL_TEMPLATES[id].labelMs
                              : EMAIL_TEMPLATES[id].labelEn}
                          </button>
                        )
                      )}
                    </div>

                    <div className="inline-flex rounded-full border border-line bg-elevated p-0.5 text-[11px] font-bold">
                      <button
                        type="button"
                        onClick={() => setEmailLang("en")}
                        className={`rounded-full px-2.5 py-0.5 cursor-pointer ${
                          emailLang === "en"
                            ? "bg-[#0B0E08] text-white dark:bg-white dark:text-[#0B0E08]"
                            : "text-ink-muted"
                        }`}
                      >
                        EN
                      </button>
                      <button
                        type="button"
                        onClick={() => setEmailLang("ms")}
                        className={`rounded-full px-2.5 py-0.5 cursor-pointer ${
                          emailLang === "ms"
                            ? "bg-[#0B0E08] text-white dark:bg-white dark:text-[#0B0E08]"
                            : "text-ink-muted"
                        }`}
                      >
                        BM
                      </button>
                    </div>
                  </div>

                  <pre className="max-h-[300px] overflow-y-auto whitespace-pre-wrap rounded-2xl border border-line bg-elevated/60 p-4 font-mono text-[11px] leading-relaxed text-ink-secondary">
                    {activeEmailFull}
                  </pre>

                  <button
                    type="button"
                    onClick={() => copyText("email", activeEmailFull)}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#020AFD] px-4 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-[#020AFD]/90 dark:bg-[#4F6BFF] dark:hover:bg-[#5E77FF] cursor-pointer"
                  >
                    {copiedKey === "email" ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    <span>
                      {copiedKey === "email"
                        ? lang === "ms"
                          ? "Emel Disalin!"
                          : "Email Copied!"
                        : lang === "ms"
                          ? "Salin Templat Emel"
                          : "Copy Email Template"}
                    </span>
                  </button>
                </div>
              )}

              {activeTemplate === "intern_rights" && (
                <div className="mt-4 space-y-4 text-xs leading-relaxed text-ink-secondary">
                  <div className="rounded-2xl border border-line bg-elevated/55 p-4">
                    <h3 className="font-bold text-ink">
                      {lang === "ms"
                        ? "1. Penanda Aras Elaun LI di Malaysia"
                        : "1. Malaysia Internship Allowance Benchmarks"}
                    </h3>
                    <ul className="mt-2 space-y-1.5">
                      <li>
                        <strong>Kementerian / Agensi Kerajaan:</strong> RM900/bulan (kadar rasmi bagi pelajar IPTA/IPTS yang layak).
                      </li>
                      <li>
                        <strong>SME / Syarikat Tempatan:</strong> RM600 hingga RM1,000/bulan bergantung kepada lokasi dan bidang.
                      </li>
                      <li>
                        <strong>MNC / GLC / Tech / Big 4:</strong> RM1,200 hingga RM2,400/bulan.
                      </li>
                    </ul>
                  </div>

                  <div className="rounded-2xl border border-line bg-elevated/55 p-4">
                    <h3 className="font-bold text-ink">
                      {lang === "ms"
                        ? "2. Perlindungan PERKESO (SOCSO) & Insurans"
                        : "2. SOCSO (PERKESO) & Student Insurance"}
                    </h3>
                    <p className="mt-1.5">
                      {lang === "ms"
                        ? "Pelatih LI yang menerima elaun tidak semestinya dicarum KWSP tetapi kebanyakan universiti mewajibkan perlindungan insurans pelajar (Takaful/Insurans Berkelompok HEP). Semak sama ada majikan menyediakan perlindungan kemalangan kerja sebelum melapor diri."
                        : "University LI interns are generally exempt from mandatory EPF though universities cover students under group student insurance. Confirm workplace injury coverage with HR and keep your university indemnity letter ready before day one."}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-amber-500/35 bg-amber-500/10 p-4 text-amber-900 dark:text-amber-200">
                    <div className="flex items-center gap-1.5 font-bold">
                      <ShieldAlert className="h-4 w-4 shrink-0" />
                      <span>
                        {lang === "ms"
                          ? "3. Tanda Amaran Surat Tawaran (Red Flags)"
                          : "3. Offer Letter Red Flags to Watch Out For"}
                      </span>
                    </div>
                    <ul className="mt-2 space-y-1">
                      <li>
                        {lang === "ms"
                          ? "Tiada surat tawaran bertulis yang menyatakan elaun, tempoh tarikh dan waktu kerja."
                          : "No written offer letter specifying exact allowance, start/end dates and working hours."}
                      </li>
                      <li>
                        {lang === "ms"
                          ? "Klausa penalti wang yang tidak munasabah jika tamat awal atas sebab akademik atau kesihatan."
                          : "Unreasonable financial penalty clauses for early withdrawal due to academic or health reasons."}
                      </li>
                      <li>
                        {lang === "ms"
                          ? "Diminta membayar yuran latihan atau membeli stok syarikat sendiri."
                          : "Being asked to pay upfront training fees or buy company products out of pocket."}
                      </li>
                    </ul>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {feedbackOpen && (
        <ReportBenefitModal
          benefit={null}
          sourceRoute="/career"
          initialMode="FEEDBACK"
          lang={lang}
          onClose={() => setFeedbackOpen(false)}
        />
      )}

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-line bg-surface/80 backdrop-blur-xs">
        <div className="mx-auto flex w-full max-w-[1280px] flex-wrap items-center justify-between gap-2 px-4 py-3 text-[11px] text-ink-muted sm:px-6">
          <span className="font-semibold text-ink-secondary">SiswaMY</span>
          <div className="flex items-center gap-2.5">
            <Link href="/benefits" className="hover:text-ink">
              {lang === "ms" ? "Bantuan" : "Benefits"}
            </Link>
            <span aria-hidden="true" className="h-1 w-1 rounded-full bg-ink-muted/50" />
            <Link href="/certs" className="hover:text-ink">
              {lang === "ms" ? "Sijil" : "Certs"}
            </Link>
            <span aria-hidden="true" className="h-1 w-1 rounded-full bg-ink-muted/50" />
            <Link href="/tools" className="hover:text-ink">
              {lang === "ms" ? "Kalkulator" : "Tools"}
            </Link>
            <span aria-hidden="true" className="h-1 w-1 rounded-full bg-ink-muted/50" />
            <Link href="/compete" className="hover:text-ink">
              {lang === "ms" ? "Pertandingan" : "Compete"}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
