-- Creamer backend for Supabase. Run once in SQL Editor (paste everything, press Run).
-- Safe to run again: it drops and recreates the Creamer tables, which deletes any data in them.

drop table if exists public.crew_members cascade;
drop table if exists public.crews cascade;
drop table if exists public.duels cascade;
drop table if exists public.friendships cascade;
drop table if exists public.entries cascade;
drop table if exists public.profiles cascade;

-- ---------------------------------------------------------------- profiles
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null check (username ~ '^[a-z0-9_]{3,20}$'),
  bio text not null default '' check (char_length(bio) <= 80),
  is_public boolean not null default false,   -- true: accepted friends can see my entries
  discoverable boolean not null default true, -- true: others can find me by username
  settings jsonb not null default '{}'::jsonb check (octet_length(settings::text) < 40000),
  game jsonb not null default '{}'::jsonb check (octet_length(game::text) < 400000),
  created_at timestamptz not null default now()
);
create unique index profiles_username_key on public.profiles (lower(username));
alter table public.profiles enable row level security;
create policy profiles_select_own on public.profiles for select to authenticated using (id = auth.uid());
create policy profiles_update_own on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- ---------------------------------------------------------------- entries
create table public.entries (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  ended_at timestamptz not null,
  from_t text not null check (from_t ~ '^[0-2][0-9]:[0-5][0-9]$'),
  to_t text not null check (to_t ~ '^[0-2][0-9]:[0-5][0-9]$'),
  dur integer not null check (dur between 1 and 1440),
  rate smallint not null check (rate between 1 and 10),
  released boolean not null,
  tags text[] not null default '{}' check (cardinality(tags) <= 20),
  created_at timestamptz not null default now()
);
create index entries_user_time on public.entries (user_id, ended_at desc);
alter table public.entries enable row level security;

-- ---------------------------------------------------------------- friendships
create table public.friendships (
  requester uuid not null references public.profiles(id) on delete cascade,
  addressee uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted')),
  created_at timestamptz not null default now(),
  primary key (requester, addressee),
  check (requester <> addressee)
);
create unique index friendships_pair on public.friendships (least(requester, addressee), greatest(requester, addressee));
alter table public.friendships enable row level security;
create policy friendships_select on public.friendships for select to authenticated using (auth.uid() in (requester, addressee));

-- ---------------------------------------------------------------- duels
create table public.duels (
  id bigint generated always as identity primary key,
  challenger uuid not null references public.profiles(id) on delete cascade,
  opponent uuid not null references public.profiles(id) on delete cascade,
  stat text not null check (stat in ('n', 'm', 'a', 'd')),
  days smallint not null check (days in (3, 7)),
  stake integer not null check (stake in (0, 20, 50, 100)),
  status text not null default 'pending' check (status in ('pending', 'active', 'declined', 'cancelled')),
  created_at timestamptz not null default now(),
  starts_at timestamptz,
  ends_at timestamptz,
  check (challenger <> opponent)
);
alter table public.duels enable row level security;
create policy duels_select on public.duels for select to authenticated using (auth.uid() in (challenger, opponent));

-- ---------------------------------------------------------------- helper functions
create or replace function public.are_friends(a uuid, b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.friendships f
    where f.status = 'accepted' and ((f.requester = a and f.addressee = b) or (f.requester = b and f.addressee = a)));
$$;

