import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { loadBank } from "../js/questions.js";
import { addReport } from "../js/storage.js";
import { AppCtx } from "./lib/context.js";
import { useAuth } from "./lib/AuthContext.jsx";
import { isSim, selesaikanSesi, store } from "./lib/helpers.js";
import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";
import Modal from "./components/Modal.jsx";
import BatasGalat from "./components/BatasGalat.jsx";
import Landing from "./pages/Landing.jsx";
// Halaman landing SEO dimuat langsung agar konten prerender tidak diganti "Memuat…" saat hidrasi.
import InfoCpns from "./pages/InfoCpns.jsx";
import Artikel from "./pages/Artikel.jsx";
import PassingGrade from "./pages/PassingGrade.jsx";
import Tryout from "./pages/Tryout.jsx";
import Latihan from "./pages/Latihan.jsx";
import { HALAMAN } from "./data/konten.js";
import { RUTE, SITUS, viewDariPath } from "./lib/rute.js";
const muatQuiz = () => import("./pages/Quiz.jsx");
const muatResult = () => import("./pages/Result.jsx");
const Quiz = lazy(muatQuiz);
const Result = lazy(muatResult);
const History = lazy(() => import("./pages/History.jsx"));
const Progress = lazy(() => import("./pages/Progress.jsx"));
const Ranking = lazy(() => import("./pages/Ranking.jsx"));

// Halaman ini bisa tampil sebelum bank soal siap (tombol di tryout/latihan nonaktif dulu), jadi kontennya tidak menunggu unduhan JSON (lebih cepat tampil & terbaca mesin pencari).
const TANPA_BANK = new Set(["home", "tryout", "dashboard", "info", "ranking", "passing", "kisi", "twk", "tiu", "tkp", "tips", "jadwal", "instansi"]);

function setMeta(sel, attr, nilai) {
  let el = document.head.querySelector(sel);
  if (!el) {
    const [, tag, k, v] = sel.match(/^(\w+)\[(\w+)="([^"]+)"\]$/);
    el = document.createElement(tag);
    el.setAttribute(k, v);
    document.head.appendChild(el);
  }
  el.setAttribute(attr, nilai);
}

const LEBAR = { home: "full", tryout: "wide", dashboard: "wide", quiz: "", history: "", progress: "", ranking: "", info: "wide", passing: "pg-main", kisi: "wide", twk: "wide", tiu: "wide", tkp: "wide", tips: "wide", jadwal: "wide", instansi: "wide" };

