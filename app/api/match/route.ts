import { NextResponse } from "next/server";
import {
  getLocalCatalogCount,
  matchLocalBenefits,
  studentProfileSchema,
} from "@/lib/benefits/localMatcher";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload" },
      { status: 400, headers: { "X-Data-Source": "local_json" } }
    );
  }

  const parsed = studentProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid student profile fields",
        issues: parsed.error.issues.map((i) => ({
          path: i.path.join("."),
          message: i.message,
        })),
      },
      { status: 400, headers: { "X-Data-Source": "local_json" } }
    );
  }

  const profile = parsed.data;
  const supabase = getSupabaseServerClient();

  if (supabase) {
    try {
      const { data, error } = await supabase.rpc("match_student_benefits", {
        p_education_level: profile.education_level,
        p_institution_type: profile.institution_type,
        p_student_stage: profile.student_stage,
        p_study_mode: profile.study_mode,
        p_home_state: profile.home_state,
        p_campus_state: profile.campus_state,
        p_income_tier: profile.income_tier,
        p_age: profile.age,
        p_is_malaysian_citizen: profile.is_malaysian_citizen,
        p_is_muslim: profile.is_muslim,
        p_is_bumiputera: profile.is_bumiputera,
        p_is_oku: profile.is_oku,
        p_is_ekasih: profile.is_ekasih,
        p_is_str_household: profile.is_str_household,
        p_is_working_student: profile.is_working_student,
        p_has_edu_email: profile.has_edu_email,
        p_household_income_rm: profile.household_income_rm ?? null,
        p_include_expired: profile.include_expired ?? false,
      });

      if (!error && Array.isArray(data) && data.length > 0) {
        return NextResponse.json(
          {
            source: "supabase",
            total_catalog: getLocalCatalogCount(),
            count: data.length,
            benefits: data,
          },
          { headers: { "X-Data-Source": "supabase" } }
        );
      }
    } catch (err) {
      console.warn("[/api/match] Supabase RPC unavailable, falling back to local JSON:", err);
    }
  }

  const benefits = matchLocalBenefits(profile);

  return NextResponse.json(
    {
      source: "local_json",
      total_catalog: getLocalCatalogCount(),
      count: benefits.length,
      benefits,
    },
    { headers: { "X-Data-Source": "local_json" } }
  );
}