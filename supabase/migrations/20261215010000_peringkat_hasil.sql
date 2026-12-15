-- Peringkat satu hasil di antara semua peserta paket/label yang sama (skor terbaik per pengguna).
-- Hanya angka agregat yang dikembalikan; riwayat pengguna lain tetap privat.
create or replace function public.peringkat_hasil(p_label text, p_total integer)
returns table (peringkat integer, peserta integer)
language sql stable security definer set search_path = '' as $$
  with terbaik as (
    select h.user_id, max((h.data ->> 'total')::numeric) as t
    from public.history h
    where h.data ->> 'label' = p_label and h.user_id <> (select auth.uid())
    group by h.user_id
  )
  select (1 + count(*) filter (where t > p_total))::integer, (count(*) + 1)::integer from terbaik;
$$;
revoke execute on function public.peringkat_hasil(text, integer) from public, anon;
grant execute on function public.peringkat_hasil(text, integer) to authenticated;
