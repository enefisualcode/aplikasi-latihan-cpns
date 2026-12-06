"""Hapus sisa watermark/header OCR dari bank soal.
  python scripts/bersihkan_ocr.py            -> dry-run: hanya tampilkan perubahan
  python scripts/bersihkan_ocr.py --apply    -> tulis ke file (cadangan asli di data/arsip/)
Dua jenis sisa yang dikenali:
  1) pecahan logo : "( 8 f 3 N kh", "( : d : N kh", "( Pb d : A TN"  (4 token pendek + kh/hk/TN)
  2) header       : "... AGIAN 3 :", "AGIAN 4 RSI CAT e"  (BAGIAN n / VERSI CAT)
"""
import json
import re
import shutil
import sys
from pathlib import Path

DATA = Path(__file__).resolve().parent.parent / "data"
FILES = ["bank_skd_5paket.json", "bank_sisa_latihan.json"]
TOK = r"[^\s\w]|\w{1,2}"  # token pendek: simbol atau 1-2 huruf/angka
POLA = re.compile(
    rf"(?:\(\s*)?(?:{TOK})\s+(?:{TOK})\s+(?:{TOK})\s+[A-Za-z]{{1,2}}\s+(?:TN|kh|hk)\b"
    r"(?:\s+AGIAN\s*\d+(?:\s+e)?(?:\s+RSI\s+CAT)?(?:\s+[:e])?(?:\s*:)?)?"
)


def bersih(t):
    """Hapus HANYA fragmen yang cocok pola (beserta spasi di sekelilingnya). Teks lain tidak disentuh."""
    def ganti(m):
        ada_kiri = bool(t[: m.start()].strip())
        ada_kanan = bool(t[m.end():].strip())
        return " " if ada_kiri and ada_kanan else ""
    return re.sub(r"[ 	]*" + POLA.pattern + r"[ 	]*", ganti, t)


def main():
    apply = "--apply" in sys.argv
    total = 0
    hasil = {}
    for nama in FILES:
        path = DATA / nama
        items = json.loads(path.read_text(encoding="utf-8"))
        for q in items:
            medan = [("soal", q, "soal"), ("pembahasan", q, "pembahasan")] + [(f"opsi{k}", q["opsi"], k) for k in q["opsi"]]
            for label, wadah, kunci in medan:
                lama = wadah[kunci]
                baru = bersih(lama)
                if baru != lama:
                    total += 1
                    wadah[kunci] = baru
                    hapus = [m.group(0) for m in POLA.finditer(lama)]
                    ringkas = baru if len(baru) <= 90 else f"{baru[:45]}…{baru[-40:]}"
                    print(f"{q['id']:<11}{label:<11} dihapus: {hapus}\n{'':22}hasil : {ringkas!r}")
        hasil[nama] = items
    print(f"\n{total} bidang akan diubah." if not apply else f"\n{total} bidang diubah.")
    if apply:
        arsip = DATA / "arsip"
        arsip.mkdir(exist_ok=True)
        for nama, items in hasil.items():
            cad = arsip / (nama.replace(".json", "") + ".sebelum_bersih_ocr.json")
            if not cad.exists():
                shutil.copy2(DATA / nama, cad)
            (DATA / nama).write_text(json.dumps(items, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print("Ditulis. Cadangan asli ada di data/arsip/.")
    else:
        print("Dry-run: tidak ada file yang diubah. Tambahkan --apply untuk menerapkan.")


if __name__ == "__main__":
    main()
