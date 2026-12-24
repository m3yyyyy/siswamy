import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  ADMIN_NOINDEX_HEADERS,
  isSecureRequest,
} from "@/lib/admin/auth";

export async function POST(req: Request) {
  const res = NextResponse.json({ ok: true }, { headers: ADMIN_NOINDEX_HEADERS });
  res.cookies.set({
    name: ADMIN_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: isSecureRequest(req),
    path: "/",
    maxAge: 0,
  });
  return res;
}