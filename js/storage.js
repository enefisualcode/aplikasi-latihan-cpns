import { CONFIG } from "../config.js";
import { gabungHistory, gabungProfile, gabungReports } from "./merge.js";
// Semua akses penyimpanan lewat sini.
// Tamu: localStorage biasa. Setelah login: data history/profile/reports disalin ke cache lokal per-user
// (dibaca sinkron seperti biasa) dan setiap tulisan juga dikirim ke Supabase lewat antrean ("outbox")
// yang bertahan bila offline dan dicoba ulang otomatis.
const SINKRON = ["history", "profile", "reports"];
const PROFIL_KOSONG = { xp: 0, streak: 0, last: null };
let akun = null; // { uid, remote }
let pendengar = { status: () => {}, ubah: () => {} };
let timer = null, sibuk = false, perluMuat = false;

const mentah = (n) => CONFIG.storagePrefix + n;
const k = (n) => (akun && SINKRON.includes(n) ? mentah(`u.${akun.uid}.${n}`) : mentah(n));
const baca = (key, def) => { try { return JSON.parse(localStorage.getItem(key)) ?? def; } catch { return def; } };
const tulis = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* penyimpanan penuh/diblokir: abaikan, jangan crash */ } };

export const store = {
  get(name, def) { return baca(k(name), def); },
  set(name, val) { tulis(k(name), val); },
  del(name) { try { localStorage.removeItem(k(name)); } catch { /* abaikan */ } },
};
const hari = (d = new Date()) => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);

/** Pendengar: status({state, pesan}) untuk pesan ke pengguna; ubah() saat data berubah dari server. */
export function pasangPendengar(p) { pendengar = { ...pendengar, ...p }; }
const status = (state, pesan) => pendengar.status({ state, pesan });

// ---- antrean kirim ke server ----
const kunciOutbox = () => mentah(`outbox.${akun.uid}`);
const outbox = () => baca(kunciOutbox(), []);
function antri(op) {
  if (!akun) return;
  let q = outbox();
  if (op.t === "profil") q = q.filter((x) => x.t !== "profil"); // cukup snapshot terakhir
  q.push(op);
  tulis(kunciOutbox(), q);
  flush();
}
async function jalankan(op) {
  const { uid, remote } = akun;
  if (op.t === "history") await remote.kirimHistory(uid, op.data);
  else if (op.t === "report") await remote.kirimReports(uid, op.data);
  else if (op.t === "profil") {
    // gabung dengan data server dulu supaya perangkat yang tertinggal tidak menimpa XP yang lebih besar
    const gabung = gabungProfile(await remote.ambilProfil(uid), op.data);
    await remote.kirimProfil(uid, gabung);
    if (JSON.stringify(gabung) !== JSON.stringify(store.get("profile", PROFIL_KOSONG))) { store.set("profile", gabungProfile(gabung, store.get("profile", null))); pendengar.ubah(); }
  }
}
/** Kirim antrean. Berhenti di kegagalan pertama dan coba lagi nanti. Tidak pernah melempar error. */
export async function flush() {
  if (!akun || sibuk) return;
  sibuk = true;
  const uid = akun.uid;
  let gagal = false;
  try {
    if (perluMuat) await muatDariServer();
    while (akun?.uid === uid) {
      const q = outbox();
      if (!q.length) break;
      await jalankan(q[0]);
      tulis(kunciOutbox(), outbox().slice(1));
    }
  } catch { gagal = true; }
  sibuk = false;
  if (!akun || akun.uid !== uid) return;
  const sisa = outbox().length || perluMuat;
  if (gagal || sisa) {
    status("tertunda", "Tidak bisa terhubung ke server. Progres disimpan di perangkat dan akan disinkronkan otomatis.");
    if (!timer) timer = setInterval(flush, 20000);
  } else {
    if (timer) { clearInterval(timer); timer = null; status("ok", "Progres berhasil disinkronkan."); }
  }
}
if (typeof window !== "undefined") window.addEventListener("online", () => flush());

