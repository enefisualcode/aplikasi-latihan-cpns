// Halaman konten SEO per kata kunci. Dipakai komponen Artikel.jsx (tampilan) dan vite.config.js (HTML prerender).
import { SKD, AMBANG } from "./infoCpns.js";

const tabelStruktur = {
  kepala: ["Tes", "Jumlah soal", "Nilai maksimal", "Ambang batas"],
  baris: [...SKD.struktur.map(([k, n, s, m, a]) => [`${k} (${n})`, String(s), String(m), a]), ["Total", "110", "550", "—"]],
};

export const HALAMAN = {
  passing: {
    h1: "Passing Grade SKD CPNS 2026",
    intro: "Passing grade SKD CPNS 2026 atau nilai ambang batas adalah skor minimal yang harus dicapai di setiap tes (TWK, TIU, dan TKP) agar peserta lolos ke tahap berikutnya. Berikut angka lengkapnya dan cara menghitung skor Anda.",
    bagian: [
      { judul: "Nilai ambang batas SKD CPNS 2026 untuk kebutuhan umum",
        paragraf: ["Untuk pelamar kebutuhan umum, ambang batas SKD 2026 adalah TWK 65, TIU 80, dan TKP 166. Ketiganya harus terpenuhi sekaligus. Nilai total yang tinggi tidak menolong jika salah satu tes berada di bawah ambang batasnya."],
        tabel: tabelStruktur },
      { judul: "Passing grade untuk kebutuhan khusus",
        paragraf: ["Beberapa kategori pelamar memakai ambang batas yang berbeda, berupa nilai total SKD dan nilai minimal TIU."],
        tabel: { kepala: ["Jenis kebutuhan", "Ambang batas"], baris: AMBANG } },
      { judul: "Cara menghitung skor SKD",
        daftar: SKD.skor.slice(0, 2),
        paragraf: ["Karena setiap jawaban benar di TWK dan TIU bernilai 5, ambang batas TWK 65 berarti Anda perlu minimal 13 jawaban benar dari 30 soal, dan ambang batas TIU 80 berarti minimal 16 jawaban benar dari 35 soal. TKP berbeda: tiap soal punya 5 pilihan dengan nilai 1 sampai 5, jadi ambang batas 166 dari 45 soal setara rata-rata sekitar 3,7 poin per soal."] },
      { judul: "Target skor yang aman",
        paragraf: ["Skor yang pas di ambang batas berisiko, karena soal asli bisa terasa lebih sulit dari latihan. Targetkan TWK di atas 80, TIU di atas 100, dan TKP di atas 180 pada try out. Dengan selisih seperti itu, Anda punya ruang jika hari ujian tidak sempurna.",
          "TKP biasanya paling mudah dinaikkan lewat latihan, karena tidak ada jawaban yang sepenuhnya salah dan polanya bisa dipelajari. TIU paling banyak menentukan lolos atau tidaknya karena butuh kecepatan berhitung."] },
      { judul: "Cek skor Anda lewat try out",
        paragraf: ["Kerjakan try out SKD di Latihan CPNS dan skor TWK, TIU, serta TKP Anda langsung dibandingkan dengan ambang batas di atas, lengkap dengan pembahasan tiap soal."] },
    ],
    faq: [
      ["Berapa passing grade SKD CPNS 2026?", "Kebutuhan umum: TWK 65, TIU 80, TKP 166. Ketiganya harus terpenuhi."],
      ["Apakah lolos passing grade berarti pasti lulus CPNS?", "Tidak. Lolos ambang batas hanya membuat Anda berhak ke tahap SKB. Peserta SKB dibatasi maksimal 3 kali jumlah kebutuhan jabatan, yang diurutkan dari nilai terbaik."],
      ["Berapa nilai maksimal SKD?", "550: TWK 150, TIU 175, dan TKP 225."],
    ],
  },
  kisi: {
    h1: "Kisi-kisi SKD CPNS 2026: Materi TWK, TIU, dan TKP",
    intro: "Kisi-kisi SKD CPNS 2026 menjelaskan apa saja yang diujikan di tiga tes: TWK, TIU, dan TKP. Dengan mengetahui materinya, Anda bisa membagi waktu belajar sesuai porsi soal dan bagian yang paling lemah.",
    bagian: [
      { judul: "Struktur SKD CPNS 2026",
        paragraf: ["SKD terdiri dari 110 soal yang dikerjakan dalam 100 menit dengan sistem CAT BKN. Nilai maksimalnya 550."],
        tabel: tabelStruktur },
      { judul: "Kisi-kisi TWK (Tes Wawasan Kebangsaan)",
        paragraf: ["TWK menguji pemahaman Anda tentang dasar negara dan kehidupan berbangsa. Ada 30 soal, dan jawaban benar bernilai 5."],
        daftar: SKD.materi[0][1],
        paragraf2: ["Cara belajar: hafalkan butir-butir Pancasila, pasal penting UUD 1945, dan pahami contoh penerapan nilai integritas serta bela negara dalam situasi sehari-hari."] },
      { judul: "Kisi-kisi TIU (Tes Intelegensia Umum)",
        paragraf: ["TIU menguji kemampuan berpikir logis, berhitung, dan membaca pola. Ada 35 soal, dan jawaban benar bernilai 5."],
        daftar: SKD.materi[1][1],
        paragraf2: ["Cara belajar: latih kecepatan berhitung dan trik deret angka. Waktu adalah kendala utama, jadi lewati soal yang terlalu lama lalu kembali jika waktu masih ada."] },
      { judul: "Kisi-kisi TKP (Tes Karakteristik Pribadi)",
        paragraf: ["TKP menilai sikap dan perilaku kerja Anda sebagai ASN. Ada 45 soal. Setiap pilihan jawaban bernilai 1 sampai 5, jadi tidak ada jawaban yang nilainya nol selama Anda menjawab."],
        daftar: SKD.materi[2][1],
        paragraf2: ["Cara belajar: pilih jawaban yang paling sesuai dengan nilai pelayanan publik, kerja sama, dan integritas, bukan jawaban yang paling nyaman bagi diri sendiri."] },
      { judul: "Urutan belajar yang disarankan",
        daftar: [
          "Pelajari struktur dan penilaian SKD (halaman ini).",
          "Kerjakan latihan per sub tes untuk menemukan bagian yang paling lemah.",
          "Ikuti try out penuh 110 soal dengan timer 100 menit.",
          "Baca pembahasan setiap soal yang salah, lalu ulangi try out dan bandingkan skornya.",
        ] },
    ],
    faq: [
      ["Apa saja materi SKD CPNS 2026?", "SKD terdiri dari TWK (nasionalisme, integritas, bela negara, empat konsensus kebangsaan, bahasa Indonesia), TIU (verbal, numerik, figural), dan TKP (pelayanan publik, jejaring kerja, sosial budaya, TIK, profesionalisme, anti radikalisme)."],
      ["Berapa lama waktu mengerjakan SKD?", "100 menit untuk 110 soal."],
    ],
  },
};

export const URUTAN_HALAMAN = Object.keys(HALAMAN);

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

// HTML statis untuk prerender (mesin pencari membacanya tanpa JavaScript).
export function htmlKonten(k) {
  const tabel = (t) => `<table><thead><tr>${t.kepala.map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${t.baris.map((b) => `<tr>${b.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  const p = (a = []) => a.map((t) => `<p>${esc(t)}</p>`).join("");
  const ul = (a) => (a ? `<ul>${a.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : "");
  return `<h1>${esc(k.h1)}</h1><p>${esc(k.intro)}</p>` +
    k.bagian.map((b) => `<h2>${esc(b.judul)}</h2>${p(b.paragraf)}${b.tabel ? tabel(b.tabel) : ""}${ul(b.daftar)}${p(b.paragraf2)}`).join("") +
    `<h2>Pertanyaan yang sering diajukan</h2>` + k.faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join("");
}
