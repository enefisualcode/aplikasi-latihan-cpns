import { useCallback, useEffect, useState } from "react";
import { motion } from "motion/react";
import { supabase } from "../lib/supabase.js";
import { useAuth } from "../lib/AuthContext.jsx";
import { useApp } from "../lib/context.js";

const ease = [0.2, 0.7, 0.2, 1];
const MEDALI = { 1: "🥇", 2: "🥈", 3: "🥉" };
const KATEGORI = {
  tryout: {
    tab: "Nilai Try Out", rpc: "leaderboard", kolom: "skor", satuan: "poin",
    ket: "Diurutkan dari skor total terbaik pada simulasi SKD penuh (maks. 550).",
    ajakan: "Selesaikan satu simulasi SKD penuh agar Anda masuk papan peringkat.",
  },
  xp: {
    tab: "XP Latihan", rpc: "leaderboard_xp", kolom: "xp", satuan: "XP",
    ket: "Diurutkan dari total XP. Semakin sering latihan, semakin banyak XP Anda.",
    ajakan: "Mulai latihan untuk mengumpulkan XP dan masuk papan peringkat.",
  },
};

export default function Ranking() {
  const { go } = useApp();
  const { aktif, user, loading, bukaAuth, dataRev } = useAuth();
  const [jenis, setJenis] = useState("tryout");
  const [data, setData] = useState({}); // hasil per kategori: { tryout: [...], xp: [...] }
  const [galat, setGalat] = useState(false);
  const k = KATEGORI[jenis], baris = data[jenis];

  const muat = useCallback(async () => {
    setGalat(false);
    const { data: hasil, error } = await supabase.rpc(KATEGORI[jenis].rpc, { batas: 20 });
    if (error) { setGalat(true); return; }
    setData((d) => ({ ...d, [jenis]: hasil }));
  }, [jenis]);

  useEffect(() => { if (aktif && user) muat(); }, [aktif, user?.id, dataRev, muat]); // eslint-disable-line react-hooks/exhaustive-deps

  const saya = baris?.find((b) => b.saya);
  return (
    <>
      <h1 className="h2">Peringkat Nasional</h1>
      <div className="tab-pembahasan" role="tablist" aria-label="Kategori peringkat">
        {Object.entries(KATEGORI).map(([id, x]) => <button key={id} role="tab" aria-selected={jenis === id} className={jenis === id ? "on" : ""} onClick={() => setJenis(id)}>{x.tab}</button>)}
      </div>
      <p className="muted">{k.ket}</p>
      {!aktif ? <div className="card muted">Peringkat memerlukan akun dan belum tersedia di versi ini.</div>
        : loading ? <p className="muted">Memuat…</p>
        : !user ? (
          <div className="card rk-login">
            <p>Masuk untuk melihat peringkat dan skor pengguna lain.</p>
            <button className="pri" onClick={() => bukaAuth({})}>Masuk</button>
          </div>
        ) : galat ? (
          <div className="card"><p className="fail">Peringkat belum bisa dimuat.</p><button onClick={muat}>Coba lagi</button></div>
        ) : !baris ? <p className="muted">Memuat…</p> : (
          <>
            {saya && (
              <div className="card rk-saya">
                <span className="eyebrow">Peringkat Anda</span>
                <b>#{saya.peringkat}</b><span className="muted">{saya[k.kolom].toLocaleString("id-ID")} {k.satuan}</span>
              </div>
            )}
            {!saya && <div className="card muted">{k.ajakan}</div>}
            <div className="card rk-list">
              {baris.length ? baris.map((b, i) => (
                <motion.div key={`${jenis}-${b.peringkat}-${i}`} className={`rk-row${b.saya ? " saya" : ""}`} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: Math.min(i, 14) * 0.03, duration: 0.3, ease }}>
                  <span className="rk-no">{MEDALI[b.peringkat] ?? b.peringkat}</span>
                  <span className="rk-nama">{b.nama}{b.saya && " (Anda)"}</span>
                  <b className="rk-xp">{b[k.kolom].toLocaleString("id-ID")}{jenis === "xp" && " XP"}</b>
                </motion.div>
              )) : <p className="muted">Belum ada pengguna di papan peringkat.</p>}
            </div>
          </>
        )}
      <button className="pri" onClick={() => go("home")}>Kembali</button>
    </>
  );
}
