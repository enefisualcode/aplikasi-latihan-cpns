import { Fragment, useEffect, useState } from "react";

// Teks soal/pembahasan dengan rumus LaTeX di antara tanda $...$ (hanya paket "S..").
// KaTeX dimuat sesesaat setelah dibutuhkan agar halaman lain tidak ikut berat.
let katexMuat;
const muatKatex = () => (katexMuat ??= Promise.all([import("katex"), import("katex/dist/katex.min.css")]).then(([m]) => m.default));

const POLA = /\$([^$]+)\$/g;

// Kata di antara **...** ditampilkan tebal (dipakai soal "kata bercetak tebal").
const tebal = (teks) => (teks.includes("**") ? teks.split(/\*\*([^*]+)\*\*/).map((s, i) => (i % 2 ? <strong key={i}>{s}</strong> : s)) : teks);

function bagi(teks) {
  const hasil = [];
  let akhir = 0;
  for (const m of teks.matchAll(POLA)) {
    if (m.index > akhir) hasil.push({ teks: teks.slice(akhir, m.index) });
    hasil.push({ rumus: m[1] });
    akhir = m.index + m[0].length;
  }
  if (akhir < teks.length) hasil.push({ teks: teks.slice(akhir) });
  return hasil;
}

export default function Teks({ children, rumus = true }) {
  const t = typeof children === "string" ? children : "";
  const ada = rumus && t.includes("$");
  const [katex, setKatex] = useState(null);
  useEffect(() => {
    if (!ada) return;
    let batal = false;
    muatKatex().then((k) => !batal && setKatex(k));
    return () => { batal = true; };
  }, [ada]);
  if (!ada) return t ? tebal(t) : children;
  return bagi(t).map((b, i) => {
    if (b.teks !== undefined) return <Fragment key={i}>{tebal(b.teks)}</Fragment>;
    if (!katex) return <span key={i} className="rumus-muat">{b.rumus}</span>;
    const display = /\\begin\{aligned\}/.test(b.rumus);
    const html = katex.renderToString(b.rumus, { throwOnError: false, displayMode: display, strict: false });
    return <span key={i} className={display ? "rumus-blok" : "rumus"} dangerouslySetInnerHTML={{ __html: html }} />;
  });
}
