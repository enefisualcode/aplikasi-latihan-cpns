import { Fragment } from "react";
import Brand from "./Brand.jsx";
import { useApp } from "../lib/context.js";
import { pathDariView, RUTE } from "../lib/rute.js";
import { HALAMAN } from "../data/konten.js";

// ringkas: tanpa logo dan daftar artikel, untuk halaman yang sudah punya "Baca juga" sendiri.
export default function Footer({ ringkas }) {
  const { go } = useApp();
  const l = (v, t) => <a href={pathDariView(v)} onClick={(e) => { e.preventDefault(); go(v); }}>{t}</a>;
  const pintasan = <nav aria-label="Pintasan">{l("tryout", "Try Out")}{l("info", "Informasi CPNS")}{l("dashboard", "Latihan")}{l("progress", "Progres")}{l("history", "Riwayat")}</nav>;
  return (
    <footer id="foot">
      <div className="foot-in">
        {!ringkas && <div className="brand"><Brand size={28} /></div>}
        {ringkas && pintasan}
        <p>{ringkas ? "Latihan mandiri Seleksi Kompetensi Dasar (TWK, TIU, TKP). Tidak berafiliasi dengan BKN, dan hasil latihan tidak menjamin kelulusan." : "Latihan mandiri SKD CPNS. Tidak berafiliasi dengan BKN."}</p>
        {!ringkas && pintasan}
        {/* dilipat agar ringkas; tautannya tetap ada di DOM sehingga tetap terbaca mesin pencari */}
        {!ringkas && (
          <details className="foot-panduan">
            <summary>Panduan SKD CPNS 2026</summary>
            <nav aria-label="Panduan SKD">{Object.keys(HALAMAN).map((v) => <Fragment key={v}>{l(v, RUTE[v].h1)}</Fragment>)}</nav>
          </details>
        )}
        <small>© {new Date().getFullYear()} Latihan CPNS</small>
      </div>
    </footer>
  );
}
