import { NextResponse } from "next/server";
import { z } from "zod";
import { ADMIN_NOINDEX_HEADERS } from "@/lib/admin/auth";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import {
  VALID_STATE_CODES,
  hashTelegramLinkToken,
  isTelegramWebhookConfigured,
  sendTelegramMessage,
  verifyTelegramWebhookSecret,
} from "@/lib/telegram/client";

const telegramUpdateSchema = z.object({
  update_id: z.number().optional(),
  message: z
    .object({
      message_id: z.number().optional(),
      text: z.string().optional(),
      chat: z.object({
        id: z.number().int(),
        type: z.string().optional(),
        username: z.string().optional(),
        first_name: z.string().optional(),
      }),
      from: z
        .object({
          username: z.string().optional(),
          first_name: z.string().optional(),
        })
        .optional(),
    })
    .optional(),
});

function pickStateCode(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const code = value.trim().toUpperCase();
  return VALID_STATE_CODES.has(code) ? code : null;
}

const HELP_TEXT = [
  "SiswaMY Deadline Reminder Bot",
  "",
  "Commands:",
  "/state KTN SGR — Set home & campus state codes (e.g. JHR, KTN, SGR, SBH, SWK, WPKL)",
  "/status — Check your active subscription",
  "/stop — Pause deadline reminders",
  "/help — Show this menu",
].join("\n");

export async function POST(req: Request) {
  if (!isTelegramWebhookConfigured()) {
    return NextResponse.json(
      { error: "TELEGRAM_WEBHOOK_SECRET is not configured" },
      { status: 503, headers: ADMIN_NOINDEX_HEADERS }
    );
  }

  const secretHeader = req.headers.get("x-telegram-bot-api-secret-token");
  if (!verifyTelegramWebhookSecret(secretHeader)) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: ADMIN_NOINDEX_HEADERS }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload" },
      { status: 400, headers: ADMIN_NOINDEX_HEADERS }
    );
  }

  const parsed = telegramUpdateSchema.safeParse(body);
  if (!parsed.success || !parsed.data.message) {
    return NextResponse.json(
      { ok: true, ignored: true },
      { headers: ADMIN_NOINDEX_HEADERS }
    );
  }

  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured" },
      { status: 503, headers: ADMIN_NOINDEX_HEADERS }
    );
  }

  const msg = parsed.data.message;
  const chatId = msg.chat.id;
  const username = msg.from?.username ?? msg.chat.username ?? null;
  const firstName = msg.from?.first_name ?? msg.chat.first_name ?? null;
  const rawText = (msg.text ?? "").trim();
  const [rawCmd = "", ...args] = rawText.split(/\s+/);
  const cmd = rawCmd.replace(/@.+$/, "").toLowerCase();

  let replyText = HELP_TEXT;

  if (cmd === "/start") {
    const startToken = args[0]?.trim();

    if (startToken) {
      const tokenHash = hashTelegramLinkToken(startToken);
      const { data: tokenRow } = await supabase
        .from("telegram_link_tokens")
        .select("token_hash, profile, expires_at, used_at")
        .eq("token_hash", tokenHash)
        .maybeSingle();

      const notExpired =
        tokenRow &&
        !tokenRow.used_at &&
        Date.parse(tokenRow.expires_at) > Date.now();

      if (!tokenRow || !notExpired) {
        replyText =
          "That link token is invalid or expired. Send /state KTN SGR to set your states directly.";
      } else {
        const profile = (tokenRow.profile ?? {}) as Record<string, unknown>;
        const homeState = pickStateCode(profile.home_state);
        const campusState = pickStateCode(profile.campus_state);
        const nowIso = new Date().toISOString();

        await supabase
          .from("telegram_link_tokens")
          .update({ used_at: nowIso })
          .eq("token_hash", tokenHash);

        await supabase.from("telegram_subscriptions").upsert(
          {
            chat_id: chatId,
            username,
            first_name: firstName,
            home_state: homeState,
            campus_state: campusState,
            profile,
            is_active: true,
          },
          { onConflict: "chat_id" }
        );

        replyText = [
          "Linked to SiswaMY Deadline Reminders!",
          `Home state: ${homeState ?? "not set"} | Campus state: ${campusState ?? "not set"}`,
          "",
          "Send /state <HOME> <CAMPUS> anytime to update, or /stop to pause.",
        ].join("\n");
      }
    } else {
      const { data: existing } = await supabase
        .from("telegram_subscriptions")
        .select("home_state, campus_state")
        .eq("chat_id", chatId)
        .maybeSingle();

      await supabase.from("telegram_subscriptions").upsert(
        {
          chat_id: chatId,
          username,
          first_name: firstName,
          home_state: existing?.home_state ?? null,
          campus_state: existing?.campus_state ?? null,
          is_active: true,
        },
        { onConflict: "chat_id" }
      );

      replyText = `Subscribed to SiswaMY reminders!\n\n${HELP_TEXT}`;
    }
  } else if (cmd === "/state") {
    const homeState = pickStateCode(args[0]);
    const campusState = pickStateCode(args[1]);
    if (!homeState || !campusState) {
      replyText =
        "Use two valid state codes, e.g. /state KTN SGR\nValid: JHR KDH KTN MLK NSN PHG PNG PRK PLS SGR TRG SBH SWK WPKL WPPJ WPLB";
    } else {
      await supabase.from("telegram_subscriptions").upsert(
        {
          chat_id: chatId,
          username,
          first_name: firstName,
          home_state: homeState,
          campus_state: campusState,
          is_active: true,
        },
        { onConflict: "chat_id" }
      );
      replyText = `Updated! Home: ${homeState} | Campus: ${campusState}. Reminders are active.`;
    }
  } else if (cmd === "/status") {
    const { data: sub } = await supabase
      .from("telegram_subscriptions")
      .select("is_active, home_state, campus_state")
      .eq("chat_id", chatId)
      .maybeSingle();

    replyText = !sub
      ? "Not subscribed yet. Send /start to begin."
      : `Status: ${sub.is_active ? "ACTIVE" : "PAUSED"}\nHome: ${sub.home_state ?? "not set"} | Campus: ${sub.campus_state ?? "not set"}`;
  } else if (cmd === "/stop" || cmd === "/unsubscribe") {
    await supabase
      .from("telegram_subscriptions")
      .update({ is_active: false })
      .eq("chat_id", chatId);
    replyText = "Reminders paused. Send /start anytime to resume.";
  }

  const sent = await sendTelegramMessage(chatId, replyText);
  if (!sent.ok) {
    console.warn("[/api/telegram/webhook] reply not sent:", sent.error);
  }

  return NextResponse.json({ ok: true }, { headers: ADMIN_NOINDEX_HEADERS });
}