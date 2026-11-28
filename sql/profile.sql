-- Creamer: display names, pinned awards and recharge time on profiles.
-- Run in the Supabase SQL Editor. Safe to run again.

alter table public.profiles add column if not exists display_name text
  check (display_name is null or char_length(display_name) <= 30);
alter table public.profiles add column if not exists pins jsonb not null default '[]'::jsonb;
alter table public.profiles add column if not exists tank_hrs integer
  check (tank_hrs is null or tank_hrs between 1 and 8760);

-- let people save these on their own profile (the table only allows updates to listed columns)
grant update (display_name, pins, tank_hrs) on public.profiles to authenticated;

-- my_friends also returns each friend's name, pinned awards and recharge time.
drop function if exists public.my_friends();
create function public.my_friends()
returns table (id uuid, username text, bio text, is_public boolean, status text, incoming boolean, display_name text, pins jsonb, tank_hrs integer)
language sql stable security definer set search_path = '' as $$
  select p.id, p.username, p.bio, p.is_public, f.status, (f.addressee = auth.uid()), p.display_name, p.pins, p.tank_hrs
  from public.friendships f
  join public.profiles p on p.id = case when f.requester = auth.uid() then f.addressee else f.requester end
  where auth.uid() in (f.requester, f.addressee);
$$;
grant execute on function public.my_friends() to authenticated;
