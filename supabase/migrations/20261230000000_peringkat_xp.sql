-- Papan peringkat nasional berdasarkan XP latihan. Hanya nama tampilan dan XP yang terbuka;
-- email tidak pernah dikembalikan. Peringkat nilai try out tetap memakai public.leaderboard.
create or replace function public.leaderboard_xp(batas integer default 20)
returns table (peringkat bigint, nama text, xp integer, saya boolean)
language sql stable security definer set search_path = '' as $$
  with r as (
    select p.id, p.xp,
      rank() over (order by p.xp desc) as pr,
      coalesce(
        nullif(trim(u.raw_user_meta_data ->> 'full_name'), ''),
        nullif(trim(u.raw_user_meta_data ->> 'name'), ''),
        left(split_part(u.email, '@', 1), 3) || '***'
      ) as nm
    from public.profiles p
    join auth.users u on u.id = p.id
    where p.xp > 0
  )
  select pr, left(nm, 40), xp, id = (select auth.uid())
  from r
  where pr <= least(greatest(batas, 1), 100) or id = (select auth.uid())
  order by pr, nm;
$$;
revoke execute on function public.leaderboard_xp(integer) from public, anon;
grant execute on function public.leaderboard_xp(integer) to authenticated;
