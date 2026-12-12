import { motion } from "motion/react";
import { CONFIG, BAGIAN, NAMA_BAGIAN } from "../../config.js";
import { useApp } from "../lib/context.js";
import { isSim, store } from "../lib/helpers.js";

const ease = [0.2, 0.7, 0.2, 1];
export default function Progress() {
  const { go, byId } = useApp();
  const h = store.get("history", []).filter((e) => isSim(e)).reverse(); // lama -> baru
  const nilai = (e, b) => (e.mode === "simulasi" || e.bagian === b ? e.skor[b] : null);
  const lemah = store.get("weak", []).filter((id) => byId.has(id));
  const per = Object.fromEntries(BAGIAN.map((b) => [b, lemah.filter((id) => byId.get(id).bagian === b).length]));
  return (
    <>
      <h1 className="h2">Progres</h1>
      <p className="muted">Dari simulasi penuh dan per sub tes (12 terakhir). Batang biru tua = di atas batas lulus.</p>
      {h.length ? BAGIAN.map((b, bi) => {
        const rows = h.map((e) => ({ e, v: nilai(e, b) })).filter((r) => r.v !== null).slice(-12);
        const maks = CONFIG.skd.skorMaks[b], batas = CONFIG.skd.passingGrade[b];
        const avg = rows.length ? Math.round(rows.reduce((s, r) => s + r.v, 0) / rows.length) : null;
        return (
          <motion.div className="card" key={b} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: bi * 0.08, duration: 0.4, ease }}>
            <div className="row between">
              <h3><span className={`tagb b-${b}`}>{b}</span> {NAMA_BAGIAN[b]}</h3>
              <span className="muted num">{rows.length ? <>rata-rata <b>{avg}</b> · terbaik <b>{Math.max(...rows.map((r) => r.v))}</b> · batas {batas}</> : "belum ada data"}</span>
            </div>
            {rows.length > 0 && (
              <div className={`chart b-${b}`}>
                <i className="limit" style={{ bottom: `${(batas / maks) * 100}%` }}><em>batas {batas}</em></i>
                {rows.map((r, i) => (
                  <div className="col" key={i} title={`${r.e.label} · ${r.v}/${maks}`}>
                    <b>{r.v}</b>
                    <motion.span className={r.v >= batas ? "ok" : ""} initial={{ height: 0 }} animate={{ height: `${(r.v / maks) * 100}%` }} transition={{ delay: 0.2 + i * 0.05, duration: 0.6, ease }} />
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        );
      }) : <div className="card muted">Belum ada simulasi yang selesai. Kerjakan satu paket atau satu sub tes dulu.</div>}
      <div className="card"><h3>Soal yang perlu diulang</h3><p>{lemah.length ? BAGIAN.map((b, i) => <span key={b}>{i ? " · " : ""}{b}: <b>{per[b]}</b></span>) : "Belum ada."}</p></div>
      <button className="pri" onClick={() => go("home")}>Kembali</button>
    </>
  );
}
