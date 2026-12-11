// Penggabungan data tamu/lokal/server yang aman (tanpa ketergantungan, mudah diuji).
export const kunciHistory = (e) => `${e.waktu}|${e.mode}|${e.label}`;
export const kunciReport = (r) => `${r.id}|${r.waktu}`;

function uniq(daftar, kunci) {
  const m = new Map();
  for (const x of daftar.flat()) if (x && !m.has(kunci(x))) m.set(kunci(x), x);
  return [...m.values()];
}
/** Gabung beberapa daftar riwayat tanpa duplikat, terbaru di depan, maksimal 100. */
export const gabungHistory = (...daftar) => uniq(daftar, kunciHistory).sort((a, b) => b.waktu - a.waktu).slice(0, 100);
export const gabungReports = (...daftar) => uniq(daftar, kunciReport).sort((a, b) => (a.waktu < b.waktu ? -1 : a.waktu > b.waktu ? 1 : 0));

/** XP: yang terbesar. Streak + hari terakhir: dari yang paling baru (seri: streak terbesar). */
export function gabungProfile(...ps) {
  const ada = ps.filter(Boolean);
  if (!ada.length) return { xp: 0, streak: 0, last: null };
  const hasil = { xp: 0, streak: 0, last: null };
  for (const p of ada) {
    hasil.xp = Math.max(hasil.xp, p.xp || 0);
    const l = p.last ?? null, s = p.streak || 0;
    if ((l ?? "") > (hasil.last ?? "") || (l === hasil.last && s > hasil.streak)) { hasil.last = l; hasil.streak = s; }
  }
  return hasil;
}
