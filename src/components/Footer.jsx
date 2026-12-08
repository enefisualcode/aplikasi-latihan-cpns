import { useApp } from "../lib/context.js";

export default function Footer() {
  const { go } = useApp();
  const l = (v, t) => <a href="#" onClick={(e) => { e.preventDefault(); go(v); }}>{t}</a>;
  return (
    <footer id="foot">
      <div className="foot-in">
        <img className="logo-img" src="/asset/logo-latihan-cpns-horizontal.png" alt="Latihan CPNS" width="169" height="40" />
        <p>Latihan mandiri Seleksi Kompetensi Dasar (TWK, TIU, TKP). Tidak berafiliasi dengan BKN, dan hasil latihan tidak menjamin kelulusan.</p>
        <nav aria-label="Pintasan">{l("tryout", "Try Out")}{l("dashboard", "Latihan")}{l("progress", "Progres")}{l("history", "Riwayat")}</nav>
        <small>© {new Date().getFullYear()} Latihan CPNS</small>
      </div>
    </footer>
  );
}
