"use client";

import { useState } from "react";

interface AgencyLogoProps {
  slug: string;
  providerName: string;
}

interface AgencyLogoWatermarkProps {
  slug: string;
  providerName?: string;
  className?: string;
}

function getInitials(name: string): string {
  const paren = name.match(/\(([^)]{2,6})\)/);
  if (paren) return paren[1].toUpperCase();
  const words = name.replace(/[^a-zA-Z0-9\s]/g, "").trim().split(/\s+/);
  if (words.length === 1) return words[0].slice(0, 3).toUpperCase();
  return words
    .slice(0, 3)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

export default function AgencyLogo({ slug, providerName }: AgencyLogoProps) {
  const [state, setState] = useState<{ slug: string; stage: "png" | "svg" | "initials" }>({
    slug,
    stage: "png",
  });

  const stage = state.slug === slug ? state.stage : "png";

  if (stage === "initials") {
    return (
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line bg-elevated font-mono text-[10px] font-bold tracking-tight text-ink">
        {getInitials(providerName)}
      </span>
    );
  }

  const ext = stage === "png" ? "png" : "svg";

  return (
    <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-line bg-white p-1 shadow-2xs">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/logos/${slug}.${ext}`}
        alt={providerName}
        width={28}
        height={28}
        loading="lazy"
        onError={() =>
          setState({
            slug,
            stage: stage === "png" ? "svg" : "initials",
          })
        }
        className="h-full w-full object-contain"
      />
    </span>
  );
}

export function AgencyLogoWatermark({
  slug,
  className = "",
}: AgencyLogoWatermarkProps) {
  const [state, setState] = useState<{ slug: string; stage: "png" | "svg" | "none" }>({
    slug,
    stage: "png",
  });

  const stage = state.slug === slug ? state.stage : "png";
  if (stage === "none") return null;

  const ext = stage === "png" ? "png" : "svg";

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute -bottom-5 -right-5 z-0 h-32 w-32 select-none sm:h-36 sm:w-36 ${className}`}
      style={{
        maskImage:
          "radial-gradient(circle at 74% 74%, rgba(0,0,0,1) 42%, rgba(0,0,0,0.55) 72%, rgba(0,0,0,0) 100%)",
        WebkitMaskImage:
          "radial-gradient(circle at 74% 74%, rgba(0,0,0,1) 42%, rgba(0,0,0,0.55) 72%, rgba(0,0,0,0) 100%)",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/logos/${slug}.${ext}`}
        alt=""
        width={144}
        height={144}
        loading="lazy"
        onError={() =>
          setState({
            slug,
            stage: stage === "png" ? "svg" : "none",
          })
        }
        className="h-full w-full object-contain opacity-[0.17] blur-[1px] saturate-110 transition-all duration-300 ease-out group-hover:scale-[1.08] group-hover:opacity-[0.25] group-hover:blur-[0.4px] dark:opacity-[0.25] dark:blur-[1.3px] dark:saturate-125 dark:group-hover:opacity-[0.35] dark:group-hover:blur-[0.6px]"
      />
    </div>
  );
}
