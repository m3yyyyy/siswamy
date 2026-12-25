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
  const [state, setState] = useState<{
    slug: string;
    stage: "png" | "svg" | "initials";
  }>({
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
  const [state, setState] = useState<{
    slug: string;
    stage: "png" | "svg" | "none";
    isWide: boolean;
  }>({
    slug,
    stage: "png",
    isWide: false,
  });

  const stage = state.slug === slug ? state.stage : "png";
  const isWide = state.slug === slug ? state.isWide : false;
  if (stage === "none") return null;

  const ext = stage === "png" ? "png" : "svg";
  const invertInDark = /github/i.test(slug);

  const boxPosition = isWide
    ? "bottom-1.5 right-2 h-22 w-38 sm:bottom-2 sm:right-2.5 sm:h-24 sm:w-42"
    : "-bottom-4 -right-4 h-32 w-32 sm:h-36 sm:w-36";

  const maskGradient = isWide
    ? "radial-gradient(ellipse at 68% 64%, rgba(0,0,0,1) 52%, rgba(0,0,0,0.68) 78%, rgba(0,0,0,0) 100%)"
    : "radial-gradient(circle at 72% 72%, rgba(0,0,0,1) 46%, rgba(0,0,0,0.58) 74%, rgba(0,0,0,0) 100%)";

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute z-0 select-none ${boxPosition} ${className}`}
      style={{
        maskImage: maskGradient,
        WebkitMaskImage: maskGradient,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/logos/${slug}.${ext}`}
        alt=""
        width={168}
        height={144}
        loading="lazy"
        onLoad={(e) => {
          const { naturalWidth, naturalHeight } = e.currentTarget;
          if (naturalHeight > 0) {
            const wide = naturalWidth / naturalHeight > 1.35;
            if (wide !== isWide || state.slug !== slug) {
              setState({ slug, stage, isWide: wide });
            }
          }
        }}
        onError={() =>
          setState({
            slug,
            stage: stage === "png" ? "svg" : "none",
            isWide: false,
          })
        }
        className={`h-full w-full object-contain ${
          isWide ? "object-right-bottom" : "object-center"
        } opacity-[0.18] blur-[0.8px] saturate-115 transition-all duration-300 ease-out group-hover:scale-[1.07] group-hover:opacity-[0.26] group-hover:blur-[0.3px] dark:opacity-[0.26] dark:blur-[1px] dark:saturate-130 dark:group-hover:opacity-[0.36] dark:group-hover:blur-[0.4px] ${
          invertInDark ? "dark:invert dark:brightness-125 dark:opacity-[0.28]" : ""
        }`}
      />
    </div>
  );
}
