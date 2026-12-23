import { MotionConfig, motion } from "motion/react";
import { useApp } from "../lib/context.js";
import Icon from "../components/Icon.jsx";
import Pelamar from "../components/Pelamar.jsx";
import { CONFIG } from "../../config.js";
import { TOTAL_SOAL } from "../lib/helpers.js";
import { FAQ, pathDariView } from "../lib/rute.js";
import { HALAMAN } from "../data/konten.js";
import { statusCpns } from "../data/infoCpns.js";

const FITUR = [
  ["clock", "Simulasi penuh seperti tes CPNS", "110 soal dengan timer 100 menit, lengkap dengan daftar nomor soal dan tombol ragu-ragu."],
  ["layers", "Latihan per sub tes", "Fokus ke TWK, TIU, atau TKP saja sesuai bagian yang ingin diperkuat."],
  ["sliders", "Waktu dan jumlah soal bisa diatur", "Tidak harus 100 menit penuh. Pilih sendiri jumlah soal dan durasinya, atau kerjakan tanpa batas waktu."],
  ["check", "Penilaian sesuai skema SKD", "Skor TWK, TIU, dan TKP dihitung dengan skema SKD dan dibandingkan dengan batas lulus."],
  ["trend", "Progres dan riwayat tercatat", "Hasil setiap tes tersimpan di perangkat Anda, jadi perkembangan skor bisa dipantau."],
  ["unlock", "Gratis, tanpa fitur terkunci", "Semua fitur bisa dipakai tanpa biaya dan tanpa daftar akun."],
];
// Kartu "Panduan SKD", urut seperti tampilannya: [halaman, keterangan, isi ikon SVG].
// "passing" dan "instansi" selebar dua kolom.
const PANDUAN = [
  ["passing", "Nilai ambang batas TWK, TIU, dan TKP", <><path d="M3 17l6-6 4 4 8-8M15 7h6v6" /></>],
  ["kisi", "Materi yang diujikan di setiap tes", <><path d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5" /></>],
  ["jadwal", "Tahapan seleksi dari awal hingga akhir", <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>],
  ["twk", "Contoh soal wawasan kebangsaan", <><path d="M5 21V4h13l-2 4 2 4H5" /></>],
  ["tiu", "Contoh soal verbal, numerik, dan figural", <><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" /></>],
  ["tkp", "Contoh soal karakteristik pribadi", <><path d="M6 3v18M12 3v18M18 3v18M3 8h6M9 15h6M15 9h6" /></>],
  ["tips", "Strategi belajar dan saat ujian", <><path d="M6 3h12v18l-6-4-6 4z" /></>],
  ["instansi", "Kementerian dan lembaga pembuka formasi", <><path d="M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zv14" /></>],
];
const LEBAR_PENUH = new Set(["passing", "instansi"]);
const CHIPS = [
  ["a", "clock", "linear-gradient(135deg,#2f6bff,#1d3fa6)", "Timer CAT", "100 menit real time"],
  ["b", "bookmark", "linear-gradient(135deg,#fbbf24,#f08a00)", "Pembahasan", "di setiap soal"],
  ["c", "trend", "linear-gradient(135deg,#34d399,#0f9d6b)", "Skor & Progres", "pantau kemajuanmu"],
];
const ease = [0.2, 0.7, 0.2, 1];
const tumbuh = { hidden: {}, show: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } } };
const naik = { hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease } } };

