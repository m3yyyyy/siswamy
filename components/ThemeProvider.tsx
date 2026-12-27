"use client";

import type { MouseEvent } from "react";
import { useEffect, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { Monitor, Moon, Sun } from "lucide-react";

export type ThemePreference = "light" | "dark" | "system";

const STORAGE_KEY = "siswamy_theme_v2";
const listeners = new Set<() => void>();

type ViewTransitionDocument = Document & {
  startViewTransition?: (updateCallback: () => void) => {
    ready: Promise<void>;
  };
};

function emitChange() {
  listeners.forEach((listener) => listener());
}

function readStoredTheme(): ThemePreference {
  if (typeof window === "undefined") return "light";
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === "light" || raw === "dark" || raw === "system") return raw;
  } catch {
    // Ignore storage errors
  }
  return "light";
}

function resolveIsDark(pref: ThemePreference): boolean {
  const prefersDark =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;
  return pref === "dark" || (pref === "system" && prefersDark);
}

function applyThemeToDom(pref: ThemePreference) {
  if (typeof document === "undefined") return;
  const isDark = resolveIsDark(pref);
  document.documentElement.classList.toggle("dark", isDark);
  document.documentElement.dataset.theme = isDark ? "dark" : "light";
}

export function setThemePreference(next: ThemePreference) {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  }
  applyThemeToDom(next);
  emitChange();
}

export function setThemeWithRipple(
  next: ThemePreference,
  event?: MouseEvent<HTMLButtonElement>
) {
  if (typeof window === "undefined" || typeof document === "undefined") {
    setThemePreference(next);
    return;
  }

  const doc = document as ViewTransitionDocument;
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  const currentlyDark = document.documentElement.classList.contains("dark");
  const nextDark = resolveIsDark(next);

  // If browser lacks View Transitions, reduced motion is on, or resolved theme won't visually flip
  if (!doc.startViewTransition || reducedMotion || currentlyDark === nextDark) {
    setThemePreference(next);
    return;
  }

  let x = window.innerWidth / 2;
  let y = 24;
  if (event) {
    const rect = event.currentTarget.getBoundingClientRect();
    x = event.clientX || rect.left + rect.width / 2;
    y = event.clientY || rect.top + rect.height / 2;
  }

  const endRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  );

  const transition = doc.startViewTransition(() => {
    flushSync(() => {
      setThemePreference(next);
    });
  });

  transition.ready
    .then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${endRadius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 460,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          pseudoElement: "::view-transition-new(root)",
        }
      );
    })
    .catch(() => {
      // Fallback safely if transition is aborted
    });
}

function subscribe(callback: () => void) {
  listeners.add(callback);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      applyThemeToDom(readStoredTheme());
      callback();
    }
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", onStorage);
  }
  return () => {
    listeners.delete(callback);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", onStorage);
    }
  };
}

export function useTheme() {
  const theme = useSyncExternalStore<ThemePreference>(
    subscribe,
    readStoredTheme,
    () => "light"
  );
  return { theme, setTheme: setThemePreference };
}

export function ThemeSync() {
  const { theme } = useTheme();

  useEffect(() => {
    applyThemeToDom(theme);
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const handleMediaChange = () => {
      if (readStoredTheme() === "system") {
        applyThemeToDom("system");
      }
    };
    mq.addEventListener("change", handleMediaChange);
    return () => mq.removeEventListener("change", handleMediaChange);
  }, [theme]);

  return null;
}

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const { theme } = useTheme();

  const options: Array<{
    id: ThemePreference;
    label: string;
    icon: typeof Sun;
  }> = [
    { id: "light", label: "Light", icon: Sun },
    { id: "system", label: "Auto", icon: Monitor },
    { id: "dark", label: "Dark", icon: Moon },
  ];

  return (
    <div
      role="group"
      aria-label="Theme mode"
      className="inline-flex items-center rounded-full border border-line bg-elevated/80 p-0.5 shadow-xs"
    >
      {options.map((opt) => {
        const Icon = opt.icon;
        const active = theme === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={(e) => setThemeWithRipple(opt.id, e)}
            title={`${opt.label} mode`}
            aria-pressed={active}
            className={`inline-flex items-center gap-1 rounded-full transition-all cursor-pointer ${
              compact ? "px-2 py-1.5" : "px-2.5 py-1 text-xs font-medium"
            } ${
              active
                ? "bg-surface text-ink shadow-xs ring-1 ring-line"
                : "text-ink-muted hover:text-ink"
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            {!compact && <span className="hidden sm:inline">{opt.label}</span>}
          </button>
        );
      })}
    </div>
  );
}
