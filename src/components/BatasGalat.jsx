import { Component } from "react";

const KUNCI_RELOAD = "reload-chunk";

// Galat saat memuat potongan JS (mis. nama file berubah setelah deploy baru, atau koneksi putus).
const galatChunk = (e) => /dynamically imported module|Importing a module script failed|error loading dynamically imported|Failed to fetch|ChunkLoadError/i.test(`${e?.name} ${e?.message}`);

// Menangkap galat render halaman agar seluruh aplikasi tidak hilang (layar kosong).
export default class BatasGalat extends Component {
  state = { galat: null };

  static getDerivedStateFromError(galat) { return { galat }; }

  componentDidCatch(galat) {
    // Galat chunk: muat ulang sekali saja agar mendapat file versi terbaru; sesi kuis sudah tersimpan di storage.
    if (galatChunk(galat) && navigator.onLine && !sessionStorage.getItem(KUNCI_RELOAD)) {
      sessionStorage.setItem(KUNCI_RELOAD, "1");
      location.reload();
    }
  }

  componentDidMount() {
    // Halaman berhasil tampil: izinkan reload otomatis lagi untuk deploy berikutnya.
    setTimeout(() => sessionStorage.removeItem(KUNCI_RELOAD), 10000);
  }

  render() {
    if (!this.state.galat) return this.props.children;
    const chunk = galatChunk(this.state.galat);
    return (
      <div className="card fail">
        <p>{chunk ? "Halaman gagal dimuat. Periksa koneksi internet lalu muat ulang." : "Terjadi kesalahan saat menampilkan halaman."}</p>
        <p className="muted">Jawaban kuis yang sedang dikerjakan tetap tersimpan.</p>
        <div className="row"><button className="pri" onClick={() => location.reload()}>Muat ulang</button></div>
      </div>
    );
  }
}
