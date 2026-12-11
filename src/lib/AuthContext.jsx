import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { supabase, remote } from "./supabase.js";
import { pesanGalat, galatOAuth } from "./galat.js";
import { masuk as masukData, keluar as keluarData, pasangPendengar, store } from "../../js/storage.js";
import AuthModal from "../components/AuthModal.jsx";

const AuthCtx = createContext(null);
export const useAuth = () => useContext(AuthCtx);
const BASE = () => window.location.origin;
const OK = { ok: true }, gagal = (e) => ({ ok: false, pesan: pesanGalat(e) });

export function AuthProvider({ children }) {
  const aktif = !!supabase;
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(aktif);
  const [modal, setModal] = useState(null); // { mode?, wajib?, onBatal? }
  const [toast, setToast] = useState(null);
  const [dataRev, setDataRev] = useState(0);
  const user = session?.user ?? null;
  const statusTerakhir = useRef("ok");

  useEffect(() => {
    // galat dari redirect OAuth (mis. pengguna membatalkan di halaman Google)
    const u = new URL(window.location.href), h = new URLSearchParams(u.hash.replace(/^#/, ""));
    const err = u.searchParams.get("error") || h.get("error");
    if (err) {
      setToast(galatOAuth(u.searchParams.get("error_code") === "access_denied" ? "access_denied" : err, u.searchParams.get("error_description") || h.get("error_description") || ""));
      history.replaceState(null, "", u.pathname);
    }
    if (!aktif) return;
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setLoading(false); }).catch(() => setLoading(false));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s);
      if (event === "PASSWORD_RECOVERY") setModal({ mode: "setpass" });
      if (event === "SIGNED_IN") setModal((m) => (m?.mode === "setpass" ? m : null));
    });
    return () => subscription.unsubscribe();
  }, [aktif]);

  useEffect(() => {
    pasangPendengar({
      ubah: () => setDataRev((r) => r + 1),
      status: ({ state, pesan }) => { if (state !== statusTerakhir.current) { statusTerakhir.current = state; setToast(pesan); } },
    });
  }, []);

  // sinkronkan lapisan data dengan status login (jangan panggil Supabase di dalam callback onAuthStateChange)
  useEffect(() => {
    if (!aktif || loading) return;
    if (user) masukData(user.id, remote); else keluarData();
  }, [aktif, loading, user?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 7000); return () => clearTimeout(t); }, [toast]);

  const bukaAuth = useCallback((opsi = {}) => setModal(opsi), []);
  const tutupAuth = useCallback((hanyaWajib) => setModal((m) => (hanyaWajib && !m?.wajib ? m : null)), []);

  const api = useMemo(() => ({
    async signInGoogle() {
      try {
        store.set("lanjutSetelahLogin", true);
        const { error } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: BASE() } });
        if (error) throw error;
        return OK; // browser berpindah ke Google
      } catch (e) { store.del("lanjutSetelahLogin"); return gagal(e); }
    },
    async signInEmail(email, password) {
      const { error } = await supabase.auth.signInWithPassword({ email, password }).catch((e) => ({ error: e }));
      return error ? gagal(error) : OK;
    },
    async signUpEmail(email, password) {
      const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: BASE() } }).catch((e) => ({ error: e }));
      if (error) return gagal(error);
      if (data.session) return OK; // verifikasi email dimatikan di proyek
      if (data.user && data.user.identities?.length === 0) return { ok: false, pesan: "Email sudah terdaftar" };
      return { ok: true, info: "Cek email kamu untuk konfirmasi" };
    },
    async resetPassword(email) {
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: BASE() }).catch((e) => ({ error: e }));
      return error ? gagal(error) : { ok: true, info: "Cek email kamu untuk tautan reset password" };
    },
    async updatePassword(password) {
      const { error } = await supabase.auth.updateUser({ password }).catch((e) => ({ error: e }));
      return error ? gagal(error) : OK;
    },
    async signOut() {
      await keluarData();
      await supabase.auth.signOut({ scope: "local" }).catch(() => {});
      setSession(null);
    },
  }), []);

  const nama = user ? (user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split("@")[0] || "Akun") : null;
  const value = useMemo(() => ({ aktif, session, user, nama, loading, dataRev, bukaAuth, tutupAuth, ...api }),
    [aktif, session, user, nama, loading, dataRev, bukaAuth, tutupAuth, api]);

  return (
    <AuthCtx.Provider value={value}>
      {children}
      <AnimatePresence>{modal && aktif && <AuthModal key="auth" opsi={modal} onTutup={() => setModal(null)} />}</AnimatePresence>
      <AnimatePresence>
        {toast && (
          <motion.div className="toast" role="status" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: 0.2 }}>
            <span>{toast}</span><button className="link" onClick={() => setToast(null)}>Tutup</button>
          </motion.div>
        )}
      </AnimatePresence>
    </AuthCtx.Provider>
  );
}
