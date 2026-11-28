-- Creamer: allow "Most loads" duels (stat 'l').
-- Run once in the Supabase SQL Editor.
do $$
declare c text;
begin
  for c in select conname from pg_constraint
           where conrelid = 'public.duels'::regclass and contype = 'c'
             and pg_get_constraintdef(oid) ilike '%stat%' and pg_get_constraintdef(oid) not ilike '%status%'
  loop
    execute format('alter table public.duels drop constraint %I', c);
  end loop;
end $$;
alter table public.duels add constraint duels_stat_check check (stat in ('n', 'l', 'm', 'a', 'd'));
