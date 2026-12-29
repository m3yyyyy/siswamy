import type { BenefitDeadline } from "@/lib/benefits/types";

export interface SavedPlanBenefit {
  slug: string;
  title_en: string;
  title_ms: string;
  category: string;
  provider_name: string;
  required_documents: string[];
  required_documents_ms: string[];
  deadlines: BenefitDeadline[];
  official_url: string;
}

export interface SavedPlanCompetition {
  slug: string;
  title: string;
  subtitle: string;
  deadlineLabel: string;
  closeDateIso: string | null;
  typicalMonths: number[];
  officialUrl: string;
}

export interface IcsEventItem {
  uid: string;
  title: string;
  description: string;
  url: string;
  dateYmd: string;
}

function escapeIcsText(raw: string): string {
  return raw
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

function isoToYmd(iso: string): string | null {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) return `${m[1]}${m[2]}${m[3]}`;
  const parsed = Date.parse(iso);
  if (Number.isNaN(parsed)) return null;
  const d = new Date(parsed);
  const y = d.getFullYear();
  const mo = String(d.getMonth() + 1).padStart(2, "0");
  const da = String(d.getDate()).padStart(2, "0");
  return `${y}${mo}${da}`;
}

function nextMonthFirstYmd(months: number[]): string | null {
  if (!months.length) return null;
  const now = new Date();
  const curMonth = now.getMonth() + 1;
  const curYear = now.getFullYear();
  const sorted = [...months].filter((m) => m >= 1 && m <= 12).sort((a, b) => a - b);
  if (!sorted.length) return null;
  const sameOrLater = sorted.find((m) => m >= curMonth);
  const targetMonth = sameOrLater ?? sorted[0];
  const targetYear = sameOrLater ? curYear : curYear + 1;
  return `${targetYear}${String(targetMonth).padStart(2, "0")}01`;
}

export function resolveNextDeadlineDate(
  closeDateIso: string | null,
  typicalMonths: number[],
  lang: "en" | "ms"
): { dateYmd: string; label: string; isExact: boolean } | null {
  const monthsEn = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];
  const monthsMs = [
    "Jan", "Feb", "Mac", "Apr", "Mei", "Jun",
    "Jul", "Ogo", "Sep", "Okt", "Nov", "Dis",
  ];
  if (closeDateIso) {
    const ymd = isoToYmd(closeDateIso);
    if (ymd) {
      const y = ymd.slice(0, 4);
      const mIdx = Number(ymd.slice(4, 6)) - 1;
      const d = Number(ymd.slice(6, 8));
      const mName = (lang === "ms" ? monthsMs : monthsEn)[mIdx] ?? "";
      return {
        dateYmd: ymd,
        label: `${d} ${mName} ${y}`,
        isExact: true,
      };
    }
  }
  const nextYmd = nextMonthFirstYmd(typicalMonths);
  if (nextYmd) {
    const y = nextYmd.slice(0, 4);
    const mIdx = Number(nextYmd.slice(4, 6)) - 1;
    const mName = (lang === "ms" ? monthsMs : monthsEn)[mIdx] ?? "";
    return {
      dateYmd: nextYmd,
      label: lang === "ms" ? `Sesi ${mName} ${y}` : `Est. ${mName} ${y}`,
      isExact: false,
    };
  }
  return null;
}

export function buildIcsCalendar(events: IcsEventItem[]): string {
  const now = new Date();
  const stamp = [
    now.getUTCFullYear(),
    String(now.getUTCMonth() + 1).padStart(2, "0"),
    String(now.getUTCDate()).padStart(2, "0"),
    "T",
    String(now.getUTCHours()).padStart(2, "0"),
    String(now.getUTCMinutes()).padStart(2, "0"),
    String(now.getUTCSeconds()).padStart(2, "0"),
    "Z",
  ].join("");

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//SiswaMY//Saved Plan Calendar//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-CALNAME:SiswaMY Deadlines",
  ];

  for (const ev of events) {
    const y = Number(ev.dateYmd.slice(0, 4));
    const m = Number(ev.dateYmd.slice(4, 6)) - 1;
    const d = Number(ev.dateYmd.slice(6, 8));
    const endDate = new Date(Date.UTC(y, m, d + 1));
    const endYmd = [
      endDate.getUTCFullYear(),
      String(endDate.getUTCMonth() + 1).padStart(2, "0"),
      String(endDate.getUTCDate()).padStart(2, "0"),
    ].join("");

    lines.push(
      "BEGIN:VEVENT",
      `UID:${escapeIcsText(ev.uid)}@siswamy.vercel.app`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${ev.dateYmd}`,
      `DTEND;VALUE=DATE:${endYmd}`,
      `SUMMARY:${escapeIcsText(ev.title)}`,
      `DESCRIPTION:${escapeIcsText(ev.description)}`,
      `URL:${ev.url}`,
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      `DESCRIPTION:${escapeIcsText(ev.title)}`,
      "TRIGGER:-P3D",
      "END:VALARM",
      "END:VEVENT"
    );
  }

  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}

export function downloadIcsFile(filename: string, icsContent: string) {
  const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
