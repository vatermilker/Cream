-- Creamer global numbers. Run once in Supabase SQL Editor. Safe to run again. Does not touch existing data.
create or replace function public.app_stats()
returns jsonb language sql security definer set search_path = public as $$
  select jsonb_build_object(
    'members', (select count(*) from public.profiles),
    'active',  (select count(distinct user_id) from public.entries where created_at > now() - interval '7 days'),
    'loads',   (select count(*) from public.entries)
  );
$$;
revoke execute on function public.app_stats() from public, anon;
grant execute on function public.app_stats() to authenticated;
