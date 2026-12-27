"use client";

import { useState } from "react";

interface AgencyLogoProps {
  slug: string;
  providerName: string;
  size?: "sm" | "md";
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

export default function AgencyLogo({
  slug,
  providerName,
  size = "md",
}: AgencyLogoProps) {
  const [state, setState] = useState<{
    slug: string;
    stage: "png" | "svg" | "initials";
  }>({
    slug,
    stage: "png",
  });

  const stage = state.slug === slug ? state.stage : "png";
  const boxSize = size === "sm" ? "h-6 w-6 rounded-md" : "h-9 w-9 rounded-full";
  const imgDim = size === "sm" ? 18 : 28;

  if (stage === "initials") {
    return (
      <span
        className={`flex ${boxSize} shrink-0 items-center justify-center border border-line bg-elevated font-mono ${
          size === "sm" ? "text-[8px]" : "text-[10px]"
        } font-bold tracking-tight text-ink`}
      >
        {getInitials(providerName)}
      </span>
    );
  }

  const ext = stage === "png" ? "png" : "svg";

  return (
    <span
      className={`flex ${boxSize} shrink-0 items-center justify-center overflow-hidden border border-line bg-white ${
        size === "sm" ? "p-0.5" : "p-1"
      } shadow-2xs`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/logos/${slug}.${ext}`}
        alt={providerName}
        width={imgDim}
        height={imgDim}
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
    darkFailed: boolean;
  }>({
    slug,
    stage: "png",
    darkFailed: false,
  });

  const isSame = state.slug === slug;
  const stage = isSame ? state.stage : "png";
  const darkFailed = isSame ? state.darkFailed : false;
  if (stage === "none") return null;

  const ext = stage === "png" ? "png" : "svg";
  const hasDarkVariant = /ktm/i.test(slug) && stage === "png" && !darkFailed;
  const invertInDark = /github|freecodecamp|unity|autodesk/i.test(slug);
  const darkInkVector = /micpa|yayasan-peneraju|nida|maidam/i.test(slug);
  const boostDarkNavy = /mysiswa|sara|mykasih|mcmc/i.test(slug);

  const isCustomPositioned = Boolean(className.trim());
  const wrapperClass = isCustomPositioned
    ? className
    : "inset-x-4 top-3 bottom-12 flex items-center justify-center";

  const maskGradient =
    "radial-gradient(ellipse at center, rgba(0,0,0,1) 74%, rgba(0,0,0,0.82) 90%, rgba(0,0,0,0) 100%)";

  const toneClass = darkInkVector
    ? "opacity-[0.17] group-hover:opacity-[0.26] dark:invert dark:hue-rotate-180 dark:brightness-110 dark:opacity-[0.22] dark:group-hover:opacity-[0.32]"
    : invertInDark
      ? "opacity-[0.16] group-hover:opacity-[0.26] dark:invert dark:brightness-125 dark:opacity-[0.20] dark:group-hover:opacity-[0.28]"
      : boostDarkNavy
        ? "opacity-[0.17] group-hover:opacity-[0.26] dark:brightness-145 dark:contrast-110 dark:saturate-140 dark:opacity-[0.24] dark:group-hover:opacity-[0.34]"
        : "opacity-[0.17] group-hover:opacity-[0.26] dark:opacity-[0.20] dark:saturate-125 dark:group-hover:opacity-[0.30]";

  const imgSizeClass = isCustomPositioned
    ? "h-full w-full"
    : "max-h-[76%] max-w-[74%] h-auto w-auto";

  const sharedImgClass = `${imgSizeClass} object-contain object-center saturate-110 transition-all duration-300 ease-out group-hover:scale-[1.05]`;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute z-0 select-none ${wrapperClass}`}
      style={{
        maskImage: maskGradient,
        WebkitMaskImage: maskGradient,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/logos/${slug}.${ext}`}
        alt=""
        width={180}
        height={140}
        loading="lazy"
        onError={() =>
          setState({
            slug,
            stage: stage === "png" ? "svg" : "none",
            darkFailed,
          })
        }
        className={`${sharedImgClass} ${
          hasDarkVariant
            ? "opacity-[0.17] group-hover:opacity-[0.26] dark:hidden"
            : toneClass
        }`}
      />
      {hasDarkVariant && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/logos/${slug}-dark.png`}
            alt=""
            width={180}
            height={140}
            loading="lazy"
            onError={() => setState({ slug, stage, darkFailed: true })}
            className={`${sharedImgClass} hidden dark:block dark:opacity-[0.22] dark:saturate-125 dark:group-hover:opacity-[0.32]`}
          />
        </>
      )}
    </div>
  );
}


export function CertLogoTile({
  slug,
  providerName,
}: {
  slug: string;
  providerName: string;
}) {
  const [state, setState] = useState<{
    slug: string;
    stage: "png" | "svg" | "initials";
  }>({
    slug,
    stage: "png",
  });

  const stage = state.slug === slug ? state.stage : "png";
  const darkInvert =
    /aws|mongodb|micpa|freecodecamp|cfa|wipo|forage|unity|yayasan-peneraju|nida/i.test(
      slug
    );

  if (stage === "initials") {
    return (
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-elevated/90 font-mono text-[11px] font-bold tracking-tight text-ink dark:border-white/10 dark:bg-[#171C26]">
        {getInitials(providerName)}
      </span>
    );
  }

  const ext = stage === "png" ? "png" : "svg";

  return (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-line bg-white/95 p-1.5 shadow-2xs dark:border-white/10 dark:bg-[#171C26]">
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
        className={`h-full w-full object-contain ${
          darkInvert
            ? "dark:invert dark:hue-rotate-180 dark:brightness-110"
            : "dark:brightness-110"
        }`}
      />
    </span>
  );
}
