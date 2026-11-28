-- Creamer crew tanks v3. Run once in Supabase SQL Editor (paste everything, press Run).
-- Needs crew.sql and profile.sql run before. Includes everything from crew_v2.sql, so you can skip that one.
-- Adds: up to 3 live tanks per person, a description, goal in loads / sessions / minutes, optional deadline,
-- up to 30 people, add by any username (only the creator adds or removes), and an archive of finished tanks.

do $$ begin
  if not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'crews' and column_name = 'started_at') then
    alter table public.crews add column started_at timestamptz not null default now();
    update public.crews set started_at = greatest(created_at, date_trunc('week', now()));
  end if;
end $$;
alter table public.crews add column if not exists descr text;
alter table public.crews add column if not exists unit text not null default 'n';
alter table public.crews add column if not exists deadline timestamptz;
alter table public.crews add column if not exists done_at timestamptz;
alter table public.crews add column if not exists filled boolean not null default false;
alter table public.crews drop constraint if exists crews_goal_check;
alter table public.crews drop constraint if exists crews_goal_check2;
alter table public.crews add constraint crews_goal_check2 check (goal between 1 and 100000);
alter table public.crews drop constraint if exists crews_unit_check;
alter table public.crews add constraint crews_unit_check check (unit in ('l', 'n', 'm'));
alter table public.crews drop constraint if exists crews_descr_check;
alter table public.crews add constraint crews_descr_check check (descr is null or char_length(descr) <= 140);
-- people can now be in more than one crew
drop index if exists public.crew_one_per_user;

-- what one member has added to a crew
create or replace function public.crew_cnt(c public.crews, m public.crew_members) returns integer
language sql stable security definer set search_path = '' as $$
  select case c.unit when 'l' then count(*) filter (where e.released) when 'm' then coalesce(sum(e.dur), 0) else count(*) end::int
  from public.entries e
  where e.user_id = m.user_id and e.ended_at >= greatest(c.started_at, m.joined_at)
    and (c.deadline is null or e.ended_at <= c.deadline) and (c.done_at is null or e.ended_at <= c.done_at);
$$;
create or replace function public.crew_total(cid bigint) returns integer
language sql stable security definer set search_path = '' as $$
  select coalesce(sum(public.crew_cnt(c, m)), 0)::int from public.crews c join public.crew_members m on m.crew_id = c.id and m.status = 'in' where c.id = cid;
$$;
create or replace function public.crew_live(cid bigint) returns boolean
language sql stable security definer set search_path = '' as $$
  select c.done_at is null and (c.deadline is null or c.deadline > now()) and public.crew_total(c.id) < c.goal from public.crews c where c.id = cid;
$$;
create or replace function public.live_crews(u uuid) returns integer
language sql stable security definer set search_path = '' as $$
  select count(*)::int from public.crew_members m where m.user_id = u and m.status = 'in' and public.crew_live(m.crew_id);
$$;

create or replace function public.create_crew3(p_name text, p_desc text, p_unit text, p_goal int, p_deadline timestamptz) returns text
language plpgsql security definer set search_path = '' as $$
declare cid bigint;
begin
  if auth.uid() is null then return 'auth'; end if;
  if public.live_crews(auth.uid()) >= 3 then return 'max'; end if;
  if char_length(trim(coalesce(p_name, ''))) < 1 then return 'name'; end if;
  insert into public.crews (name, descr, unit, goal, deadline, owner, started_at)
  values (left(trim(p_name), 30), nullif(left(trim(coalesce(p_desc, '')), 140), ''),
          case when p_unit in ('l', 'n', 'm') then p_unit else 'n' end,
          greatest(1, least(100000, coalesce(p_goal, 15))),
          case when p_deadline > now() then p_deadline else null end, auth.uid(), now())
  returning id into cid;
  insert into public.crew_members (crew_id, user_id, status, invited_by) values (cid, auth.uid(), 'in', auth.uid());
  return cid::text;
end $$;

create or replace function public.invite_crew3(p_crew bigint, name text) returns text
language plpgsql security definer set search_path = '' as $$
declare t uuid;
begin
  if not exists (select 1 from public.crew_members where crew_id = p_crew and user_id = auth.uid() and status = 'in') then return 'no_crew'; end if;
  if not exists (select 1 from public.crews where id = p_crew and (owner = auth.uid() or owner is null)) then return 'not_owner'; end if;
  if not public.crew_live(p_crew) then return 'gone'; end if;
  select id into t from public.profiles where username = lower(name);
  if t is null then return 'no_user'; end if;
  if exists (select 1 from public.crew_members where crew_id = p_crew and user_id = t) then return 'exists'; end if;
  if (select count(*) from public.crew_members where crew_id = p_crew) >= 30 then return 'full'; end if;
  insert into public.crew_members (crew_id, user_id, status, invited_by) values (p_crew, t, 'invited', auth.uid());
  return 'sent';
