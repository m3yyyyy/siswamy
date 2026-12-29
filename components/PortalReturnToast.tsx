"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2, Loader2, X } from "lucide-react";
import {
  clearPendingPortalVisit,
  markToastCooldown,
  readEligiblePortalVisit,
  type PortalVisitRecord,
  type UpdateSourceRoute,
} from "@/lib/ui/portalVisit";
import { playUiSound } from "@/lib/ui/sound";

interface PortalReturnToastProps {
  route: Exclude<UpdateSourceRoute, "/tools">;
  lang: "en" | "ms";
  onFlagUpdate: (visit: PortalVisitRecord) => void;
}

export default function PortalReturnToast({
  route,
  lang,
  onFlagUpdate,
}: PortalReturnToastProps) {
  const [visit, setVisit] = useState<PortalVisitRecord | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [verifiedDone, setVerifiedDone] = useState(false);

  useEffect(() => {
    const checkForReturn = () => {
      if (document.visibilityState !== "visible") return;
      const pending = readEligiblePortalVisit(route);
      if (pending) {
        setVisit(pending);
      }
    };

    const onVisibility = () => checkForReturn();
    const onFocus = () => checkForReturn();

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("focus", onFocus);

    const mountTimer = window.setTimeout(checkForReturn, 800);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("focus", onFocus);
      window.clearTimeout(mountTimer);
    };
  }, [route]);

  function dismiss() {
    if (visit) {
      markToastCooldown(visit.slug, true);
    }
    clearPendingPortalVisit();
    setVisit(null);
    setVerifiedDone(false);
  }

  async function handleStillGood() {
    if (!visit || verifying) return;
    playUiSound("tick");
    setVerifying(true);

    try {
      await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          benefit_id: visit.id ?? null,
          submission_kind: "VERIFY",
          source_route: visit.route,
          entity_slug: visit.slug,
          entity_title: visit.title_en,
          reference_url: visit.official_url ?? "",
          report_type: "STILL_WORKS",
          details: "",
        }),
      });
    } catch {
      // Non-blocking quick verify
    } finally {
      setVerifying(false);
      setVerifiedDone(true);
      markToastCooldown(visit.slug, true);
      clearPendingPortalVisit();
      window.setTimeout(() => {
        setVisit(null);
        setVerifiedDone(false);
      }, 1400);
    }
  }

  function handleFlag() {
    if (!visit) return;
    const target = visit;
    playUiSound("tick");
    markToastCooldown(target.slug, true);
    clearPendingPortalVisit();
    setVisit(null);
    onFlagUpdate(target);
  }

  return (
    <AnimatePresence>
      {visit && (
        <motion.aside
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: 18, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 14, scale: 0.96 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="fixed bottom-5 right-4 z-40 w-[calc(100vw-2rem)] max-w-sm overflow-hidden rounded-2xl border border-line-strong border-t-2 border-t-[#020AFD] bg-surface/95 p-4 shadow-2xl backdrop-blur-md dark:border-t-[#4F6BFF] dark:bg-[#11151C]/95"
        >
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold text-ink">
                {verifiedDone
                  ? lang === "ms"
                    ? "Terima kasih! Status disahkan."
                    : "Thanks! Marked as accurate."
                  : lang === "ms"
                    ? `Dah semak ${visit.provider}?`
                    : `Back from ${visit.provider}`}
              </p>
              {!verifiedDone && (
                <p className="mt-0.5 text-[11px] leading-snug text-ink-muted">
                  {lang === "ms"
                    ? "Pautan portal rasmi & tarikh masih tepat?"
                    : "Is the official portal link & deadline still accurate?"}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={dismiss}
              aria-label="Dismiss check"
              className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-ink-muted transition hover:bg-elevated hover:text-ink cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          {!verifiedDone && (
            <div className="mt-3 flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={verifying}
                onClick={handleStillGood}
                className="inline-flex items-center gap-1 rounded-xl border border-line-strong bg-elevated/80 px-3 py-1.5 text-[11px] font-semibold text-ink-secondary transition hover:text-ink disabled:opacity-60 cursor-pointer"
              >
                {verifying ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <span>✓</span>
                )}
                <span>{lang === "ms" ? "Masih betul" : "Still good"}</span>
              </button>

              <button
                type="button"
                onClick={handleFlag}
                className="inline-flex items-center rounded-xl bg-[#020AFD] px-3 py-1.5 text-[11px] font-bold text-white shadow-xs transition hover:bg-[#020AFD]/90 dark:bg-[#4F6BFF] dark:hover:bg-[#5E77FF] cursor-pointer"
              >
                {lang === "ms" ? "Lapor kemas kini" : "Flag update"}
              </button>
            </div>
          )}
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
