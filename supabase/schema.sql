-- SiswaMY Benefits Hub — Phase 3 Schema & RLS
-- Safe to re-run (idempotent)

create extension if not exists pgcrypto;

-- Shared updated_at trigger function with locked search_path
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. Benefits catalog
create table if not exists public.benefits (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  category text not null check (
    category in (
      'FEDERAL_EDUCATION_AID',
      'STATE_GRANTS_ZAKAT',
      'FINANCING_SCHOLARSHIPS_TAX',
      'DEVICES_CONNECTIVITY',
      'TRANSPORT_FLIGHTS_LICENSE',
      'TECH_CLOUD_AI_PERKS',
      'BANKING_INSURANCE_WELFARE',
      'HEALTH_MENTAL_SCAM_SAFETY',
      'INTERNSHIP_LABOUR_ACADEMIC',
      'RETAIL_STREAMING_LEISURE',
      'CERTIFICATIONS_UPSKILLING'
    )
  ),
  provider_name text not null,
  provider_type text not null check (
    provider_type in ('FEDERAL', 'STATE', 'ZAKAT', 'CORPORATE', 'UNIVERSITY')
  ),
  title_en text not null,
  title_ms text not null,
  summary_en text not null,
  summary_ms text not null,
  value_highlight text not null,
  value_highlight_ms text,
  estimated_value_rm double precision not null default 0 check (estimated_value_rm >= 0),
  application_steps jsonb not null default '[]'::jsonb,
  required_documents text[] not null default '{}'::text[],
  required_documents_ms text[] not null default '{}'::text[],
  official_url text not null,
  verification_method text not null,
  warnings_en text,
  warnings_ms text,
  status text not null default 'ACTIVE' check (
    status in ('ACTIVE', 'UPCOMING', 'EXPIRED', 'PAUSED')
  ),
  is_emergency_resource boolean not null default false,
  search_keywords text[] not null default '{}'::text[],
  deadlines jsonb not null default '[]'::jsonb,
  last_verified_at timestamptz not null default now(),
  last_link_status integer,
  last_link_checked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_benefits_status_category
  on public.benefits (status, category);
create index if not exists idx_benefits_last_verified_at
  on public.benefits (last_verified_at);

drop trigger if exists trg_benefits_updated_at on public.benefits;
create trigger trg_benefits_updated_at
  before update on public.benefits
  for each row execute function public.set_updated_at();

-- 2. Eligibility rules (1:1 with benefits)
create table if not exists public.benefit_rules (
  benefit_id uuid primary key references public.benefits(id) on delete cascade,
  education_levels text[] not null default '{}'::text[],
  institution_types text[] not null default '{}'::text[],
  student_stages text[] not null default '{}'::text[],
  study_modes text[] not null default '{}'::text[],
  state_mode text not null default 'NONE' check (
    state_mode in ('NONE', 'HOME_STATE', 'CAMPUS_STATE')
  ),
  eligible_states text[] not null default '{}'::text[],
  requires_inter_region_travel boolean not null default false,
  income_tiers text[] not null default '{}'::text[],
  max_household_income_rm double precision,
  age_min integer,
  age_max integer,
  requires_malaysian_citizen boolean not null default true,
  requires_muslim boolean not null default false,
  requires_bumiputera boolean not null default false,
  requires_oku boolean not null default false,
  requires_ekasih boolean not null default false,
  requires_str_household boolean not null default false,
  requires_working_or_epf boolean not null default false,
  requires_edu_email boolean not null default false,
  ignores_income_if_oku boolean not null default false,
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_benefit_rules_updated_at on public.benefit_rules;
create trigger trg_benefit_rules_updated_at
  before update on public.benefit_rules
  for each row execute function public.set_updated_at();

-- 3. Freshie onboarding checklist items
create table if not exists public.checklist_items (
  id text primary key,
  phase text not null check (
    phase in ('BEFORE_REGISTRATION', 'FIRST_WEEK', 'FIRST_MONTH')
  ),
  order_index integer not null,
  title_en text not null,
  title_ms text not null,
  description_en text not null,
  description_ms text not null,
  dynamic_link_type text check (
    dynamic_link_type in ('HOME_STATE_GRANT', 'CAMPUS_TRANSIT', 'STATIC_SLUG')
    or dynamic_link_type is null
  ),
  linked_slug text references public.benefits(slug) on update cascade on delete set null,
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_checklist_items_updated_at on public.checklist_items;
create trigger trg_checklist_items_updated_at
  before update on public.checklist_items
  for each row execute function public.set_updated_at();

-- 4. Community reports (matches app/api/reports/route.ts)
create table if not exists public.community_reports (
  id uuid primary key default gen_random_uuid(),
  benefit_id uuid not null references public.benefits(id) on delete cascade,
  report_type text not null check (
    report_type in (
      'STILL_WORKS',
      'DEAD_LINK',
      'POLICY_CHANGED',
      'AMOUNT_CHANGED',
      'EXPIRED',
      'OTHER'
    )
  ),
  details text,
  reporter_email text,
  status text not null default 'OPEN' check (
    status in ('OPEN', 'RESOLVED', 'DISMISSED')
  ),
  admin_note text,
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);

create index if not exists idx_community_reports_status_created
  on public.community_reports (status, created_at desc);
create index if not exists idx_community_reports_benefit_id
  on public.community_reports (benefit_id);

-- 5. Telegram subscriptions & deep-link tokens (Phase 3C)
create table if not exists public.telegram_subscriptions (
  id uuid primary key default gen_random_uuid(),
  chat_id bigint not null unique,
  username text,
  first_name text,
  home_state text check (
    home_state in (
      'JHR','KDH','KTN','MLK','NSN','PHG','PNG','PRK',
      'PLS','SGR','TRG','SBH','SWK','WPKL','WPPJ','WPLB'
    )
    or home_state is null
  ),
  campus_state text check (
    campus_state in (
      'JHR','KDH','KTN','MLK','NSN','PHG','PNG','PRK',
      'PLS','SGR','TRG','SBH','SWK','WPKL','WPPJ','WPLB'
    )
    or campus_state is null
  ),
  is_active boolean not null default true,
  profile jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_telegram_subscriptions_updated_at on public.telegram_subscriptions;
create trigger trg_telegram_subscriptions_updated_at
  before update on public.telegram_subscriptions
  for each row execute function public.set_updated_at();

create table if not exists public.telegram_link_tokens (
  token_hash text primary key,
  profile jsonb not null default '{}'::jsonb,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_telegram_link_tokens_expires_at
  on public.telegram_link_tokens (expires_at);

create table if not exists public.reminder_logs (
  id uuid primary key default gen_random_uuid(),
  chat_id bigint not null references public.telegram_subscriptions(chat_id) on delete cascade,
  benefit_id uuid not null references public.benefits(id) on delete cascade,
  reminder_key text not null,
  sent_at timestamptz not null default now(),
  unique (chat_id, benefit_id, reminder_key)
);

-- 6. Matching RPC (mirrors lib/benefits/localMatcher.ts)
drop function if exists public.match_student_benefits(
  text, text, text, text, text, text, text, integer,
  boolean, boolean, boolean, boolean, boolean, boolean, boolean, boolean,
  double precision, boolean
);

create or replace function public.match_student_benefits(
  p_education_level text,
  p_institution_type text,
  p_student_stage text,
  p_study_mode text,
  p_home_state text,
  p_campus_state text,
  p_income_tier text,
  p_age integer,
  p_is_malaysian_citizen boolean,
  p_is_muslim boolean,
  p_is_bumiputera boolean,
  p_is_oku boolean,
  p_is_ekasih boolean,
  p_is_str_household boolean,
  p_is_working_student boolean,
  p_has_edu_email boolean,
  p_household_income_rm double precision default null,
  p_include_expired boolean default false
)
returns table (
  id uuid,
  slug text,
  category text,
  provider_name text,
  provider_type text,
  title_en text,
  title_ms text,
  summary_en text,
  summary_ms text,
  value_highlight text,
  value_highlight_ms text,
  estimated_value_rm double precision,
  application_steps jsonb,
  required_documents text[],
  required_documents_ms text[],
  official_url text,
  verification_method text,
  warnings_en text,
  warnings_ms text,
  status text,
  is_emergency_resource boolean,
  search_keywords text[],
  deadlines jsonb,
  last_verified_at timestamptz
)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    b.id,
    b.slug,
    b.category,
    b.provider_name,
    b.provider_type,
    b.title_en,
    b.title_ms,
    b.summary_en,
    b.summary_ms,
    b.value_highlight,
    b.value_highlight_ms,
    b.estimated_value_rm,
    b.application_steps,
    b.required_documents,
    b.required_documents_ms,
    b.official_url,
    b.verification_method,
    b.warnings_en,
    b.warnings_ms,
    b.status,
    b.is_emergency_resource,
    b.search_keywords,
    b.deadlines,
    b.last_verified_at
  from public.benefits b
  inner join public.benefit_rules r on r.benefit_id = b.id
  where
    (p_include_expired or b.status not in ('EXPIRED', 'PAUSED'))
    and (coalesce(cardinality(r.education_levels), 0) = 0 or p_education_level = any(r.education_levels))
    and (coalesce(cardinality(r.institution_types), 0) = 0 or p_institution_type = any(r.institution_types))
    and (coalesce(cardinality(r.student_stages), 0) = 0 or p_student_stage = any(r.student_stages))
    and (coalesce(cardinality(r.study_modes), 0) = 0 or p_study_mode = any(r.study_modes))
    and (
      r.state_mode = 'NONE'
      or (r.state_mode = 'HOME_STATE' and p_home_state = any(r.eligible_states))
      or (r.state_mode = 'CAMPUS_STATE' and p_campus_state = any(r.eligible_states))
    )
    and (
      not r.requires_inter_region_travel
      or (
        (p_home_state = any(array['SBH', 'SWK', 'WPLB']::text[]))
        <>
        (p_campus_state = any(array['SBH', 'SWK', 'WPLB']::text[]))
      )
    )
    and (
      (r.ignores_income_if_oku and p_is_oku)
      or (
        (coalesce(cardinality(r.income_tiers), 0) = 0 or p_income_tier = any(r.income_tiers))
        and (
          r.max_household_income_rm is null
          or p_household_income_rm is null
          or p_household_income_rm <= r.max_household_income_rm
        )
      )
    )
    and (r.age_min is null or p_age >= r.age_min)
    and (r.age_max is null or p_age <= r.age_max)
    and (not r.requires_malaysian_citizen or p_is_malaysian_citizen)
    and (not r.requires_muslim or p_is_muslim)
    and (not r.requires_bumiputera or p_is_bumiputera)
    and (not r.requires_oku or p_is_oku)
    and (not r.requires_ekasih or p_is_ekasih)
    and (not r.requires_str_household or p_is_str_household)
    and (not r.requires_working_or_epf or p_is_working_student)
    and (not r.requires_edu_email or p_has_edu_email)
  order by
    case b.status
      when 'ACTIVE' then 0
      when 'UPCOMING' then 1
      when 'PAUSED' then 2
      else 3
    end asc,
    b.estimated_value_rm desc,
    b.title_en asc;
$$;

-- 7. Strict RLS & Role Grants (server-side service_role / sb_secret_ only)
alter table public.benefits enable row level security;
alter table public.benefit_rules enable row level security;
alter table public.checklist_items enable row level security;
alter table public.community_reports enable row level security;
alter table public.telegram_subscriptions enable row level security;
alter table public.telegram_link_tokens enable row level security;
alter table public.reminder_logs enable row level security;

revoke all on table public.benefits from public, anon, authenticated;
revoke all on table public.benefit_rules from public, anon, authenticated;
revoke all on table public.checklist_items from public, anon, authenticated;
revoke all on table public.community_reports from public, anon, authenticated;
revoke all on table public.telegram_subscriptions from public, anon, authenticated;
revoke all on table public.telegram_link_tokens from public, anon, authenticated;
revoke all on table public.reminder_logs from public, anon, authenticated;

grant usage on schema public to service_role;
grant select, insert, update, delete on table public.benefits to service_role;
grant select, insert, update, delete on table public.benefit_rules to service_role;
grant select, insert, update, delete on table public.checklist_items to service_role;
grant select, insert, update, delete on table public.community_reports to service_role;
grant select, insert, update, delete on table public.telegram_subscriptions to service_role;
grant select, insert, update, delete on table public.telegram_link_tokens to service_role;
grant select, insert, update, delete on table public.reminder_logs to service_role;

revoke execute on function public.match_student_benefits(
  text, text, text, text, text, text, text, integer,
  boolean, boolean, boolean, boolean, boolean, boolean, boolean, boolean,
  double precision, boolean
) from public, anon, authenticated;

grant execute on function public.match_student_benefits(
  text, text, text, text, text, text, text, integer,
  boolean, boolean, boolean, boolean, boolean, boolean, boolean, boolean,
  double precision, boolean
) to service_role;