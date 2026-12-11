// Pesan galat Supabase Auth -> bahasa Indonesia.
export function pesanGalat(e) {
  const kode = e?.code || "", msg = String(e?.message || "").toLowerCase();
  if (kode === "invalid_credentials" || msg.includes("invalid login")) return "Email atau password salah";
  if (kode === "user_already_exists" || msg.includes("already registered")) return "Email sudah terdaftar";
  if (kode === "email_not_confirmed" || msg.includes("not confirmed")) return "Email belum dikonfirmasi. Cek email kamu untuk konfirmasi";
  if (kode === "weak_password" || msg.includes("password should be")) return "Password terlalu lemah, minimal 6 karakter";
  if (kode === "same_password" || msg.includes("different from the old")) return "Password baru harus berbeda dari yang lama";
  if (kode === "validation_failed" || msg.includes("valid email") || msg.includes("invalid email")) return "Format email tidak valid";
  if (e?.status === 429 || kode.includes("rate_limit") || msg.includes("rate limit")) return "Terlalu banyak percobaan. Coba lagi beberapa saat lagi";
  if (e?.name === "AuthRetryableFetchError" || msg.includes("failed to fetch") || msg.includes("network") || e?.status === 0) return "Tidak ada koneksi ke server. Periksa internet lalu coba lagi";
  if (kode === "provider_disabled" || msg.includes("provider is not enabled")) return "Login Google belum diaktifkan";
  return "Terjadi kesalahan. Coba lagi";
}
export const galatOAuth = (kode, desk = "") =>
  kode === "access_denied" || /denied|cancel/i.test(desk) ? "Popup Google ditutup" : "Login Google gagal. Coba lagi";
