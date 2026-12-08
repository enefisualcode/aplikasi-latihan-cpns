import { motion } from "motion/react";
import { useApp } from "../lib/context.js";
import Icon from "../components/Icon.jsx";

const FITUR = [
  ["clock", "Simulasi penuh seperti tes CPNS", "110 soal dengan timer 100 menit, lengkap dengan daftar nomor soal dan tombol ragu-ragu."],
  ["layers", "Latihan per sub tes", "Fokus ke TWK, TIU, atau TKP saja sesuai bagian yang ingin diperkuat."],
  ["sliders", "Waktu dan jumlah soal bisa diatur", "Tidak harus 110 menit penuh. Pilih sendiri jumlah soal dan durasinya, atau kerjakan tanpa batas waktu."],
  ["check", "Penilaian sesuai skema SKD", "Skor TWK, TIU, dan TKP dihitung dengan skema SKD dan dibandingkan dengan batas lulus."],
  ["trend", "Progres dan riwayat tercatat", "Hasil setiap tes tersimpan di perangkat Anda, jadi perkembangan skor bisa dipantau."],
  ["unlock", "Gratis, tanpa fitur terkunci", "Semua fitur bisa dipakai tanpa biaya dan tanpa daftar akun."],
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
          <motion.span className="badge" variants={naik}>CPNS 2026 telah resmi dibuka</motion.span>
          <motion.h1 variants={naik}>Siap SKD? Jangan tunggu "nanti aja".</motion.h1>
          <motion.p className="tagline" variants={naik}>Platform latihan tes CPNS gratis full fitur</motion.p>
          <motion.p variants={naik}>Pendaftaran CPNS sudah di depan mata. Latih TWK, TIU, dan TKP dengan soal berwaktu ala CAT, lengkap dengan pembahasan.</motion.p>
          <motion.div variants={naik}><button className="cta cta-desk" onClick={() => go("tryout")}>Coba try out gratis sekarang</button></motion.div>
        </motion.div>
        <motion.div className="land-fig" initial={{ opacity: 0, y: 48 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.25, ease }}>
          <img className="land-photo" src="/img/hero-orang.webp" alt="Peserta berbatik KORPRI" width="604" height="1075" fetchPriority="high" />
          <button className="cta cta-mob" onClick={() => go("tryout")}>Coba try out gratis sekarang</button>
        </motion.div>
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
    </>
  );
}
