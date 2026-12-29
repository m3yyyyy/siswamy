import { NextResponse } from "next/server";
import { z } from "zod";
import { ADMIN_NOINDEX_HEADERS, isAdminAuthenticated } from "@/lib/admin/auth";
import { getSupabaseServerClient } from "@/lib/supabase/server";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const httpUrlSchema = z
  .string()
  .trim()
  .min(1)
  .max(2048)
  .refine((val) => {
    try {
      const parsed = new URL(val);
      return parsed.protocol === "https:" || parsed.protocol === "http:";
    } catch {
      return false;
    }
  }, "URL must start with http:// or https://");

const patchSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("update_report"),
    report_id: z.string().regex(UUID_REGEX, "Invalid report_id UUID"),
    status: z.enum(["OPEN", "RESOLVED", "DISMISSED"]),
    admin_note: z.string().trim().max(1000).optional(),
    mark_benefit_verified: z.boolean().optional().default(false),
  }),
  z.object({
    action: z.literal("verify_benefit"),
    benefit_id: z.string().regex(UUID_REGEX, "Invalid benefit_id UUID"),
    status: z.enum(["ACTIVE", "UPCOMING", "EXPIRED", "PAUSED"]).optional(),
    official_url: httpUrlSchema.optional(),
  }),
]);

const STALE_DAYS = 60;

interface JoinedBenefitSummary {
  slug: string;
  title_en: string;
  status: string;
  official_url: string;
  last_verified_at: string;
}

function unwrapBenefit(
  raw: JoinedBenefitSummary | JoinedBenefitSummary[] | null | undefined
): JoinedBenefitSummary | null {
  if (!raw) return null;
  return Array.isArray(raw) ? (raw[0] ?? null) : raw;
}

export async function GET(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: ADMIN_NOINDEX_HEADERS }
    );
  }

  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      {
        error: "Supabase is not configured. Check NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY.",
      },
      { status: 503, headers: { ...ADMIN_NOINDEX_HEADERS, "X-Data-Source": "local_json" } }
    );
  }

  const { searchParams } = new URL(req.url);
  const statusParam = (searchParams.get("status") ?? "OPEN").toUpperCase();
  const allowedStatuses = new Set(["OPEN", "RESOLVED", "DISMISSED", "ALL"]);
  const statusFilter = allowedStatuses.has(statusParam) ? statusParam : "OPEN";

  let reportsQuery = supabase
    .from("community_reports")
    .select(
      "id, benefit_id, report_type, details, reporter_email, status, admin_note, created_at, resolved_at, benefits(slug, title_en, status, official_url, last_verified_at)"
    )
    .order("created_at", { ascending: false })
    .limit(100);

  if (statusFilter !== "ALL") {
    reportsQuery = reportsQuery.eq("status", statusFilter);
  }

  const [reportsRes, openCountRes, benefitsRes] = await Promise.all([
    reportsQuery,
    supabase
      .from("community_reports")
      .select("*", { count: "exact", head: true })
      .eq("status", "OPEN"),
    supabase
      .from("benefits")
      .select(
        "id, slug, provider_name, title_en, status, official_url, last_verified_at, last_link_status, last_link_checked_at"
      )
      .order("last_verified_at", { ascending: true }),
  ]);

  if (reportsRes.error) {
    return NextResponse.json(
      { error: `Failed loading reports: ${reportsRes.error.message}` },
      { status: 500, headers: { ...ADMIN_NOINDEX_HEADERS, "X-Data-Source": "supabase" } }
    );
  }
  if (benefitsRes.error) {
    return NextResponse.json(
      { error: `Failed loading benefits: ${benefitsRes.error.message}` },
      { status: 500, headers: { ...ADMIN_NOINDEX_HEADERS, "X-Data-Source": "supabase" } }
    );
  }

  const staleCutoffMs = Date.now() - STALE_DAYS * 24 * 60 * 60 * 1000;
  const allBenefits = benefitsRes.data ?? [];

  const flaggedBenefits = allBenefits.filter((b) => {
    const verifiedMs = Date.parse(b.last_verified_at);
    const isStale = Number.isNaN(verifiedMs) || verifiedMs < staleCutoffMs;
    const isBrokenLink =
      b.last_link_status !== null &&
      (b.last_link_status === 0 || b.last_link_status >= 400);
    const isInactive = b.status === "EXPIRED" || b.status === "PAUSED";
    return isStale || isBrokenLink || isInactive;
  });

  const watchlist =
    flaggedBenefits.length > 0 ? flaggedBenefits : allBenefits.slice(0, 10);

  const reports = (reportsRes.data ?? []).map((row) => ({
    id: row.id,
    benefit_id: row.benefit_id,
    report_type: row.report_type,
    details: row.details,
    reporter_email: row.reporter_email,
    status: row.status,
    admin_note: row.admin_note,
    created_at: row.created_at,
    resolved_at: row.resolved_at,
    benefit: unwrapBenefit(
      row.benefits as JoinedBenefitSummary | JoinedBenefitSummary[] | null
    ),
  }));

  const stats = {
    open_reports: openCountRes.count ?? 0,
    total_benefits: allBenefits.length,
    flagged_watchlist: flaggedBenefits.length,
    stale_count: allBenefits.filter(
      (b) => Date.parse(b.last_verified_at) < staleCutoffMs
    ).length,
    inactive_count: allBenefits.filter(
      (b) => b.status === "EXPIRED" || b.status === "PAUSED"
    ).length,
    broken_link_count: allBenefits.filter(
      (b) =>
        b.last_link_status !== null &&
        (b.last_link_status === 0 || b.last_link_status >= 400)
    ).length,
  };

  return NextResponse.json(
    {
      source: "supabase",
      filter: statusFilter,
      stale_days_threshold: STALE_DAYS,
      watchlist_showing_fallback: flaggedBenefits.length === 0,
      stats,
      reports,
      watchlist,
    },
    { headers: { ...ADMIN_NOINDEX_HEADERS, "X-Data-Source": "supabase" } }
  );
}

