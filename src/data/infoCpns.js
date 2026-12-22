// Sumber: Kepmenpan RB No. 674 Tahun 2026 (ditetapkan 20 Nov 2026), jadwal seleksi CPNS TA 2026,
// Lampiran Surat Dinas BKN No. 7758/B-KS.04.01/SD/K/2026 (24 Nov 2026), dan Surat Kepala BKN
// No. 9002/B-KS.04.01/SD/K/2026 (21 Des 2026): pendaftaran diperpanjang sampai 27 Desember, tahap lain tetap.

// [kegiatan, teks jadwal, mulai, akhir]. Bila jadwal berubah, ubah teks DAN tanggalnya (status memakai tanggal).
export const JADWAL = [
  ["Pengumuman seleksi", "25 November s.d. 9 Desember 2026", "2026-11-25", "2026-12-09"],
  ["Pendaftaran seleksi", "27 November s.d. 27 Desember 2026 (diperpanjang)", "2026-11-27", "2026-12-27"],
  ["Seleksi administrasi", "27 November 2026 s.d. 4 Januari 2027", "2026-11-27", "2027-01-04"],
  ["Pengumuman hasil seleksi administrasi", "5 s.d. 8 Januari 2027", "2027-01-05", "2027-01-08"],
  ["Masa sanggah", "9 s.d. 11 Januari 2027", "2027-01-09", "2027-01-11"],
  ["Jawab sanggah", "9 s.d. 13 Januari 2027", "2027-01-09", "2027-01-13"],
  ["Pengumuman pasca masa sanggah", "14 s.d. 16 Januari 2027", "2027-01-14", "2027-01-16"],
  ["Pemetaan lokasi SKD CPNS", "17 s.d. 22 Januari 2027", "2027-01-17", "2027-01-22"],
  ["Penjadwalan SKD CPNS", "23 s.d. 26 Januari 2027", "2027-01-23", "2027-01-26"],
  ["Pengumuman daftar peserta, waktu, dan tempat SKD CPNS", "27 Januari s.d. 1 Februari 2027", "2027-01-27", "2027-02-01"],
  ["Pelaksanaan SKD CPNS", "2 s.d. 21 Februari 2027", "2027-02-02", "2027-02-21"],
  ["Pengolahan nilai SKD CPNS", "17 s.d. 28 Februari 2027", "2027-02-17", "2027-02-28"],
  ["Pengumuman hasil SKD CPNS", "1 s.d. 7 Maret 2027", "2027-03-01", "2027-03-07"],
  ["Pemetaan titik lokasi SKB CPNS dengan CAT", "16 s.d. 17 Maret 2027", "2027-03-16", "2027-03-17"],
  ["Pemilihan titik lokasi SKB dengan CAT oleh peserta", "18 s.d. 20 Maret 2027", "2027-03-18", "2027-03-20"],
  ["Penjadwalan SKB CPNS dengan CAT", "21 s.d. 23 Maret 2027", "2027-03-21", "2027-03-23"],
  ["Pengumuman daftar peserta, waktu, dan tempat SKB dengan CAT", "24 s.d. 29 Maret 2027", "2027-03-24", "2027-03-29"],
  ["Pelaksanaan SKB CPNS", "30 Maret s.d. 6 April 2027", "2027-03-30", "2027-04-06"],
  ["Pelaksanaan SKB CPNS non CAT", "3 s.d. 12 April 2027", "2027-04-03", "2027-04-12"],
  ["Integrasi nilai SKD dan SKB CPNS", "13 s.d. 17 April 2027", "2027-04-13", "2027-04-17"],
  ["Pengumuman hasil CPNS", "15 s.d. 20 April 2027", "2027-04-15", "2027-04-20"],
  ["Masa sanggah", "21 s.d. 23 April 2027", "2027-04-21", "2027-04-23"],
  ["Jawab sanggah", "21 s.d. 24 April 2027", "2027-04-21", "2027-04-24"],
  ["Pengolahan seleksi hasil sanggah", "25 s.d. 28 April 2027", "2027-04-25", "2027-04-28"],
  ["Pengumuman pasca masa sanggah", "29 April s.d. 2 Mei 2027", "2027-04-29", "2027-05-02"],
  ["Pengisian DRH NIP CPNS", "3 s.d. 17 Mei 2027", "2027-05-03", "2027-05-17"],
];

