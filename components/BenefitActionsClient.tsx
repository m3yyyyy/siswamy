"use client";

import { useState } from "react";
import { Check, Copy, Flag, Share2 } from "lucide-react";
import ReportBenefitModal from "@/components/ReportBenefitModal";

interface BenefitActionsClientProps {
  benefit: {
    id: string;
    slug: string;
    title_en: string;
    title_ms: string;
    value_highlight: string;
  };
  shareUrl: string;
  lang?: "en" | "ms";
}

export default function BenefitActionsClient({
  benefit,
  shareUrl,
  lang = "en",
}: BenefitActionsClientProps) {
  const [copied, setCopied] = useState(false);
  const [showReport, setShowReport] = useState(false);

  const waText = encodeURIComponent(
    `${benefit.title_en} (${benefit.value_highlight}) — check eligibility on SiswaMY: ${shareUrl}`
  );

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 py-2 text-xs font-semibold text-ink-secondary shadow-xs transition hover:border-line-strong hover:text-ink cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-500" />
              <span>{lang === "ms" ? "Pautan Disalin" : "Link Copied"}</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>{lang === "ms" ? "Salin Pautan" : "Copy Link"}</span>
            </>
          )}
        </button>

        <a
          href={`https://wa.me/?text=${waText}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/12 px-3.5 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-500/20 dark:text-emerald-300"
        >
          <Share2 className="h-3.5 w-3.5" />
          <span>{lang === "ms" ? "Kongsi WhatsApp" : "Share WhatsApp"}</span>
        </a>

        <button
          type="button"
          onClick={() => setShowReport(true)}
          className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 py-2 text-xs font-semibold text-ink-secondary shadow-xs transition hover:border-amber-500/40 hover:text-amber-600 dark:hover:text-amber-400 cursor-pointer"
        >
          <Flag className="h-3.5 w-3.5" />
          <span>{lang === "ms" ? "Lapor / Sahkan" : "Flag / Verify"}</span>
        </button>
      </div>

      {showReport && (
        <ReportBenefitModal
          benefit={{
            id: benefit.id,
            slug: benefit.slug,
            title_en: benefit.title_en,
            title_ms: benefit.title_ms,
          }}
          lang={lang}
          onClose={() => setShowReport(false)}
        />
      )}
    </>
  );
}