import { motion } from "motion/react";
import { CONFIG } from "../../config.js";
import { summarize } from "../../js/questions.js";
import { useApp } from "../lib/context.js";
import { TOTAL_SOAL, sampulSrc, sesiSim } from "../lib/helpers.js";
import Icon from "../components/Icon.jsx";
import BagianKonten from "../components/BagianKonten.jsx";
import { PELENGKAP } from "../data/konten.js";
import { RUTE } from "../lib/rute.js";

const ease = [0.2, 0.7, 0.2, 1];
export const daftar = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } };
export const kartu = { hidden: { opacity: 0, y: 22 }, show: { opacity: 1, y: 0, transition: { duration: 0.45, ease } } };

export default function Tryout() {
  const { go, mulai, byId } = useApp(); // byId null = bank soal masih diunduh
  const sum = byId ? summarize() : {};
  const pakets = [...CONFIG.paketSkd].reverse().filter((p) => !byId || sum[p]);
  return (
    <>
      <button className="link back" onClick={() => go("home")}><Icon n="back" /> Kembali</button>
      <h1 className="h3">{RUTE.tryout.h1}</h1>
      <p className="muted">{RUTE.tryout.isi}</p>
      <motion.div className="tolist" variants={daftar} initial="hidden" animate="show">
        {pakets.map((p) => {
          const t = CONFIG.tingkat[p] || "Sedang";
          return (
            <motion.article key={p} className="to" variants={kartu} whileHover={{ y: -4 }} transition={{ type: "spring", stiffness: 300, damping: 22 }}>
              <img className="cover" src={sampulSrc(p)} alt={`SKD CPNS paket ${p}`} width="1200" height="600" loading="lazy" />
              <div className="to-body">
                <h2 className="h3">Try Out SKD {p}</h2>
                <p className="meta">Tingkat kesulitan <span className={`lv lv-${t.replace(/\s/g, "").toLowerCase()}`}>{t}</span></p>
                <p className="meta">{TOTAL_SOAL} soal · {CONFIG.skd.waktuMenit} menit</p>
                <button className="pri wide-btn" disabled={!byId} onClick={() => mulai(sesiSim(p))}>Mulai try out</button>
              </div>
            </motion.article>
          );
        })}
      </motion.div>
      <div className="artikel pelengkap"><BagianKonten k={PELENGKAP.tryout} /></div>
    </>
  );
}
