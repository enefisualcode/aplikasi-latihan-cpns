import { GambarOpsi, SoalTeks, PembahasanSoal } from "../components/Gambar.jsx";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { CONFIG, BAGIAN, NAMA_BAGIAN } from "../../config.js";
import { scoreAnswer, scoreSession, evaluatePassing } from "../../js/scoring.js";
import { useApp } from "../lib/context.js";
import { HURUF, isSim } from "../lib/helpers.js";
import CountUp from "../components/CountUp.jsx";
import Icon from "../components/Icon.jsx";
import Modal from "../components/Modal.jsx";
import Teks from "../components/Teks.jsx";
import { useAuth } from "../lib/AuthContext.jsx";
import { supabase } from "../lib/supabase.js";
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
  const [filter, setFilter] = useState("semua");
  const [bagian, setBagian] = useState("semua");
  const [idx, setIdx] = useState(0);
  const [daftar, setDaftar] = useState(false);
  const [tutup, setTutup] = useState(false); // true: teks soal & pilihan disembunyikan, pembahasan naik ke atas
  const list = S.ids.map((id) => byId.get(id));
  const skor = scoreSession(list, S.answers), sim = isSim(S), penuh = S.mode === "simulasi";
  const ev = sim ? evaluatePassing(skor) : null;
  const f = S.skala ?? 1;
  const tampil = list.filter((q) => {
    const p = S.answers[q.id];
    if (gratis && !gratis.includes(q.id)) return false;
    if (bagian !== "semua" && q.bagian !== bagian) return false;
    if (filter === "semua") return true;
    return q.bagian === "TKP" ? scoreAnswer(q, p) < 5 : p !== q.kunci; // salah/kosong; TKP: belum optimal
  });
  const status = (x, j) => (x.bagian === "TKP" ? (scoreAnswer(x, j) === 5 ? "bn" : "sd") : j === x.kunci ? "bn" : "sl");
  const idx0 = Math.min(idx, Math.max(tampil.length - 1, 0));
  const q = tampil[idx0], p = q && S.answers[q.id], rm = q?.id.startsWith("S");
  const [rank, setRank] = useState(null);
  useEffect(() => {
    if (!supabase || !user) return;
    let batal = false;
    supabase.rpc("peringkat_hasil", { p_label: S.label, p_total: skor.total }).then(({ data }) => { if (!batal && data?.[0]) setRank(data[0]); });
    return () => { batal = true; };
  }, [user?.id, S.label, skor.total]); // eslint-disable-line react-hooks/exhaustive-deps
  const lulusB = (b) => (penuh ? ev.detail[b].lulus : skor[b].skor >= CONFIG.skd.passingGrade[b] * f);
  return (
    <>
      <div className="review">
        {tamu && <p className="gbanner"><span>Pembahasan soal lainnya hanya untuk pengguna yang sudah masuk.</span><button className="pri pill" onClick={() => bukaAuth({})}>Log in</button></p>}
        {tampil.length && q ? (
          <div className="rv-grid">
            <div className="card rv-soal">
              <div className="rv-head">
                <h3>Soal Nomor {S.ids.indexOf(q.id) + 1} <small>({q.bagian})</small></h3>
                <div className="rv-tools">
                  <button aria-label="Soal sebelumnya" disabled={idx0 === 0} onClick={() => setIdx(idx0 - 1)}><Icon n="left" /></button>
                  <button aria-label="Soal selanjutnya" className="pri" disabled={idx0 === tampil.length - 1} onClick={() => setIdx(idx0 + 1)}><Icon n="right" /></button>
                  <button aria-label="Laporkan" className="rv-lapor" onClick={() => report(q.id)}><Icon n="flag" /></button>
                  <button className="rv-tampil" aria-expanded={!tutup} onClick={() => setTutup(!tutup)}>Penjelasan <Icon n="up" /></button>
                </div>
              </div>
              <motion.div key={q.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
                <AnimatePresence initial={false}>
                  {!tutup && (
                    <motion.div key="isi" className="rv-isi" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease }}>
                      <SoalTeks q={q} rm={rm} />
                      {HURUF.map((h) => (
                        <div key={h} className={`opsi ${q.bagian !== "TKP" && h === q.kunci ? "ok" : h === p ? (q.bagian === "TKP" ? "sel" : "bad") : ""}`}>
                          <b>{h}</b><span>{q.gambar_opsi?.[h] ? <GambarOpsi src={q.gambar_opsi[h]} huruf={h} /> : <Teks rumus={rm}>{q.opsi[h]}</Teks>}{q.bagian === "TKP" && <span className="muted"> (poin {q.poin[h]})</span>}{h === p && " (jawaban Anda)"}</span>
                        </div>
                      ))}
                      {!p && <p className="fail">Tidak dijawab</p>}
                    </motion.div>
                  )}
                </AnimatePresence>
                <PembahasanSoal key={q.id} q={q} rm={rm} />
              </motion.div>
            </div>
            <aside className="rv-side">
              <div className="card rv-ringkas">
                <h4>Daftar Soal</h4>
                <button className="rv-pilih" onClick={() => setDaftar(true)}><Icon n="grid" /> Pilih Soal</button>
              </div>
              <div className="card rv-ringkas">
                <h4>Tipe Soal</h4>
                <select className="rv-pilih" aria-label="Tipe soal" value={bagian} onChange={(e) => { setBagian(e.target.value); setIdx(0); }}>
                  <option value="semua">Semua tipe</option>
                  {BAGIAN.filter((b) => list.some((x) => x.bagian === b)).map((b) => <option key={b} value={b}>{b}</option>)}
                </select>
                <button className={`rv-salah${filter === "salah" ? " on" : ""}`} onClick={() => { setFilter(filter === "salah" ? "semua" : "salah"); setIdx(0); }}>Salah / belum optimal</button>
              </div>
            </aside>
          </div>
        ) : <div className="card"><p className="pass">Tidak ada soal untuk ditampilkan</p></div>}
        <AnimatePresence>
          {daftar && (
            <Modal onClose={() => setDaftar(false)}>
              <div className="row between"><h3>Daftar Soal</h3><button className="link" aria-label="Tutup" onClick={() => setDaftar(false)}><Icon n="x" /></button></div>
              <div className="rv-nomor">
                  {tampil.map((x, i) => {
                    const j = S.answers[x.id], st = !j ? "" : status(x, j);
                    return <button key={x.id} className={`${st}${i === idx0 ? " cur" : ""}`} onClick={() => { setIdx(i); setDaftar(false); }}>{S.ids.indexOf(x.id) + 1}{j && <i>{j}</i>}</button>;
                  })}
                </div>
            </Modal>
          )}
        </AnimatePresence>
      </div>
      <motion.div className="card rv-hasil" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease }}>
        <div className="hs-atas">
          <div>
            <h2>{S.label}</h2>
            <div className="row hs-info">
              {user && <span>Ranking {rank ? <b>{rank.peringkat.toLocaleString("id-ID")} / {rank.peserta.toLocaleString("id-ID")}</b> : "…"}</span>}
              {penuh && <span className={`hs-badge ${ev.lulus ? "ok" : "no"}`}>{ev.lulus ? "Selamat !!! Anda lulus" : "Belum lulus: semua komponen harus mencapai batas"}</span>}
            </div>
          </div>
          <div className="hs-total"><small>Total Nilai</small><b><CountUp to={skor.total} duration={1.2} /></b></div>
        </div>
        {S.otomatis && <p className="fail">Waktu habis, tes diselesaikan otomatis</p>}
        <div className="hs-scroll"><table className="hs-tabel">
          <thead><tr><th>No</th><th>Pelajaran</th><th>Total Soal</th><th>Benar</th><th>Salah</th>{sim && <th>Passing Grade</th>}<th>Nilai Akhir</th></tr></thead>
          <tbody>
            {BAGIAN.filter((b) => skor[b].jumlah).map((b, i) => {
              const h = skor[b], benar = b === "TKP" ? list.filter((x) => x.bagian === "TKP" && scoreAnswer(x, S.answers[x.id]) === 5).length : h.benar;
              return (
                <tr key={b}><td>{i + 1}</td><td>{NAMA_BAGIAN[b]}</td><td>{h.jumlah}</td><td>{benar}</td><td>{h.jumlah - benar}</td>
                  {sim && <td>{penuh ? CONFIG.skd.passingGrade[b] : Math.ceil(CONFIG.skd.passingGrade[b] * f)}</td>}
                  <td><b className={sim ? (lulusB(b) ? "pass" : "fail") : ""}>{h.skor}</b></td></tr>
              );
            })}
          </tbody>
        </table></div>
      </motion.div>
      <button className="pri" onClick={() => go("home")}>Kembali ke beranda</button>
    </>
  );
}
