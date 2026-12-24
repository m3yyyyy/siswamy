import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;

  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex <= 0) continue;
    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
}

function slugToUuid(slug) {
  const hex = createHash("sha256").update(`siswamy:${slug}`).digest("hex");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-a${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
}

async function main() {
  loadEnvLocal();

  const url = (
    process.env.SUPABASE_URL ??
    process.env.NEXT_PUBLIC_SUPABASE_URL ??
    ""
  ).trim();
  const key = (
    process.env.SUPABASE_SECRET_KEY ??
    process.env.SUPABASE_SERVICE_ROLE_KEY ??
    ""
  ).trim();

  if (!url || !key) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL (or SUPABASE_URL) or SUPABASE_SECRET_KEY in .env.local"
    );
  }
  if (key.includes("PASTE_HERE") || key.startsWith("sb_publishable_")) {
    throw new Error(
      "SUPABASE_SECRET_KEY must be your server-side sb_secret_... key, not a placeholder or publishable key."
    );
  }

  const resetVerified = process.argv.includes("--reset-verified");
  const seedPath = path.resolve(process.cwd(), "data/seed_benefits.json");
  const seed = JSON.parse(fs.readFileSync(seedPath, "utf8"));
  const defaultVerifiedAt = `${seed.metadata.generated_at}T00:00:00.000Z`;

  const supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // Preserve existing last_verified_at timestamps unless --reset-verified is passed
  const { data: existingRows, error: existingErr } = await supabase
    .from("benefits")
    .select("slug, last_verified_at");
  if (existingErr) throw new Error(`Failed reading existing benefits: ${existingErr.message}`);

  const existingVerifiedBySlug = new Map(
    (existingRows ?? []).map((row) => [row.slug, row.last_verified_at])
  );

  const benefitPayloads = seed.benefits.map((b) => ({
    id: slugToUuid(b.slug),
    slug: b.slug,
    category: b.category,
    provider_name: b.provider_name,
    provider_type: b.provider_type,
    title_en: b.title_en,
    title_ms: b.title_ms,
    summary_en: b.summary_en,
    summary_ms: b.summary_ms,
    value_highlight: b.value_highlight,
    value_highlight_ms: b.value_highlight_ms ?? null,
    estimated_value_rm: Number(b.estimated_value_rm ?? 0),
    application_steps: b.application_steps ?? [],
    required_documents: b.required_documents ?? [],
    required_documents_ms: b.required_documents_ms ?? [],
    official_url: b.official_url,
    verification_method: b.verification_method,
    warnings_en: b.warnings_en ?? null,
    warnings_ms: b.warnings_ms ?? null,
    status: b.status,
    is_emergency_resource: Boolean(b.is_emergency_resource),
    search_keywords: b.search_keywords ?? [],
    deadlines: b.deadlines ?? [],
    last_verified_at: resetVerified
      ? defaultVerifiedAt
      : (existingVerifiedBySlug.get(b.slug) ?? defaultVerifiedAt),
  }));

  const { error: benefitsErr } = await supabase
    .from("benefits")
    .upsert(benefitPayloads, { onConflict: "slug" });
  if (benefitsErr) throw new Error(`Failed upserting benefits: ${benefitsErr.message}`);

  const rulePayloads = seed.benefits.map((b) => ({
    benefit_id: slugToUuid(b.slug),
    education_levels: b.rules.education_levels ?? [],
    institution_types: b.rules.institution_types ?? [],
    student_stages: b.rules.student_stages ?? [],
    study_modes: b.rules.study_modes ?? [],
    state_mode: b.rules.state_mode ?? "NONE",
    eligible_states: b.rules.eligible_states ?? [],
    requires_inter_region_travel: Boolean(b.rules.requires_inter_region_travel),
    income_tiers: b.rules.income_tiers ?? [],
    max_household_income_rm: b.rules.max_household_income_rm ?? null,
    age_min: b.rules.age_min ?? null,
    age_max: b.rules.age_max ?? null,
    requires_malaysian_citizen: Boolean(b.rules.requires_malaysian_citizen),
    requires_muslim: Boolean(b.rules.requires_muslim),
    requires_bumiputera: Boolean(b.rules.requires_bumiputera),
    requires_oku: Boolean(b.rules.requires_oku),
    requires_ekasih: Boolean(b.rules.requires_ekasih),
    requires_str_household: Boolean(b.rules.requires_str_household),
    requires_working_or_epf: Boolean(b.rules.requires_working_or_epf),
    requires_edu_email: Boolean(b.rules.requires_edu_email),
    ignores_income_if_oku: Boolean(b.rules.ignores_income_if_oku),
  }));

  const { error: rulesErr } = await supabase
    .from("benefit_rules")
    .upsert(rulePayloads, { onConflict: "benefit_id" });
  if (rulesErr) throw new Error(`Failed upserting benefit_rules: ${rulesErr.message}`);

  const checklistPayloads = (seed.checklist_items ?? []).map((item) => ({
    id: item.id,
    phase: item.phase,
    order_index: item.order_index,
    title_en: item.title_en,
    title_ms: item.title_ms,
    description_en: item.description_en,
    description_ms: item.description_ms,
    dynamic_link_type: item.dynamic_link_type ?? null,
    linked_slug: item.linked_slug ?? null,
  }));

  if (checklistPayloads.length > 0) {
    const { error: chkErr } = await supabase
      .from("checklist_items")
      .upsert(checklistPayloads, { onConflict: "id" });
    if (chkErr) throw new Error(`Failed upserting checklist_items: ${chkErr.message}`);
  }

  // Verify row counts & RPC parity
  const [bCount, rCount, cCount, rpcCheck] = await Promise.all([
    supabase.from("benefits").select("*", { count: "exact", head: true }),
    supabase.from("benefit_rules").select("*", { count: "exact", head: true }),
    supabase.from("checklist_items").select("*", { count: "exact", head: true }),
    supabase.rpc("match_student_benefits", {
      p_education_level: "DEGREE",
      p_institution_type: "IPTA",
      p_student_stage: "CURRENT",
      p_study_mode: "FULL_TIME",
      p_home_state: "KTN",
      p_campus_state: "SGR",
      p_income_tier: "B40",
      p_age: 22,
      p_is_malaysian_citizen: true,
      p_is_muslim: true,
      p_is_bumiputera: true,
      p_is_oku: false,
      p_is_ekasih: false,
      p_is_str_household: true,
      p_is_working_student: false,
      p_has_edu_email: true,
      p_household_income_rm: null,
      p_include_expired: false,
    }),
  ]);

  if (rpcCheck.error) {
    throw new Error(`RPC check failed: ${rpcCheck.error.message}`);
  }

  console.log("Seed complete!");
  console.log(`benefits rows: ${bCount.count}`);
  console.log(`benefit_rules rows: ${rCount.count}`);
  console.log(`checklist_items rows: ${cCount.count}`);
  console.log(`RPC KTN->SGR B40 matches: ${rpcCheck.data?.length ?? 0} (expected 21)`);
  console.log(`Sample BM highlight: ${rpcCheck.data?.[0]?.value_highlight_ms ?? "(missing)"}`);
}

main().catch((err) => {
  console.error("Seed failed:", err.message);
  process.exit(1);
});