"""Koreksi kunci jawaban, pembahasan, dan teks OCR bank soal yang terbukti salah.
  python scripts/koreksi_kunci.py            -> dry-run: tampilkan setiap perubahan
  python scripts/koreksi_kunci.py --apply    -> tulis ke data/ (cadangan di data/arsip/*.sebelum_koreksi.json)

Setiap koreksi diperiksa ulang secara logika/fakta dan dicatat alasannya di KOREKSI.
Soal "dipakai ulang" (id berakhiran -R) ikut diubah agar tetap identik dengan aslinya.
"""
import json
import shutil
import sys
from pathlib import Path

DATA = Path(__file__).resolve().parent.parent / "data"
FILES = ["bank_skd_5paket.json", "bank_sisa_latihan.json"]

# id -> perubahan. Kunci yang dipakai: kunci, pembahasan, soal, opsi (dict huruf -> teks)
KOREKSI = {
    # --- TIU: kunci salah ---
    "P05-055": {  # "Sebagian mahasiswa ... museum" -> sebagian mahasiswa tidak boleh memotret; B menyebut "semua"
        "kunci": "A"},
    "P10-053": {  # "Hanya jika P maka Q" = Q -> P; kontraposisinya D. A membalik arah pernyataan
        "kunci": "D",
        "pembahasan": "\"Hanya jika berbakat dan bekerja keras, pembalap dapat sukses\" berarti sukses mensyaratkan bakat dan kerja keras. Kontraposisinya: jika pembalap tidak berbakat atau tidak bekerja keras, ia tidak akan sukses sebagai pembalap profesional. Pilihan A membalik arah pernyataan sehingga tidak dapat disimpulkan."},
    "P06-053": {  # A dan C sama-sama bagian B; B bisa punya anggota di luar A -> tidak ada kesimpulan pasti
        "kunci": "E",
        "pembahasan": "Premis hanya menyatakan bahwa anggota A dan anggota C termasuk anggota B. B bisa memiliki anggota di luar A maupun C, dan hubungan antara A dan C tidak diketahui. Jadi tidak ada kesimpulan yang pasti benar."},
    "P03-053": {  # semua OB adalah karyawan, semua karyawan hadir -> semua OB hadir (D)
        "kunci": "D",
        "pembahasan": "Semua office boy adalah karyawan, dan semua karyawan harus hadir dalam rapat rutin. Maka, semua office boy hadir dalam rapat rutin."},
    "P06-033": {  # pembahasan tertukar dengan soal lain (suar/mercu/menara)
        "pembahasan": "NEGASI — penyangkalan atau pengingkaran. Lawan katanya konfirmasi (penegasan, pembenaran).\nPosisi — kedudukan\nSanggup — mampu\nSangkalan — bantahan (sepadan dengan negasi)\nPositif — pasti, nyata"},
    # --- TWK: kunci salah ---
    "P05-013": {  # MA menguji peraturan di bawah UU (PP, Keppres, Kepmen, Perda); UU diuji oleh MK
        "kunci": "A",
        "pembahasan": "Mahkamah Agung berwenang menguji peraturan perundang-undangan di bawah undang-undang terhadap undang-undang, misalnya Peraturan Pemerintah, Keputusan Presiden, Keputusan Menteri, dan Keputusan Daerah. Pengujian undang-undang terhadap UUD 1945 adalah wewenang Mahkamah Konstitusi, bukan Mahkamah Agung."},
    "P03-017": {  # pembahasan sendiri menyebut "pengakuan kolektif"
        "kunci": "C"},
    "P09-005": {  # pembahasan sendiri menyebut Staatsfundamentalnorm
        "kunci": "C"},
    "P09-018": {  # Dekrit 5 Juli 1959: kembali ke UUD 1945, UUDS 1950 tidak berlaku
        "kunci": "A"},
    "P10-009": {  # MK memutus sengketa kewenangan lembaga yang kewenangannya DIBERI UUD; hasil pemilu adalah wewenang MK
        "kunci": "C",
        "opsi": {"B": "memutuskan pembubaran partai politik"}},
    "P05-001": {  # reformatif memang ciri Pancasila; yang bukan ciri: statis dan kaku
        "kunci": "E"},
    "P05-007": {  # Pasal 37 ayat 5 = bentuk NKRI tidak dapat diubah; soal dan pembahasan sebelumnya keliru
        "soal": "Pasal yang secara tegas melarang dilakukannya perubahan terhadap bentuk Negara Kesatuan Republik Indonesia dalam UUD 1945 adalah ....",
        "pembahasan": "Pasal 37 ayat 5 UUD 1945 menegaskan bahwa khusus mengenai bentuk Negara Kesatuan Republik Indonesia tidak dapat dilakukan perubahan."},
    "P05-016": {  # pembahasan tertukar dengan soal hak DPRD
        "pembahasan": "Perjanjian antara dua negara atau lebih yang menyangkut bidang ekonomi dan politik disebut treaty (traktat)."},
    "P08-010": {  # Pasal 22D ayat 3 = DPD; opsi E tertulis DPRD, dan DPD tidak ada di pilihan
        "kunci": "E",
        "opsi": {"E": "Dewan Perwakilan Daerah"},
        "pembahasan": "Pasal 22D ayat 3 UUD 1945: Dewan Perwakilan Daerah dapat melakukan pengawasan atas pelaksanaan undang-undang mengenai otonomi daerah, pembentukan, pemekaran, dan penggabungan daerah, hubungan pusat dan daerah, pengelolaan sumber daya alam dan sumber daya ekonomi lainnya, pelaksanaan APBN, pajak, pendidikan, dan agama."},
    # --- teks rusak akibat OCR ---
    "P05-028": {"ganti": [("soal", "sampai 50”.", "sampai 50%."), ("soal", "berkurang 504.", "berkurang 50%."), ("opsi:B", "sekitar 5045.", "sekitar 50%.")]},
    "P04-012": {"opsi": {"E": "Pengadilan Militer Pertempuran"}},
    "P08-023": {"opsi": {"D": "2008"}},
    "P02-009": {"opsi": {"C": "31 ayat 3"}},
    "P10-002": {"opsi": {"A": "1"}},
    "P07-007": {"opsi": {"A": "5 ayat 1", "E": "6 ayat 2"}},
    "P08-012": {"opsi": {"A": "1 ayat 1"}},
    "P10-007": {"opsi": {"A": "1 ayat 2", "B": "1 ayat 3", "C": "14 ayat 1"}},
    "P08-008": {"ganti": [("soal", "JVUDS", "UUDS")]},
    "P07-010": {"ganti": [("soal", "UVUD", "UUD")]},
    "P06-009": {"ganti": [("soal", "JUD 1945", "UUD 1945"), ("soal", "tesebut", "tersebut")]},
    "P02-027": {"ganti": [("soal", "20”s", "20%"), ("opsi:A", "2096", "20%"), ("opsi:B", "pendidikan 20 baru", "pendidikan 20% baru"), ("opsi:C", "2076", "20%")]},
}


