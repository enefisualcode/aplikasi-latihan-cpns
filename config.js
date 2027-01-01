// Konfigurasi SKD CPNS (rujukan: Kepmen PANRB No. 321/2024). Ubah angka di sini bila aturan berubah.
export const CONFIG = {
  // paket 1-5 = SKD lengkap (110 soal); paket 0 = latihan tambahan (hanya Mode Latihan)
  dataUrls: ["/data/bank_skd_5paket.json", "/data/bank_sisa_latihan.json", "/data/bank_paket6.json", "/data/bank_paket7.json", "/data/bank_paket8.json", "/data/bank_paket9.json", "/data/bank_paket10.json", "/data/bank_paket11.json", "/data/bank_paket12.json", "/data/bank_paket13.json", "/data/bank_paket14.json"],
  paketSkd: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14],
  paketLatihan: 0,
  tingkat: { 1: "Sedang", 2: "Sedang", 3: "Sulit", 4: "Sulit", 5: "Sangat Sulit", 6: "Sulit", 7: "Sulit", 8: "Sulit", 9: "Sulit", 10: "Sulit", 11: "Sulit", 12: "Sulit", 13: "Sulit", 14: "Sulit" }, // label kesulitan di daftar tryout (ubah sesuai kenyataan)
  skd: {
    jumlah: { TWK: 30, TIU: 35, TKP: 45 },
    waktuMenit: 100,
    skorMaks: { TWK: 150, TIU: 175, TKP: 225 },
    passingGrade: { TWK: 65, TIU: 80, TKP: 166 },
  },
  nilaiBenar: 5, // TWK & TIU: benar = 5, salah/kosong = 0
  xp: { benar: 10, tkpPerPoin: 2 },
  storagePrefix: "cpns.",
};
export const BAGIAN = ["TWK", "TIU", "TKP"];
export const NAMA_BAGIAN = {
  TWK: "Tes Wawasan Kebangsaan",
  TIU: "Tes Intelegensia Umum",
  TKP: "Tes Karakteristik Pribadi",
};
