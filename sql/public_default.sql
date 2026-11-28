-- Creamer: new accounts share their stats with friends by default.
-- Run once in Supabase: SQL Editor > New query > paste > Run.

alter table public.profiles alter column is_public set default true;

-- Optional: also turn sharing on for every existing account that has it off.
-- This overrides anyone who turned sharing off on purpose, so only run it if that is fine.
-- Remove the two dashes at the start of the next line to include it.
-- update public.profiles set is_public = true where is_public = false;
