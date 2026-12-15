import { motion } from "motion/react";
import { useApp } from "../lib/context.js";
import { HALAMAN } from "../data/konten.js";
import { pathDariView } from "../lib/rute.js";
import Icon from "../components/Icon.jsx";

const Daftar = ({ items }) => items ? <ul className="info-list">{items.map((t) => <li key={t}>{t}</li>)}</ul> : null;
const Para = ({ items }) => (items || []).map((t) => <p key={t}>{t}</p>);

export default function Artikel({ kunci }) {
  const { go } = useApp();
  const k = HALAMAN[kunci];
  const lain = Object.keys(HALAMAN).find((v) => v !== kunci);
  return (
    <article className="artikel">
      <motion.div className="card info-head" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="h2">{k.h1}</h1>
        <p className="muted">{k.intro}</p>
      </motion.div>
      {k.bagian.map((b) => (
        <section key={b.judul} className="card info-sec artikel-sec">
          <h2 className="h3">{b.judul}</h2>
          <div className="info-body">
            <Para items={b.paragraf} />
            {b.tabel && (
              <table className="info-tbl">
                <thead><tr>{b.tabel.kepala.map((c) => <th key={c}>{c}</th>)}</tr></thead>
                <tbody>{b.tabel.baris.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
              </table>
            )}
            <Daftar items={b.daftar} />
            <Para items={b.paragraf2} />
          </div>
        </section>
      ))}
      <section className="card info-sec artikel-sec">
        <h2 className="h3">Pertanyaan yang sering diajukan</h2>
        <div className="info-body">
          {k.faq.map(([q, a]) => <div key={q}><h3 className="h4">{q}</h3><p>{a}</p></div>)}
        </div>
      </section>
      <div className="row">
        <button className="pri" onClick={() => go("tryout")}>Coba try out SKD gratis <Icon n="arrow" /></button>
        <a href={pathDariView(lain)} onClick={(e) => { e.preventDefault(); go(lain); }}>{HALAMAN[lain].h1}</a>
      </div>
    </article>
  );
}
