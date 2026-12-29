import type {
  BenefitStatus,
  EducationLevel,
  InstitutionType,
  MatchedBenefit,
  ProviderType,
} from "@/lib/benefits/types";

export const PROVIDER_TYPE_LABELS: Record<
  ProviderType,
  { en: string; ms: string }
> = {
  FEDERAL: { en: "Federal", ms: "Persekutuan" },
  STATE: { en: "State", ms: "Negeri" },
  ZAKAT: { en: "Zakat", ms: "Zakat" },
  CORPORATE: { en: "Corporate", ms: "Korporat" },
  UNIVERSITY: { en: "University", ms: "Universiti" },
};

export const STATUS_LABELS: Record<BenefitStatus, { en: string; ms: string }> = {
  ACTIVE: { en: "Open & Verified", ms: "Aktif & Disahkan" },
  UPCOMING: { en: "Upcoming (Verified)", ms: "Akan Dibuka (Disahkan)" },
  EXPIRED: { en: "Cycle Closed", ms: "Permohonan Ditutup" },
  PAUSED: { en: "Paused", ms: "Ditangguhkan" },
};

export const EDUCATION_LEVEL_LABELS: Record<
  EducationLevel,
  { en: string; ms: string }
> = {
  FORM_6: { en: "Form 6 / STPM", ms: "Tingkatan 6 / STPM" },
  MATRICULATION: { en: "Matriculation", ms: "Matrikulasi" },
  FOUNDATION: { en: "Foundation / Asasi", ms: "Asasi" },
  TVET_CERT: { en: "TVET / Certificate", ms: "TVET / Sijil" },
  DIPLOMA: { en: "Diploma", ms: "Diploma" },
  DEGREE: { en: "Bachelor's Degree", ms: "Ijazah Sarjana Muda" },
  MASTERS: { en: "Master's", ms: "Sarjana" },
  PHD: { en: "PhD", ms: "Doktor Falsafah (PhD)" },
};

export const INSTITUTION_TYPE_LABELS: Record<
  InstitutionType,
  { en: string; ms: string }
> = {
  IPTA: { en: "IPTA (Public Univ)", ms: "IPTA (Univ Awam)" },
  IPTS: { en: "IPTS (Private Univ)", ms: "IPTS (Univ Swasta)" },
  POLYTECHNIC: { en: "Polytechnic", ms: "Politeknik" },
  COMMUNITY_COLLEGE: { en: "Community College", ms: "Kolej Komuniti" },
  MATRIC_IPG: { en: "Matriculation / IPG", ms: "Matrikulasi / IPG" },
  PUBLIC_TVET: { en: "Public TVET (ILP/IKBN)", ms: "TVET Awam (ILP/IKBN)" },
  GOV_SCHOOL: { en: "Government School", ms: "Sekolah Kerajaan" },
  OVERSEAS: { en: "Overseas University", ms: "Universiti Luar Negara" },
};

