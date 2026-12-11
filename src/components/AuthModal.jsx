import { useEffect, useRef, useState } from "react";
import { useAuth } from "../lib/AuthContext.jsx";
import Modal from "./Modal.jsx";
import Icon from "./Icon.jsx";
import { BATAS_GRATIS } from "../lib/gratis.js";

const JUDUL = { masuk: "Masuk", daftar: "Daftar", lupa: "Lupa password", setpass: "Buat password baru" };

export default function AuthModal({ opsi, onTutup }) {
  const { googleId, signInGoogleToken, signInEmail, signUpEmail, resetPassword, updatePassword } = useAuth();
  const [mode, setMode] = useState(opsi.mode || "masuk");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [proses, setProses] = useState(false);
  const [galat, setGalat] = useState("");
  const [info, setInfo] = useState("");
  const wajib = !!opsi.wajib;
  const tutup = wajib ? () => {} : onTutup;
  const ganti = (m) => { setMode(m); setGalat(""); setInfo(""); setPw(""); };

  const kirim = async (e) => {
    e.preventDefault();
    if (proses) return;
    setGalat(""); setInfo("");
    const em = email.trim();
    if (mode !== "setpass" && !em) return setGalat("Isi email dulu");
    if (mode !== "lupa" && pw.length < 6) return setGalat("Password minimal 6 karakter");
    setProses(true);
    const r = mode === "masuk" ? await signInEmail(em, pw)
      : mode === "daftar" ? await signUpEmail(em, pw)
      : mode === "lupa" ? await resetPassword(em)
      : await updatePassword(pw);
    setProses(false);
    if (!r.ok) return setGalat(r.pesan);
    if (r.info) return setInfo(r.info);
    onTutup(); // masuk/ubah password berhasil
  };
  const tokenGoogle = async (token) => {
    setProses(true); setGalat("");
    const r = await signInGoogleToken(token);
    setProses(false);
    if (!r.ok) return setGalat(r.pesan);
    onTutup();
  };

  return (
    <Modal onClose={tutup}>
      <div className="row between">
        <h3>{wajib && mode !== "daftar" && mode !== "masuk" ? JUDUL[mode] : wajib ? "Lanjutkan belajar" : JUDUL[mode]}</h3>
        {!wajib && <button className="link" aria-label="Tutup" onClick={onTutup}><Icon n="x" /></button>}
      </div>
      {wajib && <p className="soft auth-ket">Kamu sudah memakai {BATAS_GRATIS} soal gratis. Masuk atau daftar untuk melanjutkan dan menyimpan progres belajarmu.</p>}
      {mode === "setpass" && <p className="soft auth-ket">Masukkan password baru untuk akunmu.</p>}

      {(mode === "masuk" || mode === "daftar") && (
        <div className="row auth-tab">
          {["masuk", "daftar"].map((m) => <button key={m} type="button" className={`sub-toggle${mode === m ? " on" : ""}`} onClick={() => ganti(m)} disabled={proses}>{JUDUL[m]}</button>)}
        </div>
      )}

      <form className="auth-form" onSubmit={kirim} noValidate>
        {mode !== "setpass" && (
          <label>Email
            <input type="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} disabled={proses} autoFocus />
          </label>
        )}
        {mode !== "lupa" && (
          <label>{mode === "setpass" ? "Password baru" : "Password"}
            <input type="password" autoComplete={mode === "masuk" ? "current-password" : "new-password"} value={pw} onChange={(e) => setPw(e.target.value)} disabled={proses} autoFocus={mode === "setpass"} />
          </label>
        )}
        {galat && <p className="fail auth-msg" role="alert">{galat}</p>}
        {info && <p className="pass auth-msg" role="status">{info}</p>}
        <button className="pri" type="submit" disabled={proses}>
          {proses ? "Memproses…" : mode === "masuk" ? "Masuk" : mode === "daftar" ? "Daftar" : mode === "lupa" ? "Kirim tautan reset" : "Simpan password"}
        </button>
      </form>

      {(mode === "masuk" || mode === "daftar") && (
        <>
          <p className="muted auth-atau">atau</p>
          {googleId
            ? <TombolGoogle clientId={googleId} onToken={tokenGoogle} />
            : <p className="muted">Login Google belum dikonfigurasi.</p>}
        </>
      )}
      <div className="auth-link">
        {mode === "masuk" && <button type="button" className="link" onClick={() => ganti("lupa")} disabled={proses}>Lupa password?</button>}
        {mode === "lupa" && <button type="button" className="link" onClick={() => ganti("masuk")} disabled={proses}>Kembali ke Masuk</button>}
        {wajib && opsi.onBatal && <button type="button" className="link" onClick={() => { onTutup(); opsi.onBatal(); }}>Kembali ke Beranda</button>}
      </div>
    </Modal>
  );
}

// Skrip Google Identity Services, dimuat sekali.
let gsi = null;
function muatGsi() {
  if (window.google?.accounts?.id) return Promise.resolve();
  if (!gsi) gsi = new Promise((res, rej) => {
    const el = document.createElement("script");
    el.src = "https://accounts.google.com/gsi/client";
    el.async = true;
    el.onload = res;
    el.onerror = () => { gsi = null; rej(new Error("gsi")); };
    document.head.appendChild(el);
  });
  return gsi;
}

// Tombol resmi Google: popup Google muncul di dalam aplikasi, lalu token dikirim ke Supabase.
function TombolGoogle({ clientId, onToken }) {
  const ref = useRef(null);
  const kirim = useRef(onToken);
  kirim.current = onToken;
  useEffect(() => {
    let batal = false;
    muatGsi().then(() => {
      if (batal || !ref.current) return;
      window.google.accounts.id.initialize({ client_id: clientId, callback: (r) => kirim.current(r.credential) });
      ref.current.innerHTML = "";
      window.google.accounts.id.renderButton(ref.current, { type: "standard", theme: "filled_black", size: "large", text: "continue_with", shape: "pill", width: 300 });
    }).catch(() => { if (!batal && ref.current) ref.current.textContent = "Tombol Google tidak bisa dimuat. Periksa koneksi lalu muat ulang halaman."; });
    return () => { batal = true; };
  }, [clientId]);
  return <div ref={ref} className="g-btn" />;
}
