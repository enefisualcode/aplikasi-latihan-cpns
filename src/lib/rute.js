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
  passing: {
    path: "/passing-grade-skd-cpns-2026",
    title: "Passing Grade SKD CPNS 2026: Nilai Ambang Batas TWK, TIU, TKP",
    desc: "Passing grade SKD CPNS 2026: TWK 65, TIU 80, TKP 166 untuk kebutuhan umum, ambang batas kebutuhan khusus, cara menghitung skor, dan target nilai aman.",
    index: true,
  },
  kisi: {
    path: "/kisi-kisi-skd-cpns-2026",
    title: "Kisi-kisi SKD CPNS 2026: Materi TWK, TIU, TKP Lengkap",
    desc: "Kisi-kisi SKD CPNS 2026 lengkap: struktur 110 soal, materi TWK, TIU, TKP, penilaian, dan cara belajarnya.",
    index: true,
  },
  twk: {
    path: "/contoh-soal-twk-cpns",
    title: "Contoh Soal TWK CPNS 2026 dan Pembahasannya | Latihan CPNS",
    desc: "Contoh soal TWK CPNS 2026 lengkap dengan kunci jawaban dan pembahasan, serta cara mengerjakan soal Tes Wawasan Kebangsaan.",
    index: true,
  },
  tiu: {
    path: "/contoh-soal-tiu-cpns",
    title: "Contoh Soal TIU CPNS 2026 dan Pembahasannya | Latihan CPNS",
    desc: "Contoh soal TIU CPNS 2026: verbal, silogisme, dan hitungan dengan pembahasan, serta strategi mengerjakan Tes Intelegensia Umum.",
    index: true,
  },
  tkp: {
    path: "/contoh-soal-tkp-cpns",
    title: "Contoh Soal TKP CPNS 2026 dan Pembahasannya | Latihan CPNS",
    desc: "Contoh soal TKP CPNS 2026 dengan poin tiap jawaban dan pembahasan, serta cara mendapat skor tinggi di Tes Karakteristik Pribadi.",
    index: true,
  },
  tips: {
    path: "/tips-lulus-skd-cpns",
    title: "Tips Lulus SKD CPNS 2026: Strategi Belajar dan Mengerjakan Soal",
    desc: "Tips lulus SKD CPNS 2026: target nilai, strategi 110 soal dalam 100 menit, jadwal belajar, dan cara membaca hasil try out.",
    index: true,
  },
  jadwal: {
    path: "/jadwal-seleksi-cpns-2026",
    title: "Jadwal Seleksi CPNS 2026 Lengkap: Pendaftaran, SKD, SKB",
    desc: "Jadwal seleksi CPNS 2026 lengkap: pendaftaran diperpanjang sampai 27 Desember 2026, SKD 2 sampai 21 Februari 2027, SKB, dan pengumuman hasil akhir.",
    index: true,
  },
  instansi: {
    path: "/instansi-cpns-2026",
    title: "Daftar Instansi Pembuka Formasi CPNS 2026 dan Syaratnya",
    desc: "Daftar instansi pembuka formasi CPNS 2026 menurut surat dinas BKN, beserta persyaratan umum pelamar.",
    index: true,
  },
  ranking: {
    path: "/peringkat",
    title: "Peringkat Nasional | Latihan CPNS",
    desc: "Peringkat nasional latihan SKD CPNS berdasarkan nilai try out dan XP latihan.",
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

// Teks yang ikut dicetak ke HTML tiap halaman saat build (terbaca mesin pencari tanpa JavaScript).
RUTE.home.h1 = "Latihan Tes CPNS 2026 Gratis";
RUTE.home.isi = "Latihan soal CPNS online gratis dengan try out SKD 110 soal (TWK, TIU, TKP), timer CAT 100 menit, pembahasan di setiap soal, dan skor sesuai passing grade SKD.";
RUTE.tryout.h1 = "Try Out SKD CPNS 2026 Online";
RUTE.tryout.isi = "Simulasi SKD CPNS 110 soal: 30 soal TWK, 35 soal TIU, dan 45 soal TKP dengan waktu 100 menit seperti tes CAT BKN. Skor dan pembahasan tampil langsung setelah selesai.";
RUTE.dashboard.h1 = "Latihan Soal TWK, TIU, dan TKP";
RUTE.dashboard.isi = "Pilih sub tes yang ingin diperkuat, atur jumlah soal dan waktu pengerjaan, lalu pelajari pembahasan tiap soal.";
RUTE.passing.h1 = "Passing Grade SKD CPNS 2026";
RUTE.kisi.h1 = "Kisi-kisi SKD CPNS 2026";
RUTE.twk.h1 = "Contoh Soal TWK CPNS 2026";
RUTE.tiu.h1 = "Contoh Soal TIU CPNS 2026";
RUTE.tkp.h1 = "Contoh Soal TKP CPNS 2026";
RUTE.tips.h1 = "Tips Lulus SKD CPNS 2026";
RUTE.jadwal.h1 = "Jadwal Seleksi CPNS 2026";
RUTE.instansi.h1 = "Instansi Pembuka Formasi CPNS 2026";
RUTE.info.h1 = "Informasi CPNS 2026";
RUTE.info.isi = "Jadwal seleksi CPNS 2026, daftar instansi pembuka formasi, syarat pendaftaran, kisi-kisi SKD, dan nilai ambang batas (passing grade) SKD.";

// Tanggal perubahan isi terakhir, dipakai untuk lastmod di sitemap dan tanggal "Diperbarui".
// Ubah hanya bila isi halamannya benar-benar berubah: Google mengabaikan lastmod yang tidak akurat.
export const UBAH = {
  home: "2026-12-22", tryout: "2026-12-22", dashboard: "2026-12-22", info: "2026-12-22", jadwal: "2026-12-22",
  passing: "2026-12-15", kisi: "2026-12-15", twk: "2026-12-15", tiu: "2026-12-15", tkp: "2026-12-15", tips: "2026-12-15", instansi: "2026-12-15",
};

// Pertanyaan umum: tampil di beranda dan dipakai sebagai data terstruktur FAQPage.
export const FAQ = [
  ["Apakah latihan soal CPNS di sini gratis?", "Ya. Semua try out dan latihan per sub tes bisa dipakai gratis, tanpa fitur terkunci. Akun hanya perlu jika ingin menyimpan riwayat dan progres lintas perangkat."],
  ["Berapa jumlah soal dan waktu SKD CPNS?", "SKD terdiri dari 110 soal: 30 soal TWK, 35 soal TIU, dan 45 soal TKP, dikerjakan dalam 100 menit. Try out di sini mengikuti struktur yang sama."],
  ["Berapa passing grade SKD CPNS 2026?", "Untuk kebutuhan umum, nilai ambang batas SKD adalah TWK 65, TIU 80, dan TKP 166. Ketiganya harus terpenuhi. Ambang batas untuk kebutuhan khusus ada di halaman Informasi CPNS."],
  ["Apa itu TWK, TIU, dan TKP?", "TWK adalah Tes Wawasan Kebangsaan, TIU adalah Tes Intelegensia Umum, dan TKP adalah Tes Karakteristik Pribadi. Ketiganya membentuk Seleksi Kompetensi Dasar (SKD)."],
  ["Apakah ada pembahasan soal?", "Ada. Setiap soal dilengkapi pembahasan yang bisa dibuka setelah menjawab atau setelah try out selesai."],
  ["Apakah situs ini resmi dari BKN?", "Bukan. Latihan CPNS adalah platform latihan mandiri dan tidak berafiliasi dengan BKN. Pendaftaran dan pengumuman resmi tetap lewat portal SSCASN."],
];

const normal = (p) => (p.length > 1 ? p.replace(/\/+$/, "") : p);
export const viewDariPath = (p) => Object.keys(RUTE).find((v) => RUTE[v].path === normal(p)) || "home";
export const pathDariView = (v) => RUTE[v]?.path || "/";
