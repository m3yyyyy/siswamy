export interface AdminReportPing {
  submissionKind: string;
  reportType: string;
  sourceRoute?: string;
  entityTitle?: string;
  entitySlug?: string;
  referenceUrl?: string;
  details?: string;
  reporterEmail?: string;
  savedToDb: boolean;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function notifyAdminNewReport(
  payload: AdminReportPing
): Promise<boolean> {
  const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const adminChatId = process.env.TELEGRAM_ADMIN_CHAT_ID?.trim();
  if (!botToken || !adminChatId) return false;

  const siteBase = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://siswamy.vercel.app"
  ).replace(/\/$/, "");

  const badge =
    payload.submissionKind === "MISSING"
      ? "✨ New Listing Suggestion"
      : payload.submissionKind === "FEEDBACK"
        ? "💬 Tool / Site Feedback"
        : payload.reportType === "STILL_WORKS"
          ? "✅ Verified Still Accurate"
          : "🚩 Outdated Info Flag";

  const lines: string[] = [
    `<b>${badge}</b>`,
    `<b>Route:</b> <code>${escapeHtml(payload.sourceRoute || "/benefits")}</code> · <code>${escapeHtml(payload.reportType)}</code>`,
  ];

  if (payload.entityTitle) {
    lines.push(`<b>Item:</b> ${escapeHtml(payload.entityTitle)}`);
  }
  if (payload.details) {
    lines.push(`<b>Note:</b> ${escapeHtml(payload.details.slice(0, 600))}`);
  }
  if (payload.referenceUrl) {
    lines.push(`<b>URL:</b> ${escapeHtml(payload.referenceUrl)}`);
  }
  if (payload.reporterEmail) {
    lines.push(`<b>Contact:</b> ${escapeHtml(payload.reporterEmail)}`);
  }

  lines.push(
    payload.savedToDb
      ? `<b>Queue:</b> Saved in Supabase · ${escapeHtml(siteBase)}/admin/triage`
      : `<b>Queue:</b> Telegram-only (run optional DB nullable migration to also list in /admin/triage)`
  );

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3500);

  try {
    const res = await fetch(
      `https://api.telegram.org/bot${botToken}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          chat_id: adminChatId,
          text: lines.join("\n"),
          parse_mode: "HTML",
          disable_web_page_preview: true,
        }),
      }
    );
    return res.ok;
  } catch (err) {
    console.warn(
      "[adminNotify] Telegram ping failed:",
      err instanceof Error ? err.message : "unknown error"
    );
    return false;
  } finally {
    clearTimeout(timer);
  }
}
