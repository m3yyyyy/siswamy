"use client";

import Link from "next/link";
import { playUiSound } from "@/lib/ui/sound";

export type WorkspaceTab = "home" | "benefits" | "certs" | "tools" | "compete" | "career";

interface WorkspaceNavSwitcherProps {
  active: WorkspaceTab;
  lang: "en" | "ms";
}

const ITEMS: Array<{
  id: Exclude<WorkspaceTab, "home">;
  href: string;
  en: string;
  ms: string;
}> = [
  { id: "benefits", href: "/benefits", en: "Benefits", ms: "Bantuan" },
  { id: "certs", href: "/certs", en: "Certs", ms: "Sijil" },
  { id: "tools", href: "/tools", en: "Tools", ms: "Kalkulator" },
  { id: "compete", href: "/compete", en: "Compete", ms: "Pertandingan" },
  { id: "career", href: "/career", en: "Career", ms: "Kerjaya" },
];

export default function WorkspaceNavSwitcher({
  active,
  lang,
}: WorkspaceNavSwitcherProps) {
  return (
    <nav
      aria-label={lang === "ms" ? "Navigasi utama" : "Primary workspace"}
      className="inline-flex items-center gap-0.5 rounded-full border border-line bg-elevated/80 p-1 shadow-2xs backdrop-blur-md"
    >
      {ITEMS.map((item) => {
        const isActive = active === item.id;
        return (
          <Link
            key={item.id}
            href={item.href}
            onClick={() => playUiSound("tick")}
            aria-current={isActive ? "page" : undefined}
            className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
              isActive
                ? "bg-[#020AFD] text-white shadow-xs dark:bg-[#4F6BFF]"
                : "text-ink-secondary hover:text-ink"
            }`}
          >
            {lang === "ms" ? item.ms : item.en}
          </Link>
        );
      })}
    </nav>
  );
}
