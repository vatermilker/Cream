-- Who can see my stats: everyone, only friends, or only me. Enforced by the database, not just the app.
-- "Show me in Discover" (discoverable) is a separate switch. Adding someone by their exact username always works.
-- Safe to run more than once.

-- 1. the new setting; today's public accounts become "friends", private ones "me"
alter table public.profiles add column if not exists visibility text not null default 'friends';
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'profiles_visibility_check') then
    alter table public.profiles add constraint profiles_visibility_check check (visibility in ('everyone', 'friends', 'me'));
  end if;
end $$;
update public.profiles set visibility = case when is_public then 'friends' else 'me' end
  where visibility = 'friends' and not is_public;

-- is_public stays as a read-only mirror (true unless "me") so older functions keep working
create or replace function public.sync_visibility() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_op = 'UPDATE' and new.visibility is not distinct from old.visibility and new.is_public is distinct from old.is_public then
    new.visibility := case when new.is_public then 'friends' else 'me' end;  -- an older app version flipped the old switch
  end if;
  new.is_public := new.visibility <> 'me';
  return new;
end $$;
drop trigger if exists profiles_sync_visibility on public.profiles;
create trigger profiles_sync_visibility before insert or update on public.profiles for each row execute function public.sync_visibility();
grant update (visibility) on public.profiles to authenticated;

-- 2. "Show me in Discover" now starts off for everyone; nobody is listed until they choose to be
do $$ begin
  if (select column_default from information_schema.columns where table_schema = 'public' and table_name = 'profiles' and column_name = 'discoverable') = 'true' then
    update public.profiles set discoverable = false;   -- only the first time this file runs
    alter table public.profiles alter column discoverable set default false;
  end if;
end $$;

-- 3. who can read whose loads
create or replace function public.can_view(owner uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select owner = auth.uid() or exists (
    select 1 from public.profiles p where p.id = owner
      and (p.visibility = 'everyone' or (p.visibility = 'friends' and public.are_friends(auth.uid(), owner))));
$$;

-- 4. adding by exact username always works, whatever the Discover switch says
create or replace function public.send_friend_request(name text) returns text
language plpgsql security definer set search_path = '' as $$
declare t uuid; ex public.friendships;
begin
  if auth.uid() is null then return 'auth'; end if;
  select pr.id into t from public.profiles pr where pr.username = lower(name);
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

-- 5. crew tanks: the total counts everyone, but each member's own number only shows if their setting lets you see it
drop function if exists public.my_crews3();
create function public.my_crews3() returns table (
  crew_id bigint, name text, descr text, unit text, goal integer, deadline timestamptz, started_at timestamptz, done_at timestamptz, filled boolean,
  owner_me boolean, username text, display_name text, is_me boolean, status text, joined_at timestamptz, cnt integer, total integer)
language sql stable security definer set search_path = '' as $$
  select c.id, c.name, c.descr, c.unit, c.goal, c.deadline, c.started_at, c.done_at, c.filled, (c.owner = auth.uid() or c.owner is null),
    p.username, p.display_name, (m.user_id = auth.uid()), m.status, m.joined_at,
    case when m.status <> 'in' then 0 when m.user_id = auth.uid() or public.can_view(m.user_id) then public.crew_cnt(c, m) end,
    public.crew_total(c.id)
  from public.crew_members me
  join public.crews c on c.id = me.crew_id
  join public.crew_members m on m.crew_id = c.id
  join public.profiles p on p.id = m.user_id
  where me.user_id = auth.uid() and me.status = 'in'
  order by c.started_at desc, m.joined_at;
$$;
revoke execute on function public.my_crews3() from public, anon;
grant execute on function public.my_crews3() to authenticated;
