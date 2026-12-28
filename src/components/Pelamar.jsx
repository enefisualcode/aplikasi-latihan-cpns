import { useRef } from "react";
import { useInView, useReducedMotion } from "motion/react";
import CountUp from "./CountUp.jsx";
import { PELAMAR } from "../data/pelamar.js";

const angka = (n) => n.toLocaleString("id-ID");

// Angka mulai menghitung saat terlihat di layar, supaya animasinya tidak terlewat di ponsel.
function Hitung({ label, ket, nilai }) {
  const ref = useRef(null);
  const tampak = useInView(ref, { once: true, amount: 0.8 });
  const diam = useReducedMotion();
  return (
    <div ref={ref}>
      <span>{label}</span>
      <b aria-label={angka(nilai)}>{diam ? angka(nilai) : tampak ? <CountUp to={nilai} duration={2} format={angka} /> : "0"}</b>
      <small>{ket}</small>
    </div>
  );
}

export default function Pelamar() {
  return (
    <section className="pelamar" aria-labelledby="pelamar-j">
      <h2 id="pelamar-j">Jumlah Pelamar CPNS 2026</h2>
      <p>Data hingga {PELAMAR.per}. Sumber: BKN.</p>
      <div className="pelamar-total">
        <Hitung label="Total pelamar" ket="sudah memilih formasi" nilai={PELAMAR.totalPelamar} />
        <Hitung label="Total submit" ket="sudah menyelesaikan pendaftaran" nilai={PELAMAR.totalSubmit} />
      </div>
      <details>
        <summary>Rincian per instansi ({PELAMAR.instansi.length})</summary>
        {PELAMAR.rincianPer !== PELAMAR.per && <p>Rincian ini data {PELAMAR.rincianPer}, belum mengikuti total terbaru.</p>}
        <table>
          <thead><tr><th>Instansi</th><th>Pelamar</th><th>Submit</th></tr></thead>
          <tbody>{PELAMAR.instansi.map(([n, p, s]) => <tr key={n}><td>{n}</td><td>{angka(p)}</td><td>{angka(s)}</td></tr>)}</tbody>
        </table>
      </details>
    </section>
  );
}
