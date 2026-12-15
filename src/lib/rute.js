// Peta halaman ↔ URL beserta judul dan deskripsi untuk SEO.
// Dipakai aplikasi (judul tab, meta, canonical) dan vite.config.js (HTML per halaman + sitemap).
export const SITUS = "https://latihancpns.site";
export const NAMA_SITUS = "Latihan CPNS";

export const RUTE = {
  home: {
    path: "/",
    title: "Latihan Tes CPNS 2026 Gratis: Try Out SKD TWK, TIU, TKP Online",
    desc: "Latihan soal CPNS 2026 gratis. Try out SKD 110 soal dengan timer CAT 100 menit, latihan per sub tes TWK, TIU, TKP, pembahasan di setiap soal, dan skor sesuai passing grade.",
    index: true,
  },
  tryout: {
    path: "/tryout",
    title: "Try Out SKD CPNS 2026 Online Gratis | Latihan CPNS",
    desc: "Kerjakan try out SKD CPNS online gratis: 110 soal TWK, TIU, dan TKP, timer 100 menit ala CAT BKN, skor dan pembahasan langsung setelah selesai.",
    index: true,
  },
  dashboard: {
    path: "/latihan",
    title: "Latihan Soal TWK, TIU, TKP per Sub Tes | Latihan CPNS",
    desc: "Latihan soal CPNS per sub tes: pilih TWK, TIU, atau TKP, atur jumlah soal dan waktunya sendiri, lalu pelajari pembahasannya.",
    index: true,
  },
  info: {
    path: "/informasi-cpns",
    title: "Informasi CPNS 2026: Jadwal, Instansi, Kisi-kisi SKD | Latihan CPNS",
    desc: "Ringkasan informasi CPNS 2026: jadwal seleksi lengkap, daftar instansi pembuka formasi, syarat pendaftaran, kisi-kisi dan passing grade SKD.",
    index: true,
  },
  ranking: {
    path: "/peringkat",
    title: "Peringkat Pengguna | Latihan CPNS",
    desc: "Papan peringkat total skor latihan SKD CPNS dari seluruh pengguna.",
    index: false,
  },
  progress: {
    path: "/progres",
    title: "Progres Latihan | Latihan CPNS",
    desc: "Pantau perkembangan skor latihan SKD CPNS Anda.",
    index: false,
  },
  history: {
    path: "/riwayat",
    title: "Riwayat Latihan | Latihan CPNS",
    desc: "Riwayat hasil try out dan latihan SKD CPNS Anda.",
    index: false,
  },
};

const normal = (p) => (p.length > 1 ? p.replace(/\/+$/, "") : p);
export const viewDariPath = (p) => Object.keys(RUTE).find((v) => RUTE[v].path === normal(p)) || "home";
export const pathDariView = (v) => RUTE[v]?.path || "/";
