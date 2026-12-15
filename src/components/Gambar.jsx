import { Fragment } from "react";
import Teks from "./Teks.jsx";
import { rapikan } from "../lib/helpers.js";
// Gambar pada soal: di bawah teks soal, di dalam opsi, atau di bawah pembahasan.
export function GambarSoal({ list, alt = "Gambar soal" }) {
  if (!list?.length) return null;
  return (
    <div className="gambar-soal">
      {list.map((src, i) => <img key={src} src={src} alt={`${alt} ${list.length > 1 ? i + 1 : ""}`.trim()} loading="lazy" />)}
    </div>
  );
}

// Tautan video pembahasan (YouTube Shorts), hanya tampil bila soal punya video_pembahasan.
export function VideoPembahasan({ url }) {
  if (!url) return null;
  return <a className="video-pembahasan" href={url} target="_blank" rel="noopener noreferrer">▶ Tonton video pembahasan</a>;
}

export function GambarOpsi({ src, huruf }) {
  return src ? <img className="gambar-opsi" src={src} alt={`Gambar pilihan ${huruf}`} loading="lazy" /> : null;
}

// Teks soal dengan gambar (tabel/pola) disisipkan setelah paragraf pembuka, seperti di soal aslinya.
// Bila tidak ada paragraf pemisah, gambar tetap di bawah teks.
export function SoalTeks({ q, rm }) {
  const imgs = q.gambar || [];
  const paras = q.soal.split("\n\n");
  let tempat = [];
  if (imgs.length && paras.length >= 2) {
    if (imgs.length === 1) tempat = [0];
    else {
      const label = paras.map((p, i) => (/^(Kotak|Diketahui)/i.test(p.trim()) ? i : -1)).filter((i) => i >= 0);
      if (label.length >= imgs.length) tempat = label.slice(0, imgs.length);
    }
  }
  if (tempat.length !== imgs.length || !imgs.length) {
    return (<><p className="soal"><Teks rumus={rm}>{rapikan(q.soal)}</Teks></p><GambarSoal list={imgs} /></>);
  }
  return paras.map((p, i) => (
    <Fragment key={i}>
      <p className="soal soal-p"><Teks rumus={rm}>{rapikan(p)}</Teks></p>
      {tempat.map((t, k) => (t === i ? <GambarSoal key={k} list={[imgs[k]]} /> : null))}
    </Fragment>
  ));
}
