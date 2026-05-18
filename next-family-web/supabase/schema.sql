-- Family Web App Supabase schema
-- Run this in Supabase SQL Editor after creating your project.

create extension if not exists "pgcrypto";

create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'family' check (role in ('admin', 'family')),
  created_at timestamptz not null default now()
);

create table if not exists family_members (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  slug text unique not null,
  role text,
  bio text,
  birth_date date,
  death_date date,
  is_living boolean not null default true,
  profile_image_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists family_relationships (
  id uuid primary key default gen_random_uuid(),
  person_id uuid not null references family_members(id) on delete cascade,
  related_person_id uuid not null references family_members(id) on delete cascade,
  relationship_type text not null check (relationship_type in ('parent', 'child', 'spouse', 'sibling')),
  created_at timestamptz not null default now(),
  constraint no_self_relationship check (person_id <> related_person_id)
);

create table if not exists family_events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  event_date date not null,
  location text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists family_news (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique not null,
  body text not null,
  published_at timestamptz default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists gallery_images (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  image_url text not null,
  caption text,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (new.id, new.raw_user_meta_data->>'full_name', 'family')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

alter table profiles enable row level security;
alter table family_members enable row level security;
alter table family_relationships enable row level security;
alter table family_events enable row level security;
alter table family_news enable row level security;
alter table gallery_images enable row level security;

create policy "Profiles can read own profile"
on profiles for select
to authenticated
using (id = auth.uid() or public.is_admin());

create policy "Admins can update profiles"
on profiles for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "Authenticated users can read family members"
on family_members for select
to authenticated
using (true);

create policy "Admins manage family members"
on family_members for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "Authenticated users can read relationships"
on family_relationships for select
to authenticated
using (true);

create policy "Admins manage relationships"
on family_relationships for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "Anyone can read events"
on family_events for select
to anon, authenticated
using (true);

create policy "Admins manage events"
on family_events for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "Anyone can read published news"
on family_news for select
to anon, authenticated
using (published_at is not null);

create policy "Admins manage news"
on family_news for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "Anyone can read gallery"
on gallery_images for select
to anon, authenticated
using (true);

create policy "Admins manage gallery"
on gallery_images for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

insert into storage.buckets (id, name, public)
values ('family-media', 'family-media', true)
on conflict (id) do nothing;

create policy "Public can view family media"
on storage.objects for select
to anon, authenticated
using (bucket_id = 'family-media');

create policy "Admins can upload family media"
on storage.objects for insert
to authenticated
with check (bucket_id = 'family-media' and public.is_admin());

create policy "Admins can update family media"
on storage.objects for update
to authenticated
using (bucket_id = 'family-media' and public.is_admin())
with check (bucket_id = 'family-media' and public.is_admin());

create policy "Admins can delete family media"
on storage.objects for delete
to authenticated
using (bucket_id = 'family-media' and public.is_admin());

-- After your first admin signs up, run this once:
-- update profiles set role = 'admin' where id = 'YOUR_AUTH_USER_UUID';
