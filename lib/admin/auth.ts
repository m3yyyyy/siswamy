import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "siswamy_admin_session";
export const ADMIN_SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours

export const ADMIN_NOINDEX_HEADERS = {
  "X-Robots-Tag": "noindex, nofollow",
  "Cache-Control": "no-store",
} as const;

interface SessionPayload {
  role: "admin";
  exp: number;
  nonce: string;
}

function getSessionSecret(): string | null {
  const secret = (process.env.ADMIN_SESSION_SECRET ?? "").trim();
  return secret.length >= 32 ? secret : null;
}

export function isAdminAuthConfigured(): boolean {
  const password = (process.env.ADMIN_PASSWORD ?? "").trim();
  return password.length >= 1 && getSessionSecret() !== null;
}

function sha256(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

export function verifyAdminPassword(candidate: string): boolean {
  const configured = (process.env.ADMIN_PASSWORD ?? "").trim();
  if (!configured || !candidate) return false;
  return timingSafeEqual(sha256(candidate), sha256(configured));
}

function signPayload(payloadB64: string, secret: string): Buffer {
  return createHmac("sha256", secret).update(payloadB64, "utf8").digest();
}

export function createAdminSessionToken(): string {
  const secret = getSessionSecret();
  if (!secret) {
    throw new Error("ADMIN_SESSION_SECRET is missing or shorter than 32 characters.");
  }

  const payload: SessionPayload = {
    role: "admin",
    exp: Math.floor(Date.now() / 1000) + ADMIN_SESSION_TTL_SECONDS,
    nonce: randomBytes(8).toString("hex"),
  };

  const payloadB64 = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sigB64 = signPayload(payloadB64, secret).toString("base64url");
  return `${payloadB64}.${sigB64}`;
}

export function verifyAdminSessionToken(token: string | undefined | null): boolean {
  if (!token) return false;
  const secret = getSessionSecret();
  if (!secret) return false;

  const parts = token.split(".");
  if (parts.length !== 2 || !parts[0] || !parts[1]) return false;

  const [payloadB64, sigB64] = parts;
  const expectedSig = signPayload(payloadB64, secret);
  let providedSig: Buffer;
  try {
    providedSig = Buffer.from(sigB64, "base64url");
  } catch {
    return false;
  }

  if (providedSig.length !== expectedSig.length) return false;
  if (!timingSafeEqual(providedSig, expectedSig)) return false;

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8")
    ) as Partial<SessionPayload>;
    if (parsed.role !== "admin") return false;
    if (typeof parsed.exp !== "number") return false;
    return parsed.exp > Math.floor(Date.now() / 1000);
  } catch {
    return false;
  }
}

export function isSecureRequest(req: Request): boolean {
  const host = (req.headers.get("host") ?? "").toLowerCase();
  const isLocal = host.startsWith("localhost") || host.startsWith("127.0.0.1");
  if (process.env.NODE_ENV === "production" && !isLocal) return true;
  const proto = req.headers.get("x-forwarded-proto")?.split(",")[0].trim();
  return proto === "https" || req.url.startsWith("https://");
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminSessionToken(token);
}