const HIGHLIGHT_MS_REPLACEMENTS: Array<[RegExp, string]> = [
  [/\bUp to\b/gi, "Sehingga"],
  [/\bTuition\b/gi, "Yuran Pengajian"],
  [/\bMonthly Allowance\b/gi, "Elaun Bulanan"],
  [/\bLiving Allowance\b/gi, "Elaun Sara Hidup"],
  [/\bInternship Allowance\b/gi, "Elaun Latihan Industri"],
  [/\bAllowance\b/gi, "Elaun"],
  [/\bConvertible Loan\b/gi, "Pinjaman Boleh Ubah"],
  [/\bConvertible\b/gi, "Boleh Ubah"],
  [/\bStudy Loan\b/gi, "Pinjaman Pengajian"],
  [/\bLoan\b/gi, "Pinjaman"],
  [/\bWaiver\b/gi, "Pengecualian"],
  [/\bDiscount\b/gi, "Diskaun"],
  [/\bOff\b/gi, "Diskaun"],
  [/\bFree\b/gi, "Percuma"],
  [/\bSponsored\b/gi, "Tajaan Penuh"],
  [/\bFlight Voucher\b/gi, "Baucar Penerbangan"],
  [/\bVoucher\b/gi, "Baucar"],
  [/\bOne-off\b/gi, "Sekali Bayar"],
  [/\bCash Aid\b/gi, "Bantuan Tunai"],
  [/\bStudy Aid\b/gi, "Bantuan Pengajian"],
  [/\bGrant\b/gi, "Geran"],
  [/\bScholarship\b/gi, "Biasiswa"],
  [/\bUnlimited\b/gi, "Tanpa Had"],
  [/\bDev Tools\b/gi, "Alat Pembangun"],
  [/\bRights\b/gi, "Hak Pelajar"],
  [/\bMin Paid\b/gi, "Minimum Berbayar"],
  [/\/yr\b/gi, "/thn"],
  [/\/mo\b/gi, "/bln"],
  [/\/sem\b/gi, "/sem"],
];

