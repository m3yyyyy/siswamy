import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";

export type OgAccentTheme = "cobalt" | "emerald" | "violet" | "cyan" | "amber";

interface AccentPalette {
  barStart: string;
  barEnd: string;
  glow: string;
  badgeBg: string;
  badgeBorder: string;
  badgeText: string;
  highlightBg: string;
  highlightBorder: string;
  highlightText: string;
  eyebrow: string;
}

const PALETTES: Record<OgAccentTheme, AccentPalette> = {
  cobalt: {
    barStart: "#020AFD",
    barEnd: "#6C8CFF",
    glow: "rgba(79, 107, 255, 0.28)",
    badgeBg: "rgba(79, 107, 255, 0.18)",
    badgeBorder: "rgba(108, 140, 255, 0.45)",
    badgeText: "#C7D6FF",
    highlightBg: "rgba(2, 10, 253, 0.24)",
    highlightBorder: "rgba(108, 140, 255, 0.55)",
    highlightText: "#A8BCFF",
    eyebrow: "#7E96FF",
  },
  emerald: {
    barStart: "#059669",
    barEnd: "#34D399",
    glow: "rgba(16, 185, 129, 0.24)",
    badgeBg: "rgba(16, 185, 129, 0.16)",
    badgeBorder: "rgba(52, 211, 153, 0.42)",
    badgeText: "#A7F3D0",
    highlightBg: "rgba(6, 78, 59, 0.65)",
    highlightBorder: "rgba(52, 211, 153, 0.5)",
    highlightText: "#6EE7B7",
    eyebrow: "#34D399",
  },
  violet: {
    barStart: "#6D28D9",
    barEnd: "#A78BFA",
    glow: "rgba(139, 92, 246, 0.26)",
    badgeBg: "rgba(139, 92, 246, 0.18)",
    badgeBorder: "rgba(167, 139, 250, 0.45)",
    badgeText: "#DDD6FE",
    highlightBg: "rgba(76, 29, 149, 0.55)",
    highlightBorder: "rgba(167, 139, 250, 0.5)",
    highlightText: "#C4B5FD",
    eyebrow: "#A78BFA",
  },
  cyan: {
    barStart: "#0284C7",
    barEnd: "#22D3EE",
    glow: "rgba(6, 182, 212, 0.24)",
    badgeBg: "rgba(6, 182, 212, 0.16)",
    badgeBorder: "rgba(34, 211, 238, 0.45)",
    badgeText: "#A5F3FC",
    highlightBg: "rgba(22, 78, 99, 0.58)",
    highlightBorder: "rgba(34, 211, 238, 0.5)",
    highlightText: "#67E8F9",
    eyebrow: "#38BDF8",
  },
  amber: {
    barStart: "#D97706",
    barEnd: "#FBBF24",
    glow: "rgba(245, 158, 11, 0.24)",
    badgeBg: "rgba(245, 158, 11, 0.16)",
    badgeBorder: "rgba(251, 191, 36, 0.45)",
    badgeText: "#FDE68A",
    highlightBg: "rgba(120, 53, 15, 0.55)",
    highlightBorder: "rgba(251, 191, 36, 0.5)",
    highlightText: "#FCD34D",
    eyebrow: "#FBBF24",
  },
};

export interface SiswaOgCardProps {
  accent?: OgAccentTheme;
  badge: string;
  secondaryBadge?: string;
  eyebrow: string;
  title: string;
  highlight?: string;
  subtitle?: string;
  chips?: string[];
  footerNote?: string;
}

