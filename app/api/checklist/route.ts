import { NextResponse } from "next/server";
import { z } from "zod";
import { buildLocalChecklist } from "@/lib/benefits/localMatcher";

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

const querySchema = z.object({
  home_state: stateEnum.default("SGR"),
  campus_state: stateEnum.default("SGR"),
  is_muslim: z.enum(["true", "false"]).optional(),
});

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const parsed = querySchema.safeParse({
    home_state: searchParams.get("home_state") ?? undefined,
    campus_state: searchParams.get("campus_state") ?? undefined,
    is_muslim: searchParams.get("is_muslim") ?? undefined,
  });

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid checklist query parameters",
        issues: parsed.error.issues.map((i) => ({
          path: i.path.join("."),
          message: i.message,
        })),
      },
      { status: 400, headers: { "X-Data-Source": "local_json" } }
    );
  }

  const checklist = buildLocalChecklist({
    home_state: parsed.data.home_state,
    campus_state: parsed.data.campus_state,
    is_muslim:
      parsed.data.is_muslim === undefined
        ? null
        : parsed.data.is_muslim === "true",
  });

  return NextResponse.json(
    {
      source: "local_json",
      ...checklist,
    },
    { headers: { "X-Data-Source": "local_json" } }
  );
}