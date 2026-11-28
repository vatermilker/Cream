-- Creamer: duels v2. "Most loads" duels and custom lengths from 5 minutes to 30 days.
-- Run once in the Supabase SQL Editor. Safe to run again. Includes duel_loads.sql.

alter table public.duels add column if not exists minutes integer
  check (minutes is null or minutes between 5 and 43200);

-- relax the old checks on stat and days
do $$
declare c record;
begin
  for c in select conname, pg_get_constraintdef(oid) as def from pg_constraint
           where conrelid = 'public.duels'::regclass and contype = 'c'
  loop
    if (c.def ilike '%stat%' and c.def not ilike '%status%') or c.def ilike '%days%' then
      execute format('alter table public.duels drop constraint %I', c.conname);
    end if;
  end loop;
end $$;
alter table public.duels add constraint duels_stat_check check (stat in ('n', 'l', 'm', 'a', 'd'));
alter table public.duels add constraint duels_days_check check (days between 1 and 30);

create or replace function public.create_duel_t(opp_name text, p_stat text, p_minutes int, p_stake int) returns text
language plpgsql security definer set search_path = '' as $$
declare o uuid;
begin
  if auth.uid() is null then return 'auth'; end if;
  if p_minutes is null or p_minutes < 5 or p_minutes > 43200 then return 'bad_time'; end if;
  select id into o from public.profiles where username = lower(opp_name);
  if o is null or not public.are_friends(auth.uid(), o) then return 'not_friend'; end if;
  if not exists (select 1 from public.profiles where id = o and is_public)
     or not exists (select 1 from public.profiles where id = auth.uid() and is_public) then return 'not_public'; end if;
  if exists (select 1 from public.duels d where d.status in ('pending', 'active')
     and ((d.challenger = auth.uid() and d.opponent = o) or (d.challenger = o and d.opponent = auth.uid()))
     and (d.status = 'pending' or d.ends_at > now())) then return 'exists'; end if;
  if (select count(*) from public.duels d where d.status in ('pending', 'active') and (d.ends_at is null or d.ends_at > now())
      and auth.uid() in (d.challenger, d.opponent)) >= 3 then return 'limit'; end if;
  insert into public.duels (challenger, opponent, stat, days, minutes, stake)
  values (auth.uid(), o, p_stat, greatest(1, least(30, ceil(p_minutes / 1440.0)))::smallint, p_minutes, p_stake);
  return 'ok';
end $$;

create or replace function public.respond_duel(duel_id bigint, accept boolean) returns text
language plpgsql security definer set search_path = '' as $$
declare d public.duels;
begin
  select * into d from public.duels where id = duel_id and opponent = auth.uid() and status = 'pending';
  if not found then return 'not_found'; end if;
  if accept then
    update public.duels set status = 'active', starts_at = now(),
      ends_at = now() + make_interval(mins => coalesce(d.minutes, d.days * 1440)) where id = duel_id;
    return 'active';
  end if;
  update public.duels set status = 'declined' where id = duel_id;
  return 'declined';
end $$;

drop function if exists public.my_duels();
create function public.my_duels() returns table (
  id bigint, mine boolean, other text, stat text, days smallint, stake integer, status text, starts_at timestamptz, ends_at timestamptz, minutes integer)
language sql stable security definer set search_path = '' as $$
  select d.id, (d.challenger = auth.uid()), p.username, d.stat, d.days, d.stake, d.status, d.starts_at, d.ends_at, d.minutes
  from public.duels d
  join public.profiles p on p.id = case when d.challenger = auth.uid() then d.opponent else d.challenger end
  where auth.uid() in (d.challenger, d.opponent)
  order by d.id desc limit 60;
$$;

grant execute on function public.create_duel_t(text, text, int, int) to authenticated;
grant execute on function public.respond_duel(bigint, boolean) to authenticated;
grant execute on function public.my_duels() to authenticated;
