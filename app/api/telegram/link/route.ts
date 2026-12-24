import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { ADMIN_NOINDEX_HEADERS, isAdminAuthenticated } from "@/lib/admin/auth";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { hashTelegramLinkToken } from "@/lib/telegram/client";

const stateEnum = z.enum([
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

const linkRequestSchema = z.object({
  home_state: stateEnum.optional(),
  campus_state: stateEnum.optional(),
  profile: z.record(z.string(), z.unknown()).optional(),
});

const TOKEN_TTL_HOURS = 24;

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: ADMIN_NOINDEX_HEADERS }
    );
  }

  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured" },
      { status: 503, headers: ADMIN_NOINDEX_HEADERS }
    );
  }

  let body: unknown = {};
  const rawText = await req.text();
  if (rawText.trim()) {
    try {
      body = JSON.parse(rawText);
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON payload" },
        { status: 400, headers: ADMIN_NOINDEX_HEADERS }
      );
    }
  }

  const parsed = linkRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid link payload",
        issues: parsed.error.issues.map((i) => ({
          path: i.path.join("."),
          message: i.message,
        })),
      },
      { status: 400, headers: ADMIN_NOINDEX_HEADERS }
    );
  }

  const storedProfile: Record<string, unknown> = {
    ...(parsed.data.profile ?? {}),
  };
  if (parsed.data.home_state) storedProfile.home_state = parsed.data.home_state;
  if (parsed.data.campus_state) storedProfile.campus_state = parsed.data.campus_state;

  const rawToken = randomBytes(24).toString("base64url");
  const tokenHash = hashTelegramLinkToken(rawToken);
  const expiresAt = new Date(
    Date.now() + TOKEN_TTL_HOURS * 60 * 60 * 1000
  ).toISOString();

  const { error } = await supabase.from("telegram_link_tokens").insert({
    token_hash: tokenHash,
    profile: storedProfile,
    expires_at: expiresAt,
  });

  if (error) {
    return NextResponse.json(
      { error: `Failed creating link token: ${error.message}` },
      { status: 500, headers: ADMIN_NOINDEX_HEADERS }
    );
  }

  const botUsername = (process.env.TELEGRAM_BOT_USERNAME ?? "")
    .trim()
    .replace(/^@/, "");

  return NextResponse.json(
    {
      ok: true,
      token: rawToken,
      expires_at: expiresAt,
      deep_link: botUsername
        ? `https://t.me/${botUsername}?start=${rawToken}`
        : null,
    },
    { status: 201, headers: ADMIN_NOINDEX_HEADERS }
  );
}