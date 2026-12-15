import { GambarSoal, GambarOpsi, SoalTeks, VideoPembahasan } from "../components/Gambar.jsx";
import { useState } from "react";
import { motion } from "motion/react";
import { CONFIG, BAGIAN } from "../../config.js";
import { scoreAnswer, scoreSession, evaluatePassing } from "../../js/scoring.js";
import { useApp } from "../lib/context.js";
import { HURUF, isSim, paragraf, rapikan } from "../lib/helpers.js";
import CountUp from "../components/CountUp.jsx";
import Icon from "../components/Icon.jsx";
import Teks from "../components/Teks.jsx";
import { useAuth } from "../lib/AuthContext.jsx";
import { bacaGratis } from "../lib/gratis.js";

const ease = [0.2, 0.7, 0.2, 1];
export default function Result() {
  // saat animasi keluar sesi sudah null; jangan render isi
  return useApp().S ? <ResultIsi /> : null;
}

function ResultIsi() {
  const { S, byId, go, report } = useApp();
  const { aktif, user, loading, bukaAuth } = useAuth();
  const tamu = aktif && !loading && !user;
  const gratis = tamu ? bacaGratis() : null; // tamu hanya boleh melihat pembahasan soal gratisnya
  const [filter, setFilter] = useState("salah");
  const list = S.ids.map((id) => byId.get(id));
  const skor = scoreSession(list, S.answers), sim = isSim(S), penuh = S.mode === "simulasi";
  const ev = sim ? evaluatePassing(skor) : null;
  const f = S.skala ?? 1;
  const tampil = list.filter((q) => {
    const p = S.answers[q.id];
    if (gratis && !gratis.includes(q.id)) return false;
    if (filter === "semua") return true;
    return q.bagian === "TKP" ? scoreAnswer(q, p) < 5 : p !== q.kunci; // salah/kosong; TKP: belum optimal
  });
  const lulusB = (b) => (penuh ? ev.detail[b].lulus : skor[b].skor >= CONFIG.skd.passingGrade[b] * f);
  return (
    <>
      <motion.div className="card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease }}>
        <h2>Hasil · {S.label}</h2>
        {S.otomatis && <p className="fail">Waktu habis, tes diselesaikan otomatis</p>}
        <table>
          <thead><tr><th>Bagian</th><th>Skor</th>{sim && <><th>Batas</th><th>Status</th></>}<th>Rincian</th></tr></thead>
          <tbody>
            {BAGIAN.filter((b) => skor[b].jumlah).map((b) => {
              const h = skor[b];
              return (
                <tr key={b}><td>{b}</td><td><b><CountUp to={h.skor} /></b> / {sim && penuh ? CONFIG.skd.skorMaks[b] : h.maks}</td>
                  {sim && <><td>{penuh ? CONFIG.skd.passingGrade[b] : Math.ceil(CONFIG.skd.passingGrade[b] * f)}</td><td className={lulusB(b) ? "pass" : "fail"}>{lulusB(b) ? "Lulus" : "Belum"}</td></>}
                  <td className="muted">{b === "TKP" ? `${h.jumlah - h.kosong} terjawab` : `${h.benar} benar · ${h.salah} salah`} · {h.kosong} kosong</td></tr>
              );
            })}
            <tr><td><b>Total</b></td><td><b><CountUp to={skor.total} duration={1.2} /></b> / {penuh ? 550 : skor.maks}</td>{sim && <><td /><td /></>}<td /></tr>
          </tbody>
        </table>
        {penuh && (
          <motion.h3 className={ev.lulus ? "pass" : "fail"} initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.9, type: "spring", stiffness: 300, damping: 20 }}>
            {ev.lulus ? "Lulus passing grade SKD" : "Belum lulus: semua komponen harus mencapai batas"}
          </motion.h3>
        )}
      </motion.div>
      <div className="card">
        <div className="row between"><h3>Review soal</h3>
          <label>Tampilkan <select value={filter} onChange={(e) => setFilter(e.target.value)}><option value="salah">Salah / belum optimal</option><option value="semua">Semua</option></select></label></div>
        {tamu && <p className="gbanner"><span>Pembahasan soal lainnya hanya untuk pengguna yang sudah masuk.</span><button className="pri pill" onClick={() => bukaAuth({})}>Log in</button></p>}
        {tampil.length ? tampil.map((q) => {
          const p = S.answers[q.id], rm = q.id.startsWith("S");
          return (
            <motion.div key={q.id} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.3 }}>
              <hr />
              <div className="row between"><span className="tag">{q.bagian}</span><span className="muted">{q.id}</span></div>
              <SoalTeks q={q} rm={rm} />
              {HURUF.map((h) => (
                <div key={h} className={`opsi ${q.bagian !== "TKP" && h === q.kunci ? "ok" : h === p ? (q.bagian === "TKP" ? "sel" : "bad") : ""}`}>
                  <b>{h}.</b><span>{q.gambar_opsi?.[h] ? <GambarOpsi src={q.gambar_opsi[h]} huruf={h} /> : <Teks rumus={rm}>{q.opsi[h]}</Teks>}{q.bagian === "TKP" && <span className="muted"> (poin {q.poin[h]})</span>}{h === p && " (jawaban Anda)"}</span>
                </div>
              ))}
              {!p && <p className="fail">Tidak dijawab</p>}
              <div className="pembahasan"><Teks rumus={rm}>{rapikan(paragraf(q.pembahasan))}</Teks><GambarSoal list={q.gambar_pembahasan} alt="Gambar pembahasan" /><VideoPembahasan url={q.video_pembahasan} /></div>
              <button onClick={() => report(q.id)}><Icon n="flag" /> Laporkan</button>
            </motion.div>
          );
        }) : <p className="pass">Tidak ada soal untuk ditampilkan</p>}
      </div>
      <button className="pri" onClick={() => go("home")}>Kembali ke beranda</button>
    </>
  );
}
