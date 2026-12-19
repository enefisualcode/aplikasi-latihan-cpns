import { GambarOpsi, SoalTeks, PembahasanSoal } from "../components/Gambar.jsx";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useApp } from "../lib/context.js";
import { HURUF, addXp, d2, isSim, xpFor } from "../lib/helpers.js";
import Icon from "../components/Icon.jsx";
import Teks from "../components/Teks.jsx";
import Modal from "../components/Modal.jsx";
import GuestBanner from "../components/GuestBanner.jsx";
import { useAuth } from "../lib/AuthContext.jsx";
import { BATAS_GRATIS, bacaGratis, catatGratis } from "../lib/gratis.js";

const ease = [0.2, 0.7, 0.2, 1];
const geser = {
  masuk: (d) => ({ opacity: 0, x: d * 32 }),
  tengah: { opacity: 1, x: 0, transition: { duration: 0.28, ease, staggerChildren: 0.04 } },
  keluar: (d) => ({ opacity: 0, x: d * -32, transition: { duration: 0.16 } }),
};
const naik = { masuk: { opacity: 0, y: 10 }, tengah: { opacity: 1, y: 0, transition: { duration: 0.28, ease } } };

function Digit({ v }) {
  return <motion.b key={v} initial={{ y: -8, opacity: 0.2 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.2 }}>{v}</motion.b>;
}

export default function Quiz() {
  // saat animasi keluar sesi sudah null; jangan render isi
  return useApp().S ? <QuizIsi /> : null;
}