export const INSTANSI = [
  "Kementerian Pendidikan Tinggi, Sains, dan Teknologi", "Kementerian Pendidikan Dasar dan Menengah", "Kementerian Kesehatan",
  "Kementerian Agama", "Kementerian Kehutanan", "Badan Pengawasan Keuangan dan Pembangunan", "Kementerian Koperasi",
  "Badan Gizi Nasional", "Mahkamah Agung", "Kementerian Pemuda dan Olahraga", "Kejaksaan Agung", "Badan Pusat Statistik",
  "Badan Pemeriksa Keuangan", "Kementerian Kelautan dan Perikanan", "Kementerian Hukum", "Kementerian Imigrasi dan Pemasyarakatan",
  "Kementerian Hak Asasi Manusia", "Badan Intelijen Negara", "Kementerian Kependudukan dan Pembangunan Keluarga",
  "Kementerian Luar Negeri", "Kementerian Keuangan", "Kementerian Pertanian", "Badan Siber dan Sandi Negara",
  "Kepolisian Negara Republik Indonesia",
];

// Kalimat status di beranda mengikuti tanggal (WIB) supaya tidak basi setelah tiap tahap lewat.
export function statusCpns(kini = new Date()) {
  const lewat = (tgl) => kini >= new Date(`${tgl}T00:00:00+07:00`);
  if (!lewat("2026-12-28")) return "Pendaftaran CPNS 2026 diperpanjang s.d. 27 Desember";
  if (!lewat("2027-02-02")) return "SKD CPNS 2026: 2 s.d. 21 Februari 2027";
  if (!lewat("2027-02-22")) return "SKD CPNS 2026 sedang berlangsung";
  return "Latihan SKD CPNS gratis";
}

// Status satu tahap menurut tanggal hari ini di WIB; tahap baru selesai setelah tanggal akhirnya lewat.
export function statusTahap(mulai, akhir, kini = new Date()) {
  const hari = new Date(kini.getTime() + 7 * 3600000).toISOString().slice(0, 10);
  if (hari > akhir) return { status: "selesai" };
  if (hari < mulai) return { status: "nanti" };
  return { status: "jalan", sisa: Math.round((Date.parse(akhir) - Date.parse(hari)) / 86400000) };
}

// Ringkasan angka SKD
export const RINGKAS = [
  ["110", "Butir soal SKD"],
  ["100 mnt", "Durasi SKD (CAT BKN)"],
  ["550", "Nilai maksimal SKD"],
  ["35 th", "Usia maksimal pelamar"],
];

export const SKD = {
  struktur: [
    ["TWK", "Tes Wawasan Kebangsaan", 30, 150, "65"],
    ["TIU", "Tes Intelegensia Umum", 35, 175, "80"],
    ["TKP", "Tes Karakteristik Pribadi", 45, 225, "166"],
  ],
  materi: [
    ["TWK", [
      "Nasionalisme", "Integritas", "Bela negara",
      "Empat konsensus kebangsaan (Pancasila, UUD 1945, NKRI, Bhinneka Tunggal Ika)",
      "Bahasa Indonesia",
    ]],
    ["TIU", [
      "Kemampuan verbal: silogisme, penalaran induktif, analitis",
      "Kemampuan numerik: berhitung, deret angka, perbandingan kuantitatif, soal cerita",
      "Kemampuan figural: serial, analogi, penalaran matriks",
    ]],
    ["TKP", [
      "Pelayanan publik", "Jejaring kerja", "Sosial budaya",
      "Adaptasi terhadap perkembangan teknologi informasi dan komunikasi",
      "Profesionalisme", "Anti radikalisme",
    ]],
  ],
  skor: [
    "TWK dan TIU: jawaban benar bernilai 5, salah atau tidak menjawab bernilai 0.",
    "TKP: setiap jawaban bernilai 1 sampai 5, tidak menjawab bernilai 0.",
    "Pelamar disabilitas sensorik netra (kebutuhan khusus disabilitas) mendapat waktu 130 menit.",
  ],
};

