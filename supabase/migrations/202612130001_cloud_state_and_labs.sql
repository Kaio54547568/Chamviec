-- Cloud workspace persistence for full web state (authenticated users + anonymous guest tokens),
-- structured 3D lab completion records, and structured 2D roleplay attempt records.

create table if not exists public.cloud_workspaces (
  owner_key text primary key,
  user_id uuid references auth.users (id) on delete cascade,
  workspace_kind text not null check (workspace_kind in ('user', 'guest')),
  state_json jsonb not null default '{}'::jsonb,
  preferences jsonb not null default '{}'::jsonb,
  ai_reports_draft jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists cloud_workspaces_user_id_idx
  on public.cloud_workspaces (user_id);

create index if not exists cloud_workspaces_updated_at_idx
  on public.cloud_workspaces (updated_at desc);

create table if not exists public.lab_completions (
  owner_key text not null,
  user_id uuid references auth.users (id) on delete cascade,
  lab_id text not null,
  career_id text,
  summary text not null default '',
  reflection text,
  metrics jsonb not null default '{}'::jsonb,
  completed_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  primary key (owner_key, lab_id)
);

create index if not exists lab_completions_user_id_idx
  on public.lab_completions (user_id);

create index if not exists lab_completions_lab_id_idx
  on public.lab_completions (lab_id);

create table if not exists public.roleplay_attempts (
  owner_key text not null,
  user_id uuid references auth.users (id) on delete cascade,
  task_id text not null,
  career_id text not null,
  choices jsonb not null default '{}'::jsonb,
  score integer not null default 0,
  max_score integer not null default 0,
  completed_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  primary key (owner_key, task_id)
);

create index if not exists roleplay_attempts_user_id_idx
  on public.roleplay_attempts (user_id);

create index if not exists roleplay_attempts_task_id_idx
  on public.roleplay_attempts (task_id);

alter table public.cloud_workspaces enable row level security;
alter table public.lab_completions enable row level security;
alter table public.roleplay_attempts enable row level security;

revoke all on table public.cloud_workspaces from anon, authenticated;
revoke all on table public.lab_completions from anon, authenticated;
revoke all on table public.roleplay_attempts from anon, authenticated;

grant all on table public.cloud_workspaces to service_role;
grant all on table public.lab_completions to service_role;
grant all on table public.roleplay_attempts to service_role;
