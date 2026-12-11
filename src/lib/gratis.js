// Jatah soal gratis untuk tamu, dihitung kumulatif per perangkat (soal berbeda yang sudah dijawab).
import { store } from "../../js/storage.js";
export const BATAS_GRATIS = 5;
export const bacaGratis = () => store.get("gratis", []);
export function catatGratis(id) {
  const d = bacaGratis();
  if (d.includes(id)) return d;
  const n = [...d, id];
  store.set("gratis", n);
  return n;
}
