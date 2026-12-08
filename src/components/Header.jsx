import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useApp } from "../lib/context.js";
import { store } from "../lib/helpers.js";
import Icon from "./Icon.jsx";
import Modal from "./Modal.jsx";

const LINKS = [["home", "Home"], ["tryout", "Try Out"], ["dashboard", "Latihan"], ["progress", "Progres"], ["history", "Riwayat"]];

export default function Header() {
  const { view, S, go, resumeSaved, dropSaved } = useApp();
  const [open, setOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const act = view === "quiz" ? "" : view;
  const saved = store.get("session", null);
  const notif = saved && !saved.selesai && !(S && !S.selesai && view === "quiz") ? saved : null;
  const pergi = (e, v) => { e.preventDefault(); setOpen(false); go(v); };

  return (
    <header id="top" className={open ? "open" : ""} onClick={(e) => e.target === e.currentTarget && setOpen(false)}>
      <a href="#" className="brand" onClick={(e) => pergi(e, "home")}>
        <motion.img className="logo-img" src="/asset/logo-latihan-cpns-horizontal.png" alt="Latihan CPNS" width="185" height="44"
          initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }} />
      </a>
      <nav id="menu-nav">
        <button className="nav-x" aria-label="Tutup menu" onClick={() => setOpen(false)}><Icon n="x" /></button>
        {LINKS.map(([v, t]) => <a key={v} href="#" className={act === v ? "on" : ""} onClick={(e) => pergi(e, v)}>{t}</a>)}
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
    </header>
  );
}
