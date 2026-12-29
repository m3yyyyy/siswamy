import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { notifyAdminNewReport } from "@/lib/telegram/adminNotify";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const optionalHttpUrl = z
  .string()
  .trim()
  .max(1000)
  .optional()
  .default("")
  .refine((val) => {
    if (!val) return true;
    try {
      const parsed = new URL(val);
      return parsed.protocol === "http:" || parsed.protocol === "https:";
    } catch {
      return false;
    }
  }, "Official URL must start with http:// or https://");

const reportSchema = z
  .object({
    benefit_id: z.string().trim().max(120).nullable().optional(),
    submission_kind: z
      .enum(["OUTDATED", "MISSING", "FEEDBACK", "VERIFY"])
      .optional()
      .default("OUTDATED"),
    source_route: z.string().trim().max(64).optional().default("/benefits"),
    entity_slug: z.string().trim().max(140).optional().default(""),
    entity_title: z.string().trim().max(220).optional().default(""),
    reference_url: optionalHttpUrl,
    report_type: z
      .enum([
        "STILL_WORKS",
        "DEAD_LINK",
        "POLICY_CHANGED",
        "AMOUNT_CHANGED",
        "EXPIRED",
        "OTHER",
      ])
      .default("OTHER"),
    details: z.string().trim().max(1000).optional().default(""),
    contact_email: z.union([z.string().email(), z.literal("")]).optional(),
    website_hp: z.string().max(200).optional().default(""),
  })
  .superRefine((data, ctx) => {
    if (data.website_hp) return; // Honeypot handled silently in handler
    if (data.report_type !== "STILL_WORKS" && data.details.length < 10) {
      ctx.addIssue({
        code: "custom",
        path: ["details"],
        message: "Please provide at least 10 characters explaining what changed or should be added.",
      });
    }
  });

function buildStoredDetails(parsed: z.infer<typeof reportSchema>): string | null {
  const parts: string[] = [];
  const hasContextTag =
    parsed.submission_kind !== "OUTDATED" ||
    parsed.source_route !== "/benefits" ||
    Boolean(parsed.entity_title && (!parsed.benefit_id || !UUID_REGEX.test(parsed.benefit_id)));

  if (hasContextTag) {
    const header = `[${parsed.submission_kind} · ${parsed.source_route}]${
      parsed.entity_title ? ` ${parsed.entity_title}` : ""
    }`;
    parts.push(header);
  }
  if (parsed.details) {
    parts.push(parsed.details);
  }
  if (parsed.reference_url) {
    parts.push(`URL: ${parsed.reference_url}`);
  }

  const combined = parts.join("\n").trim();
  return combined ? combined.slice(0, 1000) : null;
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload" },
      { status: 400 }
    );
  }

  const parsed = reportSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Invalid report submission",
        issues: parsed.error.issues.map((i) => ({
          path: i.path.join("."),
          message: i.message,
        })),
      },
      { status: 400 }
    );
  }

  const input = parsed.data;

  // Silent honeypot discard for automated bots
  if (input.website_hp) {
    return NextResponse.json(
      { ok: true, id: randomUUID() },
      { status: 201 }
    );
  }

  const validBenefitUuid =
    input.benefit_id && UUID_REGEX.test(input.benefit_id)
      ? input.benefit_id
      : null;

  const storedDetails = buildStoredDetails(input);
  const shouldPingTelegram =
    input.report_type !== "STILL_WORKS" || Boolean(input.details);

  const supabase = getSupabaseServerClient();

  if (!supabase) {
    const pinged = shouldPingTelegram
      ? await notifyAdminNewReport({
          submissionKind: input.submission_kind,
          reportType: input.report_type,
          sourceRoute: input.source_route,
          entityTitle: input.entity_title || undefined,
          entitySlug: input.entity_slug || undefined,
          referenceUrl: input.reference_url || undefined,
          details: input.details || undefined,
          reporterEmail: input.contact_email || undefined,
          savedToDb: false,
        })
      : false;

    console.info("[/api/reports demo-mode]", {
      benefit_id: validBenefitUuid,
      submission_kind: input.submission_kind,
      source_route: input.source_route,
      report_type: input.report_type,
      pinged,
    });

    return NextResponse.json(
      {
        ok: true,
        mode: pinged ? "telegram_admin" : "local_json_demo",
        id: randomUUID(),
      },
      { status: 201, headers: { "X-Data-Source": "local_json" } }
    );
  }

  let savedId: string | null = null;
  let savedToDb = false;

  const { data, error } = await supabase
    .from("community_reports")
    .insert({
      benefit_id: validBenefitUuid,
      report_type: input.report_type,
      details: storedDetails,
      reporter_email: input.contact_email || null,
      status: "OPEN",
    })
    .select("id")
    .single();

  if (error) {
    // If community_reports.benefit_id still has NOT NULL for non-benefit submissions (/compete, /tools, Missing Listing),
    // fall back gracefully to instant Telegram admin ping instead of failing the student's submission.
    const isNotNullBenefitErr =
      !validBenefitUuid &&
      (error.code === "23502" || /null value in column "benefit_id"/i.test(error.message));

    if (!isNotNullBenefitErr) {
      console.error("[/api/reports] Supabase insert error:", error.message);
      return NextResponse.json(
        { error: "Failed to save report" },
        { status: 500, headers: { "X-Data-Source": "supabase" } }
      );
    }

    console.info(
      "[/api/reports] Non-benefit submission bypassed NOT NULL benefit_id; forwarding via Telegram admin ping."
    );
  } else if (data?.id) {
    savedId = data.id;
    savedToDb = true;
  }

  const pinged = shouldPingTelegram
    ? await notifyAdminNewReport({
        submissionKind: input.submission_kind,
        reportType: input.report_type,
        sourceRoute: input.source_route,
        entityTitle: input.entity_title || undefined,
        entitySlug: input.entity_slug || undefined,
        referenceUrl: input.reference_url || undefined,
        details: input.details || undefined,
        reporterEmail: input.contact_email || undefined,
        savedToDb,
      })
    : false;

  return NextResponse.json(
    {
      ok: true,
      mode: savedToDb ? "supabase" : pinged ? "telegram_admin" : "accepted",
      id: savedId ?? randomUUID(),
      telegram_notified: pinged,
    },
    { status: 201, headers: { "X-Data-Source": savedToDb ? "supabase" : "telegram" } }
  );
}
