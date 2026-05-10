-- MeetSync Poll Maker Supabase schema
-- Run this in Supabase SQL Editor after creating your project.

create extension if not exists pgcrypto;

create table if not exists public.polls (
  id uuid primary key default gen_random_uuid(),
  public_id text unique not null default replace(gen_random_uuid()::text, '-', ''),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text,
  location text,
  status text not null default 'active' check (status in ('active', 'closed')),
  selected_option_id uuid,
  teams_join_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.poll_options (
  id uuid primary key default gen_random_uuid(),
  poll_id uuid not null references public.polls(id) on delete cascade,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  label text,
  created_at timestamptz not null default now(),
  constraint poll_option_time_check check (ends_at > starts_at)
);

alter table public.polls
  drop constraint if exists polls_selected_option_id_fkey,
  add constraint polls_selected_option_id_fkey
  foreign key (selected_option_id) references public.poll_options(id) on delete set null;

create table if not exists public.poll_votes (
  id uuid primary key default gen_random_uuid(),
  poll_id uuid not null references public.polls(id) on delete cascade,
  option_id uuid not null references public.poll_options(id) on delete cascade,
  voter_id uuid references auth.users(id) on delete set null,
  voter_name text not null,
  voter_email text,
  voter_key text not null,
  available boolean not null default true,
  created_at timestamptz not null default now(),
  unique (poll_id, option_id, voter_key)
);

create index if not exists poll_options_poll_id_idx on public.poll_options(poll_id);
create index if not exists poll_votes_poll_id_idx on public.poll_votes(poll_id);
create index if not exists poll_votes_option_id_idx on public.poll_votes(option_id);

alter table public.polls enable row level security;
alter table public.poll_options enable row level security;
alter table public.poll_votes enable row level security;

-- Polls: public links are readable, but only authenticated owners can create/update their polls.
drop policy if exists "Public can read polls" on public.polls;
create policy "Public can read polls"
on public.polls for select
using (true);

drop policy if exists "Owners can create polls" on public.polls;
create policy "Owners can create polls"
on public.polls for insert
to authenticated
with check ((select auth.uid()) = owner_id);

drop policy if exists "Owners can update polls" on public.polls;
create policy "Owners can update polls"
on public.polls for update
to authenticated
using ((select auth.uid()) = owner_id)
with check ((select auth.uid()) = owner_id);

-- Options: readable through public poll links, writable only by the poll owner.
drop policy if exists "Public can read poll options" on public.poll_options;
create policy "Public can read poll options"
on public.poll_options for select
using (exists (select 1 from public.polls p where p.id = poll_id));

drop policy if exists "Owners can create poll options" on public.poll_options;
create policy "Owners can create poll options"
on public.poll_options for insert
to authenticated
with check (exists (select 1 from public.polls p where p.id = poll_id and p.owner_id = (select auth.uid())));

-- Votes: link-based voting. For production, replace this with invite tokens or magic-link auth.
drop policy if exists "Public can read votes" on public.poll_votes;
create policy "Public can read votes"
on public.poll_votes for select
using (exists (select 1 from public.polls p where p.id = poll_id));

drop policy if exists "Public can cast votes" on public.poll_votes;
create policy "Public can cast votes"
on public.poll_votes for insert
with check (
  exists (
    select 1
    from public.polls p
    join public.poll_options o on o.poll_id = p.id
    where p.id = poll_id
      and o.id = option_id
      and p.status = 'active'
  )
);

drop policy if exists "Public can update votes" on public.poll_votes;
create policy "Public can update votes"
on public.poll_votes for update
using (exists (select 1 from public.polls p where p.id = poll_id and p.status = 'active'))
with check (exists (select 1 from public.polls p where p.id = poll_id and p.status = 'active'));
