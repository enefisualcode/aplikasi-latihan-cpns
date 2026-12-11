import { BATAS_GRATIS } from "../lib/gratis.js";

export default function GuestBanner({ nomor, onLogin }) {
  return (
    <div className="gbanner" role="note">
      <span>Soal {nomor} dari {BATAS_GRATIS} gratis · Log in untuk menyimpan progres belajarmu</span>
      <button className="pri pill" onClick={onLogin}>Log in</button>
    </div>
  );
}
