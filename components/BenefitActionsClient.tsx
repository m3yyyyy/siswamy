"use client";

import { useState } from "react";
import { Check, Flag, Share2, Copy } from "lucide-react";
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
}

export default function BenefitActionsClient({
  benefit,
  shareUrl,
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
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          {copied ? (
            <>
              <Check className="size-3.5 text-emerald-600" />
              Link Copied
            </>
          ) : (
            <>
              <Copy className="size-3.5" />
              Copy Link
            </>
          )}
        </button>

        <a
          href={`https://wa.me/?text=${waText}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
        >
          <Share2 className="size-3.5" />
          Share WhatsApp
        </a>

        <button
          type="button"
          onClick={() => setShowReport(true)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-900"
        >
          <Flag className="size-3.5" />
          Flag / Verify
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
          lang="en"
          onClose={() => setShowReport(false)}
        />
      )}
    </>
  );
}