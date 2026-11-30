-- Global tab: world totals, the world leaderboard, records, Discover search and public profiles.
-- World totals count everyone's loads anonymously. Names only appear for people set to Everyone (leaderboard, records)
-- or who turned on Show me in Discover (Discover). Run after friend_page.sql. Safe to run more than once.

-- current day streak for one person (days in a row up to today or yesterday, UTC)
create or replace function public.user_streak(u uuid) returns integer
language sql stable security definer set search_path = '' as $$
  with d as (select distinct (e.ended_at at time zone 'UTC')::date as day from public.entries e where e.user_id = u and e.ended_at > now() - interval '400 days'),
  g as (select day, day - (row_number() over (order by day))::int as grp from d),
  isl as (select max(day) as last, count(*)::int as n from g group by grp)
  select coalesce((select n from isl where last >= (now() at time zone 'UTC')::date - 1 order by last desc limit 1), 0);
$$;

create or replace function public.global_stats() returns table (
  people integer, active_now integer, loads_all bigint, loads_week bigint, loads_today bigint, live_duels integer, live_tanks integer)
language sql stable security definer set search_path = '' as $$
  select
    (select count(*)::int from public.profiles),
    (select count(distinct e.user_id)::int from public.entries e where e.ended_at > now() - interval '1 hour'),
    (select count(*) from public.entries e where e.released),
    (select count(*) from public.entries e where e.released and e.ended_at > now() - interval '7 days'),
    (select count(*) from public.entries e where e.released and e.ended_at >= date_trunc('day', now())),
    (select count(*)::int from public.duels d where d.status = 'active' and d.ends_at > now()),
    (select count(*)::int from public.crews c where public.crew_live(c.id));
$$;

-- metric: l = most loads, s = longest current streak, w = duel wins, r = best average rating (3+ sessions). period: w = 7 days, m = 30 days.
-- Lists people set to Everyone, plus you (only you see your own row).
create or replace function public.global_board(p_metric text, p_period text) returns table (
  rnk integer, of_n integer, username text, display_name text, val numeric, last_rel timestamptz, tank_hrs integer, in_duel boolean, is_me boolean)
language sql stable security definer set search_path = '' as $$
  with since as (select case when p_period = 'm' then now() - interval '30 days' else now() - interval '7 days' end as t),
  pool as (
    select p.id, p.username, p.display_name, p.tank_hrs from public.profiles p
    where p.id = auth.uid() or (p.visibility = 'everyone' and not public.is_blocked(p.id, auth.uid()))),
  v as (
    select pool.*, case p_metric
      when 's' then public.user_streak(pool.id)::numeric
      when 'w' then (select count(*) from public.duels d, since where d.status = 'active' and d.ends_at < now() and d.ends_at >= since.t and pool.id in (d.challenger, d.opponent)
        and public.duel_val(pool.id, d.stat, d.starts_at, d.ends_at) > public.duel_val(case when d.challenger = pool.id then d.opponent else d.challenger end, d.stat, d.starts_at, d.ends_at))::numeric
      when 'r' then (select case when count(*) >= 3 then round(avg(e.rate)::numeric, 1) else 0 end from public.entries e, since where e.user_id = pool.id and e.ended_at >= since.t)
      else (select count(*) filter (where e.released) from public.entries e, since where e.user_id = pool.id and e.ended_at >= since.t)::numeric end as val
    from pool),
  r as (select v.*, (rank() over (order by v.val desc))::int as rnk, (count(*) over ())::int as n from v where v.val > 0 or v.id = auth.uid())
  select r.rnk, r.n, r.username, r.display_name, r.val,
    (select max(e.ended_at) from public.entries e where e.user_id = r.id and e.released), r.tank_hrs,
    exists (select 1 from public.duels d where d.status = 'active' and d.ends_at > now() and r.id in (d.challenger, d.opponent)),
    r.id = auth.uid()
  from r where r.rnk <= 50 or r.id = auth.uid()
  order by r.rnk, r.username;
$$;

