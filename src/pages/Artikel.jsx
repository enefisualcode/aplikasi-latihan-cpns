import { motion } from "motion/react";
import { useApp } from "../lib/context.js";
import { HALAMAN } from "../data/konten.js";
import { pathDariView, UBAH } from "../lib/rute.js";
import BagianKonten from "../components/BagianKonten.jsx";
import Icon from "../components/Icon.jsx";

const tanggal = (t) => new Date(`${t}T00:00:00+07:00`).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" });

export default function Artikel({ kunci }) {
  const { go } = useApp();
  const k = HALAMAN[kunci];
  const lain = Object.keys(HALAMAN).filter((v) => v !== kunci);
  return (
    <article className="artikel">
      <motion.div className="card info-head" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="h2">{k.h1}</h1>
        <p className="muted">{k.intro}</p>
        <p className="muted small">Diperbarui <time dateTime={UBAH[kunci]}>{tanggal(UBAH[kunci])}</time></p>
      </motion.div>
      <BagianKonten k={k} />
      <div className="row">
        <button className="pri" onClick={() => go("tryout")}>Coba try out SKD gratis <Icon n="arrow" /></button>
      </div>
      <nav className="baca-juga" aria-label="Baca juga">
        <h2 className="h4">Baca juga</h2>
        <ul>{lain.map((v) => <li key={v}><a href={pathDariView(v)} onClick={(e) => { e.preventDefault(); go(v); }}>{HALAMAN[v].h1}</a></li>)}</ul>
      </nav>
    </article>
  );
}
