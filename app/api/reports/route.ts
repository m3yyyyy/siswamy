import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSupabaseServerClient } from "@/lib/supabase/server";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const reportSchema = z
  .object({
    benefit_id: z.string().regex(UUID_REGEX, "Invalid benefit_id UUID"),
    report_type: z.enum([
      "STILL_WORKS",
      "DEAD_LINK",
      "POLICY_CHANGED",
      "AMOUNT_CHANGED",
      "EXPIRED",
      "OTHER",
    ]),
    details: z.string().trim().max(1000).optional().default(""),
    contact_email: z.union([z.string().email(), z.literal("")]).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.report_type !== "STILL_WORKS" && data.details.length < 10) {
      ctx.addIssue({
        code: "custom",
        path: ["details"],
        message: "Please provide at least 10 characters explaining what changed.",
      });
    }
  });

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
        error: "Invalid report submission",
        issues: parsed.error.issues.map((i) => ({
          path: i.path.join("."),
          message: i.message,
        })),
      },
      { status: 400 }
    );
  }

  const supabase = getSupabaseServerClient();

  if (!supabase) {
    console.info("[/api/reports demo-mode]", {
      benefit_id: parsed.data.benefit_id,
      report_type: parsed.data.report_type,
    });
    return NextResponse.json(
      {
        ok: true,
        mode: "local_json_demo",
        id: randomUUID(),
        message:
          "Thanks! Report validated in local demo mode (connect Supabase in Phase 3 to persist submissions).",
      },
      { status: 201, headers: { "X-Data-Source": "local_json" } }
    );
  }

  const { data, error } = await supabase
    .from("community_reports")
    .insert({
      benefit_id: parsed.data.benefit_id,
      report_type: parsed.data.report_type,
      details: parsed.data.details || null,
      reporter_email: parsed.data.contact_email || null,
      status: "OPEN",
    })
    .select("id")
    .single();

  if (error) {
    console.error("[/api/reports] Supabase insert error:", error.message);
    return NextResponse.json(
      { error: "Failed to save report" },
      { status: 500, headers: { "X-Data-Source": "supabase" } }
    );
  }

  return NextResponse.json(
    { ok: true, mode: "supabase", id: data.id },
    { status: 201, headers: { "X-Data-Source": "supabase" } }
  );
}