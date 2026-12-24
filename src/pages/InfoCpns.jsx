import { motion } from "motion/react";
import { useApp } from "../lib/context.js";
import { PANDUAN } from "../data/panduan.jsx";
import IkonPanduan from "../components/IkonPanduan.jsx";
import { pathDariView } from "../lib/rute.js";
import { JADWAL, INSTANSI, RINGKAS, SKD, AMBANG, SYARAT, KHUSUS, SKB, NILAI_LAMA, statusTahap } from "../data/infoCpns.js";

const Daftar = ({ items }) => <ul className="info-list">{items.map((t) => <li key={t}>{t}</li>)}</ul>;

function Bagian({ judul, buka, children }) {
  return (
    <details className="card info-sec" open={buka}>
      <summary><h2 className="h3">{judul}</h2></summary>
      <div className="info-body">{children}</div>
    </details>
  );
}

function BarisJadwal({ no, kegiatan, jadwal, mulai, akhir }) {
  const { status, sisa } = statusTahap(mulai, akhir);
  return (
    <tr className={`tahap-${status}`}>
      <td>{no}</td>
      <td>
        {kegiatan}
        {status === "selesai" && <span className="tahap-label">✓ Selesai</span>}
        {status === "jalan" && <><span className="tahap-label">● Berlangsung</span><span className="tahap-sisa">{sisa ? `sisa ${sisa} hari` : "hari terakhir"}</span></>}
      </td>
      <td>{jadwal}</td>
    </tr>
  );
}

export default function InfoCpns() {
  const { go } = useApp();
  return (
    <>
      <motion.div className="card info-head" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="h2">Informasi CPNS 2026</h1>
        <p className="muted">Ringkasan jadwal, instansi, dan kisi-kisi seleksi CPNS TA 2026 berdasarkan Kepmenpan RB No. 674 Tahun 2026 serta surat BKN No. 7758/B-KS.04.01/SD/K/2026 dan No. 9002/B-KS.04.01/SD/K/2026 (pendaftaran diperpanjang sampai 27 Desember 2026). Selalu cek pengumuman resmi di portal SSCASN.</p>
        <div className="info-stats">{RINGKAS.map(([a, b]) => <div key={b}><b>{a}</b><span>{b}</span></div>)}</div>
      </motion.div>

      <Bagian judul="Jadwal seleksi CPNS 2026" buka>
        <table className="info-tbl">
          <thead><tr><th>No</th><th>Kegiatan</th><th>Jadwal</th></tr></thead>
          <tbody>{JADWAL.map(([k, j, mulai, akhir], i) => <BarisJadwal key={i} no={i + 1} kegiatan={k} jadwal={j} mulai={mulai} akhir={akhir} />)}</tbody>
        </table>
        <p className="muted small">Status dihitung otomatis dari jadwal resmi (WIB) dan dapat berubah.</p>
      </Bagian>

      <Bagian judul={`Daftar instansi pembuka formasi (${INSTANSI.length})`}>
        <ol className="info-list num">{INSTANSI.map((t) => <li key={t}>{t}</li>)}</ol>
        <p className="muted small">Sumber: lampiran surat dinas BKN tanggal 24 November 2026.</p>
      </Bagian>

      <Bagian judul="Kisi-kisi SKD: struktur dan penilaian" buka>
        <table className="info-tbl">
          <thead><tr><th>Tes</th><th>Soal</th><th>Nilai maks</th><th>Ambang batas</th></tr></thead>
          <tbody>
            {SKD.struktur.map(([k, n, s, m, a]) => <tr key={k}><td><b>{k}</b> {n}</td><td>{s}</td><td>{m}</td><td>{a}</td></tr>)}
            <tr><td><b>Total</b></td><td>110</td><td>550</td><td></td></tr>
          </tbody>
        </table>
        <Daftar items={SKD.skor} />
      </Bagian>

      <Bagian judul="Kisi-kisi SKD: materi per tes">
        {SKD.materi.map(([k, items]) => <div key={k}><h4>{k}</h4><Daftar items={items} /></div>)}
      </Bagian>

      <Bagian judul="Nilai ambang batas SKD 2026">
        <table className="info-tbl">
          <thead><tr><th>Jenis kebutuhan</th><th>Ambang batas</th></tr></thead>
          <tbody>{AMBANG.map(([a, b]) => <tr key={a}><td>{a}</td><td>{b}</td></tr>)}</tbody>
        </table>
      </Bagian>

      <Bagian judul="Persyaratan pelamar">
        <Daftar items={SYARAT} />
      </Bagian>

      <Bagian judul="Kebutuhan khusus">
        <dl className="info-dl">{KHUSUS.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
      </Bagian>

      <Bagian judul="Seleksi Kompetensi Bidang (SKB)">
        <Daftar items={SKB} />
      </Bagian>

      <Bagian judul="Penggunaan nilai SKD tahun 2024">
        <Daftar items={NILAI_LAMA} />
      </Bagian>

      <button className="pri info-mulai" onClick={() => go("tryout")}>Mulai try out SKD →</button>
      <nav className="info-panduan" aria-label="Baca juga">
        <h2>Panduan lengkap</h2>
        <ul>
          {PANDUAN.map(([v, , ikon, label]) => (
            <li key={v}>
              <a href={pathDariView(v)} onClick={(e) => { e.preventDefault(); go(v); }}>
                <span><IkonPanduan size={18}>{ikon}</IkonPanduan></span>{label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <a className="info-kembali" href={pathDariView("home")} onClick={(e) => { e.preventDefault(); go("home"); }}>‹ Kembali ke beranda</a>
    </>
  );
}
