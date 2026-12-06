import { CONFIG, BAGIAN } from "../config.js";

let bank = null;

export async function loadBank(urls = CONFIG.dataUrls) {
  if (bank) return bank;
  const parts = await Promise.all(urls.map(async (url) => {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Gagal memuat ${url} (${res.status})`);
    return res.json();
  }));
  bank = parts.flat();
  return bank;
}
/** Untuk pengujian / sumber data lain (mis. database). */
export function setBank(items) { bank = items; }

export function shuffle(arr, rnd = Math.random) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Satu-satunya pintu akses data soal untuk aplikasi.
 * bagian: "TWK"|"TIU"|"TKP" (kosong = semua), paket: 1-10 (kosong = semua),
 * jumlah: batas (kosong = semua), acak: true = urutan diacak.
 */
export function getQuestions({ bagian, paket, jumlah, acak = false } = {}, rnd = Math.random) {
  if (!bank) throw new Error("Bank soal belum dimuat (panggil loadBank dulu)");
  const adaPaket = paket !== undefined && paket !== null && paket !== ""; // paket 0 = latihan tambahan, valid
  let hasil = bank.filter((q) => (!bagian || q.bagian === bagian) && (!adaPaket || q.paket === Number(paket)));
  hasil = acak ? shuffle(hasil, rnd) : [...hasil].sort((a, b) => a.paket - b.paket || a.no - b.no);
  return jumlah ? hasil.slice(0, jumlah) : hasil;
}

/** Simulasi SKD: satu paket utuh (1-5), 110 soal, urutan TWK -> TIU -> TKP. Paket 0 tidak dipakai. */
export function getSimulation(paket) {
  if (!CONFIG.paketSkd.includes(Number(paket))) throw new Error(`Paket simulasi tidak valid: ${paket}`);
  const urut = (a, b) => BAGIAN.indexOf(a.bagian) - BAGIAN.indexOf(b.bagian) || a.no - b.no;
  return getQuestions({ paket }).sort(urut);
}

/** Ringkasan jumlah soal per paket & bagian (paket 0 = latihan tambahan). */
export function summarize() {
  const out = {};
  for (const q of bank) {
    out[q.paket] ??= { TWK: 0, TIU: 0, TKP: 0 };
    out[q.paket][q.bagian]++;
  }
  return out;
}

/** Jumlah soal unik: soal berflag dipakai_ulang (duplikat) tidak dihitung dua kali. */
export function countUnique(list = bank) {
  return list.filter((q) => !q.dipakai_ulang).length;
}
