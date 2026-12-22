import { Fragment } from "react";

const Daftar = ({ items }) => items ? <ul className="info-list">{items.map((t) => <li key={t}>{t}</li>)}</ul> : null;
const Para = ({ items }) => (items || []).map((t) => <p key={t}>{t}</p>);

// Bagian dan FAQ dari data/konten.js. Isinya sama dengan HTML prerender (htmlKonten).
export default function BagianKonten({ k }) {
  return (
    <Fragment>
      {k.bagian.map((b) => (
        <section key={b.judul} className="card info-sec artikel-sec">
          <h2 className="h3">{b.judul}</h2>
          <div className="info-body">
            <Para items={b.paragraf} />
            {b.soal && b.soal.map((q, i) => (
              <div key={i} className="contoh-soal">
                <h3 className="h4">Soal {i + 1}</h3>
                <p>{q.teks}</p>
                <ol type="A">{Object.entries(q.opsi).map(([o, t]) => <li key={o}>{t}{q.poin ? <i> ({q.poin[o]} poin)</i> : null}</li>)}</ol>
                <p><b>Jawaban: {q.kunci}.</b> {q.bahas}</p>
              </div>
            ))}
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
    </Fragment>
  );
}