function QuizIsi() {
  const { S, setS, byId, go, finish, confirm, report } = useApp();
  const [daftar, setDaftar] = useState(false);
  const { aktif, user, loading, bukaAuth, tutupAuth } = useAuth();
  const [gratis, setGratis] = useState(bacaGratis);
  const [belajarId, setBelajarId] = useState(null); // id soal yang pembahasannya sedang dibuka lewat "Belajar"
  const [sisa, setSisa] = useState(S.akhir ? S.akhir - Date.now() : null);
  const sebelum = useRef(S.idx);
  const arah = S.idx >= sebelum.current ? 1 : -1;
  useEffect(() => { sebelum.current = S.idx; }, [S.idx]);

  // jeda (hanya sesi latihan): S.jeda = saat dijeda; saat lanjut, batas waktu digeser sepanjang jeda
  const jeda = !!S.jeda;
  useEffect(() => {
    if (!S.akhir) return;
    if (S.jeda) { setSisa(S.akhir - S.jeda); return; }
    const t = () => { const s = S.akhir - Date.now(); setSisa(s); if (s <= 0) finish(true); };
    t();
    const id = setInterval(t, 500);
    return () => clearInterval(id);
  }, [S.akhir, S.jeda, finish]);

  const sim = isSim(S);
  const list = S.ids.map((id) => byId.get(id));
  const q = list[S.idx], pilih = S.answers[q.id], rm = q.id.startsWith("S");
  const dikunci = !sim && !!pilih; // latihan: terkunci setelah menjawab
  const terjawab = Object.keys(S.answers).length;
  const t = Math.max(0, Math.ceil((sisa ?? 0) / 1000));

  // tamu: jatah BATAS_GRATIS soal berbeda per perangkat; soal ke-6 dst. tertutup sampai login
  const tamu = aktif && !loading && !user;
  const terkunci = tamu && gratis.length >= BATAS_GRATIS && !gratis.includes(q.id);
  const nomorGratis = gratis.includes(q.id) ? gratis.indexOf(q.id) + 1 : gratis.length + 1;
  useEffect(() => {
    if (!terkunci) return;
    bukaAuth({ wajib: true, onBatal: () => go("home") });
    return () => tutupAuth(true);
  }, [terkunci, bukaAuth, tutupAuth, go]);

  const jawab = (h) => {
    if (dikunci || terkunci) return;
    if (tamu) setGratis(catatGratis(q.id));
    setS({ ...S, answers: { ...S.answers, [q.id]: h } });
    if (!sim) addXp(xpFor(q, h));
  };
  const pindah = (i) => setS({ ...S, idx: i });
  const bisaJeda = !!(S.latihan && S.akhir);
  const ubahJeda = () => setS(S.jeda ? { ...S, akhir: S.akhir + (Date.now() - S.jeda), jeda: null } : { ...S, jeda: Date.now() });
  const belajar = belajarId === q.id;
  const ragu = () => setS({ ...S, doubt: { ...S.doubt, [q.id]: !S.doubt[q.id] } });
  const akhiri = () => {
    const kosong = list.length - terjawab;
    confirm(kosong ? `Masih ${kosong} soal belum dijawab. Yakin selesai?` : "Yakin mengakhiri tes?", "Ya, selesai", () => finish(false));
  };

  const kelas = (h) => {
    let c = "opsi";
    if (dikunci) { if (q.bagian !== "TKP" && h === q.kunci) c += " ok"; else if (h === pilih && q.bagian !== "TKP") c += " bad"; else if (h === pilih) c += " sel"; }
    else if (h === pilih) c += " sel";
    return c;
  };

  return (
    <>
      <div className="qtop card"><span className="eyebrow">{sim ? "Try out" : "Latihan"}</span><h1>{S.label}</h1></div>
      <div className="qinfo">
        <div className="card">
          <div className="between row jam-kepala">
            <span className="eyebrow">{sim ? (jeda ? "Waktu dijeda" : "Sisa waktu") : "Progres"}</span>
            {bisaJeda && (
              <button className="ikon-btn" title={jeda ? "Lanjutkan waktu" : "Jeda waktu"} aria-label={jeda ? "Lanjutkan waktu" : "Jeda waktu"} onClick={ubahJeda}>
                <Icon n={jeda ? "lanjut" : "jeda"} />
              </button>
            )}
          </div>
          {sim && S.akhir ? (
            <div className={`jam${sisa < 5 * 60000 && !jeda ? " low" : ""}${jeda ? " jeda" : ""}`} id="timer">
              {[["Jam", Math.floor(t / 3600)], ["Menit", Math.floor(t / 60) % 60], ["Detik", t % 60]].map(([n, v]) => <div key={n}><Digit v={d2(v)} /><small>{n}</small></div>)}
            </div>
          ) : <p className="soft">{sim ? "Tanpa batas waktu" : `${terjawab}/${list.length} terjawab`}</p>}
        </div>
        <div className="card">
          <span className="eyebrow">Daftar soal</span>
          <button className="pri pill" disabled={jeda} onClick={() => setDaftar(true)}><Icon n="grid" /> Pilih soal</button>
        </div>
      </div>

      {tamu && !terkunci && <GuestBanner nomor={nomorGratis} onLogin={() => bukaAuth({})} />}
      {jeda ? (
        <div className="card qcard jeda-kartu">
          <span className="eyebrow">Waktu dijeda</span>
          <p className="soft">Soal disembunyikan selama jeda. Tekan tombol lanjut di kartu waktu untuk melanjutkan.</p>
          <button className="pri pill ikon-besar" title="Lanjutkan waktu" aria-label="Lanjutkan waktu" onClick={ubahJeda}><Icon n="lanjut" size={22} /></button>
        </div>
      ) : terkunci ? (
        <div className="card qcard">
          <span className="eyebrow">Soal nomor {S.idx + 1}</span>
          <p className="soft">Jatah {BATAS_GRATIS} soal gratis sudah habis. Masuk atau daftar untuk melanjutkan.</p>
          <button className="pri" onClick={() => bukaAuth({ wajib: true, onBatal: () => go("home") })}>Log in</button>
        </div>
      ) : (
      <AnimatePresence mode="wait" custom={arah} initial={false}>
        <motion.div key={S.idx} className="card qcard" custom={arah} variants={geser} initial="masuk" animate="tengah" exit="keluar">
          <div className="between row"><span className="eyebrow">Soal nomor {S.idx + 1}</span><span className={`tagb b-${q.bagian}`}>{q.bagian}</span></div>
          <SoalTeks q={q} rm={rm} />
          {HURUF.map((h) => (
            <motion.button key={h} className={kelas(h)} variants={naik} whileTap={dikunci ? undefined : { scale: 0.98 }} disabled={dikunci} onClick={() => jawab(h)}>
              <b>{h}</b><span>{q.gambar_opsi?.[h] ? <GambarOpsi src={q.gambar_opsi[h]} huruf={h} /> : <Teks rumus={rm}>{q.opsi[h]}</Teks>}</span>
            </motion.button>
          ))}
          <AnimatePresence initial={false}>
            {dikunci && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease }}>
                <PembahasanSoal key={q.id} q={q} rm={rm} kepala={<>
                  {q.bagian === "TKP"
                    ? <b>Poin Anda: {q.poin[pilih]}/5</b>
                    : pilih === q.kunci ? <b className="pass">Benar</b> : <><b className="fail">Salah</b> · kunci: {q.kunci}</>}
                  {q.bagian === "TKP" && <> (poin terbaik: {HURUF.find((h) => q.poin[h] === 5)})</>}
                </>} />
              </motion.div>
            )}
          </AnimatePresence>
          <AnimatePresence initial={false}>
            {belajar && !dikunci && (
              <motion.div key="belajar" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3, ease }}>
                <PembahasanSoal key={q.id} q={q} rm={rm} kepala={
                  q.bagian === "TKP"
                    ? <><b>Poin terbaik: {HURUF.find((h) => q.poin[h] === 5)}</b> · poin per pilihan: {HURUF.map((h) => `${h}=${q.poin[h]}`).join(", ")}</>
                    : <b>Kunci jawaban: {q.kunci}</b>
                } />
              </motion.div>
            )}
          </AnimatePresence>
          <div className="row qtools">
            {S.latihan && !dikunci && <button className="belajar-btn" aria-pressed={belajar} onClick={() => setBelajarId(belajar ? null : q.id)}><Icon n="book" /> Belajar</button>}
            {sim && <button className={`ragu-btn${S.doubt[q.id] ? " on" : ""}`} onClick={ragu}>Ragu-ragu</button>}
            <button className={sim ? "" : "penuh"} title="Laporkan salah ketik" aria-label="Laporkan salah ketik" onClick={() => report(q.id)}><Icon n="flag" /> Laporkan</button>
          </div>
        </motion.div>
      </AnimatePresence>
      )}

      <div className="qnav">
        <button className="pri pill" disabled={jeda || S.idx === 0} onClick={() => pindah(S.idx - 1)}><Icon n="left" /> Sebelumnya</button>
        <button className="pri pill" disabled={jeda || S.idx === list.length - 1} onClick={() => pindah(S.idx + 1)}>Soal selanjutnya <Icon n="right" /></button>
      </div>
      <button className="wide-btn end" onClick={akhiri}>{sim ? "Akhiri ujian" : "Selesai latihan"}</button>
      {!sim && <button className="link" onClick={() => go("dashboard")}>Keluar</button>}

      <AnimatePresence>
        {daftar && <DaftarSoal list={list} S={S} onClose={() => setDaftar(false)} onPilih={(i) => { setDaftar(false); pindah(i); }} />}
      </AnimatePresence>
    </>
  );
}

function DaftarSoal({ list, S, onClose, onPilih }) {
  const cur = useRef(null);
  useEffect(() => { cur.current?.scrollIntoView({ block: "center" }); }, []);
  return (
    <Modal onClose={onClose}>
      <div className="row between"><h3>Daftar soal</h3><button className="link" aria-label="Tutup" onClick={onClose}><Icon n="x" /></button></div>
      <div className="qgrid">
        {list.map((x, i) => (
          <motion.button key={x.id} ref={i === S.idx ? cur : null} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: Math.min(i, 24) * 0.012, duration: 0.2 }}
            className={`qn${S.answers[x.id] ? " done" : ""}${S.doubt[x.id] ? " ragu" : ""}${i === S.idx ? " cur" : ""}`} onClick={() => onPilih(i)}>
            {i + 1}{S.answers[x.id] && <i>{S.answers[x.id]}</i>}
          </motion.button>
        ))}
      </div>
      <div className="legend"><span><i className="d dk" />Sudah dikerjakan</span><span><i className="d dc" />Sedang dikerjakan</span><span><i className="d dr" />Ragu</span></div>
    </Modal>
  );
}