// ---- masuk / keluar ----
async function muatDariServer() {
  const { uid, remote } = akun;
  const r = await remote.ambil(uid);
  if (akun?.uid !== uid) return;
  const q = outbox(); // yang belum terkirim ikut dihitung
  const lokal = (t) => q.filter((x) => x.t === t).map((x) => x.data);
  store.set("history", gabungHistory(r.history, store.get("history", []), ...lokal("history")));
  store.set("reports", gabungReports(r.reports, store.get("reports", []), ...lokal("report")));
  store.set("profile", gabungProfile(r.profile, store.get("profile", null), ...lokal("profil")));
  perluMuat = false;
  pendengar.ubah();
}

/**
 * Dipanggil saat pengguna login. Data tamu (history/profile/reports) digabung ke cache akun,
 * dikirim ke server lewat antrean, lalu dibersihkan dari penyimpanan tamu.
 */
export async function masuk(uid, remote) {
  if (akun?.uid === uid) { akun.remote = remote; return flush(); }
  akun = { uid, remote };
  const tamu = { history: baca(mentah("history"), []), reports: baca(mentah("reports"), []), profile: baca(mentah("profile"), null) };
  const adaTamu = tamu.history.length || tamu.reports.length || tamu.profile;
  let r = null;
  try { r = await remote.ambil(uid); } catch { perluMuat = true; }
  if (akun?.uid !== uid) return;
  const q = outbox();
  const lokal = (t) => q.filter((x) => x.t === t).map((x) => x.data);
  const cache = { history: store.get("history", []), reports: store.get("reports", []), profile: store.get("profile", null) };
  store.set("history", gabungHistory(r?.history ?? [], cache.history, tamu.history, ...lokal("history")));
  store.set("reports", gabungReports(r?.reports ?? [], cache.reports, tamu.reports, ...lokal("report")));
  store.set("profile", gabungProfile(r?.profile, cache.profile, tamu.profile, ...lokal("profil")));
  if (adaTamu) { // kirim hanya yang belum ada di server (upsert di server tetap idempoten)
    const ada = new Set((r?.history ?? []).map((e) => `${e.waktu}|${e.mode}|${e.label}`));
    const baru = tamu.history.filter((e) => !ada.has(`${e.waktu}|${e.mode}|${e.label}`));
    const antrian = outbox();
    if (baru.length) antrian.push({ t: "history", data: baru });
    if (tamu.reports.length) antrian.push({ t: "report", data: tamu.reports });
    if (tamu.profile) antrian.push({ t: "profil", data: tamu.profile });
    tulis(kunciOutbox(), antrian); // sudah aman di perangkat → baru hapus data tamu
    for (const n of SINKRON) localStorage.removeItem(mentah(n));
  }
  pendengar.ubah();
  await flush();
}

/** Dipanggil saat logout: coba kirim sisa antrean, lalu hapus cache data akun dari perangkat. */
export async function keluar() {
  if (!akun) return;
  try { await Promise.race([flush(), new Promise((r) => setTimeout(r, 4000))]); } catch { /* abaikan */ }
  for (const n of SINKRON) localStorage.removeItem(k(n));
  if (timer) { clearInterval(timer); timer = null; }
  akun = null; perluMuat = false;
  pendengar.ubah();
}

// ---- antarmuka yang dipakai halaman ----
export function addHistory(entry) {
  const h = store.get("history", []);
  h.unshift(entry);
  store.set("history", h.slice(0, 100));
  antri({ t: "history", data: [entry] });
}
export function addReport(id, catatan) {
  const rep = { id, catatan, waktu: new Date().toISOString() };
  const r = store.get("reports", []);
  r.push(rep);
  store.set("reports", r);
  antri({ t: "report", data: [rep] });
}

/** Tambah XP dan perbarui streak harian. */
export function addXp(xp) {
  const p = store.get("profile", { ...PROFIL_KOSONG });
  const today = hari();
  if (p.last !== today) {
    const kemarin = hari(new Date(Date.now() - 864e5));
    p.streak = p.last === kemarin ? p.streak + 1 : 1;
    p.last = today;
  }
  p.xp += xp;
  store.set("profile", p);
  antri({ t: "profil", data: p });
  return p;
}
