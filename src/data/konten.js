// Halaman konten SEO per kata kunci. Dipakai komponen Artikel.jsx (tampilan) dan vite.config.js (HTML prerender).
import { SKD, AMBANG, JADWAL, INSTANSI, SYARAT, KHUSUS, SKB, NILAI_LAMA } from "./infoCpns.js";
import { CONFIG } from "../../config.js";

const tabelStruktur = {
  kepala: ["Tes", "Jumlah soal", "Nilai maksimal", "Ambang batas"],
  baris: [...SKD.struktur.map(([k, n, s, m, a]) => [`${k} (${n})`, String(s), String(m), a]), ["Total", "110", "550", "—"]],
};

// Teks halaman passing grade, urut seperti tampilannya.
export const PASSING = {
  h1: "Passing Grade SKD CPNS 2026",
  intro: "Skor minimal tiap tes supaya lolos ke tahap berikutnya.",
  tes: [
    { kode: "TWK", nama: "Wawasan Kebangsaan", ket: "13 benar dari 30 soal", skor: "65" },
    { kode: "TIU", nama: "Intelegensia Umum", ket: "16 benar dari 35 soal", skor: "80" },
    { kode: "TKP", nama: "Karakteristik Pribadi", ket: "rata-rata 3,7 poin dari 45 soal", skor: "166" },
  ],
  wajib: "Ketiganya wajib lolos, skor tinggi di satu tes tidak menutupi yang lain.",
  khusus: [
    { ikon: "toga", nama: "Cumlaude & diaspora", total: "311", tiu: "85" },
    { ikon: "orang", nama: "Disabilitas & Papua", total: "286", tiu: "60" },
    { ikon: "medali", nama: "Atlet berprestasi", catatan: "Nilai terendah pelamar atlet" },
  ],
  tips: {
    pembuka: "Jangan mepet batas, soal asli bisa terasa lebih sulit. Target aman saat try out:",
    target: [["TWK", "> 80"], ["TIU", "> 100"], ["TKP", "> 180"]],
    catatan: [
      ["TKP", "biasanya paling mudah dinaikkan: tak ada jawaban yang sepenuhnya salah dan polanya bisa dipelajari."],
      ["TIU", "paling menentukan karena butuh cepat berhitung."],
    ],
  },
  tombol: "Coba try out SKD gratis",
  tombolKet: "Skormu langsung dibandingkan ambang batas, plus pembahasan tiap soal.",
  // label pendek di "Baca juga"; urutannya mengikuti daftar ini
  bacaJuga: [["kisi", "Kisi-kisi SKD"], ["twk", "Contoh soal TWK"], ["tiu", "Contoh soal TIU"], ["tkp", "Contoh soal TKP"],
    ["tips", "Tips lulus SKD"], ["jadwal", "Jadwal seleksi"], ["instansi", "Daftar instansi pembuka formasi"]],
};

