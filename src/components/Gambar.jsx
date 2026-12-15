import { Fragment, useState } from "react";
import Icon from "./Icon.jsx";
import { paragraf } from "../lib/helpers.js";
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

// Video pembahasan (YouTube Shorts) disematkan langsung di bawah pembahasan, rasio 9:16.
// Hanya tampil bila soal punya video_pembahasan. Mendukung tautan shorts/watch/youtu.be.
function idYoutube(url) {
  const m = String(url).match(/(?:shorts\/|youtu\.be\/|[?&]v=|embed\/)([\w-]{11})/);
  return m ? m[1] : null;
}
export function VideoPembahasan({ url }) {
  const id = url ? idYoutube(url) : null;
  if (!id) return null;
  return (
    <div className="video-pembahasan">
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${id}?rel=0&playsinline=1`}
        title="Video pembahasan"
        loading="lazy"
        allow="accelerometer; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
      />
    </div>
  );
}

// Kotak pembahasan. Bila soal punya video_pembahasan, tampil dua tab: "Pembahasan Soal" dan "Video Pembahasan".
export function PembahasanSoal({ q, rm, kepala }) {
  const [tab, setTab] = useState("teks");
  const ada = !!(q.video_pembahasan && idYoutube(q.video_pembahasan));
  const teks = (
    <><Teks rumus={rm}>{rapikan(paragraf(q.pembahasan))}</Teks><GambarSoal list={q.gambar_pembahasan} alt="Gambar pembahasan" /></>
  );
  const atas = kepala ? <div className="kepala-pembahasan">{kepala}</div> : null;
  if (!ada) return <div className="pembahasan">{atas}{teks}</div>;
  return (
    <div className="pembahasan">
      {atas}
      <div className="tab-pembahasan" role="tablist">
        <button role="tab" aria-selected={tab === "teks"} className={tab === "teks" ? "on" : ""} onClick={() => setTab("teks")}><Icon n="book" /> Pembahasan Soal</button>
        <button role="tab" aria-selected={tab === "video"} className={tab === "video" ? "on" : ""} onClick={() => setTab("video")}><Icon n="play" /> Video Pembahasan</button>
      </div>
      {tab === "teks" ? teks : <VideoPembahasan url={q.video_pembahasan} />}
    </div>
  );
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