export default function Landing() {
  const { go } = useApp();
  return (
    <>
      <section className="land">
        <motion.div className="land-copy" variants={tumbuh} initial="hidden" animate="show">
          <motion.span className="badge" variants={naik}><i className="live" />{statusCpns()}</motion.span>
          <motion.h1 variants={naik}><span className="tagline">Latihan Tes CPNS 2026 Gratis</span> Siap SKD? Jangan tunggu <mark>“nanti aja”.</mark></motion.h1>
          <motion.p variants={naik}>SKD CPNS 2026 dijadwalkan 2 sampai 21 Februari 2027. Latih TWK, TIU, dan TKP dengan soal berwaktu ala CAT, lengkap dengan pembahasan.</motion.p>
          <motion.div className="cta-row" variants={naik}>
            <a className="cta" href={pathDariView("tryout")} onClick={(e) => { e.preventDefault(); go("tryout"); }}>Coba try out gratis <Icon n="arrow" /></a>
            <button className="ghost" onClick={() => go("dashboard")}>Lihat paket</button>
          </motion.div>
          <motion.div className="stats3" variants={naik}>
            <div><b>{CONFIG.paketSkd.length}</b><span>Paket try out</span></div>
            <div><b>{TOTAL_SOAL}</b><span>Soal per paket</span></div>
            <div><b>100%</b><span>Gratis</span></div>
          </motion.div>
        </motion.div>
        <motion.div className="land-fig" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.25, ease }}>
          <div className="hero-card">
            <img src="/img/hero-wanita-2.webp" alt="Peserta CPNS berbatik KORPRI" width="680" height="1065" fetchPriority="high" />
            <MotionConfig reducedMotion="never">
            {CHIPS.map(([k, ic, warna, t, d], i) => (
              <motion.div key={k} className={`chip ${k}`} animate={{ y: [0, -7, 0, 5, 0], x: [0, 4, 0, -4, 0] }} transition={{ repeat: Infinity, duration: 6 + i * 0.8, ease: "easeInOut" }}>
                <span className="ci" style={{ background: warna }}><Icon n={ic} size={20} /></span>
                <div><b>{t}</b><span>{d}</span></div>
              </motion.div>
            ))}
            </MotionConfig>
          </div>
          <div className="mapel">
            {[["TWK", "Wawasan Kebangsaan"], ["TIU", "Intelegensia Umum"], ["TKP", "Karakteristik Pribadi"]].map(([k, n]) => <div key={k}><b>{k}</b><span>{n}</span></div>)}
          </div>
        </motion.div>
      </section>
      <Pelamar />
      <section className="info-cta">
        <div>
          <h2>Informasi CPNS 2026</h2>
          <p>Jadwal seleksi, daftar instansi, dan kisi-kisi SKD terbaru dalam satu halaman.</p>
        </div>
        <a className="cta" href={pathDariView("info")} onClick={(e) => { e.preventDefault(); go("info"); }}>Lihat informasi CPNS <Icon n="arrow" /></a>
      </section>
      <section className="panduan" aria-labelledby="panduan-j">
        <h2 id="panduan-j">Panduan SKD CPNS 2026</h2>
        <p className="panduan-sub">Materi, contoh soal, dan informasi penting untuk persiapan SKD.</p>
        <ul>
          {PANDUAN.map(([v, ket, ikon]) => (
            <li key={v} className={LEBAR_PENUH.has(v) ? "penuh" : undefined}>
              <a href={pathDariView(v)} onClick={(e) => { e.preventDefault(); go(v); }}>
                <span className="fi">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ikon}</svg>
                </span>
                <span className="pt"><strong>{HALAMAN[v].h1}</strong><small>{ket}</small></span>
                <span className="panah" aria-hidden="true">›</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
      <section className="fitur">
        <motion.h2 initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.5, ease }}>Kelebihan Latihan CPNS</motion.h2>
        <motion.ul variants={tumbuh} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-60px" }}>
          {FITUR.map(([i, t, d]) => (
            <motion.li key={t} variants={naik}>
              <span className="fi"><Icon n={i} size={21} /></span>
              <div><h3>{t}</h3><p>{d}</p></div>
            </motion.li>
          ))}
        </motion.ul>
      </section>
      <section className="faq" aria-labelledby="faq-j">
        <h2 id="faq-j">Pertanyaan yang sering diajukan</h2>
        {FAQ.map(([q, a]) => (
          <details key={q} className="card info-sec">
            <summary><h3>{q}</h3></summary>
            <div className="info-body"><p>{a}</p></div>
          </details>
        ))}
      </section>
    </>
  );
}