const DOC_MS_REPLACEMENTS: Array<[RegExp, string]> = [
  [/\bOffer [Ll]etter\b/g, "Surat Tawaran"],
  [/\bStudent ID\b/gi, "Kad Pelajar"],
  [/\bUniversity confirmation letter\b/gi, "Surat pengesahan universiti"],
  [/\bConfirmation letter\b/gi, "Surat pengesahan"],
  [/\bBank statement\b/gi, "Penyata bank"],
  [/\bBank account\b/gi, "Akaun bank"],
  [/\bPayslip\b/gi, "Slip gaji"],
  [/\bIncome statement\b/gi, "Penyata pendapatan"],
  [/\bHousehold income\b/gi, "Pendapatan isi rumah"],
  [/\bParents'? IC\b/gi, "Salinan MyKad ibu bapa"],
  [/\bBirth certificate\b/gi, "Sijil lahir"],
  [/\bAcademic transcript\b/gi, "Transkrip akademik"],
  [/\bResult slip\b/gi, "Slip keputusan"],
  [/\bActive \.edu\.my email\b/gi, "Emel .edu.my aktif"],
  [/\bOKU Card\b/gi, "Kad OKU"],
];

export function getProviderTypeLabel(
  type: ProviderType,
  lang: "en" | "ms"
): string {
  return PROVIDER_TYPE_LABELS[type]?.[lang] ?? type;
}

export function getStatusLabel(status: BenefitStatus, lang: "en" | "ms"): string {
  return STATUS_LABELS[status]?.[lang] ?? status;
}

export function getEducationLabel(
  level: EducationLevel,
  lang: "en" | "ms"
): string {
  return EDUCATION_LEVEL_LABELS[level]?.[lang] ?? level;
}

export function getInstitutionLabel(
  type: InstitutionType,
  lang: "en" | "ms"
): string {
  return INSTITUTION_TYPE_LABELS[type]?.[lang] ?? type;
}

export function getDeadlineTypeLabel(type: string, lang: "en" | "ms"): string {
  const key = type.trim().toUpperCase();
  const map: Record<string, { en: string; ms: string }> = {
    ALWAYS_OPEN: { en: "Always Open", ms: "Sentiasa Dibuka" },
    ROLLING: { en: "Open Year-Round", ms: "Dibuka Sepanjang Tahun" },
    FIXED_DATE: { en: "Fixed Date", ms: "Tarikh Tetap" },
    FIXED: { en: "Fixed Window", ms: "Tempoh Tetap" },
    FIXED_WINDOW: { en: "Fixed Window", ms: "Tempoh Tetap" },
    ANNUAL: { en: "Annual Cycle", ms: "Kitaran Tahunan" },
    RECURRING_ANNUAL: { en: "Annual Cycle", ms: "Kitaran Tahunan" },
    RECURRING_SEMESTER: { en: "Every Semester", ms: "Setiap Semester" },
    RECURRING_MONTHLY: { en: "Monthly Cycle", ms: "Kitaran Bulanan" },
    SEASONAL: { en: "Seasonal Intake", ms: "Pengambilan Bermusim" },
    INTAKE_BASED: { en: "By University Intake", ms: "Ikut Kemasukan Universiti" },
    ANNOUNCED: { en: "Announced Periodically", ms: "Diumumkan Secara Berkala" },
    QUARTERLY_QUOTA: { en: "Quarterly Quota", ms: "Kuota Suku Tahunan" },
    WAITLIST_ROLLING: { en: "Rolling Waitlist", ms: "Senarai Menunggu Berkala" },
  };
  if (map[key]) return map[key][lang];
  return key
    .split("_")
    .map((w) => w.charAt(0) + w.slice(1).toLowerCase())
    .join(" ");
}

export function localizeHighlightText(text: string, lang: "en" | "ms"): string {
  if (lang === "en") return text;
  let out = text;
  for (const [pattern, replacement] of HIGHLIGHT_MS_REPLACEMENTS) {
    out = out.replace(pattern, replacement);
  }
  return out;
}

export function localizeValueHighlight(
  benefit: Pick<MatchedBenefit, "value_highlight" | "value_highlight_ms">,
  lang: "en" | "ms"
): string {
  if (lang === "ms" && benefit.value_highlight_ms?.trim()) {
    return benefit.value_highlight_ms;
  }
  return localizeHighlightText(benefit.value_highlight, lang);
}

const VERIFICATION_METHOD_LABELS: Record<string, { en: string; ms: string }> = {
  OFFER_LETTER: { en: "Offer Letter", ms: "Surat Tawaran" },
  STUDENT_CARD: { en: "Student Card", ms: "Kad Pelajar" },
  MYKAD: { en: "MyKad", ms: "MyKad" },
  EDU_EMAIL: { en: ".edu.my Email", ms: "Emel .edu.my" },
  PHONE: { en: "Phone Helpline", ms: "Talian Telefon" },
  MYDIGITAL_ID: { en: "MyDigital ID", ms: "MyDigital ID" },
  SHEERID: { en: "SheerID Student Verification", ms: "Pengesahan Pelajar SheerID" },
  GITHUB_PACK: { en: "GitHub Student Pack", ms: "Pek Pelajar GitHub" },
  FREE_ACCOUNT: { en: "Free Online Account", ms: "Akaun Dalam Talian Percuma" },
  UNIVERSITY_PARTNER: { en: "Partner University", ms: "Universiti Rakan Kongsi" },
};

export function localizeVerificationMethod(
  benefit: Pick<MatchedBenefit, "verification_method" | "verification_method_ms">,
  lang: "en" | "ms"
): string {
  if (lang === "ms" && benefit.verification_method_ms?.trim()) {
    return benefit.verification_method_ms;
  }
  const key = (benefit.verification_method || "").trim().toUpperCase();
  if (VERIFICATION_METHOD_LABELS[key]) {
    return VERIFICATION_METHOD_LABELS[key][lang];
  }
  return benefit.verification_method || (lang === "ms" ? "Portal rasmi" : "Official portal");
}

export function localizeRequiredDocuments(
  benefit: Pick<MatchedBenefit, "required_documents" | "required_documents_ms">,
  lang: "en" | "ms"
): string[] {
  if (lang === "ms") {
    if (benefit.required_documents_ms && benefit.required_documents_ms.length > 0) {
      return benefit.required_documents_ms;
    }
    return (benefit.required_documents ?? []).map((doc) => {
      let out = doc;
      for (const [pattern, replacement] of DOC_MS_REPLACEMENTS) {
        out = out.replace(pattern, replacement);
      }
      return out;
    });
  }
  return benefit.required_documents ?? [];
}