export const HALAMAN = {
  passing: {
    h1: PASSING.h1,
    intro: PASSING.intro,
    faqLipat: true, // FAQ memakai <details>, juga di HTML prerender
    // Versi teks polos dari PASSING untuk HTML prerender (tampilannya di pages/PassingGrade.jsx).
    bagian: [
      { judul: "Ambang batas kebutuhan umum",
        daftar: PASSING.tes.map((t) => `${t.kode} (${t.nama}): ${t.skor}, ${t.ket}`), paragraf2: [PASSING.wajib] },
      { judul: "Kebutuhan khusus",
        tabel: { kepala: ["Minimal nilai", "Total", "TIU"], baris: PASSING.khusus.map((k) => [k.nama, k.total || k.catatan, k.tiu || "—"]) } },
      { judul: "Tips biar aman",
        paragraf: [PASSING.tips.pembuka], daftar: PASSING.tips.target.map(([k, n]) => `${k} ${n}`),
        paragraf2: PASSING.tips.catatan.map(([k, t]) => `${k} ${t}`) },
      { judul: PASSING.tombol, paragraf: [PASSING.tombolKet] },
    ],
    faq: [
      ["Bagaimana cara menghitung skor?", "TWK dan TIU: benar 5, salah atau kosong 0. TKP: tiap jawaban 1 sampai 5, kosong 0."],
      ["Berapa passing grade SKD CPNS 2026?", "Kebutuhan umum: TWK 65, TIU 80, TKP 166. Ketiganya harus terpenuhi."],
      ["Lolos passing grade pasti lulus CPNS?", "Tidak. Kamu baru berhak ikut SKB kalau masuk peringkat, maksimal 3 kali jumlah formasi."],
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
  twk: {
    h1: "Contoh Soal TWK CPNS 2026 dan Pembahasannya",
    intro: "Contoh soal TWK (Tes Wawasan Kebangsaan) CPNS beserta kunci jawaban dan pembahasan. TWK terdiri dari 30 soal dengan ambang batas 65, artinya Anda perlu minimal 13 jawaban benar.",
    bagian: [
      { judul: "Contoh soal TWK dan pembahasan", soal: [
  {
    "teks": "Tanggal 1 Juni diperingati sebagai hari ....",
    "opsi": {
      "A": "Kelahiran Pancasila",
      "B": "Kelahiran UUD 1945",
      "C": "Kebangkitan nasional",
      "D": "Pendidikan nasional",
      "E": "Sumpah Pemuda"
    },
    "kunci": "A",
    "bahas": "Tanggal 1 Juni dijadikan hari kelahiran Pancasila. Pada 1 Juni 1945, dalam sidang BPUPKI, Soekarno menyampaikan pidato tentang dasar negara Indonesia."
  },
  {
    "teks": "Tiga tokoh yang berpidato dalam sidang BPUPKI tanggal 29 Mei - 1 Juni 1945, yaitu ....",
    "opsi": {
      "A": "Soepomo, Soekarno, dan Hatta",
      "B": "Soepomo, Soekarno, dan Moh. Yamin",
      "C": "Soekarno, Moh. Yamin, dan Hatta",
      "D": "Soekarno, Moh. Yamin, dan Syahrir",
      "E": "Soekarno, Hatta, Achmad Soebardjo"
    },
    "kunci": "B",
    "bahas": "Tiga tokoh yang berpidato dalam sidang BPUPKI tanggal 29 Mei sampai 1 Juni 1945 adalah Muhammad Yamin, Soepomo, dan Soekarno."
  },
  {
    "teks": "Pancasila sebagai jiwa dan kepribadian bangsa, maksudnya adalah ....",
    "opsi": {
      "A": "bangsa Indonesia memiliki ciri khas yang tidak dimiliki oleh bangsa lain",
      "B": "kehidupan bangsa Indonesia sesuai dengan kepribadiannya",
      "C": "pembangunan dilaksanakan mengacu pada standar nilai Pancasila",
      "D": "selalu menunjukkan bangsa dan negaranya",
      "E": "menjadi sumber ukuran baik atau buruk adalah kepribadiannya"
    },
    "kunci": "A",
    "bahas": "Pancasila merupakan dasar negara Indonesia dan sumber dari segala sumber hukum. Sebagai jiwa dan kepribadian bangsa, Pancasila menjadi ciri khas bangsa Indonesia yang tidak dimiliki bangsa lain."
  },
  {
    "teks": "Negara menghormati dan memelihara bahasa daerah sebagai kekayaan budaya nasional. Hal ini tercantum dalam pasal ....",
    "opsi": {
      "A": "23",
      "B": "24",
      "C": "27",
      "D": "31",
      "E": "32"
    },
    "kunci": "E",
    "bahas": "Pasal 32 UUD 1945 menyatakan bahwa negara menghormati dan memelihara bahasa daerah sebagai kekayaan budaya nasional."
  }
] },
      { judul: "Cara mengerjakan soal TWK",
        daftar: ["Kenali pola soal: sejarah perumusan Pancasila, isi UUD 1945, dan penerapan nilai kebangsaan.", "Hafalkan fakta kunci: tanggal, tokoh, dan nomor pasal yang sering muncul.", "Untuk soal pengamalan nilai, pilih jawaban yang paling sesuai dengan Pancasila dan kepentingan bersama.", "Jangan menghabiskan waktu di satu soal. Tandai ragu-ragu dan lanjutkan."] },
      { judul: "Latihan TWK lebih banyak",
        paragraf: ["Latihan CPNS menyediakan ratusan soal TWK dengan pembahasan. Pilih latihan per sub tes untuk fokus ke TWK, atau kerjakan try out penuh 110 soal dengan timer 100 menit."] },
    ],
    faq: [
      ["Berapa jumlah soal TWK di SKD CPNS?", "30 soal. Setiap jawaban benar bernilai 5, dengan nilai maksimal 150 dan ambang batas 65."],
      ["Apa yang diujikan di TWK?", "Nasionalisme, integritas, bela negara, empat konsensus kebangsaan (Pancasila, UUD 1945, NKRI, Bhinneka Tunggal Ika), dan bahasa Indonesia."],
    ],
  },
  tiu: {
    h1: "Contoh Soal TIU CPNS 2026 dan Pembahasannya",
    intro: "Contoh soal TIU (Tes Intelegensia Umum) CPNS: verbal, silogisme, dan hitungan, lengkap dengan kunci dan pembahasan. TIU terdiri dari 35 soal dengan ambang batas 80, artinya minimal 16 jawaban benar.",
    bagian: [
      { judul: "Contoh soal TIU dan pembahasan", soal: [
  {
    "teks": "HIPOKRIT = ....",
    "opsi": {
      "A": "Ahli kritik",
      "B": "Munafik",
      "C": "Murtad",
      "D": "Darah rendah",
      "E": "Pembual"
    },
    "kunci": "B",
    "bahas": "Hipokrit berarti munafik, yaitu orang yang suka berpura-pura. Ahli kritik adalah kritikus, murtad berarti berbalik meninggalkan imannya, darah rendah adalah hipotensi, dan pembual adalah orang yang suka membual."
  },
  {
    "teks": "Semua anak bergembira jika bermain di taman wisata. Hari ini semua anak bermain di taman wisata.",
    "opsi": {
      "A": "Hari ini ada anak yang tidak bergembira.",
      "B": "Hari ini tidak ada anak yang tidak bergembira.",
      "C": "Hari ini tidak semua anak bergembira.",
      "D": "Hari ini semua anak tidak bergembira.",
      "E": "Hari ini beberapa anak bergembira."
    },
    "kunci": "B",
    "bahas": "Premis pertama berlaku untuk semua anak. Karena hari ini semua anak bermain di taman wisata, semuanya bergembira. Artinya tidak ada anak yang tidak bergembira."
  },
  {
    "teks": "Jika Arman suka jeruk, maka Azman suka pepaya. Mereka bersaudara dan Azman tidak suka pepaya, namun ia suka jeruk.",
    "opsi": {
      "A": "Arman dan Azman suka jeruk.",
      "B": "Arman dan Azman suka pepaya.",
      "C": "Arman tidak suka jeruk.",
      "D": "Arman suka yang Azman juga suka.",
      "E": "Arman dan Azman sama-sama tidak suka jeruk."
    },
    "kunci": "C",
    "bahas": "Premisnya: Arman suka jeruk berarti Azman suka pepaya. Azman tidak suka pepaya, maka syaratnya tidak terpenuhi, sehingga Arman tidak suka jeruk (modus tollens)."
  },
  {
    "teks": "Tangki bensin sebuah mobil mula-mula terisi 15% dari kapasitasnya. Setelah diisi hingga 55%, bensin yang dimasukkan adalah 20 liter. Berapa liter bensin yang harus dimasukkan jika tangki tersebut ingin diisi dari 15% hingga 90% kapasitasnya?",
    "opsi": {
      "A": "30 liter",
      "B": "32,5 liter",
      "C": "35 liter",
      "D": "37,5 liter",
      "E": "45 liter"
    },
    "kunci": "D",
    "bahas": "Dari 15% ke 55% bertambah 40%, setara 20 liter. Dari 15% ke 90% bertambah 75%. Dengan perbandingan senilai: x = 20 × 75 ÷ 40 = 37,5 liter."
  }
] },
      { judul: "Cara mengerjakan soal TIU",
        daftar: ["Kerjakan soal yang Anda kuasai lebih dulu, lalu kembali ke soal yang butuh waktu lama.", "Untuk silogisme, tulis premis dengan singkat lalu cari kesimpulan yang pasti benar, bukan yang mungkin benar.", "Untuk hitungan, gunakan pembulatan dan eliminasi pilihan agar lebih cepat.", "Latih kecepatan berhitung setiap hari. TIU lebih banyak dikalahkan oleh waktu daripada oleh kesulitan soal."] },
      { judul: "Latihan TIU lebih banyak",
        paragraf: ["Kerjakan latihan TIU per sub tes di Latihan CPNS untuk melatih kecepatan, lalu cek pembahasan setiap soal yang salah."] },
    ],
    faq: [
      ["Berapa jumlah soal TIU di SKD CPNS?", "35 soal. Setiap jawaban benar bernilai 5, dengan nilai maksimal 175 dan ambang batas 80."],
      ["Apa saja jenis soal TIU?", "Kemampuan verbal (silogisme, penalaran, analogi), numerik (berhitung, deret, perbandingan, soal cerita), dan figural (serial, analogi, matriks)."],
    ],
  },
  tkp: {
    h1: "Contoh Soal TKP CPNS 2026 dan Pembahasannya",
    intro: "Contoh soal TKP (Tes Karakteristik Pribadi) CPNS dengan poin tiap pilihan jawaban. TKP terdiri dari 45 soal dengan ambang batas 166, setara rata-rata sekitar 3,7 poin per soal.",
    bagian: [
      { judul: "Contoh soal TKP, poin jawaban, dan pembahasan", paragraf: ["Berbeda dengan TWK dan TIU, di TKP semua pilihan jawaban bernilai 1 sampai 5. Jawaban terbaik bernilai 5."], soal: [
  {
    "teks": "Jika Anda memiliki seorang anak, maka Anda akan ....",
    "opsi": {
      "A": "Menitipkannya di sekolah yang terkenal",
      "B": "Menitipkannya di sekolah yang dekat dengan rumah",
      "C": "Mendidiknya sendiri di rumah Anda",
      "D": "Mendidiknya seperti Anda dididik",
      "E": "Menitipkannya di sekolah sepanjang hari"
    },
    "kunci": "C",
    "bahas": "Soal ini mengukur pemahaman Anda tentang pentingnya pendidikan dalam kehidupan seseorang.",
    "poin": {
      "A": 3,
      "B": 4,
      "C": 5,
      "D": 2,
      "E": 1
    }
  },
  {
    "teks": "Ketika terkait suatu kesanggupan untuk melakukan hal tertentu, pada umumnya saya ....",
    "opsi": {
      "A": "Menolak kegiatan lain sebelum tugas diselesaikan.",
      "B": "Lebih banyak melakukan kegiatan baru.",
      "C": "Hanya melakukan kegiatan yang relevan dengan kegiatan utama.",
      "D": "Melakukan kegiatan lain sebagai selingan.",
      "E": "Dalam waktu yang sama melakukan berbagai kegiatan."
    },
    "kunci": "C",
    "bahas": "Soal ini mengukur kemampuan bekerja terorganisir sesuai rencana dan membuat prioritas pekerjaan.",
    "poin": {
      "A": 4,
      "B": 1,
      "C": 5,
      "D": 3,
      "E": 2
    }
  },
  {
    "teks": "Anda bekerja tekun dan sering lembur untuk mengerjakan suatu pekerjaan karena ....",
    "opsi": {
      "A": "Atasan Anda menjanjikan reward untuk pegawai yang paling tekun.",
      "B": "Pekerjaan Anda sangat banyak sehingga Anda berusaha menyelesaikannya dalam sehari.",
      "C": "Anda adalah perfeksionis, Anda tidak bisa meninggalkan pekerjaan Anda begitu saja.",
      "D": "Anda ingin hasil pekerjaan Anda diakui oleh kantor.",
      "E": "Anda ingin segera mendapat promosi untuk naik jabatan."
    },
    "kunci": "C",
    "bahas": "Soal ini mengukur besarnya motivasi dan tekad Anda dalam mencapai tujuan.",
    "poin": {
      "A": 3,
      "B": 4,
      "C": 5,
      "D": 2,
      "E": 1
    }
  },
  {
    "teks": "Apakah Anda akan dengan mudah menyambut sebuah kesempatan bekerja di luar negeri?",
    "opsi": {
      "A": "Pasti, kesempatan emas.",
      "B": "Kemungkinan besar jika tidak ada hambatan, saya akan berangkat.",
      "C": "Melihat kondisi pihak dan keadaan lainnya.",
      "D": "Saya tidak tertarik bekerja di luar negeri.",
      "E": "Mengikuti jika ada perintah resmi dari atasan."
    },
    "kunci": "C",
    "bahas": "Soal ini mengukur pertimbangan Anda saat diberi kesempatan mengembangkan diri.",
    "poin": {
      "A": 3,
      "B": 4,
      "C": 5,
      "D": 2,
      "E": 1
    }
  }
] },
      { judul: "Cara mengerjakan soal TKP",
        daftar: ["Pilih jawaban yang menunjukkan pelayanan, kerja sama, tanggung jawab, dan integritas.", "Hindari jawaban yang menyalahkan orang lain, menunda pekerjaan, atau mengutamakan keuntungan pribadi.", "Pilih jawaban yang proaktif tetapi tetap menghormati aturan dan atasan.", "Jangan mengosongkan soal. Tidak menjawab bernilai 0, sedangkan jawaban apa pun bernilai minimal 1."] },
      { judul: "Latihan TKP lebih banyak",
        paragraf: ["Kerjakan latihan TKP di Latihan CPNS dan lihat poin setiap pilihan jawabannya di pembahasan, supaya pola jawaban bernilai 5 semakin terbiasa."] },
    ],
    faq: [
      ["Berapa jumlah soal TKP di SKD CPNS?", "45 soal. Setiap pilihan bernilai 1 sampai 5, dengan nilai maksimal 225 dan ambang batas 166."],
      ["Apakah TKP ada jawaban salah?", "Tidak ada yang bernilai nol selama Anda menjawab, tetapi pilihan terbaik bernilai 5 dan terburuk bernilai 1."],
    ],
  },
  tips: {
    h1: "Tips Lulus SKD CPNS 2026",
    intro: "Panduan persiapan SKD CPNS 2026 yang praktis: cara membagi waktu belajar, strategi mengerjakan 110 soal dalam 100 menit, dan cara membaca hasil try out.",
    bagian: [
      { judul: "Kenali target nilainya dulu",
        paragraf: ["Ambang batas SKD kebutuhan umum adalah TWK 65, TIU 80, dan TKP 166, dan ketiganya harus terpenuhi. Mulailah dari mengetahui bagian mana yang paling jauh dari target."] },
      { judul: "Strategi mengerjakan 110 soal dalam 100 menit",
        daftar: ["Waktu rata-rata kurang dari 1 menit per soal, jadi tentukan batas waktu per soal sejak latihan.", "Kerjakan TKP lebih cepat karena tidak butuh hitungan, lalu sisakan waktu untuk TIU.", "Lewati soal yang terlalu lama dan tandai ragu-ragu, lalu kembali di akhir.", "Jangan membiarkan soal kosong. Di TKP kosong bernilai 0, padahal jawaban apa pun minimal bernilai 1."] },
      { judul: "Rutinitas belajar yang konsisten",
        daftar: ["Latihan per sub tes setiap hari dengan 15 sampai 30 soal.", "Tiap pekan, kerjakan satu try out penuh dengan timer agar terbiasa dengan tekanan waktu.", "Baca pembahasan soal yang salah dan catat pola kesalahan Anda.", "Ulangi try out dan bandingkan skor untuk melihat perkembangan."] },
      { judul: "Cara membaca hasil try out",
        paragraf: ["Jangan hanya melihat skor total. Bandingkan skor TWK, TIU, dan TKP dengan ambang batas masing-masing. Bagian yang berada di bawah ambang batas adalah prioritas belajar Anda.", "Riwayat dan progres try out tersimpan sehingga Anda bisa melihat apakah skor naik dari waktu ke waktu."] },
      { judul: "Persiapan menjelang hari ujian",
        daftar: ["Cek jadwal, lokasi, dan kartu peserta SKD dari pengumuman resmi di portal SSCASN.", "Istirahat cukup dan jangan mencoba materi baru pada hari terakhir.", "Datang lebih awal dan bawa dokumen yang diminta panitia."] },
    ],
    faq: [
      ["Berapa lama sebaiknya belajar sebelum SKD?", "Semakin panjang semakin baik, tetapi yang terpenting konsisten. Latihan harian ditambah try out mingguan lebih efektif daripada belajar sekaligus di akhir."],
      ["Bagian mana yang paling sulit dinaikkan?", "TIU biasanya paling menantang karena soal berhitung dibatasi waktu. TKP biasanya paling cepat dinaikkan lewat latihan pola jawaban."],
    ],
  },  jadwal: {
    h1: "Jadwal Seleksi CPNS 2026 Lengkap",
    intro: "Jadwal seleksi CPNS 2026 dari pengumuman hingga pengisian DRH NIP, berdasarkan jadwal seleksi CPNS TA 2026 dan Surat Kepala BKN No. 9002/B-KS.04.01/SD/K/2026 tentang perpanjangan pendaftaran. Selalu cek pengumuman resmi di portal SSCASN karena jadwal dapat berubah.",
    bagian: [
      { judul: "Tanggal penting seleksi CPNS 2026",
        daftar: ["Pendaftaran seleksi: 27 November sampai 27 Desember 2026, diperpanjang dari jadwal awal 21 Desember.", "Pelaksanaan SKD CPNS: 2 sampai 21 Februari 2027.", "Pengumuman hasil SKD CPNS: 1 sampai 7 Maret 2027.", "Pelaksanaan SKB CPNS: 30 Maret sampai 6 April 2027.", "Pengumuman hasil akhir CPNS: 15 sampai 20 April 2027."] },
      { judul: "Jadwal lengkap tahapan seleksi CPNS 2026",
        tabel: { kepala: ["No", "Kegiatan", "Jadwal"], baris: JADWAL.map(([k, j], i) => [String(i + 1), k, j]) } },
      { judul: "Cara memanfaatkan waktu menuju SKD",
        paragraf: ["Jarak antara pendaftaran dan pelaksanaan SKD cukup panjang, jadi mulailah latihan sekarang. Kerjakan try out penuh 110 soal dengan timer 100 menit secara rutin, lalu pelajari pembahasan untuk soal yang salah."] },
    ],
    faq: [
      ["Kapan pendaftaran CPNS 2026 ditutup?", "Pendaftaran ditutup 27 Desember 2026. BKN memperpanjangnya dari jadwal awal 21 Desember 2026."],
      ["Apakah jadwal SKD ikut mundur karena pendaftaran diperpanjang?", "Tidak. Hanya batas pendaftaran yang berubah. SKD tetap dijadwalkan 2 sampai 21 Februari 2027."],
      ["Kapan pelaksanaan SKD CPNS 2026?", "SKD CPNS dilaksanakan 2 sampai 21 Februari 2027."],
    ],
  },
  instansi: {
    h1: "Daftar Instansi Pembuka Formasi CPNS 2026",
    intro: "Daftar instansi yang membuka formasi CPNS 2026 menurut lampiran surat dinas BKN tanggal 24 November 2026, serta syarat umum pendaftaran.",
    bagian: [
      { judul: `Instansi pembuka formasi CPNS 2026 (${INSTANSI.length} instansi)`, daftar: INSTANSI,
        paragraf2: ["Sumber: lampiran surat dinas BKN tanggal 24 November 2026. Pastikan formasi dan jabatan lewat portal SSCASN."] },
      { judul: "Persyaratan umum pelamar CPNS 2026", daftar: SYARAT },
      { judul: "Mulai persiapan SKD",
        paragraf: ["Apa pun instansi yang Anda tuju, semua pelamar harus melewati SKD. Latih TWK, TIU, dan TKP lewat try out gratis dan cek apakah skor Anda memenuhi ambang batas."] },
    ],
    faq: [
      ["Berapa instansi yang membuka CPNS 2026?", `Ada ${INSTANSI.length} instansi menurut lampiran surat dinas BKN tanggal 24 November 2026.`],
      ["Di mana mendaftar CPNS 2026?", "Pendaftaran dilakukan lewat portal resmi SSCASN."],
    ],
  },
};

// Isi pendukung halaman aplikasi. Bagian "tryout" dan "dashboard" tampil di bawah daftar paket;
// "info" hanya untuk prerender karena InfoCpns.jsx menampilkan data yang sama dengan tata letaknya sendiri.
export const PELENGKAP = {
  tryout: {
    bagian: [
      { judul: "Daftar paket try out SKD CPNS 2026",
        paragraf: [`Tersedia ${CONFIG.paketSkd.length} paket try out. Setiap paket berisi 110 soal lengkap TWK, TIU, dan TKP, jadi Anda bisa mengulang simulasi dengan soal yang berbeda.`],
        tabel: { kepala: ["Paket", "Jumlah soal", "Waktu", "Tingkat kesulitan"], baris: [...CONFIG.paketSkd].reverse().map((p) => [`Try Out SKD ${p}`, "110", `${CONFIG.skd.waktuMenit} menit`, CONFIG.tingkat[p] || "Sedang"]) } },
      { judul: "Susunan soal dan penilaian", tabel: tabelStruktur, daftar: SKD.skor.slice(0, 2) },
      { judul: "Cara mengerjakan try out",
        daftar: ["Pilih paket, lalu tekan Mulai try out. Timer 100 menit langsung berjalan.", "Pindah soal lewat daftar nomor, dan tandai ragu-ragu untuk soal yang ingin dicek lagi.", "Setelah selesai, lihat skor TWK, TIU, dan TKP beserta statusnya terhadap ambang batas.", "Baca pembahasan soal yang salah sebelum mencoba paket berikutnya."] },
    ],
    faq: [
      ["Apakah harus daftar akun untuk ikut try out?", "Tidak. Try out bisa langsung dikerjakan. Akun hanya diperlukan untuk menyimpan riwayat dan progres lintas perangkat."],
      ["Apakah try out bisa dilanjutkan jika keluar di tengah jalan?", "Bisa. Jawaban tersimpan di perangkat dan sesi dapat dilanjutkan lewat ikon notifikasi, tetapi waktu tetap berjalan seperti ujian sebenarnya."],
    ],
  },
  dashboard: {
    bagian: [
      { judul: "Yang dilatih di setiap sub tes",
        tabel: { kepala: ["Sub tes", "Soal per paket", "Ambang batas", "Materi"], baris: SKD.struktur.map(([k, n, s, , a], i) => [`${k} (${n})`, String(s), a, SKD.materi[i][1].join("; ")]) } },
      { judul: "Cara memakai latihan per sub tes",
        daftar: ["Pilih paket, lalu tekan TWK, TIU, atau TKP.", "Atur jumlah soal dan lama pengerjaan, atau pilih tanpa batas waktu saat baru mempelajari materi.", "Kerjakan, lalu pelajari pembahasan soal yang salah.", "Setelah skor stabil di atas ambang batas, lanjutkan ke try out penuh 110 soal."] },
      { judul: "Sub tes mana yang didahulukan?",
        paragraf: ["Mulai dari sub tes yang skornya paling jauh dari ambang batas, karena TWK, TIU, dan TKP harus lolos ketiganya. Kalau belum tahu bagian terlemah, kerjakan satu try out penuh lebih dulu."] },
    ],
    faq: [
      ["Apakah jumlah soal latihan bisa diatur?", "Bisa. Jumlahnya mulai dari 1 soal sampai seluruh soal sub tes di paket itu, dengan waktu yang juga bisa diatur."],
      ["Apa bedanya latihan dan try out?", "Latihan berfokus pada satu sub tes dengan jumlah soal dan waktu bebas. Try out mengikuti format SKD: 110 soal dalam 100 menit."],
    ],
  },
  info: {
    bagian: [
      { judul: "Jadwal seleksi CPNS 2026", tabel: { kepala: ["No", "Kegiatan", "Jadwal"], baris: JADWAL.map(([k, j], i) => [String(i + 1), k, j]) } },
      { judul: `Daftar instansi pembuka formasi (${INSTANSI.length})`, daftar: INSTANSI },
      { judul: "Kisi-kisi SKD: struktur dan penilaian", tabel: tabelStruktur, daftar: SKD.skor },
      { judul: "Kisi-kisi SKD: materi per tes", daftar: SKD.materi.map(([k, m]) => `${k}: ${m.join("; ")}`) },
      { judul: "Nilai ambang batas SKD 2026", tabel: { kepala: ["Jenis kebutuhan", "Ambang batas"], baris: AMBANG } },
      { judul: "Persyaratan pelamar", daftar: SYARAT },
      { judul: "Kebutuhan khusus", daftar: KHUSUS.map(([a, b]) => `${a}: ${b}`) },
      { judul: "Seleksi Kompetensi Bidang (SKB)", daftar: SKB },
      { judul: "Penggunaan nilai SKD tahun 2024", daftar: NILAI_LAMA },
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
  const soal = (a = []) => a.map((q, i) => `<h3>Soal ${i + 1}</h3><p>${esc(q.teks)}</p><ol type="A">${Object.entries(q.opsi).map(([o, t]) => `<li>${esc(t)}</li>`).join("")}</ol><p>Jawaban: ${q.kunci}. ${esc(q.bahas)}</p>`).join("");
  return `<h1>${esc(k.h1)}</h1><p>${esc(k.intro)}</p>` +
    k.bagian.map((b) => `<h2>${esc(b.judul)}</h2>${p(b.paragraf)}${b.tabel ? tabel(b.tabel) : ""}${ul(b.daftar)}${soal(b.soal)}${p(b.paragraf2)}`).join("") +
    (k.faq ? `<h2>Pertanyaan yang sering diajukan</h2>` : "") + (k.faq || []).map(([q, a]) => (k.faqLipat ? `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>` : `<h3>${esc(q)}</h3><p>${esc(a)}</p>`)).join("");
}
