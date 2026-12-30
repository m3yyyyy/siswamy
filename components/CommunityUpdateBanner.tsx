"use client";

import { ArrowRight, Sparkles } from "lucide-react";
import type { UpdateSourceRoute } from "@/lib/ui/portalVisit";
import { playUiSound } from "@/lib/ui/sound";

interface CommunityUpdateBannerProps {
  route: UpdateSourceRoute;
  lang: "en" | "ms";
  compact?: boolean;
  onOpenModal: (mode: "OUTDATED" | "MISSING" | "FEEDBACK") => void;
}

const COPY_BY_ROUTE: Record<
  UpdateSourceRoute,
  { titleEn: string; titleMs: string; defaultMode: "OUTDATED" | "MISSING" | "FEEDBACK" }
> = {
  "/benefits": {
    titleEn: "Spot outdated info or a missing grant / Zakat scheme?",
    titleMs: "Jumpa info lapuk atau bantuan / zakat yang belum ada?",
    defaultMode: "MISSING",
  },
  "/certs": {
    titleEn: "Spot an expired voucher or a missing student certification?",
    titleMs: "Jumpa baucar tamat tempoh atau sijil pelajar yang belum ada?",
    defaultMode: "MISSING",
  },
  "/compete": {
    titleEn: "Spot outdated info or a missing competition?",
    titleMs: "Jumpa info lapuk atau pertandingan yang belum ada?",
    defaultMode: "MISSING",
  },
  "/career": {
    titleEn: "Spot an outdated internship allowance or missing LI track?",
    titleMs: "Jumpa elaun LI lapuk atau trek latihan industri belum tersenarai?",
    defaultMode: "MISSING",
  },
  "/tools": {
    titleEn: "Notice a PTPTN 2026 or DOSM threshold change?",
    titleMs: "Perasan perubahan syarat PTPTN 2026 atau ambang DOSM?",
    defaultMode: "FEEDBACK",
  },
};

export default function CommunityUpdateBanner({
  route,
  lang,
  compact = false,
  onOpenModal,
}: CommunityUpdateBannerProps) {
  const copy = COPY_BY_ROUTE[route];

  if (compact) {
    return (
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-line-strong/80 bg-surface/65 px-4 py-3">
        <div className="flex items-center gap-2.5 text-xs text-ink-secondary">
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#020AFD] dark:text-[#7E96FF]" />
          <span>{lang === "ms" ? copy.titleMs : copy.titleEn}</span>
        </div>
        <button
          type="button"
          onClick={() => {
            playUiSound("tick");
            onOpenModal(copy.defaultMode);
          }}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#020AFD] transition hover:underline dark:text-[#7E96FF] cursor-pointer"
        >
          <span>{lang === "ms" ? "Lapor kemas kini" : "Flag an update"}</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }

  return (
    <div className="mt-6 flex flex-col justify-between gap-4 rounded-2xl border border-dashed border-line-strong/80 bg-surface/70 px-5 py-4 transition hover:border-[#020AFD]/45 dark:hover:border-[#4F6BFF]/50 sm:flex-row sm:items-center">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#020AFD]/25 bg-[#020AFD]/10 text-[#020AFD] dark:border-[#4F6BFF]/35 dark:bg-[#4F6BFF]/16 dark:text-[#7E96FF]">
          <Sparkles className="h-4 w-4" />
        </span>
        <div>
          <p className="text-xs font-bold text-ink sm:text-sm">
            {lang === "ms" ? copy.titleMs : copy.titleEn}
          </p>
          <p className="mt-0.5 text-[11px] text-ink-muted sm:text-xs">
            {lang === "ms"
              ? "Bantu kekalkan SiswaMY tepat dalam 10 saat."
              : "Help keep SiswaMY accurate in 10 seconds."}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          playUiSound("tick");
          onOpenModal(copy.defaultMode);
        }}
        className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-line-strong bg-elevated/80 px-4 py-2 text-xs font-semibold text-ink shadow-2xs transition hover:border-[#020AFD]/60 hover:text-[#020AFD] dark:hover:border-[#4F6BFF]/60 dark:hover:text-[#A5B8FF] cursor-pointer"
      >
        <span>{lang === "ms" ? "Hantar kemas kini" : "Submit update"}</span>
        <ArrowRight className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
