-- Portfolio admin: projects, screenshots and contact messages.
-- Applied automatically by the Supabase GitHub integration when merged to main,
-- or run by hand: Dashboard → SQL Editor → New query → paste → Run.
-- Safe to re-run: every statement checks before it creates.

-- ─── Admins ─────────────────────────────────────────────────────────────
-- Only users listed here can edit projects or read messages.
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table public.admins enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

drop policy if exists "admins read own row" on public.admins;
create policy "admins read own row" on public.admins
  for select to authenticated using (user_id = auth.uid());

-- ─── Projects ───────────────────────────────────────────────────────────
create table if not exists public.projects (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique,
  title       text not null,
  description text not null default '',
  tags        text[] not null default '{}',
  filter_ids  text[] not null default '{}',   -- aiml, fullstack, freelance, opensource, hackathon, research
  href        text,                            -- main link (site, repo or paper)
  github_url  text,
  live_url    text,
  images      text[] not null default '{}',    -- public screenshot URLs, first one is the cover
  sort_order  integer not null default 0,      -- lower shows first
  published   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
alter table public.projects enable row level security;

drop policy if exists "anyone reads published projects" on public.projects;
create policy "anyone reads published projects" on public.projects
  for select using (published or public.is_admin());

drop policy if exists "admins write projects" on public.projects;
create policy "admins write projects" on public.projects
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists projects_touch on public.projects;
create trigger projects_touch before update on public.projects
  for each row execute function public.touch_updated_at();

-- ─── Contact messages ───────────────────────────────────────────────────
create table if not exists public.messages (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (char_length(name) between 1 and 120),
  email      text not null check (char_length(email) between 3 and 254 and email like '%@%'),
  message    text not null check (char_length(message) between 1 and 5000),
  read       boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.messages enable row level security;

-- Visitors can send a message but never read one back.
drop policy if exists "anyone sends a message" on public.messages;
create policy "anyone sends a message" on public.messages
  for insert to anon, authenticated with check (read = false);

drop policy if exists "admins read messages" on public.messages;
create policy "admins read messages" on public.messages
  for select to authenticated using (public.is_admin());

drop policy if exists "admins update messages" on public.messages;
create policy "admins update messages" on public.messages
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admins delete messages" on public.messages;
create policy "admins delete messages" on public.messages
  for delete to authenticated using (public.is_admin());

-- ─── Data API access ────────────────────────────────────────────────────
-- Explicit grants, so this works even with "grant API access automatically" off.
-- Row level security above still decides which rows each role can touch.
grant usage on schema public to anon, authenticated;
grant select on public.projects to anon, authenticated;
grant insert, update, delete on public.projects to authenticated;
grant insert on public.messages to anon, authenticated;
grant select, update, delete on public.messages to authenticated;
grant select on public.admins to authenticated;
grant execute on function public.is_admin() to anon, authenticated;

-- ─── Screenshot storage ─────────────────────────────────────────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('project-images', 'project-images', true, 10485760,
        array['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/avif'])
on conflict (id) do nothing;

drop policy if exists "admins upload screenshots" on storage.objects;
create policy "admins upload screenshots" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'project-images' and public.is_admin());

drop policy if exists "admins change screenshots" on storage.objects;
create policy "admins change screenshots" on storage.objects
  for update to authenticated
  using (bucket_id = 'project-images' and public.is_admin());

drop policy if exists "admins delete screenshots" on storage.objects;
create policy "admins delete screenshots" on storage.objects
  for delete to authenticated
  using (bucket_id = 'project-images' and public.is_admin());

-- ─── Make yourself the admin ────────────────────────────────────────────
-- 1. Authentication → Users → Add user → Create new user
--    (your email + a strong password, tick "Auto Confirm User").
-- 2. Put that email below, then run just this statement.
-- insert into public.admins (user_id)
-- select id from auth.users where email = 'YOUR-EMAIL-HERE'
-- on conflict do nothing;