export default function App() {
  const [byId, setById] = useState(null);
  const [galat, setGalat] = useState(null);
  const [view, setView] = useState(() => viewDariPath(location.pathname));
  const [S, setS] = useState(null);
  const [dlg, setDlg] = useState(null);
  const [, setRev] = useState(0);
  const Sref = useRef(S); Sref.current = S;
  const { user } = useAuth(); // berlangganan konteks: halaman membaca ulang data saat sinkronisasi selesai

  useEffect(() => {
    loadBank().then((bank) => {
      const m = new Map(bank.map((q) => [q.id, q]));
      const lama = store.get("session", null); // sesi dari bank lama (id tak dikenal) dibuang
      if (lama && !lama.ids.every((id) => m.has(id))) store.del("session");
      setById(m);
      // Unduh halaman kuis & hasil di latar agar mulai/selesai ujian tidak menunggu jaringan.
      muatQuiz().catch(() => {});
      muatResult().catch(() => {});
    }).catch((e) => setGalat(e.message));
  }, []);

  useEffect(() => { if (S && !S.selesai) store.set("session", S); }, [S]);
  useEffect(() => { window.scrollTo(0, 0); }, [view]);

  // URL dan meta mengikuti halaman aktif; halaman soal tidak punya URL sendiri dan tidak diindeks.
  useEffect(() => {
    const r = RUTE[view];
    if (r && location.pathname !== r.path) history.pushState(null, "", r.path);
    const url = SITUS + (r ? r.path : "/");
    const desc = r ? r.desc : RUTE.home.desc;
    document.title = r ? r.title : "Mengerjakan soal | Latihan CPNS";
    setMeta('meta[name="description"]', "content", desc);
    setMeta('meta[name="robots"]', "content", r?.index ? "index, follow" : "noindex, follow");
    setMeta('link[rel="canonical"]', "href", url);
    setMeta('meta[property="og:url"]', "content", url);
    setMeta('meta[property="og:title"]', "content", document.title);
    setMeta('meta[property="og:description"]', "content", desc);
  }, [view]);

  useEffect(() => { if (view === "quiz" && !S) setView("home"); }, [view, S]);

  const confirm = useCallback((text, okLabel, onOk) => setDlg({ type: "confirm", text, okLabel, onOk }), []);
  const report = useCallback((id) => setDlg({ type: "report", id }), []);

  const go = useCallback((tujuan) => {
    const cur = Sref.current;
    if (view === "quiz" && cur) {
      const keluar = () => { setS(null); setView(tujuan); };
      if (cur.selesai) return keluar();
      if (isSim(cur)) return confirm("Keluar dari ujian? Jawaban tersimpan, sesi bisa dilanjutkan lewat notifikasi.", "Keluar", () => { store.set("session", cur); keluar(); });
      store.set("session", cur);
      return keluar();
    }
    setView(tujuan);
  }, [view, confirm]);

  // tombol back/forward browser
  const goRef = useRef(go); goRef.current = go;
  useEffect(() => {
    const f = () => goRef.current(viewDariPath(location.pathname));
    addEventListener("popstate", f);
    return () => removeEventListener("popstate", f);
  }, []);

  const mulai = useCallback((sesi) => { if (!sesi) return; setS(sesi); setView("quiz"); }, []);
  const resumeSaved = useCallback((saved) => { setS(saved); setView("quiz"); }, []);
  const dropSaved = useCallback(() => { store.del("session"); setRev((r) => r + 1); }, []);
  const finish = useCallback((otomatis) => {
    const cur = Sref.current;
    if (!cur || cur.selesai || !byId) return;
    setS(selesaikanSesi(cur, otomatis, byId));
  }, [byId]);

  const ctx = useMemo(() => ({ view, S, setS, byId, go, mulai, resumeSaved, dropSaved, finish, confirm, report }),
    [view, S, byId, go, mulai, resumeSaved, dropSaved, finish, confirm, report]);

  let halaman = null, kunci = view, lebar = LEBAR[view];
  if (galat && (!TANPA_BANK.has(view) || view === "tryout" || view === "dashboard")) halaman = <div className="card fail">{galat}<p className="muted">Jalankan lewat <code>npm run dev</code> lalu buka alamat yang tampil di terminal.</p></div>;
  else if (!byId && !TANPA_BANK.has(view)) halaman = <p className="muted">Memuat…</p>;
  else if (view === "home") halaman = <Landing />;
  else if (view === "tryout") halaman = <Tryout />;
  else if (view === "dashboard") halaman = <Latihan />;
  else if (view === "history") halaman = <History />;
  else if (view === "progress") halaman = <Progress />;
  else if (view === "passing") halaman = <PassingGrade />;
  else if (HALAMAN[view]) halaman = <Artikel kunci={view} />;
  else if (view === "ranking") halaman = <Ranking />;
  else if (view === "info") halaman = <InfoCpns />;
  else if (view === "quiz" && S) {
    if (S.selesai) { halaman = <Result />; kunci = "hasil"; lebar = "wide"; }
    else { halaman = <Quiz />; kunci = "quiz"; }
  }

  return (
    <MotionConfig reducedMotion="user">
      <AppCtx.Provider value={ctx}>
        <Header />
        <main className={lebar || undefined}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={kunci} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.24, ease: [0.2, 0.7, 0.2, 1] }}>
              <BatasGalat><Suspense fallback={<p className="muted">Memuat…</p>}>{halaman}</Suspense></BatasGalat>
            </motion.div>
          </AnimatePresence>
        </main>
        <Footer ringkas={view === "passing"} />
        <AnimatePresence>
          {dlg?.type === "confirm" && (
            <Modal key="c" onClose={() => setDlg(null)}>
              <p>{dlg.text}</p>
              <div className="row"><button onClick={() => setDlg(null)}>Batal</button><button className="pri" onClick={() => { const f = dlg.onOk; setDlg(null); f(); }}>{dlg.okLabel}</button></div>
            </Modal>
          )}
          {dlg?.type === "report" && <ReportBox key="r" id={dlg.id} onClose={() => setDlg(null)} />}
        </AnimatePresence>
      </AppCtx.Provider>
    </MotionConfig>
  );
}

function ReportBox({ id, onClose }) {
  const [teks, setTeks] = useState("");
  return (
    <Modal onClose={onClose}>
      <h3>Laporkan soal {id}</h3>
      <textarea rows={4} placeholder="Mis. salah ketik pada opsi C…" value={teks} onChange={(e) => setTeks(e.target.value)} autoFocus />
      <div className="row" style={{ marginTop: ".5rem" }}><button onClick={onClose}>Batal</button><button className="pri" onClick={() => { addReport(id, teks.trim()); onClose(); }}>Simpan</button></div>
    </Modal>
  );
}
