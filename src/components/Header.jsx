import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useApp } from "../lib/context.js";
import { store } from "../lib/helpers.js";
import { useAuth } from "../lib/AuthContext.jsx";
import Icon from "./Icon.jsx";
import Brand from "./Brand.jsx";
import Modal from "./Modal.jsx";
import { pathDariView } from "../lib/rute.js";

import { Home, ClipboardCheck, Info, Pencil, LineChart, History, Trophy } from "lucide-react";

const LINKS = [["home", "Home", Home], ["tryout", "Try Out", ClipboardCheck], ["info", "Informasi CPNS", Info], ["dashboard", "Latihan", Pencil], ["progress", "Progres", LineChart], ["history", "Riwayat", History], ["ranking", "Peringkat", Trophy]];

export default function Header() {
  const { view, S, go, resumeSaved, dropSaved } = useApp();
  const [open, setOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [akunOpen, setAkunOpen] = useState(false);
  const [keluarProses, setKeluarProses] = useState(false);
  const { aktif, user, nama, loading, bukaAuth, signOut } = useAuth();
  const act = view === "quiz" ? "" : view;
  const saved = store.get("session", null);
  const notif = saved && !saved.selesai && !(S && !S.selesai && view === "quiz") ? saved : null;
  const pergi = (e, v) => { e.preventDefault(); setOpen(false); go(v); };

  return (
    <header id="top" className={open ? "open" : ""} onClick={(e) => e.target === e.currentTarget && setOpen(false)}>
      <a href="/" className="brand" onClick={(e) => pergi(e, "home")}>
        <Brand />
      </a>
      <nav id="menu-nav">
        <button className="nav-x" aria-label="Tutup menu" onClick={() => setOpen(false)}><Icon n="x" /></button>
        {LINKS.map(([v, t, Ic]) => <a key={v} href={pathDariView(v)} className={act === v ? "on" : ""} onClick={(e) => pergi(e, v)}><Ic className="nav-ic" size={22} aria-hidden="true" />{t}</a>)}
        {aktif && !loading && (user
          ? <button className="akun-btn" title={user.email} onClick={() => { setOpen(false); setAkunOpen(true); }}>{nama}</button>
          : <button className="pri pill akun-btn" onClick={() => { setOpen(false); bukaAuth({}); }}>Masuk</button>)}
      </nav>
      <button className="bell" aria-label={`Notifikasi${notif ? ", 1 baru" : ""}`} onClick={() => setNotifOpen(true)}>
        <Icon n="bell" size={18} />
        <AnimatePresence>{notif && <motion.i className="dot" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={{ type: "spring", stiffness: 500, damping: 18 }} />}</AnimatePresence>
      </button>
      <button className="burger" aria-label="Menu" aria-expanded={open} aria-controls="menu-nav" onClick={() => setOpen((o) => !o)}><i /><i /><i /></button>
      <AnimatePresence>
        {notifOpen && (
          <Modal onClose={() => setNotifOpen(false)}>
            <div className="row between"><h3>Notifikasi</h3><button className="link" aria-label="Tutup" onClick={() => setNotifOpen(false)}><Icon n="x" /></button></div>
            {notif ? (
              <div className="notif">
                <b>Sesi {notif.label} belum selesai</b>
                <span className="muted">{Object.keys(notif.answers).length}/{notif.ids.length} terjawab</span>
                <div className="row">
                  <button className="pri" onClick={() => { setNotifOpen(false); resumeSaved(notif); }}>Lanjutkan</button>
                  <button onClick={() => { setNotifOpen(false); dropSaved(); }}>Hapus sesi</button>
                </div>
              </div>
            ) : <p className="muted">Belum ada notifikasi.</p>}
          </Modal>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {akunOpen && user && (
          <Modal onClose={() => setAkunOpen(false)}>
            <div className="row between"><h3>Akun</h3><button className="link" aria-label="Tutup" onClick={() => setAkunOpen(false)}><Icon n="x" /></button></div>
            <p className="soft akun-info"><b>{nama}</b><br /><span className="muted">{user.email}</span></p>
            <div className="row">
              <button className="danger" disabled={keluarProses} onClick={async () => { setKeluarProses(true); await signOut(); setKeluarProses(false); setAkunOpen(false); go("home"); }}>{keluarProses ? "Memproses…" : "Keluar"}</button>
            </div>
          </Modal>
        )}
      </AnimatePresence>
    </header>
  );
}
