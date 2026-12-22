import { useApp } from "../lib/context.js";
import { HALAMAN, PASSING } from "../data/konten.js";
import { pathDariView, UBAH } from "../lib/rute.js";
import "./passing.css";

const tanggal = (t) => new Date(`${t}T00:00:00+07:00`).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" });

const IKON = {
  toga: <><path d="M2 9l10-5 10 5-10 5z" fill="#FFFFFF" /><path d="M6 11.5V17c3.5 2.7 8.500 2.7 12 0v-5.5M22 9v6" /></>,
  orang: <><circle cx="8" cy="7" r="3" fill="#FFFFFF" /><circle cx="16" cy="7" r="3" fill="#FFFFFF" /><path d="M2 20c0-7 12-7 12 0M14 14c4-1 8 1 8 6" /></>,
  medali: <><path d="M7 3l3 7M17 3l-3 7M7 3h10" /><circle cx="12" cy="15" r="6" fill="#FFFFFF" /><path d="M12 12l1 2 2 .3-1.5 1.4.4 2.1-1.9-1-1.9 1 .4-2.1L9 14.3l2-.3z" fill="#FBBF24" stroke="none" /></>,
};

export default function PassingGrade() {
  const { go } = useApp();
  const buka = (v) => (e) => { e.preventDefault(); go(v); };
  return (
    <article className="pg">
      <div className="pg-kartu pg-judul">
        <h1>{PASSING.h1}</h1>
        <p>{PASSING.intro}</p>
        <div className="pg-tanggal">Diperbarui <time dateTime={UBAH.passing}>{tanggal(UBAH.passing)}</time></div>
      </div>

      <div className="pg-kartu pg-ambang">
        {PASSING.tes.map((t) => (
          <div key={t.kode} className="pg-tes">
            <div>
              <div className={`pg-kode pg-${t.kode.toLowerCase()}`}>{t.kode}</div>
              <div className="pg-nama">{t.nama}</div>
              <div className="pg-ket">{t.ket}</div>
            </div>
            <div className="pg-skor">{t.skor}</div>
          </div>
        ))}
      </div>
      <div className="pg-wajib">{PASSING.wajib}</div>

      <h2>Kebutuhan khusus</h2>
      <div className="pg-kartu pg-khusus">
        <div className="pg-baris pg-kepala"><div>Minimal nilai</div><div>Total</div><div>TIU</div></div>
        {PASSING.khusus.map((k) => (
          <div key={k.ikon} className="pg-baris">
            <div className="pg-jenis">
              <div className={`pg-ikon pg-ikon-${k.ikon}`}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#172554" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{IKON[k.ikon]}</svg>
              </div>
              <div>{k.nama}</div>
            </div>
            {k.catatan ? <div className="pg-catatan">{k.catatan}</div> : <><div className="pg-angka">{k.total}</div><div className="pg-angka">{k.tiu}</div></>}
          </div>
        ))}
      </div>

      <h2>Tips biar aman</h2>
      <div className="pg-kartu pg-tips">
        <div>{PASSING.tips.pembuka}</div>
        <div className="pg-target">
          {PASSING.tips.target.map(([k, n]) => <div key={k}><div className={`pg-${k.toLowerCase()}`}>{k}</div><div>{n}</div></div>)}
        </div>
        {PASSING.tips.catatan.map(([k, t]) => <div key={k}><b className={`pg-${k.toLowerCase()}`}>{k}</b> {t}</div>)}
      </div>

      <button className="pg-tombol" onClick={() => go("tryout")}>{PASSING.tombol} →</button>
      <div className="pg-tombol-ket">{PASSING.tombolKet}</div>

      <h2>Sering ditanya</h2>
      <div className="pg-kartu pg-faq">
        {HALAMAN.passing.faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
      </div>

      <h2 className="pg-kuning">Baca juga</h2>
      <nav className="pg-baca" aria-label="Baca juga">
        {PASSING.bacaJuga.map(([v, t]) => <a key={v} href={pathDariView(v)} onClick={buka(v)}>{t}</a>)}
      </nav>
    </article>
  );
}
