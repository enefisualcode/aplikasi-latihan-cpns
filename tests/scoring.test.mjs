import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { scoreAnswer, scoreSession, evaluatePassing, xpFor } from "../js/scoring.js";
import { setBank, getQuestions, getSimulation, summarize, countUnique } from "../js/questions.js";
import { CONFIG } from "../config.js";

const twk = { id: "a", bagian: "TWK", kunci: "B" };
const tkp = { id: "c", bagian: "TKP", kunci: "A", poin: { A: 1, B: 2, C: 3, D: 4, E: 5 } };

test("TWK/TIU: benar 5, salah 0, kosong 0", () => {
  assert.equal(scoreAnswer(twk, "B"), 5);
  assert.equal(scoreAnswer(twk, "A"), 0);
  assert.equal(scoreAnswer(twk, undefined), 0);
});
test("TKP: skor = poin opsi; kosong 0", () => {
  assert.equal(scoreAnswer(tkp, "D"), 4);
  assert.equal(scoreAnswer(tkp, "A"), 1);
  assert.equal(scoreAnswer(tkp, null), 0);
});
test("scoreSession menghitung per bagian dan total", () => {
  const s = scoreSession([twk, { ...twk, id: "b" }, tkp], { a: "B", b: "C", c: "E" });
  assert.equal(s.TWK.skor, 5); assert.equal(s.TWK.benar, 1); assert.equal(s.TWK.salah, 1);
  assert.equal(s.TKP.skor, 5); assert.equal(s.total, 10); assert.equal(s.maks, 15);
});
test("lulus hanya jika semua komponen mencapai batas", () => {
  const mk = (a, b, c) => ({ TWK: { skor: a }, TIU: { skor: b }, TKP: { skor: c } });
  assert.equal(evaluatePassing(mk(65, 80, 166)).lulus, true);
  assert.equal(evaluatePassing(mk(150, 175, 165)).lulus, false);
  assert.equal(evaluatePassing(mk(64, 175, 225)).lulus, false);
});
test("xp", () => { assert.equal(xpFor(twk, "B"), 10); assert.equal(xpFor(twk, "A"), 0); assert.equal(xpFor(tkp, "E"), 10); });

const muat = () => setBank(["bank_skd_5paket", "bank_sisa_latihan", "bank_paket6", "bank_paket7", "bank_paket8", "bank_paket9", "bank_paket10", "bank_paket11", "bank_paket12", "bank_paket13", "bank_paket14"].flatMap((f) => JSON.parse(readFileSync(new URL(`../data/${f}.json`, import.meta.url), "utf8"))));

test("simulasi = satu paket utuh 110 soal, urutan TWK->TIU->TKP, nomor 1-110", () => {
  muat();
  for (const p of CONFIG.paketSkd) {
    const sim = getSimulation(p);
    assert.equal(sim.length, 110);
    assert.ok(sim.every((q) => q.paket === p));
    for (const b of ["TWK", "TIU", "TKP"]) assert.equal(sim.filter((q) => q.bagian === b).length, CONFIG.skd.jumlah[b]);
    assert.deepEqual(sim.map((q) => q.no), Array.from({ length: 110 }, (_, i) => i + 1));
    assert.equal(new Set(sim.map((q) => q.id)).size, 110);
  }
});
test("simulasi menolak paket 0 (latihan tambahan) dan paket tak dikenal", () => {
  muat();
  assert.throws(() => getSimulation(0));
  assert.throws(() => getSimulation(15));
});
test("getQuestions: paket 0 valid (tanpa TIU), filter bagian, jumlah, acak", () => {
  muat();
  assert.equal(getQuestions({ paket: 0 }).length, 263);
  assert.equal(getQuestions({ paket: 0, bagian: "TIU" }).length, 0);
  assert.equal(getQuestions({ bagian: "TWK", paket: 0 }).length, 128);
  assert.equal(getQuestions({}).length, 1803);
  assert.equal(getQuestions({ bagian: "TWK", jumlah: 5, acak: true }).length, 5);
});
test("statistik: 9 soal pakai ulang tidak dihitung dua kali", () => {
  muat();
  assert.equal(countUnique(), 1794);
  const s = summarize();
  assert.deepEqual(Object.keys(s).sort((a, b) => a - b), ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "13", "14"]);
  assert.deepEqual(s[1], { TWK: 30, TIU: 35, TKP: 45 });
});
test("skor maksimum tiap paket simulasi = 550", () => {
  muat();
  for (const p of CONFIG.paketSkd) {
    const sim = getSimulation(p);
    const ans = Object.fromEntries(sim.map((q) => [q.id, q.bagian === "TKP" ? Object.entries(q.poin).find(([, v]) => v === 5)[0] : q.kunci]));
    assert.equal(scoreSession(sim, ans).total, 550);
  }
});