function clampText(text: string, max: number): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).trimEnd()}...`;
}

export function renderSiswaOgCard(
  props: SiswaOgCardProps,
  headers?: Record<string, string>
): ImageResponse {
  const p = PALETTES[props.accent ?? "cobalt"];
  const title = clampText(props.title, 78);
  const subtitle = props.subtitle ? clampText(props.subtitle, 132) : "";
  const highlight = props.highlight ? clampText(props.highlight, 64) : "";
  const chips = (props.chips ?? []).slice(0, 4);

  const titleSize =
    title.length > 58 ? "42px" : title.length > 38 ? "50px" : "58px";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#08090C",
          backgroundImage: `radial-gradient(circle at 86% 14%, ${p.glow}, rgba(8, 9, 12, 0) 54%), radial-gradient(circle at 12% 92%, rgba(79, 107, 255, 0.14), rgba(8, 9, 12, 0) 50%)`,
          color: "#F4F5F7",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        {/* Top Accent Strip */}
        <div
          style={{
            width: "100%",
            height: "8px",
            display: "flex",
            backgroundImage: `linear-gradient(90deg, ${p.barStart}, ${p.barEnd})`,
          }}
        />

        {/* Main Content Container */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "46px 58px 44px 58px",
          }}
        >
          {/* Top Brand + Status Row */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", alignItems: "center" }}>
              <div
                style={{
                  width: "52px",
                  height: "52px",
                  borderRadius: "14px",
                  backgroundColor: "#020AFD",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginRight: "16px",
                }}
              >
                <svg
                  width="28"
                  height="28"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                  <path d="M6 12v5c3 3 9 3 12 0v-5" />
                </svg>
              </div>
              <div style={{ display: "flex", flexDirection: "column" }}>
                <div
                  style={{
                    fontSize: "28px",
                    fontWeight: 800,
                    letterSpacing: "-0.02em",
                    color: "#FFFFFF",
                  }}
                >
                  SiswaMY
                </div>
                <div
                  style={{
                    fontSize: "15px",
                    fontWeight: 500,
                    color: "#9CA3AF",
                  }}
                >
                  Malaysian Student Hub
                </div>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              {props.secondaryBadge && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    borderRadius: "999px",
                    border: "1px solid rgba(255, 255, 255, 0.14)",
                    backgroundColor: "rgba(255, 255, 255, 0.06)",
                    color: "#D1D5DB",
                    padding: "9px 20px",
                    fontSize: "18px",
                    fontWeight: 700,
                  }}
                >
                  {props.secondaryBadge}
                </div>
              )}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  borderRadius: "999px",
                  border: `1.5px solid ${p.badgeBorder}`,
                  backgroundColor: p.badgeBg,
                  color: p.badgeText,
                  padding: "9px 22px",
                  fontSize: "18px",
                  fontWeight: 800,
                }}
              >
                {props.badge}
              </div>
            </div>
          </div>

          {/* Center Headline + Value Highlight */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              marginTop: "12px",
              marginBottom: "12px",
            }}
          >
            <div
              style={{
                fontSize: "20px",
                fontWeight: 800,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: p.eyebrow,
                marginBottom: "12px",
              }}
            >
              {clampText(props.eyebrow, 64)}
            </div>

            <div
              style={{
                fontSize: titleSize,
                fontWeight: 800,
                lineHeight: 1.12,
                letterSpacing: "-0.025em",
                color: "#FFFFFF",
              }}
            >
              {title}
            </div>

            {highlight && (
              <div style={{ display: "flex", marginTop: "22px" }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    borderRadius: "14px",
                    border: `1.5px solid ${p.highlightBorder}`,
                    backgroundColor: p.highlightBg,
                    color: p.highlightText,
                    padding: "11px 22px",
                    fontSize: "26px",
                    fontWeight: 800,
                  }}
                >
                  {highlight}
                </div>
              </div>
            )}

            {subtitle && (
              <div
                style={{
                  marginTop: highlight ? "18px" : "20px",
                  fontSize: "23px",
                  lineHeight: 1.4,
                  color: "#CBD5E1",
                }}
              >
                {subtitle}
              </div>
            )}
          </div>

          {/* Bottom Strip: Meta Chips + Trust Line */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              borderTop: "1px solid rgba(255, 255, 255, 0.12)",
              paddingTop: "20px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              {chips.map((chip) => (
                <div
                  key={chip}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    borderRadius: "10px",
                    border: "1px solid rgba(255, 255, 255, 0.12)",
                    backgroundColor: "rgba(255, 255, 255, 0.05)",
                    color: "#E5E7EB",
                    padding: "7px 14px",
                    fontSize: "16px",
                    fontWeight: 700,
                  }}
                >
                  {chip}
                </div>
              ))}
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                fontSize: "18px",
                fontWeight: 700,
                color: p.eyebrow,
              }}
            >
              {props.footerNote ?? "siswamy • EN & BM • Free for Students"}
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      ...(headers ? { headers } : {}),
    }
  );
}
