-- Friend page: friend counts, what a friend has live (duels and tanks, each person shown only as their setting allows),
-- block, report, and "hide my stats from this friend". Run after visibility.sql. Safe to run more than once.

-- ---------------------------------------------------------------- blocks, reports, per-friend stat hides
create table if not exists public.blocks (
  blocker uuid not null references public.profiles(id) on delete cascade,
  blocked uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker, blocked), check (blocker <> blocked)
);
alter table public.blocks enable row level security;
drop policy if exists blocks_select_own on public.blocks;
create policy blocks_select_own on public.blocks for select to authenticated using (blocker = auth.uid());

create table if not exists public.reports (
  id bigint generated always as identity primary key,
  reporter uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  reported uuid not null references public.profiles(id) on delete cascade,
  reason text not null default '' check (char_length(reason) <= 300),
  created_at timestamptz not null default now()
);
alter table public.reports enable row level security;   -- nobody reads reports through the app; you read them in the Supabase table editor

create table if not exists public.stat_hides (
  owner uuid not null references public.profiles(id) on delete cascade,
  viewer uuid not null references public.profiles(id) on delete cascade,
  primary key (owner, viewer)
);
alter table public.stat_hides enable row level security;
drop policy if exists stat_hides_select_own on public.stat_hides;
create policy stat_hides_select_own on public.stat_hides for select to authenticated using (owner = auth.uid());

create or replace function public.is_blocked(a uuid, b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.blocks k where (k.blocker = a and k.blocked = b) or (k.blocker = b and k.blocked = a));
$$;

