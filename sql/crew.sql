-- Creamer crew tank. Run once in Supabase SQL Editor (paste everything, press Run).
-- It only adds the crew tables and functions. It does not touch your existing data.

create table if not exists public.crews (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 1 and 30),
  goal integer not null default 15 check (goal between 3 and 200),
  owner uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create table if not exists public.crew_members (
  crew_id bigint not null references public.crews(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'invited' check (status in ('invited', 'in')),
  invited_by uuid references auth.users(id) on delete set null,
  joined_at timestamptz not null default now(),
  primary key (crew_id, user_id)
);
create unique index if not exists crew_one_per_user on public.crew_members (user_id) where status = 'in';
alter table public.crews enable row level security;
alter table public.crew_members enable row level security;

create or replace function public.create_crew(p_name text, p_goal int) returns text
language plpgsql security definer set search_path = '' as $$
declare cid bigint;
begin
  if auth.uid() is null then return 'auth'; end if;
  if exists (select 1 from public.crew_members where user_id = auth.uid() and status = 'in') then return 'in_crew'; end if;
  if char_length(trim(coalesce(p_name, ''))) < 1 then return 'name'; end if;
  insert into public.crews (name, goal, owner) values (left(trim(p_name), 30), greatest(3, least(200, coalesce(p_goal, 15))), auth.uid()) returning id into cid;
  insert into public.crew_members (crew_id, user_id, status, invited_by) values (cid, auth.uid(), 'in', auth.uid());
  delete from public.crew_members where user_id = auth.uid() and status = 'invited';
  return 'ok';
end $$;

create or replace function public.invite_to_crew(name text) returns text
language plpgsql security definer set search_path = '' as $$
declare cid bigint; t uuid;
begin
  select crew_id into cid from public.crew_members where user_id = auth.uid() and status = 'in';
  if cid is null then return 'no_crew'; end if;
  select id into t from public.profiles where username = lower(name);
  if t is null or not public.are_friends(auth.uid(), t) then return 'not_friend'; end if;
  if exists (select 1 from public.crew_members where crew_id = cid and user_id = t) then return 'exists'; end if;
  if exists (select 1 from public.crew_members where user_id = t and status = 'in') then return 'busy'; end if;
  if (select count(*) from public.crew_members where crew_id = cid) >= 8 then return 'full'; end if;
  insert into public.crew_members (crew_id, user_id, status, invited_by) values (cid, t, 'invited', auth.uid());
  return 'sent';
end $$;

create or replace function public.respond_crew(p_crew bigint, accept boolean) returns text
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.crew_members where crew_id = p_crew and user_id = auth.uid() and status = 'invited') then return 'gone'; end if;
  if not accept then delete from public.crew_members where crew_id = p_crew and user_id = auth.uid(); return 'declined'; end if;
  if exists (select 1 from public.crew_members where user_id = auth.uid() and status = 'in') then return 'in_crew'; end if;
  if (select count(*) from public.crew_members where crew_id = p_crew and status = 'in') >= 8 then return 'full'; end if;
  update public.crew_members set status = 'in', joined_at = now() where crew_id = p_crew and user_id = auth.uid();
  delete from public.crew_members where user_id = auth.uid() and status = 'invited';
  return 'joined';
end $$;

create or replace function public.leave_crew() returns void
language plpgsql security definer set search_path = '' as $$
declare cid bigint; nxt uuid;
begin
  select crew_id into cid from public.crew_members where user_id = auth.uid() and status = 'in';
  if cid is null then return; end if;
  delete from public.crew_members where crew_id = cid and user_id = auth.uid();
  select user_id into nxt from public.crew_members where crew_id = cid and status = 'in' order by joined_at limit 1;
  if nxt is null then delete from public.crews where id = cid;
  else update public.crews set owner = nxt where id = cid and (owner = auth.uid() or owner is null); end if;
end $$;

create or replace function public.set_crew(p_name text, p_goal int) returns void
language sql security definer set search_path = '' as $$
  update public.crews set name = left(trim(coalesce(nullif(trim(p_name), ''), name)), 30), goal = greatest(3, least(200, coalesce(p_goal, goal)))
  where id = (select crew_id from public.crew_members where user_id = auth.uid() and status = 'in')
    and (owner = auth.uid() or owner is null);
$$;

create or replace function public.my_crew(p_since timestamptz) returns table (
  crew_id bigint, name text, goal integer, owner_me boolean, username text, is_me boolean, status text, cnt integer)
language sql stable security definer set search_path = '' as $$
  select c.id, c.name, c.goal, (c.owner = auth.uid() or c.owner is null), p.username, (m.user_id = auth.uid()), m.status,
    case when m.status = 'in' then (select count(*)::int from public.entries e where e.user_id = m.user_id and e.ended_at >= p_since) else 0 end
  from public.crew_members me
  join public.crews c on c.id = me.crew_id
  join public.crew_members m on m.crew_id = c.id
  join public.profiles p on p.id = m.user_id
  where me.user_id = auth.uid() and me.status = 'in'
  order by m.joined_at;
$$;

create or replace function public.my_crew_invites() returns table (crew_id bigint, name text, from_name text, members integer)
language sql stable security definer set search_path = '' as $$
  select c.id, c.name, coalesce(ip.username, ''), (select count(*)::int from public.crew_members x where x.crew_id = c.id and x.status = 'in')
  from public.crew_members m
  join public.crews c on c.id = m.crew_id
  left join public.profiles ip on ip.id = m.invited_by
  where m.user_id = auth.uid() and m.status = 'invited';
$$;

revoke all on public.crews, public.crew_members from anon, authenticated;
revoke execute on function public.create_crew(text, int), public.invite_to_crew(text), public.respond_crew(bigint, boolean),
  public.leave_crew(), public.set_crew(text, int), public.my_crew(timestamptz), public.my_crew_invites() from public, anon;
grant execute on function public.create_crew(text, int) to authenticated;
grant execute on function public.invite_to_crew(text) to authenticated;
grant execute on function public.respond_crew(bigint, boolean) to authenticated;
grant execute on function public.leave_crew() to authenticated;
grant execute on function public.set_crew(text, int) to authenticated;
grant execute on function public.my_crew(timestamptz) to authenticated;
grant execute on function public.my_crew_invites() to authenticated;