def terapkan(q, k, tulis):
    log = []
    for f in ("kunci", "pembahasan", "soal"):
        if f in k and q[f] != k[f]:
            log.append(f"{f}: {str(q[f])[:70]!r} -> {str(k[f])[:70]!r}")
            if tulis:
                q[f] = k[f]
    for h, t in k.get("opsi", {}).items():
        if q["opsi"][h] != t:
            log.append(f"opsi {h}: {q['opsi'][h][:70]!r} -> {t[:70]!r}")
            if tulis:
                q["opsi"][h] = t
    for tempat, lama, baru in k.get("ganti", []):
        wadah, kunci = (q, "soal") if tempat == "soal" else (q["opsi"], tempat.split(":")[1])
        if lama not in wadah[kunci]:
            raise SystemExit(f"{q['id']}: teks {lama!r} tidak ditemukan di {tempat}")
        log.append(f"{tempat}: {lama!r} -> {baru!r}")
        if tulis:
            wadah[kunci] = wadah[kunci].replace(lama, baru)
    return log


def main():
    apply = "--apply" in sys.argv
    bank = {n: json.loads((DATA / n).read_text(encoding="utf-8")) for n in FILES}
    semua = {q["id"]: q for items in bank.values() for q in items}
    total = 0
    for id_, k in KOREKSI.items():
        sasaran = [i for i in (id_, id_ + "-R") if i in semua]
        if id_ not in semua:
            raise SystemExit(f"id tidak ada: {id_}")
        for i in sasaran:
            log = terapkan(semua[i], k, apply)
            total += bool(log)
            for baris in log:
                print(f"{i:<10}{baris}")
    print(f"\n{total} soal diubah." + ("" if apply else " (dry-run)"))
    if apply:
        arsip = DATA / "arsip"
        arsip.mkdir(exist_ok=True)
        for n, items in bank.items():
            cad = arsip / n.replace(".json", ".sebelum_koreksi.json")
            if not cad.exists():
                shutil.copy2(DATA / n, cad)
            (DATA / n).write_text(json.dumps(items, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print("Ditulis. Cadangan asli ada di data/arsip/.")


if __name__ == "__main__":
    main()