create or replace function public.can_view(owner uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select owner = auth.uid() or (public.are_friends(auth.uid(), owner)
    and exists (select 1 from public.profiles p where p.id = owner and p.is_public));
$$;

create policy entries_select on public.entries for select to authenticated using (public.can_view(user_id));
create policy entries_insert on public.entries for insert to authenticated with check (user_id = auth.uid());
create policy entries_delete on public.entries for delete to authenticated using (user_id = auth.uid());

-- ---------------------------------------------------------------- sign-up: create the profile
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare u text := lower(coalesce(new.raw_user_meta_data ->> 'username', ''));
begin
  if u !~ '^[a-z0-9_]{3,20}$' then raise exception 'invalid username'; end if;
  if u = any (array['admin', 'support', 'creamer', 'moderator', 'system', 'root', 'soft_harbor', 'quiet_fox', 'dusk_wren']) then
    raise exception 'reserved username';
  end if;
  insert into public.profiles (id, username) values (new.id, u);
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------- RPC functions used by the app
create or replace function public.username_available(name text) returns boolean
language sql stable security definer set search_path = '' as $$
  select lower(name) ~ '^[a-z0-9_]{3,20}$'
    and lower(name) <> all (array['admin', 'support', 'creamer', 'moderator', 'system', 'root', 'soft_harbor', 'quiet_fox', 'dusk_wren'])
    and not exists (select 1 from public.profiles where username = lower(name));
$$;

create or replace function public.change_username(new_name text) returns text
language plpgsql security definer set search_path = '' as $$
declare u text := lower(coalesce(new_name, ''));
begin
  if auth.uid() is null then return 'auth'; end if;
  if exists (select 1 from public.profiles where id = auth.uid() and username = u) then return 'same'; end if;
  if not public.username_available(u) then return 'taken'; end if;
  update public.profiles set username = u where id = auth.uid();
  return 'ok';
exception when unique_violation then return 'taken';
end $$;

create or replace function public.send_friend_request(name text) returns text
language plpgsql security definer set search_path = '' as $$
declare t uuid; ex public.friendships;
begin
  if auth.uid() is null then return 'auth'; end if;
  select pr.id into t from public.profiles pr
    where pr.username = lower(name)
      and (pr.discoverable or exists (select 1 from public.friendships f where f.requester = pr.id and f.addressee = auth.uid()));
  if t is null then return 'not_found'; end if;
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

create or replace function public.respond_friend(from_id uuid, accept boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if accept then
    update public.friendships set status = 'accepted' where requester = from_id and addressee = auth.uid();
  else
    delete from public.friendships where requester = from_id and addressee = auth.uid() and status = 'pending';
  end if;
end $$;

create or replace function public.remove_friend(other uuid) returns void
language sql security definer set search_path = '' as $$
  delete from public.friendships
  where (requester = auth.uid() and addressee = other) or (requester = other and addressee = auth.uid());
$$;

create or replace function public.my_friends() returns table (id uuid, username text, bio text, is_public boolean, status text, incoming boolean)
language sql stable security definer set search_path = '' as $$
  select p.id, p.username, p.bio, p.is_public, f.status, (f.addressee = auth.uid())
  from public.friendships f
  join public.profiles p on p.id = case when f.requester = auth.uid() then f.addressee else f.requester end
  where auth.uid() in (f.requester, f.addressee);
$$;

create or replace function public.create_duel(opp_name text, p_stat text, p_days int, p_stake int) returns text
language plpgsql security definer set search_path = '' as $$
declare o uuid;
begin
  if auth.uid() is null then return 'auth'; end if;
  select id into o from public.profiles where username = lower(opp_name);
  if o is null or not public.are_friends(auth.uid(), o) then return 'not_friend'; end if;
  if not exists (select 1 from public.profiles where id = o and is_public)
     or not exists (select 1 from public.profiles where id = auth.uid() and is_public) then return 'not_public'; end if;
  if exists (select 1 from public.duels d where d.status in ('pending', 'active')
     and ((d.challenger = auth.uid() and d.opponent = o) or (d.challenger = o and d.opponent = auth.uid()))
     and (d.status = 'pending' or d.ends_at > now())) then return 'exists'; end if;
  if (select count(*) from public.duels d where d.status in ('pending', 'active') and (d.ends_at is null or d.ends_at > now())
      and auth.uid() in (d.challenger, d.opponent)) >= 3 then return 'limit'; end if;
  insert into public.duels (challenger, opponent, stat, days, stake) values (auth.uid(), o, p_stat, p_days, p_stake);
  return 'ok';
end $$;

create or replace function public.respond_duel(duel_id bigint, accept boolean) returns text
language plpgsql security definer set search_path = '' as $$
declare d public.duels;
begin
  select * into d from public.duels where id = duel_id and opponent = auth.uid() and status = 'pending';
  if not found then return 'not_found'; end if;
  if accept then
    update public.duels set status = 'active', starts_at = now(), ends_at = now() + make_interval(days => d.days) where id = duel_id;
    return 'active';
  end if;
  update public.duels set status = 'declined' where id = duel_id;
  return 'declined';
end $$;

create or replace function public.cancel_duel(duel_id bigint) returns void
language sql security definer set search_path = '' as $$
  update public.duels set status = 'cancelled' where id = duel_id and challenger = auth.uid() and status = 'pending';
$$;

create or replace function public.my_duels() returns table (
  id bigint, mine boolean, other text, stat text, days smallint, stake integer, status text, starts_at timestamptz, ends_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select d.id, (d.challenger = auth.uid()), p.username, d.stat, d.days, d.stake, d.status, d.starts_at, d.ends_at
  from public.duels d
  join public.profiles p on p.id = case when d.challenger = auth.uid() then d.opponent else d.challenger end
  where auth.uid() in (d.challenger, d.opponent)
  order by d.id desc limit 60;
$$;

create or replace function public.delete_me() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then return; end if;
  delete from auth.users where id = auth.uid();
end $$;

-- ---------------------------------------------------------------- permissions
revoke all on all tables in schema public from anon, authenticated;
revoke execute on all functions in schema public from public, anon, authenticated;
grant usage on schema public to anon, authenticated;

grant select on public.profiles to authenticated;
grant update (bio, is_public, discoverable, settings, game) on public.profiles to authenticated;
grant select, insert, delete on public.entries to authenticated;
grant select on public.friendships to authenticated;
grant select on public.duels to authenticated;
grant usage, select on all sequences in schema public to authenticated;

grant execute on function public.username_available(text) to anon, authenticated;
grant execute on function public.change_username(text) to authenticated;
grant execute on function public.send_friend_request(text) to authenticated;
grant execute on function public.respond_friend(uuid, boolean) to authenticated;
grant execute on function public.remove_friend(uuid) to authenticated;
grant execute on function public.my_friends() to authenticated;
grant execute on function public.create_duel(text, text, int, int) to authenticated;
grant execute on function public.respond_duel(bigint, boolean) to authenticated;
grant execute on function public.cancel_duel(bigint) to authenticated;
grant execute on function public.my_duels() to authenticated;
grant execute on function public.delete_me() to authenticated;
-- the security policies call these helpers as the signed-in user:
grant execute on function public.are_friends(uuid, uuid) to authenticated;
grant execute on function public.can_view(uuid) to authenticated;

-- ---------------------------------------------------------------- crew tank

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
