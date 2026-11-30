-- Friends can see that a friend is in a live duel (with anyone). Only the username comes back: not the opponent, not the score.
create or replace function public.friends_dueling() returns table (username text)
language sql stable security definer set search_path = '' as $$
  select p.username from public.profiles p
  where p.id <> auth.uid()
    and public.are_friends(auth.uid(), p.id)
    and exists (select 1 from public.duels d
      where d.status = 'active' and (d.ends_at is null or d.ends_at > now()) and p.id in (d.challenger, d.opponent));
$$;
revoke execute on function public.friends_dueling() from public, anon;
grant execute on function public.friends_dueling() to authenticated;
