import { NextResponse } from "next/server";
import { z } from "zod";
import {
  ADMIN_COOKIE_NAME,
  ADMIN_NOINDEX_HEADERS,
  ADMIN_SESSION_TTL_SECONDS,
  createAdminSessionToken,
  isAdminAuthConfigured,
  isSecureRequest,
  verifyAdminPassword,
} from "@/lib/admin/auth";

const loginSchema = z.object({
  password: z.string().min(1, "Password is required").max(256),
});

export async function POST(req: Request) {
  if (!isAdminAuthConfigured()) {
    return NextResponse.json(
      { error: "Admin auth is not configured on the server." },
      { status: 503, headers: ADMIN_NOINDEX_HEADERS }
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

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid password payload" },
      { status: 400, headers: ADMIN_NOINDEX_HEADERS }
    );
  }

  if (!verifyAdminPassword(parsed.data.password)) {
    return NextResponse.json(
      { error: "Invalid admin password" },
      { status: 401, headers: ADMIN_NOINDEX_HEADERS }
    );
  }

  const token = createAdminSessionToken();
  const res = NextResponse.json({ ok: true }, { headers: ADMIN_NOINDEX_HEADERS });
  res.cookies.set({
    name: ADMIN_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    secure: isSecureRequest(req),
    path: "/",
    maxAge: ADMIN_SESSION_TTL_SECONDS,
  });

  return res;
}