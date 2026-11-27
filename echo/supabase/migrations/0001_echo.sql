-- ECHO schema for accounts, sync and opt-in community statistics (Phase 2).
-- Every table holding personal data has row level security: a user can only
-- ever read or write their own rows. Community statistics are exposed only
-- through an aggregate function that suppresses groups smaller than 30.

create extension if not exists "pgcrypto";

-- Profiles -------------------------------------------------------------------
create table public.profiles (
  user_id uuid primary key references auth.users on delete cascade,
  nickname text check (char_length(nickname) <= 60),
  age_group text,
  city text check (char_length(city) <= 80),
  locality text check (char_length(locality) <= 80),
  setting text check (setting in ('urban', 'semi_urban', 'rural')),
  household_size int not null default 1 check (household_size between 1 and 30),
  decider text,
  weekly_reminder boolean not null default false,
  community_consent boolean not null default false, -- off unless the person opts in
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Questionnaire responses (one row per assessment taken) ----------------------
create table public.assessments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  answers jsonb not null,
  started_at timestamptz not null,
  completed_at timestamptz
);

-- Weekly score records. The algorithm version is stored with each result,
-- and results are never recalculated, so history survives algorithm changes.
create table public.score_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  week text not null check (week ~ '^\d{4}-W\d{2}$'),
  source text not null check (source in ('baseline', 'checkin')),
  weekly jsonb,
  habits jsonb not null,
  inputs jsonb not null,
  result jsonb not null,
  algorithm_version text not null,
  overall int check (overall between 0 and 100),
  food int check (food between 0 and 100),
  plastic int check (plastic between 0 and 100),
  clothing int check (clothing between 0 and 100),
  created_at timestamptz not null default now()
);
-- One check-in per person per week: re-submitting replaces, never duplicates.
create unique index score_records_one_checkin_per_week on public.score_records (user_id, week) where source = 'checkin';

-- Quick-log events --------------------------------------------------------------
create table public.consumption_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  ts timestamptz not null,
  week text not null,
  kind text not null check (kind in ('food_binned','takeaway','plastic_used','plastic_avoided','clothing_new','clothing_secondhand','clothing_repaired')),
  item text,
  qty numeric not null check (qty >= 0 and qty <= 100000)
);

-- Goals ----------------------------------------------------------------------------
create table public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  title text not null,
  metric text not null,
  comparator text not null check (comparator in ('lte', 'gte')),
  target numeric not null,
  weeks int not null check (weeks between 1 and 52),
  start_week text not null,
  source text not null,
  archived boolean not null default false,
  created_at timestamptz not null default now()
);

-- Ripple Points ledger: the key makes each eligible event count once.
create table public.ripple_points (
  user_id uuid not null references auth.users on delete cascade,
  key text not null,
  points int not null,
  label text not null,
  awarded_at timestamptz not null default now(),
  primary key (user_id, key)
);

create table public.badges (
  user_id uuid not null references auth.users on delete cascade,
  badge_id text not null,
  earned_at timestamptz not null default now(),
  primary key (user_id, badge_id)
);

-- Whole-state snapshot used by the current client sync.
create table public.echo_snapshots (
  user_id uuid primary key references auth.users on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

-- Verified national statistics (public, read-only).
create table public.environmental_stats (
  id text primary key,
  category text not null,
  value numeric not null,
  unit text not null,
  reporting_period text not null,
  scope text not null,
  source_name text not null,
  source_url text not null,
  verified_at date
);

-- Row level security -------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.assessments enable row level security;
alter table public.score_records enable row level security;
alter table public.consumption_events enable row level security;
alter table public.goals enable row level security;
alter table public.ripple_points enable row level security;
alter table public.badges enable row level security;
alter table public.echo_snapshots enable row level security;
alter table public.environmental_stats enable row level security;

do $$
declare t text;
begin
  foreach t in array array['profiles','assessments','score_records','consumption_events','goals','ripple_points','badges','echo_snapshots'] loop
    execute format('create policy "own rows" on public.%I for all using (auth.uid() = user_id) with check (auth.uid() = user_id)', t);
  end loop;
end $$;

create policy "public read" on public.environmental_stats for select using (true);

-- Community statistics -------------------------------------------------------------
-- Returns aggregates only, and nothing at all for cohorts under 30 distinct,
-- consenting people with a check-in in the last 4 weeks. Runs as definer so it
-- can aggregate across users without exposing any row.
create or replace function public.community_stats(p_city text)
returns table (participants int, median_overall numeric, median_food numeric, median_plastic numeric, median_clothing numeric, period_start date)
language sql
security definer
set search_path = public
as $$
  with latest as (
    select distinct on (s.user_id) s.user_id, s.overall, s.food, s.plastic, s.clothing
    from score_records s
    join profiles p on p.user_id = s.user_id
    where p.community_consent
      and lower(p.city) = lower(p_city)
      and s.source = 'checkin'
      and s.created_at > now() - interval '28 days'
    order by s.user_id, s.created_at desc
  )
  select count(*)::int,
         percentile_cont(0.5) within group (order by overall),
         percentile_cont(0.5) within group (order by food),
         percentile_cont(0.5) within group (order by plastic),
         percentile_cont(0.5) within group (order by clothing),
         (now() - interval '28 days')::date
  from latest
  having count(*) >= 30;
$$;

revoke all on function public.community_stats(text) from public;
grant execute on function public.community_stats(text) to authenticated;
