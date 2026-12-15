import { motion } from "motion/react";
import { useApp } from "../lib/context.js";
import { store } from "../lib/helpers.js";

export default function History() {
  const { go } = useApp();
  const h = store.get("history", []);
  return (
    <>
      <div className="card">
        <h1 className="h2">Riwayat</h1>
        {h.length ? (
          <table className="hist-tbl">
            <thead><tr><th>Waktu</th><th>Jenis</th><th>Skor</th><th></th></tr></thead>
            <tbody>
              {h.map((e, i) => (
                <motion.tr key={e.waktu + "-" + i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: Math.min(i, 12) * 0.04, duration: 0.3 }}>
                  <td>{new Date(e.waktu).toLocaleString("id-ID")}</td><td>{e.label}</td><td>{e.total}/{e.maks}</td>
                  <td>{e.lulus === undefined ? "" : e.lulus ? <span className="pass">Lulus</span> : <span className="fail">Belum</span>}</td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        ) : <p className="muted">Belum ada riwayat.</p>}
      </div>
      <button className="pri" onClick={() => go("home")}>Kembali</button>
    </>
  );
}
