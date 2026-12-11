-- Data belajar per pengguna: profil (xp, streak), riwayat, laporan soal. Semua dilindungi RLS.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  xp integer not null default 0 check (xp >= 0),
  streak integer not null default 0 check (streak >= 0),
  last_day date,
  updated_at timestamptz not null default now()
);

create table public.history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  entry_key text not null,            -- "waktu|mode|label", mencegah data ganda saat pindah data tamu
  waktu bigint not null,              -- ms epoch, sama dengan entry.waktu di aplikasi
  data jsonb not null,                -- entry lengkap: {waktu, mode, label, skor, total, maks, jumlah, lulus?, bagian?}
  created_at timestamptz not null default now(),
  unique (user_id, entry_key)
);
create index history_user_waktu_idx on public.history (user_id, waktu desc);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  soal_id text not null,
  catatan text not null default '',
  created_at timestamptz not null default now(),   -- diisi waktu laporan dari klien
  unique (user_id, soal_id, created_at)
);

alter table public.profiles enable row level security;
alter table public.history enable row level security;
alter table public.reports enable row level security;

create policy "profil: baca milik sendiri" on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "profil: tambah milik sendiri" on public.profiles for insert to authenticated with check ((select auth.uid()) = id);
create policy "profil: ubah milik sendiri" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy "profil: hapus milik sendiri" on public.profiles for delete to authenticated using ((select auth.uid()) = id);

create policy "riwayat: baca milik sendiri" on public.history for select to authenticated using ((select auth.uid()) = user_id);
create policy "riwayat: tambah milik sendiri" on public.history for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "riwayat: ubah milik sendiri" on public.history for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "riwayat: hapus milik sendiri" on public.history for delete to authenticated using ((select auth.uid()) = user_id);

create policy "laporan: baca milik sendiri" on public.reports for select to authenticated using ((select auth.uid()) = user_id);
create policy "laporan: tambah milik sendiri" on public.reports for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "laporan: ubah milik sendiri" on public.reports for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "laporan: hapus milik sendiri" on public.reports for delete to authenticated using ((select auth.uid()) = user_id);

-- Baris profil otomatis saat pengguna baru mendaftar.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id) values (new.id) on conflict (id) do nothing;
  return new;
end;
$$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();
