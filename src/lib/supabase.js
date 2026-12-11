import { createClient } from "@supabase/supabase-js";

// Hanya anon key (publik, dilindungi RLS). Jangan pernah memakai service_role key di sisi klien.
const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = url && key
  ? createClient(url, key, { auth: { flowType: "pkce", persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } })
  : null;
if (!supabase) console.warn("Supabase belum dikonfigurasi (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY). Aplikasi berjalan sebagai tamu tanpa login.");

const lempar = (r) => { if (r.error) throw r.error; return r.data; };

/** Adapter yang dipakai js/storage.js untuk bicara dengan tabel Supabase. */
export const remote = {
  async ambil(uid) {
    const [h, r, p] = await Promise.all([
      supabase.from("history").select("data").eq("user_id", uid).order("waktu", { ascending: false }).limit(100),
      supabase.from("reports").select("soal_id,catatan,created_at").eq("user_id", uid).order("created_at", { ascending: true }).limit(1000),
      supabase.from("profiles").select("xp,streak,last_day").eq("id", uid).maybeSingle(),
    ]);
    const prof = lempar(p);
    return {
      history: lempar(h).map((x) => x.data),
      reports: lempar(r).map((x) => ({ id: x.soal_id, catatan: x.catatan, waktu: new Date(x.created_at).toISOString() })),
      profile: prof ? { xp: prof.xp, streak: prof.streak, last: prof.last_day } : null,
    };
  },
  async kirimHistory(uid, entries) {
    const rows = entries.map((e) => ({ user_id: uid, entry_key: `${e.waktu}|${e.mode}|${e.label}`, waktu: e.waktu, data: e }));
    lempar(await supabase.from("history").upsert(rows, { onConflict: "user_id,entry_key", ignoreDuplicates: true }));
  },
  async kirimReports(uid, reports) {
    const rows = reports.map((r) => ({ user_id: uid, soal_id: r.id, catatan: r.catatan ?? "", created_at: r.waktu }));
    lempar(await supabase.from("reports").upsert(rows, { onConflict: "user_id,soal_id,created_at", ignoreDuplicates: true }));
  },
  async ambilProfil(uid) {
    const p = lempar(await supabase.from("profiles").select("xp,streak,last_day").eq("id", uid).maybeSingle());
    return p ? { xp: p.xp, streak: p.streak, last: p.last_day } : null;
  },
  async kirimProfil(uid, p) {
    lempar(await supabase.from("profiles").upsert({ id: uid, xp: p.xp, streak: p.streak, last_day: p.last, updated_at: new Date().toISOString() }));
  },
};
