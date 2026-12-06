import { CONFIG, BAGIAN } from "../config.js";

/** Skor satu soal. pilih = "A".."E" atau undefined/null (tidak dijawab = 0). */
export function scoreAnswer(q, pilih) {
  if (!pilih) return 0;
  if (q.bagian === "TKP") return q.poin?.[pilih] ?? 0;
  return pilih === q.kunci ? CONFIG.nilaiBenar : 0;
}

/** Skor per bagian + total. answers: {id: huruf}. */
export function scoreSession(questions, answers) {
  const hasil = {};
  for (const b of BAGIAN) hasil[b] = { skor: 0, maks: 0, jumlah: 0, benar: 0, salah: 0, kosong: 0 };
  for (const q of questions) {
    const h = hasil[q.bagian];
    const pilih = answers[q.id];
    h.jumlah++;
    h.maks += 5; // maksimum per soal selalu 5 (kunci TWK/TIU; poin tertinggi TKP)
    h.skor += scoreAnswer(q, pilih);
    if (!pilih) h.kosong++;
    else if (q.bagian !== "TKP") pilih === q.kunci ? h.benar++ : h.salah++;
  }
  const total = BAGIAN.reduce((s, b) => s + hasil[b].skor, 0);
  const maks = BAGIAN.reduce((s, b) => s + hasil[b].maks, 0);
  return { ...hasil, total, maks };
}

/** Lulus hanya jika SEMUA komponen mencapai passing grade. */
export function evaluatePassing(skor, passing = CONFIG.skd.passingGrade) {
  const detail = {};
  for (const b of BAGIAN) detail[b] = { skor: skor[b].skor, batas: passing[b], lulus: skor[b].skor >= passing[b] };
  return { lulus: BAGIAN.every((b) => detail[b].lulus), detail };
}

/** XP satu jawaban: benar = 10 (TWK/TIU); TKP = poin x 2. */
export function xpFor(q, pilih) {
  if (!pilih) return 0;
  if (q.bagian === "TKP") return (q.poin?.[pilih] ?? 0) * CONFIG.xp.tkpPerPoin;
  return pilih === q.kunci ? CONFIG.xp.benar : 0;
}
