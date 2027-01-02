import { CONFIG, BAGIAN } from "../../config.js";
import { getQuestions, getSimulation, shuffle } from "../../js/questions.js";
import { scoreAnswer, scoreSession, evaluatePassing, xpFor } from "../../js/scoring.js";
import { store, addHistory, addXp } from "../../js/storage.js";

export const HURUF = ["A", "B", "C", "D", "E"];
export const isSim = (x) => x?.mode === "simulasi" || x?.mode === "subtes"; // berwaktu, pembahasan di akhir
export const d2 = (n) => String(n).padStart(2, "0");
export const TOTAL_SOAL = CONFIG.skd.jumlah.TWK + CONFIG.skd.jumlah.TIU + CONFIG.skd.jumlah.TKP;
export const waktuSubtes = (b) => Math.round((CONFIG.skd.waktuMenit * CONFIG.skd.jumlah[b]) / TOTAL_SOAL);

const SAMPUL = { 1: "Buku", 2: "Lampu", 3: "Target", 4: "Perisai", 5: "Piala", 6: "Roket", 7: "Kompas", 8: "Medali", 9: "Bendera", 10: "Stopwatch", 11: "Toga", 12: "Bintang", 13: "Gunung", 14: "Mahkota" };
export const sampulSrc = (p) => `/asset/skd-cpns-paket-${p}-${SAMPUL[p] || SAMPUL[1 + ((p - 1) % 5)]}.png`;

const dasar = { answers: {}, doubt: {}, idx: 0, selesai: false };
export function sesiSim(paket, latihan = false) {
  const list = getSimulation(paket);
  return { ...dasar, mode: "simulasi", latihan, label: `Simulasi SKD · Paket ${paket}`, ids: list.map((q) => q.id), mulai: Date.now(), akhir: Date.now() + CONFIG.skd.waktuMenit * 60000 };
}
export function sesiSubtes(bagian, paket, n, menit) {
  const semua = getQuestions({ bagian, paket });
  if (!semua.length) return null;
  const list = n >= semua.length ? semua : shuffle(semua).slice(0, n).sort((x, y) => x.no - y.no);
  return { ...dasar, mode: "subtes", latihan: true, bagian, label: `${bagian} · Paket ${paket}`, ids: list.map((q) => q.id), skala: list.length / semua.length, mulai: Date.now(), akhir: menit ? Date.now() + menit * 60000 : null };
}

/** Selesaikan sesi: simpan riwayat, soal lemah, XP. Dipanggil sekali per sesi. */
export function selesaikanSesi(S, otomatis, byId) {
  const list = S.ids.map((id) => byId.get(id));
  const ns = { ...S, selesai: true, berakhir: Date.now(), otomatis };
  const skor = scoreSession(list, S.answers);
  const entry = { waktu: ns.berakhir, mode: S.mode, label: S.label, skor: Object.fromEntries(BAGIAN.map((b) => [b, skor[b].skor])), total: skor.total, maks: skor.maks, jumlah: list.length };
  if (S.mode === "simulasi") {
    entry.lulus = evaluatePassing(skor).lulus;
    // waktu pengerjaan (detik) tanpa jeda: akhir sudah digeser sepanjang jeda, jadi awal efektif = akhir - batas waktu
    entry.durasi = Math.round((Math.min(S.jeda || ns.berakhir, S.akhir) - (S.akhir - CONFIG.skd.waktuMenit * 60000)) / 1000);
  }
  if (S.mode === "subtes") {
    const f = S.skala ?? 1, b = S.bagian;
    entry.bagian = b;
    entry.lulus = skor[b].skor >= CONFIG.skd.passingGrade[b] * f; // batas diskalakan sesuai jumlah soal
    entry.skor[b] = Math.round(skor[b].skor / f); // disetarakan ke skala penuh agar sebanding di grafik progres
  }
  addHistory(entry);
  const lemah = new Set(store.get("weak", [])); // soal salah/belum optimal; hilang bila kelak dijawab benar
  for (const q of list) { const p = S.answers[q.id]; if (p && scoreAnswer(q, p) === 5) lemah.delete(q.id); else lemah.add(q.id); }
  store.set("weak", [...lemah]);
  if (isSim(S)) addXp(list.reduce((s, q) => s + xpFor(q, S.answers[q.id]), 0));
  store.del("session"); store.set("lastResult", ns);
  return ns;
}
export { xpFor, addXp, store };

// Pembahasan panjang dipecah jadi paragraf: tiap "Opsi X ..." dan kesimpulan mulai baris baru.
export const paragraf = (t = "") =>
  t.replace(/([.!?]) (Opsi [A-E]\b|Dengan demikian|Jadi,)/g, "$1\n\n$2").replace(/\n(Jawaban:)/g, "\n\n$1");

// Teks panjang dipecah jadi paragraf pendek (batas kalimat) supaya enak dibaca di layar kecil.
const SINGKATAN = /(?:^|\s)(?:No|Nomor|Dr|Drs|Prof|Ir|H|Hj|St|Jl|Tn|Ny|dll|dsb|dst|dkk|mis|yg|dg|sbb|Rp|s\.d|a\.n|u\.p)\.$|(?:^|\s)[A-Z]\.$/;
const PANJANG_BARIS = 170, TARGET = 120;
export function rapikan(teks = "") {
  const maths = [];
  const aman = teks.replace(/\$[^$]+\$/g, (m) => `\u0001${maths.push(m) - 1}\u0001`);
  const hasil = aman.split("\n").map((baris) => {
    if (baris.length <= PANJANG_BARIS) return baris;
    const bagian = baris.split(/(?<=[.!?…]["”)]?) +(?=[A-Z“"(\u0001])/);
    const kal = [];
    for (const b of bagian) {
      if (kal.length && SINGKATAN.test(kal[kal.length - 1])) kal[kal.length - 1] += " " + b;
      else kal.push(b);
    }
    const potong = [];
    let cur = "";
    kal.forEach((k, i) => {
      const terakhir = i === kal.length - 1;
      // kalimat tanya/penutup di akhir soal dibuat paragraf sendiri
      if (terakhir && cur && /(\?|\.{3,}|…)$/.test(k.trim())) { potong.push(cur); cur = k; return; }
      cur = cur ? cur + " " + k : k;
      if (cur.length >= TARGET && !terakhir) { potong.push(cur); cur = ""; }
    });
    if (cur) potong.length && cur.length < 50 ? (potong[potong.length - 1] += " " + cur) : potong.push(cur);
    return potong.join("\n\n");
  }).join("\n");
  return hasil.replace(/\u0001(\d+)\u0001/g, (_, i) => maths[i]);
}
