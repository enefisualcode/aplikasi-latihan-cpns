import { CONFIG } from "../config.js";
// Semua akses penyimpanan lewat sini, supaya mudah diganti ke database/API.
const k = (n) => CONFIG.storagePrefix + n;
export const store = {
  get(name, def) { try { return JSON.parse(localStorage.getItem(k(name))) ?? def; } catch { return def; } },
  set(name, val) { localStorage.setItem(k(name), JSON.stringify(val)); },
  del(name) { localStorage.removeItem(k(name)); },
};
const hari = (d = new Date()) => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);

export function addHistory(entry) { const h = store.get("history", []); h.unshift(entry); store.set("history", h.slice(0, 100)); }
export function addReport(id, catatan) { const r = store.get("reports", []); r.push({ id, catatan, waktu: new Date().toISOString() }); store.set("reports", r); }

/** Tambah XP dan perbarui streak harian. */
export function addXp(xp) {
  const p = store.get("profile", { xp: 0, streak: 0, last: null });
  const today = hari();
  if (p.last !== today) {
    const kemarin = hari(new Date(Date.now() - 864e5));
    p.streak = p.last === kemarin ? p.streak + 1 : 1;
    p.last = today;
  }
  p.xp += xp;
  store.set("profile", p);
  return p;
}
