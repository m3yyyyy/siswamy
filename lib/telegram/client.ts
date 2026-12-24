import { createHash, timingSafeEqual } from "node:crypto";

export const VALID_STATE_CODES = new Set([
  "JHR",
  "KDH",
  "KTN",
  "MLK",
  "NSN",
  "PHG",
  "PNG",
  "PRK",
  "PLS",
  "SGR",
  "TRG",
  "SBH",
  "SWK",
  "WPKL",
  "WPPJ",
  "WPLB",
]);

function sha256(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

export function getTelegramBotToken(): string | null {
  const token = (process.env.TELEGRAM_BOT_TOKEN ?? "").trim();
  if (!token || token.includes("PASTE_")) return null;
  return token;
}

export function getTelegramWebhookSecret(): string | null {
  const secret = (process.env.TELEGRAM_WEBHOOK_SECRET ?? "").trim();
  return secret.length >= 16 ? secret : null;
}

export function isTelegramWebhookConfigured(): boolean {
  return getTelegramWebhookSecret() !== null;
}

export function verifyTelegramWebhookSecret(
  headerValue: string | null
): boolean {
  const configured = getTelegramWebhookSecret();
  if (!configured || !headerValue) return false;
  return timingSafeEqual(sha256(headerValue.trim()), sha256(configured));
}

export function hashTelegramLinkToken(rawToken: string): string {
  return createHash("sha256").update(rawToken, "utf8").digest("hex");
}

export async function sendTelegramMessage(
  chatId: number,
  text: string
): Promise<{ ok: boolean; error?: string }> {
  const token = getTelegramBotToken();
  if (!token) {
    return { ok: false, error: "TELEGRAM_BOT_TOKEN is not configured." };
  }

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        link_preview_options: { is_disabled: true },
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      return { ok: false, error: `Telegram API ${res.status}: ${errText}` };
    }

    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Telegram fetch error",
    };
  }
}