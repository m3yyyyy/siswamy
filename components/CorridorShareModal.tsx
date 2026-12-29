"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  Check,
  Download,
  GraduationCap,
  Link2,
  Loader2,
  MessageCircle,
  RectangleHorizontal,
  Smartphone,
  X,
} from "lucide-react";
import { calculateStackableSummary } from "@/components/QuickSummaryCard";
import type { MatchedBenefit, StudentProfile } from "@/lib/benefits/types";
import { playUiSound } from "@/lib/ui/sound";

type ShareFormat = "card" | "story";

interface CorridorShareModalProps {
  open: boolean;
  onClose: () => void;
  profile: StudentProfile;
  benefits: MatchedBenefit[];
  homeStateLabel: string;
  campusStateLabel: string;
  selectedCampusName?: string | null;
  shareUrl: string;
  lang: "en" | "ms";
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function pickTopHighlights(
  benefits: MatchedBenefit[],
  lang: "en" | "ms"
): string[] {
  const picks: string[] = [];
  const used = new Set<string>();

  const addShort = (label: string) => {
    const clean = label.trim();
    if (!clean || used.has(clean.toLowerCase())) return;
    used.add(clean.toLowerCase());
    picks.push(clean.length > 26 ? `${clean.slice(0, 24)}...` : clean);
  };

  const stateZakat = benefits.find((b) => b.category === "STATE_GRANTS_ZAKAT");
  if (stateZakat) {
    addShort(
      stateZakat.provider_name.length <= 22
        ? `${stateZakat.provider_name} Aid`
        : lang === "ms"
          ? "Bantuan Zakat Negeri"
          : "State & Zakat Aid"
    );
  }

  const transit = benefits.find(
    (b) => b.category === "TRANSPORT_FLIGHTS_LICENSE"
  );
  if (transit) {
    addShort(
      /flysiswa/i.test(transit.slug)
        ? "FlySiswa Voucher"
        : /my50|rapid/i.test(transit.slug)
          ? "My50 / Rapid Pass"
          : lang === "ms"
            ? "Subsidi Pengangkutan"
            : "Student Transit Pass"
    );
  }

  const certsCount = benefits.filter(
    (b) => b.category === "CERTIFICATIONS_UPSKILLING"
  ).length;
  if (certsCount > 0) {
    addShort(
      lang === "ms"
        ? `${certsCount} Sijil Percuma`
        : `${certsCount} Free Cloud Certs`
    );
  }

  for (const b of benefits) {
    if (picks.length >= 3) break;
    addShort(b.provider_name);
  }

  if (picks.length === 0) {
    picks.push(
      lang === "ms" ? "Bantuan IPT" : "Student Grants",
      lang === "ms" ? "Subsidi Transit" : "Transit Perks",
      lang === "ms" ? "Sijil Percuma" : "Free Certs"
    );
  }

  return picks.slice(0, 3);
}

export default function CorridorShareModal({
  open,
  onClose,
  profile,
  benefits,
  homeStateLabel,
  campusStateLabel,
  selectedCampusName,
  shareUrl,
  lang,
}: CorridorShareModalProps) {
  const [format, setFormat] = useState<ShareFormat>("card");
  const [downloading, setDownloading] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const summary = useMemo(() => calculateStackableSummary(benefits), [benefits]);
  const highlights = useMemo(
    () => pickTopHighlights(benefits, lang),
    [benefits, lang]
  );

  const rmFormatted = Math.round(summary.stackableRm).toLocaleString("en-MY");
  const routeSubtitle = selectedCampusName
    ? `${homeStateLabel} to ${campusStateLabel} (${selectedCampusName})`
    : `${homeStateLabel} to ${campusStateLabel} (${profile.institution_type})`;

  const unlockedCaption =
    lang === "ms"
      ? `Layak untuk ${summary.matchedCount} bantuan, zakat & sijil disahkan`
      : `Unlocked across ${summary.matchedCount} verified grants, Zakat & free certs`;

  const whatsappText = useMemo(() => {
    if (lang === "ms") {
      return `Koridor pelajar aku (${profile.home_state} -> ${profile.campus_state}${
        selectedCampusName ? `, ${selectedCampusName}` : ""
      }) layak anggaran RM${rmFormatted}+ merangkumi ${summary.matchedCount} bantuan, zakat & sijil percuma kat SiswaMY.\n\nCuba semak koridor korang secara percuma (tanpa login): ${shareUrl}`;
    }
    return `My student corridor (${profile.home_state} -> ${profile.campus_state}${
      selectedCampusName ? `, ${selectedCampusName}` : ""
    }) unlocked RM${rmFormatted}+ across ${summary.matchedCount} verified grants, Zakat & free certs on SiswaMY.\n\nCheck your corridor for free (no login needed): ${shareUrl}`;
  }, [
    lang,
    profile.home_state,
    profile.campus_state,
    selectedCampusName,
    rmFormatted,
    summary.matchedCount,
    shareUrl,
  ]);

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(whatsappText)}`;
  const threadsHref = `https://www.threads.net/intent/post?text=${encodeURIComponent(whatsappText)}`;

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = shareUrl;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    playUiSound("success");
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 2200);
  }

  function handleDownloadPng() {
    if (downloading) return;
    setDownloading(true);
    playUiSound("tick");

    try {
      const isStory = format === "story";
      const W = isStory ? 1080 : 1600;
      const H = isStory ? 1920 : 1200;

      const canvas = document.createElement("canvas");
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // Deep charcoal backdrop
      ctx.fillStyle = "#080B07";
      ctx.fillRect(0, 0, W, H);

      // Subtle ambient cobalt glow behind card
      const bgGlow = ctx.createRadialGradient(
        W / 2,
        isStory ? H * 0.36 : H * 0.28,
        40,
        W / 2,
        isStory ? H * 0.36 : H * 0.28,
        isStory ? 620 : 760
      );
      bgGlow.addColorStop(0, "rgba(79, 107, 255, 0.28)");
      bgGlow.addColorStop(0.55, "rgba(2, 10, 253, 0.08)");
      bgGlow.addColorStop(1, "rgba(8, 11, 7, 0)");
      ctx.fillStyle = bgGlow;
      ctx.fillRect(0, 0, W, H);

      // Boarding pass frame dimensions
      const cardX = isStory ? 84 : 110;
      const cardY = isStory ? 280 : 100;
      const cardW = W - cardX * 2;
      const cardH = isStory ? 1360 : H - cardY * 2;

      // Outer boarding pass card
      drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 48);
      ctx.fillStyle = "#121610";
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
      ctx.stroke();

      // Top cobalt internal highlight inside card
      ctx.save();
      drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 48);
      ctx.clip();
      const topGlow = ctx.createRadialGradient(
        W / 2,
        cardY + 10,
        20,
        W / 2,
        cardY + 10,
        cardW * 0.72
      );
      topGlow.addColorStop(0, "rgba(79, 107, 255, 0.38)");
      topGlow.addColorStop(0.6, "rgba(79, 107, 255, 0.06)");
      topGlow.addColorStop(1, "rgba(18, 22, 16, 0)");
      ctx.fillStyle = topGlow;
      ctx.fillRect(cardX, cardY, cardW, 420);
      ctx.restore();

      // Header row inside card
      const padX = isStory ? 64 : 84;
      const headerY = cardY + (isStory ? 86 : 78);

      // Logo tile
      drawRoundedRect(ctx, cardX + padX, headerY - 34, 68, 68, 18);
      ctx.fillStyle = "#4F6BFF";
      ctx.fill();

      // Minimal graduation cap glyph inside tile
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.moveTo(cardX + padX + 34, headerY - 14);
      ctx.lineTo(cardX + padX + 54, headerY - 3);
      ctx.lineTo(cardX + padX + 34, headerY + 8);
      ctx.lineTo(cardX + padX + 14, headerY - 3);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(cardX + padX + 23, headerY + 6, 22, 9);

      // Brand title
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "700 38px system-ui, -apple-system, Segoe UI, sans-serif";
      ctx.fillText("SiswaMY", cardX + padX + 86, headerY + 1);

      // Right badge pill
      const badgeText = "STUDENT CORRIDOR 2026";
      ctx.font = "700 22px system-ui, -apple-system, Segoe UI, sans-serif";
      const badgeW = ctx.measureText(badgeText).width + 52;
      const badgeH = 50;
      const badgeX = cardX + cardW - padX - badgeW;
      const badgeY = headerY - badgeH / 2;
      drawRoundedRect(ctx, badgeX, badgeY, badgeW, badgeH, 25);
      ctx.fillStyle = "rgba(79, 107, 255, 0.2)";
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = "rgba(126, 150, 255, 0.45)";
      ctx.stroke();
      ctx.fillStyle = "#B5C5FF";
      ctx.textAlign = "center";
      ctx.fillText(badgeText, badgeX + badgeW / 2, headerY + 1);

      // Top hairline divider
      const topLineY = headerY + 68;
      ctx.strokeStyle = "rgba(255, 255, 255, 0.09)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cardX + padX, topLineY);
      ctx.lineTo(cardX + cardW - padX, topLineY);
      ctx.stroke();

      // Corridor codes row: KTN -> SGR
      const corridorY = isStory ? cardY + 345 : cardY + 310;
      ctx.textAlign = "center";
      ctx.font = `800 ${isStory ? 112 : 122}px system-ui, -apple-system, Segoe UI, sans-serif`;
      const leftCode = profile.home_state;
      const rightCode = profile.campus_state;
      const arrowGap = isStory ? 140 : 160;
      const leftW = ctx.measureText(leftCode).width;
      const rightW = ctx.measureText(rightCode).width;
      const totalRowW = leftW + arrowGap + rightW;
      const startX = W / 2 - totalRowW / 2;

      ctx.fillStyle = "#FFFFFF";
      ctx.textAlign = "left";
      ctx.fillText(leftCode, startX, corridorY);
      ctx.fillText(rightCode, startX + leftW + arrowGap, corridorY);

      // Cobalt arrow in between
      const arrowCenterX = startX + leftW + arrowGap / 2;
      ctx.strokeStyle = "#4F6BFF";
      ctx.lineWidth = 11;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(arrowCenterX - 36, corridorY);
      ctx.lineTo(arrowCenterX + 34, corridorY);
      ctx.moveTo(arrowCenterX + 12, corridorY - 22);
      ctx.lineTo(arrowCenterX + 34, corridorY);
      ctx.lineTo(arrowCenterX + 12, corridorY + 22);
      ctx.stroke();

      // Route subtitle
      ctx.textAlign = "center";
      ctx.fillStyle = "#A3ABA0";
      ctx.font = `500 ${isStory ? 31 : 32}px system-ui, -apple-system, Segoe UI, sans-serif`;
      ctx.fillText(routeSubtitle, W / 2, corridorY + (isStory ? 84 : 82));

      // Middle hairline
      const midLineY = corridorY + (isStory ? 160 : 142);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cardX + padX, midLineY);
      ctx.lineTo(cardX + cardW - padX, midLineY);
      ctx.stroke();

      // Hero RM metric
      const rmY = isStory ? midLineY + 175 : midLineY + 148;
      ctx.fillStyle = "#FFFFFF";
      ctx.font = `800 ${isStory ? 128 : 134}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx.fillText(`RM${rmFormatted}+`, W / 2, rmY);

      // Unlocked caption
      ctx.fillStyle = "#B4BCB0";
      ctx.font = `500 ${isStory ? 30 : 31}px system-ui, -apple-system, Segoe UI, sans-serif`;
      ctx.fillText(unlockedCaption, W / 2, rmY + (isStory ? 96 : 88));

      // Top 3 scheme pills
      const pillFont = `600 ${isStory ? 26 : 26}px system-ui, -apple-system, Segoe UI, sans-serif`;
      ctx.font = pillFont;
      const pillH = 60;
      const pillGap = 18;

      if (isStory) {
        let py = rmY + 175;
        for (const text of highlights) {
          const pw = Math.min(cardW - padX * 2, ctx.measureText(text).width + 64);
          const px = W / 2 - pw / 2;
          drawRoundedRect(ctx, px, py, pw, pillH, 18);
          ctx.fillStyle = "rgba(255, 255, 255, 0.05)";
          ctx.fill();
          ctx.lineWidth = 1.5;
          ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
          ctx.stroke();
          ctx.fillStyle = "#E5EAE2";
          ctx.textAlign = "center";
          ctx.fillText(text, W / 2, py + pillH / 2 + 1);
          py += pillH + 18;
        }
      } else {
        const widths = highlights.map((t) => ctx.measureText(t).width + 52);
        const totalPillsW =
          widths.reduce((acc, w) => acc + w, 0) + pillGap * (widths.length - 1);
        let px = W / 2 - totalPillsW / 2;
        const py = rmY + 148;
        highlights.forEach((text, idx) => {
          const pw = widths[idx];
          drawRoundedRect(ctx, px, py, pw, pillH, 18);
          ctx.fillStyle = "rgba(255, 255, 255, 0.05)";
          ctx.fill();
          ctx.lineWidth = 1.5;
          ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
          ctx.stroke();
          ctx.fillStyle = "#E5EAE2";
          ctx.textAlign = "center";
          ctx.fillText(text, px + pw / 2, py + pillH / 2 + 1);
          px += pw + pillGap;
        });
      }

      // Dashed boarding-pass stub divider
      const stubY = cardY + cardH - (isStory ? 148 : 126);
      ctx.save();
      ctx.setLineDash([12, 10]);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cardX + padX, stubY);
      ctx.lineTo(cardX + cardW - padX, stubY);
      ctx.stroke();
      ctx.restore();

      // Stub footer text
      const footY = stubY + (isStory ? 74 : 64);
      ctx.font = "600 28px system-ui, -apple-system, Segoe UI, sans-serif";
      ctx.textAlign = "left";
      ctx.fillStyle = "#E8ECE6";
      ctx.fillText("siswamy.vercel.app", cardX + padX, footY);

      ctx.textAlign = "right";
      ctx.fillStyle = "#949C91";
      ctx.fillText(
        lang === "ms" ? "Percuma & Tanpa Login" : "Free & Zero Login",
        cardX + cardW - padX,
        footY
      );

      // Subtle prompt below card for IG Story mode
      if (isStory) {
        ctx.textAlign = "center";
        ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
        ctx.font = "500 28px system-ui, -apple-system, Segoe UI, sans-serif";
        ctx.fillText(
          lang === "ms"
            ? "Semak bantuan koridor anda di siswamy.vercel.app"
            : "Check your student corridor at siswamy.vercel.app",
          W / 2,
          cardY + cardH + 92
        );
      }

      const dataUrl = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.download = `siswamy-corridor-${profile.home_state}-${profile.campus_state}-${format}.png`;
      link.href = dataUrl;
      link.click();
      playUiSound("success");
    } finally {
      window.setTimeout(() => setDownloading(false), 300);
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="corridor-share-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-3xl border border-line-strong bg-surface shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
              <div>
                <h2
                  id="corridor-share-title"
                  className="text-base font-bold tracking-tight text-ink sm:text-lg"
                >
                  {lang === "ms"
                    ? "Kongsi Koridor Pelajar Anda"
                    : "Share Your Student Corridor"}
                </h2>
                <p className="mt-0.5 text-xs text-ink-muted">
                  {lang === "ms"
                    ? "Hantar ke grup WhatsApp batch atau IG Story anda"
                    : "Drop into your batch WhatsApp group or IG Story"}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close share modal"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line bg-elevated/70 text-ink-muted transition hover:text-ink cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="overflow-y-auto px-5 py-4">
              {/* Format Toggle: Card (4:3) vs IG Story (9:16) */}
              <div className="mb-4 flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-ink-muted">
                  {lang === "ms" ? "Format PNG:" : "PNG Format:"}
                </span>
                <div className="inline-flex rounded-full border border-line bg-elevated/80 p-1">
                  <button
                    type="button"
                    onClick={() => {
                      playUiSound("switch");
                      setFormat("card");
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold transition cursor-pointer ${
                      format === "card"
                        ? "bg-[#020AFD] text-white shadow-xs dark:bg-[#4F6BFF]"
                        : "text-ink-secondary hover:text-ink"
                    }`}
                  >
                    <RectangleHorizontal className="h-3.5 w-3.5" />
                    <span>Card (4:3)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playUiSound("switch");
                      setFormat("story");
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold transition cursor-pointer ${
                      format === "story"
                        ? "bg-[#020AFD] text-white shadow-xs dark:bg-[#4F6BFF]"
                        : "text-ink-secondary hover:text-ink"
                    }`}
                  >
                    <Smartphone className="h-3.5 w-3.5" />
                    <span>IG Story (9:16)</span>
                  </button>
                </div>
              </div>

              {/* Live Boarding-Pass Preview */}
              <div className="flex justify-center">
                <div
                  className={`relative overflow-hidden rounded-2xl border border-white/14 bg-[#111510] text-white shadow-xl transition-all duration-200 ${
                    format === "story"
                      ? "flex w-full max-w-[270px] flex-col justify-between p-5"
                      : "w-full p-5 sm:p-6"
                  }`}
                  style={{
                    backgroundImage:
                      "radial-gradient(ellipse 75% 45% at 50% 0%, rgba(79, 107, 255, 0.34), rgba(17, 21, 16, 0) 70%)",
                    minHeight: format === "story" ? 410 : undefined,
                  }}
                >
                  {/* Card Top Bar */}
                  <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3.5">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#4F6BFF] text-white">
                        <GraduationCap className="h-4 w-4" />
                      </span>
                      <span className="text-sm font-bold tracking-tight">
                        SiswaMY
                      </span>
                    </div>
                    <span className="rounded-full border border-[#7E96FF]/40 bg-[#4F6BFF]/20 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#B8C7FF]">
                      STUDENT CORRIDOR 2026
                    </span>
                  </div>

                  {/* Corridor Hero */}
                  <div className="my-5 text-center">
                    <div className="flex items-center justify-center gap-3">
                      <span
                        className={`font-extrabold tracking-tight text-white ${
                          format === "story" ? "text-2xl" : "text-3xl sm:text-4xl"
                        }`}
                      >
                        {profile.home_state}
                      </span>
                      <ArrowRight className="h-6 w-6 text-[#4F6BFF]" />
                      <span
                        className={`font-extrabold tracking-tight text-white ${
                          format === "story" ? "text-2xl" : "text-3xl sm:text-4xl"
                        }`}
                      >
                        {profile.campus_state}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-white/65">
                      {routeSubtitle}
                    </p>
                  </div>

                  {/* RM Metric + Top 3 Highlights */}
                  <div className="border-t border-white/10 py-4 text-center">
                    <p
                      className={`font-mono font-extrabold tracking-tight text-white ${
                        format === "story" ? "text-3xl" : "text-4xl sm:text-[42px]"
                      }`}
                    >
                      RM{rmFormatted}+
                    </p>
                    <p className="mt-1.5 text-[11px] leading-snug text-white/70">
                      {unlockedCaption}
                    </p>

                    <div
                      className={`mt-4 flex flex-wrap justify-center gap-1.5 ${
                        format === "story" ? "flex-col items-center" : ""
                      }`}
                    >
                      {highlights.map((label) => (
                        <span
                          key={label}
                          className="rounded-lg border border-white/14 bg-white/[0.05] px-2.5 py-1 text-[10px] font-semibold text-white/85"
                        >
                          {label}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Boarding-Pass Dashed Footer */}
                  <div className="flex items-center justify-between gap-2 border-t border-dashed border-white/18 pt-3 text-[11px]">
                    <span className="font-semibold text-white/90">
                      siswamy.vercel.app
                    </span>
                    <span className="text-white/55">
                      {lang === "ms"
                        ? "Percuma & Tanpa Login"
                        : "Free & Zero Login"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons Row */}
              <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                <button
                  type="button"
                  disabled={downloading}
                  onClick={handleDownloadPng}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#020AFD] px-3.5 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#020AFD]/90 disabled:opacity-60 dark:bg-[#4F6BFF] dark:hover:bg-[#5E77FF] cursor-pointer"
                >
                  {downloading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Download className="h-3.5 w-3.5" />
                  )}
                  <span>
                    {lang === "ms" ? "Muat Turun PNG" : "Download PNG"}
                  </span>
                </button>

                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => playUiSound("tick")}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/12 px-3.5 py-2.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-500/20 dark:text-emerald-300"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>
                    {lang === "ms" ? "Kongsi WhatsApp" : "Share to WhatsApp"}
                  </span>
                </a>

                <button
                  type="button"
                  onClick={handleCopyLink}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition cursor-pointer ${
                    copiedLink
                      ? "border-emerald-500/45 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
                      : "border-line-strong bg-elevated/80 text-ink hover:border-[#020AFD]/50 dark:hover:border-[#4F6BFF]/55"
                  }`}
                >
                  {copiedLink ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <Link2 className="h-3.5 w-3.5" />
                  )}
                  <span>
                    {copiedLink
                      ? lang === "ms"
                        ? "Pautan Disalin!"
                        : "Link Copied!"
                      : lang === "ms"
                        ? "Salin Pautan"
                        : "Copy Link"}
                  </span>
                </button>
              </div>

              <div className="mt-3 text-center">
                <a
                  href={threadsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] font-medium text-ink-muted underline-offset-2 transition hover:text-ink hover:underline"
                >
                  {lang === "ms"
                    ? "Atau kongsi terus ke Threads"
                    : "Or post directly to Threads"}
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
