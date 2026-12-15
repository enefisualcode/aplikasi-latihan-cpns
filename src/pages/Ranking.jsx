import { useCallback, useEffect, useState } from "react";
import { motion } from "motion/react";
import { supabase } from "../lib/supabase.js";
import { useAuth } from "../lib/AuthContext.jsx";
import { useApp } from "../lib/context.js";

const ease = [0.2, 0.7, 0.2, 1];
const MEDALI = { 1: "🥇", 2: "🥈", 3: "🥉" };

export default function Ranking() {
  const { go } = useApp();
  const { aktif, user, loading, bukaAuth, dataRev } = useAuth();
  const [baris, setBaris] = useState(null);
  const [galat, setGalat] = useState(false);

  const muat = useCallback(async () => {
    setGalat(false);
    const { data, error } = await supabase.rpc("leaderboard", { batas: 20 });
    if (error) { setGalat(true); return; }
    setBaris(data);
  }, []);

  useEffect(() => { if (aktif && user) muat(); }, [aktif, user?.id, dataRev, muat]); // eslint-disable-line react-hooks/exhaustive-deps

  const saya = baris?.find((b) => b.saya);
  return (
    <>
      <h1 className="h2">Peringkat</h1>
      <p className="muted">Diurutkan dari nilai tes: skor total terbaik dari simulasi SKD penuh (maks. 550).</p>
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
                <b>#{saya.peringkat}</b><span className="muted">{saya.skor.toLocaleString("id-ID")} poin</span>
              </div>
            )}
            {!saya && <div className="card muted">Selesaikan satu simulasi SKD penuh agar Anda masuk papan peringkat.</div>}
            <div className="card rk-list">
              {baris.length ? baris.map((b, i) => (
                <motion.div key={`${b.peringkat}-${i}`} className={`rk-row${b.saya ? " saya" : ""}`} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: Math.min(i, 14) * 0.03, duration: 0.3, ease }}>
                  <span className="rk-no">{MEDALI[b.peringkat] ?? b.peringkat}</span>
                  <span className="rk-nama">{b.nama}{b.saya && " (Anda)"}</span>
                  <b className="rk-xp">{b.skor.toLocaleString("id-ID")}</b>
                </motion.div>
              )) : <p className="muted">Belum ada pengguna di papan peringkat.</p>}
            </div>
          </>
        )}
      <button className="pri" onClick={() => go("home")}>Kembali</button>
    </>
  );
}