export async function PATCH(req: Request) {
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

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload" },
      { status: 400, headers: ADMIN_NOINDEX_HEADERS }
    );
  }

  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid triage update payload",
        issues: parsed.error.issues.map((i) => ({
          path: i.path.join("."),
          message: i.message,
        })),
      },
      { status: 400, headers: ADMIN_NOINDEX_HEADERS }
    );
  }

  const payload = parsed.data;
  const nowIso = new Date().toISOString();

  if (payload.action === "update_report") {
    const { data: updated, error } = await supabase
      .from("community_reports")
      .update({
        status: payload.status,
        admin_note: payload.admin_note ?? null,
        resolved_at: payload.status === "OPEN" ? null : nowIso,
      })
      .eq("id", payload.report_id)
      .select("id, benefit_id, status")
      .single();

    if (error || !updated) {
      return NextResponse.json(
        { error: error?.message ?? "Report not found" },
        { status: error ? 500 : 404, headers: ADMIN_NOINDEX_HEADERS }
      );
    }

    if (payload.mark_benefit_verified && payload.status === "RESOLVED" && updated.benefit_id) {
      const { error: verifyErr } = await supabase
        .from("benefits")
        .update({ last_verified_at: nowIso })
        .eq("id", updated.benefit_id);

      if (verifyErr) {
        return NextResponse.json(
          { error: `Report resolved, but failed verifying benefit: ${verifyErr.message}` },
          { status: 500, headers: ADMIN_NOINDEX_HEADERS }
        );
      }
    }

    return NextResponse.json(
      { ok: true, report: updated },
      { headers: { ...ADMIN_NOINDEX_HEADERS, "X-Data-Source": "supabase" } }
    );
  }

  const benefitUpdates: {
    last_verified_at: string;
    status?: string;
    official_url?: string;
  } = { last_verified_at: nowIso };

  if (payload.status) benefitUpdates.status = payload.status;
  if (payload.official_url) benefitUpdates.official_url = payload.official_url;

  const { data: updatedBenefit, error: bErr } = await supabase
    .from("benefits")
    .update(benefitUpdates)
    .eq("id", payload.benefit_id)
    .select("id, slug, status, last_verified_at")
    .single();

  if (bErr || !updatedBenefit) {
    return NextResponse.json(
      { error: bErr?.message ?? "Benefit not found" },
      { status: bErr ? 500 : 404, headers: ADMIN_NOINDEX_HEADERS }
    );
  }

  return NextResponse.json(
    { ok: true, benefit: updatedBenefit },
    { headers: { ...ADMIN_NOINDEX_HEADERS, "X-Data-Source": "supabase" } }
  );
}