# Latihan CPNS

Aplikasi latihan SKD CPNS (Vite + React 19).

```
npm install
npm run dev      # http://localhost:5180
npm test
npm run build
```

## Login & penyimpanan (Supabase)

Tamu boleh mencoba 5 soal gratis (dihitung per perangkat). Setelah itu perlu masuk/daftar. Setelah login, riwayat, XP/streak, dan laporan soal disimpan di akun dan data tamu di perangkat dipindahkan otomatis.

### 1. Buat proyek Supabase
1. Buat proyek di <https://supabase.com/dashboard>.
2. Salin `.env.example` menjadi `.env.local`, isi dari **Project Settings > API**:
   ```
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=<anon / publishable key>
   ```
   Hanya pakai anon key. **Jangan** memasukkan `service_role` key. `.env.local` sudah ada di `.gitignore`.
   Tanpa kedua variabel ini aplikasi tetap jalan sebagai tamu, tanpa login dan tanpa batas soal gratis.

### 2. Jalankan migrasi
Jalankan isi `supabase/migrations/20261211000000_auth_dan_data_user.sql` lewat **SQL Editor** di dashboard, atau dengan Supabase CLI (`supabase link` lalu `supabase db push`). Migrasi membuat tabel `profiles`, `history`, `reports`, RLS (pengguna hanya bisa mengakses barisnya sendiri), dan trigger pembuat profil saat pendaftaran.

### 3. Atur Authentication
- **Authentication > Providers > Email**: aktifkan, dan biarkan **Confirm email** menyala.
- **Authentication > Providers > Google**: aktifkan, isi Client ID dan Client Secret dari Google Cloud Console (OAuth client jenis *Web application*). Di Google Cloud, tambahkan **Authorized redirect URI** `https://<ref-proyek>.supabase.co/auth/v1/callback`.
- **Authentication > URL Configuration**:
  - **Site URL**: alamat produksi, mis. `https://domain-anda.com`
  - **Redirect URLs**: tambahkan alamat produksi dan `http://localhost:5180` (port dev proyek ini; `http://localhost:5173` bila Anda mengubah port di `vite.config.js`).
- Email konfirmasi dan reset password mengarah ke alamat di atas; halaman set password baru muncul otomatis saat tautan reset dibuka.

### Cara kerja singkat
- `js/storage.js`: antarmuka penyimpanan. Tamu memakai localStorage. Setelah login, data dibaca dari cache lokal per akun dan setiap perubahan dikirim ke Supabase lewat antrean; bila offline, antrean disimpan dan dikirim ulang otomatis.
- `js/merge.js`: aturan penggabungan data tamu dan akun (tanpa duplikat; XP terbesar; streak dari hari terbaru).
- `src/lib/AuthContext.jsx`, `src/components/AuthModal.jsx`, `src/components/GuestBanner.jsx`: login, modal, banner.
- `src/lib/gratis.js`: jatah soal gratis (`BATAS_GRATIS`).
