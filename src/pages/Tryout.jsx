import { motion } from "motion/react";
import { CONFIG } from "../../config.js";
import { summarize } from "../../js/questions.js";
import { useApp } from "../lib/context.js";
import { TOTAL_SOAL, sampulSrc, sesiSim } from "../lib/helpers.js";
import Icon from "../components/Icon.jsx";

const ease = [0.2, 0.7, 0.2, 1];
export const daftar = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } };
export const kartu = { hidden: { opacity: 0, y: 22 }, show: { opacity: 1, y: 0, transition: { duration: 0.45, ease } } };

export default function Tryout() {
  const { go, mulai } = useApp();
  const sum = summarize();
  const pakets = [...CONFIG.paketSkd].reverse().filter((p) => sum[p]);
  return (
    <>
      <button className="link back" onClick={() => go("home")}><Icon n="back" /> Kembali</button>
      <h1 className="h3">Pilih try out SKD CPNS</h1>
      <motion.div className="tolist" variants={daftar} initial="hidden" animate="show">
        {pakets.map((p) => {
          const t = CONFIG.tingkat[p] || "Sedang";
          return (
            <motion.article key={p} className="to" variants={kartu} whileHover={{ y: -4 }} transition={{ type: "spring", stiffness: 300, damping: 22 }}>
              <img className="cover" src={sampulSrc(p)} alt={`SKD CPNS paket ${p}`} width="1200" height="600" loading="lazy" />
              <div className="to-body">
                <h3>Try Out SKD {p}</h3>
                <p className="meta">Tingkat kesulitan <span className={`lv lv-${t.replace(/\s/g, "").toLowerCase()}`}>{t}</span></p>
                <p className="meta">{TOTAL_SOAL} soal · {CONFIG.skd.waktuMenit} menit</p>
                <button className="pri wide-btn" onClick={() => mulai(sesiSim(p))}>Mulai try out</button>
              </div>
            </motion.article>
          );
        })}
      </motion.div>
    </>
  );
}
