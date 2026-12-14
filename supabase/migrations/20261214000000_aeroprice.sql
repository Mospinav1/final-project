-- AeroPrice schema. Run once in Supabase → SQL Editor (or `supabase db push`).
-- Row level security on every table. Users can read only their own rows and can never change their role.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  role text not null default 'user' check (role in ('user', 'super_admin')),
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
drop policy if exists "read own profile" on public.profiles;
create policy "read own profile" on public.profiles for select to authenticated using ((select auth.uid()) = id);
-- No insert/update/delete policies: only the server (secret key) or SQL Editor can change roles.

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email) values (new.id, new.email) on conflict (id) do nothing;
  return new;
end; $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create table if not exists public.valuations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'queued' check (status in ('queued', 'running', 'done', 'failed')),
  progress text,
  input jsonb not null,
  photo_paths text[] not null default '{}',
  result jsonb,
  error text,
  usage jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists valuations_user_created on public.valuations (user_id, created_at desc);
create index if not exists valuations_created on public.valuations (created_at desc);
alter table public.valuations enable row level security;
drop policy if exists "read own valuations" on public.valuations;
create policy "read own valuations" on public.valuations for select to authenticated using ((select auth.uid()) = user_id);
-- Inserts/updates happen only in Netlify Functions with the secret key (after auth + rate-limit checks).

create table if not exists public.agent_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  agent text not null,
  status text not null default 'queued' check (status in ('queued', 'running', 'done', 'failed', 'approved', 'rejected')),
  messages jsonb not null,
  result jsonb,
  commit_sha text,
  error text,
  usage jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.agent_jobs enable row level security;
-- No policies: only the server reads/writes agent jobs (super_admin checked in code).

-- Private photo bucket: each user can upload/read only inside their own folder <user_id>/...
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('aircraft-photos', 'aircraft-photos', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;
drop policy if exists "upload own photos" on storage.objects;
create policy "upload own photos" on storage.objects for insert to authenticated
  with check (bucket_id = 'aircraft-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists "read own photos" on storage.objects;
create policy "read own photos" on storage.objects for select to authenticated
  using (bucket_id = 'aircraft-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
