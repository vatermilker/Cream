-- Creamer: reactions and nudges between friends.
-- Run once in Supabase: SQL Editor > New query > paste > Run.

create table if not exists public.social (
  id bigint generated always as identity primary key,
  from_id uuid not null references auth.users(id) on delete cascade,
  to_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('react', 'nudge')),
  target bigint,
  emoji text check (emoji in ('drop', 'fire', 'crown', 'moon')),
  msg text check (char_length(msg) <= 80),
  from_name text not null,
  created_at timestamptz not null default now()
);
create unique index if not exists social_one_react on public.social (from_id, to_id, target) where kind = 'react';
create index if not exists social_to_time on public.social (to_id, created_at desc);
alter table public.social enable row level security;

drop policy if exists social_select on public.social;
create policy social_select on public.social for select to authenticated
  using (auth.uid() in (from_id, to_id) or public.are_friends(auth.uid(), to_id));

-- Writes only go through the two functions below.
create or replace function public.social_react(p_to uuid, p_target bigint, p_emoji text) returns text
language plpgsql security definer set search_path = public as $$
declare me text;
begin
  if not public.are_friends(auth.uid(), p_to) then return 'not_friends'; end if;
  select username into me from public.profiles where id = auth.uid();
  delete from public.social where from_id = auth.uid() and to_id = p_to and target = p_target and kind = 'react';
  if p_emoji is not null then
    insert into public.social (from_id, to_id, kind, target, emoji, from_name) values (auth.uid(), p_to, 'react', p_target, p_emoji, me);
  end if;
  return 'ok';
end $$;

create or replace function public.social_nudge(p_to uuid, p_msg text) returns text
language plpgsql security definer set search_path = public as $$
declare me text;
begin
  if not public.are_friends(auth.uid(), p_to) then return 'not_friends'; end if;
  if exists (select 1 from public.social where from_id = auth.uid() and to_id = p_to and kind = 'nudge' and created_at > now() - interval '20 hours') then return 'too_soon'; end if;
  select username into me from public.profiles where id = auth.uid();
  insert into public.social (from_id, to_id, kind, msg, from_name) values (auth.uid(), p_to, 'nudge', left(coalesce(p_msg, ''), 80), me);
  return 'ok';
end $$;

grant execute on function public.social_react(uuid, bigint, text) to authenticated;
grant execute on function public.social_nudge(uuid, text) to authenticated;
