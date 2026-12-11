import { test } from "node:test";
import assert from "node:assert/strict";
import { gabungHistory, gabungProfile, gabungReports } from "../js/merge.js";

const mem = new Map();
globalThis.localStorage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
const S = await import("../js/storage.js");

const e = (waktu, label = "Latihan") => ({ waktu, mode: "subtes", label, skor: { TWK: 100, TIU: 0, TKP: 0 }, total: 100, maks: 150, jumlah: 20 });
function remoteTiruan(awal = {}) {
  const db = { history: awal.history ?? [], reports: awal.reports ?? [], profile: awal.profile ?? null, online: true };
  const cek = () => { if (!db.online) throw new Error("offline"); };
  return { db,
    async ambil() { cek(); return { history: [...db.history], reports: [...db.reports], profile: db.profile }; },
    async kirimHistory(_, xs) { cek(); for (const x of xs) if (!db.history.some((y) => y.waktu === x.waktu && y.label === x.label)) db.history.push(x); },
    async kirimReports(_, xs) { cek(); for (const x of xs) if (!db.reports.some((y) => y.id === x.id && y.waktu === x.waktu)) db.reports.push(x); },
    async ambilProfil() { cek(); return db.profile; },
    async kirimProfil(_, p) { cek(); db.profile = p; } };
}
const diam = async () => { for (let i = 0; i < 20; i++) await new Promise((r) => setTimeout(r, 0)); };

test("gabung: tanpa duplikat, terbaru di depan; xp terbesar; streak terbaru", () => {
  assert.deepEqual(gabungHistory([e(1), e(2)], [e(2), e(3)]).map((x) => x.waktu), [3, 2, 1]);
  assert.deepEqual(gabungProfile({ xp: 50, streak: 5, last: "2026-01-01" }, { xp: 30, streak: 2, last: "2026-01-03" }), { xp: 50, streak: 2, last: "2026-01-03" });
  assert.deepEqual(gabungProfile(null, null), { xp: 0, streak: 0, last: null });
  assert.equal(gabungReports([{ id: "S1", waktu: "a" }], [{ id: "S1", waktu: "a" }]).length, 1);
});

test("tamu → daftar: data pindah ke akun, tidak ganda, data tamu dibersihkan", async () => {
  mem.clear();
  S.addHistory(e(10)); S.addXp(40); S.addReport("S1", "typo");
  const remote = remoteTiruan({ history: [e(10), e(5)], profile: { xp: 100, streak: 1, last: "2020-01-01" } });
  await S.masuk("u1", remote); await diam();
  assert.deepEqual(S.store.get("history", []).map((x) => x.waktu), [10, 5]);
  assert.equal(S.store.get("profile").xp, 100); // terbesar
  assert.equal(remote.db.history.length, 2); // tidak digandakan
  assert.equal(remote.db.reports.length, 1);
  assert.equal(remote.db.profile.xp, 100);
  assert.equal(mem.get("cpns.history"), undefined); assert.equal(mem.get("cpns.profile"), undefined); assert.equal(mem.get("cpns.reports"), undefined);
  await S.keluar();
  assert.deepEqual(S.store.get("history", []), []); // logout: kosong lagi di perangkat
  await S.masuk("u1", remote); await diam(); // login ulang: data kembali dari server
  assert.equal(S.store.get("history", []).length, 2);
  assert.equal(S.store.get("reports", []).length, 1);
  await S.keluar();
});

test("offline: tidak crash, tersimpan lokal, terkirim saat online lagi", async () => {
  mem.clear();
  const pesan = []; S.pasangPendengar({ status: (s) => pesan.push(s.state) });
  const remote = remoteTiruan(); await S.masuk("u2", remote); await diam();
  remote.db.online = false;
  S.addHistory(e(20)); S.addXp(10); await diam();
  assert.equal(S.store.get("history", []).length, 1);
  assert.equal(remote.db.history.length, 0);
  assert.ok(pesan.includes("tertunda"));
  remote.db.online = true; await S.flush(); await diam();
  assert.equal(remote.db.history.length, 1); assert.equal(remote.db.profile.xp, 10);
  await S.keluar();
});

test("login saat server tak terjangkau: data tamu tidak hilang", async () => {
  mem.clear();
  S.addHistory(e(30)); S.addXp(5);
  const remote = remoteTiruan(); remote.db.online = false;
  await S.masuk("u3", remote); await diam();
  assert.equal(S.store.get("history", []).length, 1);
  remote.db.online = true; await S.flush(); await diam();
  assert.equal(remote.db.history.length, 1);
  await S.keluar();
});
