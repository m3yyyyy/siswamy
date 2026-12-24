"use client";

import { useState } from "react";

interface AgencyLogoProps {
  slug: string;
  providerName: string;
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
  const [stage, setStage] = useState<"png" | "svg" | "initials">("png");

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
          setStage((prev) => (prev === "png" ? "svg" : "initials"))
        }
        className="h-full w-full object-contain"
      />
    </span>
  );
}