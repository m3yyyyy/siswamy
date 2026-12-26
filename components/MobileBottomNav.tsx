"use client";

import { motion } from "motion/react";
import { Bookmark, Compass, MapPin, Route } from "lucide-react";

export type MobileNavTab = "explore" | "map" | "roadmap" | "saved";

interface MobileBottomNavProps {
  activeTab: MobileNavTab;
  onChangeTab: (tab: MobileNavTab) => void;
  savedCount: number;
  lang: "en" | "ms";
}

export default function MobileBottomNav({
  activeTab,
  onChangeTab,
  savedCount,
  lang,
}: MobileBottomNavProps) {
  const items: Array<{
    id: MobileNavTab;
    label: string;
    icon: typeof Compass;
    badge?: number;
  }> = [
    { id: "explore", label: lang === "ms" ? "Teroka" : "Explore", icon: Compass },
    { id: "map", label: lang === "ms" ? "Peta" : "Map", icon: MapPin },
    { id: "roadmap", label: lang === "ms" ? "Pelan" : "Roadmap", icon: Route },
    {
      id: "saved",
      label: lang === "ms" ? "Simpan" : "Saved",
      icon: Bookmark,
      badge: savedCount,
    },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-40 bg-linear-to-t from-canvas via-canvas/95 to-transparent px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-4 md:hidden"
    >
      <div className="glass-panel mx-auto grid max-w-md grid-cols-4 rounded-2xl p-1.5 shadow-xl">
        {items.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChangeTab(item.id)}
              className={`relative flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[11px] font-medium transition cursor-pointer ${
                active ? "text-[#020AFD] dark:text-[#7E96FF]" : "text-ink-muted"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="siswamy-mobile-nav-pill"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-xl bg-[#020AFD]/10 ring-1 ring-[#020AFD]/25 dark:bg-[#4F6BFF]/20 dark:ring-[#4F6BFF]/35"
                />
              )}
              <span className="relative flex items-center justify-center">
                <Icon className="h-4 w-4" />
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#020AFD] px-1 font-mono text-[10px] font-bold text-white dark:bg-[#4F6BFF]">
                    {item.badge}
                  </span>
                )}
              </span>
              <span className="relative">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}