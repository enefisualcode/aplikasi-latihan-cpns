// Gambar pada soal: di bawah teks soal, di dalam opsi, atau di bawah pembahasan.
export function GambarSoal({ list, alt = "Gambar soal" }) {
  if (!list?.length) return null;
  return (
    <div className="gambar-soal">
      {list.map((src, i) => <img key={src} src={src} alt={`${alt} ${list.length > 1 ? i + 1 : ""}`.trim()} loading="lazy" />)}
    </div>
  );
}

export function GambarOpsi({ src, huruf }) {
  return src ? <img className="gambar-opsi" src={src} alt={`Gambar pilihan ${huruf}`} loading="lazy" /> : null;
}