-- records this month: the longest current streak among people set to Everyone, and the biggest crew tank filled (no tank name)
create or replace function public.global_records() returns table (streak_user text, streak_days integer, tank_goal integer, tank_unit text, tank_people integer)
language sql stable security definer set search_path = '' as $$
  with s as (select p.username, public.user_streak(p.id) as n from public.profiles p where p.visibility = 'everyone' and not public.is_blocked(p.id, auth.uid()) order by 2 desc limit 1),
  t as (select c.goal, c.unit, (select count(*)::int from public.crew_members m where m.crew_id = c.id and m.status = 'in') as ppl
        from public.crews c where c.filled and c.done_at >= date_trunc('month', now()) order by c.goal desc limit 1)
  select (select username from s where n > 0), (select n from s where n > 0), (select goal from t), (select unit from t), (select ppl from t);
$$;

-- how you relate to someone: friend, sent (you asked), incoming (they asked), none
create or replace function public.rel_to(other uuid) returns text
language sql stable security definer set search_path = '' as $$
  select case when public.are_friends(auth.uid(), other) then 'friend'
    when exists (select 1 from public.friendships f where f.requester = auth.uid() and f.addressee = other and f.status = 'pending') then 'sent'
    when exists (select 1 from public.friendships f where f.requester = other and f.addressee = auth.uid() and f.status = 'pending') then 'incoming'
    else 'none' end;
$$;

-- Discover: people who turned on "Show me in Discover", searched by username or name. An exact username always comes back.
create or replace function public.discover(q text) returns table (
  username text, display_name text, bio text, friends integer, week integer, visible boolean, last_rel timestamptz, tank_hrs integer, rel text)
language sql stable security definer set search_path = '' as $$
  select p.username, p.display_name, p.bio,
    (select count(*)::int from public.friendships f where f.status = 'accepted' and p.id in (f.requester, f.addressee)),
    case when public.can_view(p.id) then (select count(*)::int from public.entries e where e.user_id = p.id and e.released and e.ended_at > now() - interval '7 days') end,
    public.can_view(p.id),
    case when public.can_view(p.id) then (select max(e.ended_at) from public.entries e where e.user_id = p.id and e.released) end,
    p.tank_hrs, public.rel_to(p.id)
  from public.profiles p
  where p.id <> auth.uid() and not public.is_blocked(p.id, auth.uid())
    and (p.discoverable or (coalesce(q, '') <> '' and p.username = lower(q)))
    and (coalesce(q, '') = '' or starts_with(p.username, lower(q)) or starts_with(lower(coalesce(p.display_name, '')), lower(q)))
  order by 5 desc nulls last, p.username
  limit 30;
$$;

-- one person's public profile (tapped from the leaderboard or Discover). Stats only if their setting lets you see them.
create or replace function public.public_profile(name text) returns table (
  username text, display_name text, bio text, friends integer, joined timestamptz, visible boolean,
  loads_all integer, loads_week integer, avg_rating numeric, streak integer, last_rel timestamptz, tank_hrs integer, rel text, pins jsonb)
language sql stable security definer set search_path = '' as $$
  select p.username, p.display_name, p.bio,
    (select count(*)::int from public.friendships f where f.status = 'accepted' and p.id in (f.requester, f.addressee)),
    p.created_at, public.can_view(p.id),
    case when public.can_view(p.id) then (select count(*)::int from public.entries e where e.user_id = p.id and e.released) end,
    case when public.can_view(p.id) then (select count(*)::int from public.entries e where e.user_id = p.id and e.released and e.ended_at > now() - interval '7 days') end,
    case when public.can_view(p.id) then (select round(avg(e.rate)::numeric, 1) from public.entries e where e.user_id = p.id) end,
    case when public.can_view(p.id) then public.user_streak(p.id) end,
    case when public.can_view(p.id) then (select max(e.ended_at) from public.entries e where e.user_id = p.id and e.released) end,
    p.tank_hrs, public.rel_to(p.id), p.pins
  from public.profiles p
  where p.username = lower(name) and p.id <> auth.uid() and not public.is_blocked(p.id, auth.uid())
    and (p.discoverable or p.visibility = 'everyone' or public.are_friends(auth.uid(), p.id));
$$;

revoke execute on function public.user_streak(uuid), public.rel_to(uuid) from public, anon, authenticated;
revoke execute on function public.global_stats(), public.global_board(text, text), public.global_records(), public.discover(text), public.public_profile(text) from public, anon;
grant execute on function public.global_stats(), public.global_board(text, text), public.global_records(), public.discover(text), public.public_profile(text) to authenticated;