export const AMBANG = [
  ["Kebutuhan umum", "TWK ≥ 65, TIU ≥ 80, TKP ≥ 166"],
  ["Khusus cum laude dan diaspora", "Total SKD ≥ 311 dan TIU ≥ 85"],
  ["Khusus disabilitas dan putra/putri Papua", "Total SKD ≥ 286 dan TIU ≥ 60"],
  ["Khusus olahragawan berprestasi", "Nilai terendah dari pelamar olahragawan berprestasi"],
];

export const SYARAT = [
  "WNI berusia 18 sampai 35 tahun saat melamar. Dokter spesialis, dokter pendidik klinis, serta dosen, peneliti, dan perekayasa berijazah doktor boleh sampai 40 tahun.",
  "Tidak pernah dipidana penjara berdasarkan putusan berkekuatan hukum tetap untuk tindak pidana dengan ancaman penjara 2 tahun atau lebih.",
  "Tidak sedang berstatus CPNS, PNS, prajurit TNI, atau anggota Polri.",
  "Tidak pernah diberhentikan dengan hormat tidak atas permintaan sendiri atau tidak dengan hormat sebagai PNS, PPPK, TNI, Polri, atau pegawai swasta.",
  "Tidak menjadi anggota atau pengurus partai politik dan tidak terlibat politik praktis.",
  "Ijazah sesuai persyaratan jabatan. Perguruan tinggi dalam negeri harus terakreditasi saat kelulusan, dibuktikan tanggal lulus pada ijazah. Lulusan luar negeri wajib punya dokumen penyetaraan.",
  "Punya sertifikasi keahlian yang masih berlaku jika jabatan mempersyaratkannya.",
  "Sehat jasmani dan rohani sesuai jabatan.",
  "Tidak pernah melakukan pelanggaran seleksi dalam 3 tahun terakhir.",
  "Tidak sedang mengikuti seleksi ASN lain dan tidak sedang dalam proses usulan NIP dari seleksi calon ASN.",
  "Bersedia ditempatkan di seluruh wilayah NKRI atau negara lain yang ditentukan instansi.",
  "Pelamar guru: minimal S1/D4 dan wajib punya sertifikat pendidik yang linier dengan mata pelajaran yang dilamar dan terdaftar di pangkalan data kementerian.",
];

export const KHUSUS = [
  ["Cum laude", "Ijazah minimal S1/D4, predikat dengan pujian, kampus dan prodi terakreditasi A/Unggul saat lulus."],
  ["Penyandang disabilitas", "Wajib alokasi minimal 2% dari kebutuhan. Melampirkan surat dokter RS pemerintah/Puskesmas dan video singkat aktivitas sehari-hari sesuai jabatan."],
  ["Diaspora", "Punya paspor RI yang berlaku, menetap dan bekerja profesional di luar negeri minimal 2 tahun. Untuk jabatan dosen, peneliti, perekayasa (min. magister) atau dokter (min. spesialis)."],
  ["Putra/putri Papua", "Melampirkan akta kelahiran atau surat keterangan lahir dan surat keterangan kepala desa/kepala suku."],
  ["Olahragawan berprestasi", "Hanya tersedia di Kementerian Pemuda dan Olahraga."],
];

export const SKB = [
  "Durasi 90 menit (120 menit untuk disabilitas sensorik netra), dengan sistem CAT BKN.",
  "80 soal untuk jabatan yang dominan operasi hitung, 100 soal untuk jabatan lainnya.",
  "Jawaban benar bernilai 5, salah atau tidak menjawab 0.",
  "Peserta SKB maksimal 3 kali jumlah kebutuhan jabatan, yaitu yang lolos ambang batas SKD dan berperingkat terbaik.",
  "Peserta seleksi KDKMP dan KNMP dengan nilai TPK ≥ 120 mendapat tambahan 10% dari nilai maksimal SKB.",
];

export const NILAI_LAMA = [
  "Nilai SKD tahun anggaran 2024 boleh dipakai di seleksi 2026 dengan syarat: NIK sama, jenjang pendidikan sama, memenuhi ambang batas SKD 2026, dan lulus seleksi administrasi 2026.",
  "Pelamar yang memakai nilai SKD 2024 tidak bisa ikut SKD 2026.",
  "Jika memilih ikut SKD 2026, nilai yang dipakai adalah nilai SKD 2026. Nilai ini hanya bisa dipakai di pengadaan PNS berikutnya, dan jika ikut SKD lagi maka nilai 2026 hangus.",
];
