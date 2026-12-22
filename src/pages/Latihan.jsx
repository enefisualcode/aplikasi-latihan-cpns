import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CONFIG, BAGIAN, NAMA_BAGIAN } from "../../config.js";
import { getQuestions, summarize } from "../../js/questions.js";
import { useApp } from "../lib/context.js";
import { TOTAL_SOAL, sampulSrc, sesiSim, sesiSubtes, waktuSubtes } from "../lib/helpers.js";
import Modal from "../components/Modal.jsx";
import BagianKonten from "../components/BagianKonten.jsx";
import { PELENGKAP } from "../data/konten.js";
import { RUTE } from "../lib/rute.js";
import { daftar, kartu } from "./Tryout.jsx";

const MAKS_MENIT = 180;
const klem = (v, lo, hi) => Math.min(hi, Math.max(lo, Math.round(Number(v)) || lo));

export default function Latihan() {
  const { mulai, byId } = useApp(); // byId null = bank soal masih diunduh
  const [atur, setAtur] = useState(null); // {bagian, paket}
  const sum = byId ? summarize() : {};
  return (
    <>
      <h1 className="h3">{RUTE.dashboard.h1}</h1>
      <p className="muted">{RUTE.dashboard.isi}</p>
      <motion.div className="cards" variants={daftar} initial="hidden" animate="show">
        {[...CONFIG.paketSkd].reverse().filter((p) => !byId || sum[p]).map((p) => (
          <motion.div key={p} className="pkg" variants={kartu} whileHover={{ y: -4 }} transition={{ type: "spring", stiffness: 300, damping: 22 }}>
            <img className="cover" src={sampulSrc(p)} alt={`SKD CPNS paket ${p}`} width="1200" height="600" loading="lazy" />
            <h2 className="h4">Paket {p}</h2>
            <p className="muted">{TOTAL_SOAL} soal · {CONFIG.skd.waktuMenit} menit</p>
            <button className="pri" disabled={!byId} onClick={() => mulai(sesiSim(p, true))}>Mulai simulasi penuh</button>
            <p className="muted sublbl">Per sub tes</p>
            <div className="row">
              {BAGIAN.map((bg) => <button key={bg} disabled={!byId} className={`sub b-${bg}`} title={NAMA_BAGIAN[bg]} onClick={() => setAtur({ bagian: bg, paket: p })}>{bg}</button>)}
            </div>
          </motion.div>
        ))}
      </motion.div>
      <div className="artikel pelengkap"><BagianKonten k={PELENGKAP.dashboard} /></div>
      <AnimatePresence>
        {atur && <AturSubtes key="a" {...atur} onClose={() => setAtur(null)} onMulai={(n, m) => { setAtur(null); mulai(sesiSubtes(atur.bagian, atur.paket, n, m)); }} />}
      </AnimatePresence>
    </>
  );
}

function AturSubtes({ bagian, paket, onClose, onMulai }) {
  const maks = getQuestions({ bagian, paket }).length;
  const menitDefault = (n) => Math.max(1, Math.round((waktuSubtes(bagian) * n) / maks));
  const [n, setN] = useState(maks);
  const [m, setM] = useState(menitDefault(maks));
  const [manual, setManual] = useState(false);
  const [tanpa, setTanpa] = useState(false);
  const ubahN = (v) => { const x = klem(v, 1, maks); setN(x); if (!manual) setM(menitDefault(x)); };
  const ubahM = (v) => { setManual(true); setM(klem(v, 1, MAKS_MENIT)); };
  return (
    <Modal onClose={onClose}>
      <h3>{NAMA_BAGIAN[bagian]} · Paket {paket}</h3>
      <p className="muted">Atur sendiri sesuai kemampuan Anda.</p>
      <label className="atur"><span>Jumlah soal</span>
        <div className="row"><input type="range" min="1" max={maks} value={n} onChange={(e) => ubahN(e.target.value)} /><input type="number" min="1" max={maks} value={n} onChange={(e) => setN(e.target.value)} onBlur={(e) => ubahN(e.target.value)} /></div>
        <small className="muted">Minimal 1, maksimal {maks} soal</small></label>
      <label className="atur"><span>Lama mengerjakan (menit)
        <button type="button" className={`sub-toggle${tanpa ? " on" : ""}`} aria-pressed={tanpa} onClick={() => setTanpa((t) => !t)}>Tanpa waktu</button></span>
        <div className="row"><input type="range" min="1" max={MAKS_MENIT} value={m} disabled={tanpa} onChange={(e) => ubahM(e.target.value)} /><input type="number" min="1" max={MAKS_MENIT} value={m} disabled={tanpa} onChange={(e) => setM(e.target.value)} onBlur={(e) => ubahM(e.target.value)} /></div>
        <small className="muted">Minimal 1, maksimal {MAKS_MENIT} menit</small></label>
      <div className="row" style={{ marginTop: "1rem", justifyContent: "flex-end" }}>
        <button onClick={onClose}>Batal</button>
        <button className="pri" onClick={() => onMulai(klem(n, 1, maks), tanpa ? null : klem(m, 1, MAKS_MENIT))}>Mulai</button>
      </div>
    </Modal>
  );
}
