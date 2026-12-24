// Halaman panduan, urut seperti tampilannya: [halaman, keterangan, isi ikon SVG, label pendek].
// Di beranda, "passing" dan "instansi" selebar dua kolom.
export const PANDUAN = [
  ["passing", "Nilai ambang batas TWK, TIU, dan TKP", <><path d="M3 17l6-6 4 4 8-8M15 7h6v6" /></>, "Passing Grade"],
  ["kisi", "Materi yang diujikan di setiap tes", <><path d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5" /></>, "Kisi-kisi SKD"],
  ["jadwal", "Tahapan seleksi dari awal hingga akhir", <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>, "Jadwal seleksi"],
  ["twk", "Contoh soal wawasan kebangsaan", <><path d="M5 21V4h13l-2 4 2 4H5" /></>, "Contoh soal TWK"],
  ["tiu", "Contoh soal verbal, numerik, dan figural", <><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" /></>, "Contoh soal TIU"],
  ["tkp", "Contoh soal karakteristik pribadi", <><path d="M6 3v18M12 3v18M18 3v18M3 8h6M9 15h6M15 9h6" /></>, "Contoh soal TKP"],
  ["tips", "Strategi belajar dan saat ujian", <><path d="M6 3h12v18l-6-4-6 4z" /></>, "Tips lulus SKD"],
  ["instansi", "Kementerian dan lembaga pembuka formasi", <><path d="M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zv14" /></>, "Daftar instansi"],
];
export const LEBAR_PENUH = new Set(["passing", "instansi"]);
