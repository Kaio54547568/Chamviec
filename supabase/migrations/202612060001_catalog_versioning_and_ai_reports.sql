-- Idempotent migration for catalog versioning/admin-edit tracking,
-- minimal non-PII AI report ingestion, and typed consultation experts storage.
-- Review before applying to production; never auto-run against production DB.

begin;

-- 1. Catalog versioning & admin-edit reconciliation columns
alter table public.catalog
  add column if not exists schema_version integer not null default 1;

alter table public.catalog
  add column if not exists content_version text not null default '2026.11.07';

alter table public.catalog
  add column if not exists edited_by_admin boolean not null default false;

alter table public.catalog
  add column if not exists admin_edited_at timestamptz;

alter table public.catalog
  add column if not exists updated_at timestamptz not null default now();

create index if not exists idx_catalog_kind_updated
  on public.catalog (kind, updated_at desc);

-- 2. Honest AI response report ingestion (minimal non-PII columns)
create table if not exists public.ai_reports (
  id uuid primary key default gen_random_uuid(),
  message_id text not null,
  reason text not null check (reason in ('inaccurate', 'inappropriate', 'unsafe', 'other')),
  note text,
  assistant_excerpt text not null,
  language text not null default 'vi' check (language in ('vi', 'en')),
  context_tab text,
  created_at timestamptz not null default now()
);

create index if not exists idx_ai_reports_created_at
  on public.ai_reports (created_at desc);

alter table public.ai_reports enable row level security;
revoke all on public.ai_reports from anon, authenticated;
grant all on public.ai_reports to service_role;

-- 3. Consultation experts table (strictly empty by default until verified experts are onboarded)
create table if not exists public.consultation_experts (
  id text primary key,
  slug text not null unique,
  name text not null,
  avatar_url text,
  avatar_alt text,
  title text,
  organization text,
  specialties jsonb not null default '[]'::jsonb,
  bio text,
  verified_credentials jsonb not null default '[]'::jsonb,
  languages jsonb not null default '[]'::jsonb,
  formats jsonb not null default '[]'::jsonb,
  publish_status text not null default 'draft' check (publish_status in ('draft', 'published', 'unpublished')),
  provenance jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_consultation_experts_status
  on public.consultation_experts (publish_status);

alter table public.consultation_experts enable row level security;
revoke all on public.consultation_experts from anon, authenticated;
grant all on public.consultation_experts to service_role;

commit;
