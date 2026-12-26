"use client";

import { useEffect } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { playUiSound, useSoundEnabled } from "@/lib/ui/sound";

interface SoundToggleProps {
  lang: "en" | "ms";
}

export default function SoundToggle({ lang }: SoundToggleProps) {
  const { enabled, toggleSound } = useSoundEnabled();

  useEffect(() => {
    function handleGlobalClick(e: MouseEvent) {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const interactive = target.closest(
        'button, [role="button"], [role="tab"]'
      ) as HTMLElement | null;
      if (!interactive) return;
      if (interactive.dataset.noAutoTick === "true") return;
      if (
        interactive instanceof HTMLButtonElement &&
        interactive.disabled
      ) {
        return;
      }
      playUiSound("tick", { auto: true });
    }

    window.addEventListener("click", handleGlobalClick, false);
    return () => window.removeEventListener("click", handleGlobalClick, false);
  }, []);

  const label = enabled
    ? lang === "ms"
      ? "Matikan bunyi klik UI"
      : "Mute UI click sounds"
    : lang === "ms"
      ? "Aktifkan bunyi klik UI"
      : "Enable UI click sounds";

  return (
    <button
      type="button"
      data-no-auto-tick="true"
      onClick={toggleSound}
      aria-pressed={enabled}
      aria-label={label}
      title={label}
      className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border bg-surface shadow-2xs transition cursor-pointer ${
        enabled
          ? "border-line text-ink-secondary hover:border-line-strong hover:text-ink"
          : "border-line/70 text-ink-muted hover:border-line-strong hover:text-ink"
      }`}
    >
      {enabled ? (
        <Volume2 className="h-3.5 w-3.5" />
      ) : (
        <VolumeX className="h-3.5 w-3.5 opacity-70" />
      )}
    </button>
  );
}
