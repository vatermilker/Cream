-- Error reports sent by the app (signed-in users only). Read them in the Supabase dashboard:
-- Table editor > client_errors. Nobody can read them through the app.
create table if not exists public.client_errors (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  user_id uuid not null default auth.uid(),
  msg text not null check (char_length(msg) <= 500),
  stack text check (char_length(stack) <= 2000),
  src text check (char_length(src) <= 300),
  url text check (char_length(url) <= 300),
  ua text check (char_length(ua) <= 300)
);
alter table public.client_errors enable row level security;
drop policy if exists client_errors_insert on public.client_errors;
create policy client_errors_insert on public.client_errors
  for insert to authenticated with check (user_id = auth.uid());
revoke select, update, delete on public.client_errors from anon, authenticated;
