import Brand from "./Brand.jsx";
import { useApp } from "../lib/context.js";
import { pathDariView } from "../lib/rute.js";

export default function Footer() {
  const { go } = useApp();
  const l = (v, t) => <a href={pathDariView(v)} onClick={(e) => { e.preventDefault(); go(v); }}>{t}</a>;
  return (
    <footer id="foot">
      <div className="foot-in">
        <div className="brand"><Brand size={28} /></div>
        <p>Latihan mandiri Seleksi Kompetensi Dasar (TWK, TIU, TKP). Tidak berafiliasi dengan BKN, dan hasil latihan tidak menjamin kelulusan.</p>
        <nav aria-label="Pintasan">{l("tryout", "Try Out")}{l("info", "Informasi CPNS")}{l("passing", "Passing Grade")}{l("kisi", "Kisi-kisi SKD")}{l("dashboard", "Latihan")}{l("progress", "Progres")}{l("history", "Riwayat")}</nav>
        <small>© {new Date().getFullYear()} Latihan CPNS</small>
      </div>
    </footer>
  );
}
