-- Run this once in Supabase: Dashboard → SQL Editor → New query → paste → Run.

create table if not exists public.apps (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null,
  url text not null,
  description text not null default '',
  category text not null default 'General',
  tags text[] not null default '{}',
  icon_seed text not null,
  icon_style text not null default 'auto',
  icon_glyph text,
  favorite boolean not null default false,
  position integer not null default 0,
  open_count integer not null default 0,
  last_opened_at timestamptz,
  status text not null default 'unknown',
  status_checked_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists apps_user_position on public.apps (user_id, position);

alter table public.apps enable row level security;

drop policy if exists "Users manage their own apps" on public.apps;
create policy "Users manage their own apps" on public.apps
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