end $$;

create or replace function public.kick_crew3(p_crew bigint, name text) returns text
language plpgsql security definer set search_path = '' as $$
declare t uuid;
begin
  if not exists (select 1 from public.crews where id = p_crew and (owner = auth.uid() or owner is null)) then return 'not_owner'; end if;
  select id into t from public.profiles where username = lower(name);
  if t is null or t = auth.uid() then return 'gone'; end if;
  delete from public.crew_members where crew_id = p_crew and user_id = t;
  return 'removed';
end $$;

create or replace function public.respond_crew(p_crew bigint, accept boolean) returns text
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.crew_members where crew_id = p_crew and user_id = auth.uid() and status = 'invited') then return 'gone'; end if;
  if not accept then delete from public.crew_members where crew_id = p_crew and user_id = auth.uid(); return 'declined'; end if;
  if not public.crew_live(p_crew) then delete from public.crew_members where crew_id = p_crew and user_id = auth.uid(); return 'gone'; end if;
  if public.live_crews(auth.uid()) >= 3 then return 'max'; end if;
  if (select count(*) from public.crew_members where crew_id = p_crew and status = 'in') >= 30 then return 'full'; end if;
  update public.crew_members set status = 'in', joined_at = now() where crew_id = p_crew and user_id = auth.uid();
  return 'joined';
end $$;

create or replace function public.leave_crew3(p_crew bigint) returns void
language plpgsql security definer set search_path = '' as $$
declare nxt uuid;
begin
  delete from public.crew_members where crew_id = p_crew and user_id = auth.uid();
  select user_id into nxt from public.crew_members where crew_id = p_crew and status = 'in' order by joined_at limit 1;
  if nxt is null then delete from public.crews where id = p_crew;
  else update public.crews set owner = nxt where id = p_crew and (owner = auth.uid() or owner is null); end if;
end $$;

-- freezes a finished tank (full, or past its deadline) so it lands in the archive
create or replace function public.crew_done(p_crew bigint) returns text
language plpgsql security definer set search_path = '' as $$
declare c public.crews; tot int;
begin
  if not exists (select 1 from public.crew_members where crew_id = p_crew and user_id = auth.uid() and status = 'in') then return 'no_crew'; end if;
  select * into c from public.crews where id = p_crew;
  if c.done_at is not null then return 'done'; end if;
  tot := public.crew_total(p_crew);
  if tot >= c.goal then update public.crews set done_at = now(), filled = true where id = p_crew; return 'filled'; end if;
  if c.deadline is not null and c.deadline <= now() then update public.crews set done_at = c.deadline, filled = false where id = p_crew; return 'missed'; end if;
  return 'live';
end $$;

create or replace function public.my_crews3() returns table (
  crew_id bigint, name text, descr text, unit text, goal integer, deadline timestamptz, started_at timestamptz, done_at timestamptz, filled boolean,
  owner_me boolean, username text, display_name text, is_me boolean, status text, joined_at timestamptz, cnt integer)
language sql stable security definer set search_path = '' as $$
  select c.id, c.name, c.descr, c.unit, c.goal, c.deadline, c.started_at, c.done_at, c.filled, (c.owner = auth.uid() or c.owner is null),
    p.username, p.display_name, (m.user_id = auth.uid()), m.status, m.joined_at,
    case when m.status = 'in' then public.crew_cnt(c, m) else 0 end
  from public.crew_members me
  join public.crews c on c.id = me.crew_id
  join public.crew_members m on m.crew_id = c.id
  join public.profiles p on p.id = m.user_id
  where me.user_id = auth.uid() and me.status = 'in'
  order by c.started_at desc, m.joined_at;
$$;

revoke execute on function public.crew_cnt(public.crews, public.crew_members), public.crew_total(bigint), public.crew_live(bigint), public.live_crews(uuid) from public, anon, authenticated;
revoke execute on function public.create_crew3(text, text, text, int, timestamptz), public.invite_crew3(bigint, text), public.kick_crew3(bigint, text),
  public.leave_crew3(bigint), public.crew_done(bigint), public.my_crews3() from public, anon;
grant execute on function public.create_crew3(text, text, text, int, timestamptz) to authenticated;
grant execute on function public.invite_crew3(bigint, text) to authenticated;
grant execute on function public.kick_crew3(bigint, text) to authenticated;
grant execute on function public.leave_crew3(bigint) to authenticated;
grant execute on function public.crew_done(bigint) to authenticated;
grant execute on function public.respond_crew(bigint, boolean) to authenticated;
grant execute on function public.my_crews3() to authenticated;
grant execute on function public.my_crew_invites() to authenticated;
