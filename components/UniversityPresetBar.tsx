"use client";

import { GraduationCap, Share2 } from "lucide-react";
import {
  UNIVERSITY_PRESETS,
  type UniversityPreset,
} from "@/lib/benefits/universityPresets";
import { playUiSound } from "@/lib/ui/sound";

interface UniversityPresetBarProps {
  selectedUniId: string | null;
  onSelectPreset: (preset: UniversityPreset | null) => void;
  onOpenShareCard: () => void;
  lang: "en" | "ms";
}

export default function UniversityPresetBar({
  selectedUniId,
  onSelectPreset,
  onOpenShareCard,
  lang,
}: UniversityPresetBarProps) {
  return (
    <div className="mb-4 flex flex-col gap-2.5 rounded-2xl border border-line bg-surface/80 px-3.5 py-2.5 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <span className="inline-flex shrink-0 items-center gap-1.5 text-[11px] font-semibold text-ink-muted">
          <GraduationCap className="h-3.5 w-3.5 text-[#020AFD] dark:text-[#7E96FF]" />
          <span className="hidden sm:inline">
            {lang === "ms" ? "Kampus Pantas:" : "Quick Presets:"}
          </span>
        </span>

        <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {UNIVERSITY_PRESETS.map((preset) => {
            const active = selectedUniId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  playUiSound("switch");
                  onSelectPreset(active ? null : preset);
                }}
                aria-pressed={active}
                title={`${preset.fullName} (${preset.campusState}, ${preset.institutionType})`}
                className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                  active
                    ? "border-[#020AFD] bg-[#020AFD] text-white shadow-2xs dark:border-[#4F6BFF] dark:bg-[#4F6BFF]"
                    : "border-line bg-elevated/70 text-ink-secondary hover:border-[#020AFD]/45 hover:text-ink dark:hover:border-[#4F6BFF]/55"
                }`}
              >
                {preset.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          playUiSound("tick");
          onOpenShareCard();
        }}
        className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full border border-[#020AFD]/35 bg-[#020AFD]/10 px-3 py-1.5 text-[11px] font-bold text-[#020AFD] transition hover:bg-[#020AFD] hover:text-white dark:border-[#4F6BFF]/45 dark:bg-[#4F6BFF]/16 dark:text-[#A5B8FF] dark:hover:bg-[#4F6BFF] dark:hover:text-white cursor-pointer"
      >
        <Share2 className="h-3.5 w-3.5" />
        <span>{lang === "ms" ? "Kongsi Kad Koridor" : "Share Corridor"}</span>
      </button>
    </div>
  );
}