-- ---------------------------------------------------------------- who can read whose loads (adds blocks and per-friend hides)
create or replace function public.can_view(owner uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select owner = auth.uid() or (
    not public.is_blocked(owner, auth.uid())
    and not exists (select 1 from public.stat_hides h where h.owner = $1 and h.viewer = auth.uid())
    and exists (select 1 from public.profiles p where p.id = owner
      and (p.visibility = 'everyone' or (p.visibility = 'friends' and public.are_friends(auth.uid(), owner)))));
$$;

-- blocked people can't find or add each other
create or replace function public.send_friend_request(name text) returns text
language plpgsql security definer set search_path = '' as $$
declare t uuid; ex public.friendships;
begin
  if auth.uid() is null then return 'auth'; end if;
  select pr.id into t from public.profiles pr where pr.username = lower(name);
  if t is null or public.is_blocked(t, auth.uid()) then return 'not_found'; end if;
  if t = auth.uid() then return 'self'; end if;
  select * into ex from public.friendships
    where (requester = auth.uid() and addressee = t) or (requester = t and addressee = auth.uid());
  if found then
    if ex.status = 'accepted' then return 'exists'; end if;
    if ex.requester = auth.uid() then return 'pending'; end if;
    update public.friendships set status = 'accepted' where requester = t and addressee = auth.uid();
    return 'accepted';
  end if;
  insert into public.friendships (requester, addressee) values (auth.uid(), t);
  return 'sent';
end $$;

create or replace function public.block_user(other uuid) returns text
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then return 'auth'; end if;
  if other = auth.uid() then return 'self'; end if;
  insert into public.blocks (blocker, blocked) values (auth.uid(), other) on conflict do nothing;
  delete from public.friendships where (requester = auth.uid() and addressee = other) or (requester = other and addressee = auth.uid());
  return 'ok';
end $$;

create or replace function public.unblock_user(name text) returns void
language sql security definer set search_path = '' as $$
  delete from public.blocks k using public.profiles p where k.blocker = auth.uid() and k.blocked = p.id and p.username = lower(name);
$$;

create or replace function public.my_blocks() returns table (username text, created_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select p.username, k.created_at from public.blocks k join public.profiles p on p.id = k.blocked where k.blocker = auth.uid() order by k.created_at desc;
$$;

create or replace function public.report_user(other uuid, reason text) returns text
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then return 'auth'; end if;
  if other = auth.uid() then return 'self'; end if;
  if (select count(*) from public.reports r where r.reporter = auth.uid() and r.created_at > now() - interval '1 day') >= 5 then return 'limit'; end if;
  insert into public.reports (reporter, reported, reason) values (auth.uid(), other, left(coalesce(reason, ''), 300));
  return 'ok';
end $$;

create or replace function public.set_stat_hide(other uuid, hide boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if hide then insert into public.stat_hides (owner, viewer) values (auth.uid(), other) on conflict do nothing;
  else delete from public.stat_hides where owner = auth.uid() and viewer = other; end if;
end $$;

-- ---------------------------------------------------------------- what the friend page needs
-- one person's score in a duel window
create or replace function public.duel_val(u uuid, st text, a timestamptz, b timestamptz) returns numeric
language sql stable security definer set search_path = '' as $$
  select case st
    when 'n' then count(*)::numeric
    when 'l' then (count(*) filter (where e.released))::numeric
    when 'm' then coalesce(sum(e.dur), 0)::numeric
    when 'a' then case when count(*) >= 3 then round(avg(e.rate)::numeric, 1) else 0 end
    when 'd' then count(distinct (e.ended_at at time zone 'UTC')::date)::numeric
    else 0 end
  from public.entries e where e.user_id = u and e.ended_at >= a and e.ended_at < coalesce(b, now());
$$;

-- one friend: how many friends they have, since when you're friends, and (if you may see their stats) duel wins and full tanks
create or replace function public.friend_info(other uuid) returns table (
  friends integer, since timestamptz, joined timestamptz, hidden_by_me boolean, duel_wins integer, full_tanks integer)
language sql stable security definer set search_path = '' as $$
  select
    (select count(*)::int from public.friendships f where f.status = 'accepted' and other in (f.requester, f.addressee)),
    (select f.created_at from public.friendships f where (f.requester = auth.uid() and f.addressee = other) or (f.requester = other and f.addressee = auth.uid())),
    p.created_at,
    exists (select 1 from public.stat_hides h where h.owner = auth.uid() and h.viewer = other),
    case when public.can_view(other) then (select count(*)::int from public.duels d where d.status = 'active' and d.ends_at < now()
      and other in (d.challenger, d.opponent)
      and public.duel_val(other, d.stat, d.starts_at, d.ends_at) > public.duel_val(case when d.challenger = other then d.opponent else d.challenger end, d.stat, d.starts_at, d.ends_at)) end,
    case when public.can_view(other) then (select count(*)::int from public.crew_members m join public.crews c on c.id = m.crew_id where m.user_id = other and m.status = 'in' and c.filled) end
  from public.profiles p
  where p.id = other and public.are_friends(auth.uid(), other);
$$;

-- what a friend has live right now. One row per person in each duel or tank.
-- A person's name and number only come back if their own setting lets you see them; otherwise both are null.
create or replace function public.friend_live(other uuid) returns table (
  kind text, item_id bigint, title text, stat text, unit text, goal integer, total integer, starts_at timestamptz, ends_at timestamptz,
  username text, display_name text, is_them boolean, is_me boolean, val numeric)
language sql stable security definer set search_path = '' as $$
  with ok as (select public.are_friends(auth.uid(), other) and public.can_view(other) as yes)
  select 'duel', d.id, null::text, d.stat, null::text, null::int, null::int, d.starts_at, d.ends_at,
    case when public.can_view(x.uid) then p.username end, case when public.can_view(x.uid) then p.display_name end,
    x.uid = other, x.uid = auth.uid(),
    case when public.can_view(x.uid) then public.duel_val(x.uid, d.stat, d.starts_at, d.ends_at) end
  from ok, public.duels d
  cross join lateral (values (d.challenger), (d.opponent)) as x(uid)
  join public.profiles p on p.id = x.uid
  where ok.yes and d.status = 'active' and d.ends_at > now() and other in (d.challenger, d.opponent)
  union all
  select 'tank', c.id, c.name, null, c.unit, c.goal, public.crew_total(c.id), c.started_at, c.deadline,
    case when public.can_view(m.user_id) then p.username end, case when public.can_view(m.user_id) then p.display_name end,
    m.user_id = other, m.user_id = auth.uid(),
    case when public.can_view(m.user_id) then public.crew_cnt(c, m) end
  from ok, public.crew_members them
  join public.crews c on c.id = them.crew_id
  join public.crew_members m on m.crew_id = c.id and m.status = 'in'
  join public.profiles p on p.id = m.user_id
  where ok.yes and them.user_id = other and them.status = 'in' and public.crew_live(c.id);
$$;

-- ---------------------------------------------------------------- permissions
revoke execute on function public.is_blocked(uuid, uuid), public.duel_val(uuid, text, timestamptz, timestamptz) from public, anon, authenticated;
revoke execute on function public.block_user(uuid), public.unblock_user(text), public.my_blocks(), public.report_user(uuid, text),
  public.set_stat_hide(uuid, boolean), public.friend_info(uuid), public.friend_live(uuid) from public, anon;
grant execute on function public.block_user(uuid), public.unblock_user(text), public.my_blocks(), public.report_user(uuid, text),
  public.set_stat_hide(uuid, boolean), public.friend_info(uuid), public.friend_live(uuid) to authenticated;
