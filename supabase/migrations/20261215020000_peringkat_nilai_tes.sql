-- Papan peringkat berdasarkan nilai tes: skor total terbaik dari simulasi SKD penuh tiap pengguna.
drop function if exists public.leaderboard(integer);
create function public.leaderboard(batas integer default 20)
returns table (peringkat bigint, nama text, skor integer, saya boolean)
language sql stable security definer set search_path = '' as $$
  with terbaik as (
    select h.user_id, max((h.data ->> 'total')::numeric)::integer as s
    from public.history h
    where h.data ->> 'mode' = 'simulasi'
    group by h.user_id
  ), r as (
    select t.user_id as id, t.s,
      rank() over (order by t.s desc) as pr,
      coalesce(
        nullif(trim(u.raw_user_meta_data ->> 'full_name'), ''),
        nullif(trim(u.raw_user_meta_data ->> 'name'), ''),
        left(split_part(u.email, '@', 1), 3) || '***'
      ) as nm
    from terbaik t
    join auth.users u on u.id = t.user_id
    where t.s > 0
  )
  select pr, left(nm, 40), s, id = (select auth.uid())
  from r
  where pr <= least(greatest(batas, 1), 100) or id = (select auth.uid())
  order by pr, nm;
$$;
revoke execute on function public.leaderboard(integer) from public, anon;
grant execute on function public.leaderboard(integer) to authenticated;
