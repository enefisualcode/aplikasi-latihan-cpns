"""Validasi bank soal. Pemakaian: python scripts/validate_bank.py [file1.json file2.json ...]
Default: data/bank_skd_5paket.json + data/bank_sisa_latihan.json"""
import json
import sys
from collections import Counter, defaultdict
from pathlib import Path

DATA = Path(__file__).resolve().parent.parent / "data"
DEFAULT = [DATA / "bank_skd_5paket.json", DATA / "bank_sisa_latihan.json", DATA / "bank_paket6.json", DATA / "bank_paket7.json", DATA / "bank_paket8.json", DATA / "bank_paket9.json", DATA / "bank_paket10.json", DATA / "bank_paket11.json", DATA / "bank_paket12.json", DATA / "bank_paket13.json", DATA / "bank_paket14.json"]
HURUF = ["A", "B", "C", "D", "E"]
BAGIAN = ["TWK", "TIU", "TKP"]
# paket 1-5: jumlah soal dan rentang nomor per bagian (SKD asli)
SPEK = {"TWK": (30, 1, 30), "TIU": (35, 31, 65), "TKP": (45, 66, 110)}
PAKET_SKD = range(1, 15)


def cek_soal(q, err):
    if not isinstance(q.get("id"), str) or not q["id"]:
        err("id kosong/bukan string")
    if q.get("bagian") not in BAGIAN:
        err(f"bagian tidak valid: {q.get('bagian')!r}")
    if not isinstance(q.get("paket"), int) or isinstance(q.get("paket"), bool) or q["paket"] < 0:
        err(f"paket tidak valid: {q.get('paket')!r}")
    if not isinstance(q.get("no"), int) or isinstance(q.get("no"), bool):
        err(f"no tidak valid: {q.get('no')!r}")
    if not isinstance(q.get("soal"), str) or not q["soal"].strip():
        err("teks soal kosong")
    opsi = q.get("opsi")
    if not isinstance(opsi, dict) or sorted(opsi) != HURUF:
        err("opsi harus tepat A-E")
    else:
        for h in HURUF:
            if not isinstance(opsi[h], str) or not opsi[h].strip():
                err(f"opsi {h} kosong")
    if q.get("kunci") not in HURUF:
        err(f"kunci tidak valid: {q.get('kunci')!r}")
    if not isinstance(q.get("pembahasan"), str) or not q["pembahasan"].strip():
        err("pembahasan kosong")
    poin = q.get("poin")
    if q.get("bagian") == "TKP":
        if not isinstance(poin, dict) or sorted(poin) != HURUF:
            err("TKP: poin harus tepat A-E")
        else:
            for h in HURUF:
                v = poin[h]
                if not isinstance(v, int) or isinstance(v, bool) or not 1 <= v <= 5:
                    err(f"TKP: poin {h} di luar 1-5: {v!r}")
    elif poin is not None:
        err("poin hanya boleh ada pada TKP")


def validate(items):
    errors = []
    if not isinstance(items, list):
        return ["Root JSON bukan array"], {}
    seen = {}
    for idx, q in enumerate(items):
        if not isinstance(q, dict):
            errors.append(f"#indeks {idx}: bukan objek")
            continue
        tag = q.get("id") or f"#indeks {idx}"
        cek_soal(q, lambda m, tag=tag: errors.append(f"{tag}: {m}"))
        if isinstance(q.get("id"), str):
            if q["id"] in seen:
                errors.append(f"{tag}: id duplikat")
            seen[q["id"]] = q
        # penanda soal pakai ulang
        ulang = q.get("dipakai_ulang") is True
        if str(q.get("id", "")).endswith("-R") != ulang:
            errors.append(f"{tag}: akhiran '-R' dan dipakai_ulang harus konsisten")

    # struktur paket
    kel = defaultdict(list)
    for q in items:
        if isinstance(q, dict):
            kel[q.get("paket")].append(q)
    for p in PAKET_SKD:
        qs = kel.get(p, [])
        if not qs:
            errors.append(f"Paket {p}: tidak ada")
            continue
        nomor_semua = sorted(q["no"] for q in qs if isinstance(q.get("no"), int))
        if nomor_semua != list(range(1, 111)):
            hilang = sorted(set(range(1, 111)) - set(nomor_semua))
            dobel = sorted(n for n, c in Counter(nomor_semua).items() if c > 1)
            errors.append(f"Paket {p}: nomor harus 1-110 tanpa loncat/dobel (hilang={hilang}, dobel={dobel}, total={len(qs)})")
        for b, (jml, lo, hi) in SPEK.items():
            sub = [q for q in qs if q.get("bagian") == b]
            if len(sub) != jml:
                errors.append(f"Paket {p} {b}: {len(sub)} soal, seharusnya {jml}")
            salah = [q["id"] for q in sub if not (isinstance(q.get("no"), int) and lo <= q["no"] <= hi)]
            if salah:
                errors.append(f"Paket {p} {b}: nomor di luar {lo}-{hi}: {salah[:5]}")
    # paket 0 = latihan tambahan: tanpa TIU
    for q in kel.get(0, []):
        if q.get("bagian") == "TIU":
            errors.append(f"{q.get('id')}: paket 0 (latihan tambahan) tidak boleh berisi TIU")
    lain = sorted(p for p in kel if p not in PAKET_SKD and p != 0)
    if lain:
        errors.append(f"Paket tak dikenal: {lain}")
    # soal dipakai ulang harus benar-benar duplikat dari soal lain
    for q in items:
        if isinstance(q, dict) and q.get("dipakai_ulang") is True:
            asli = [o for o in items if o is not q and o.get("soal") == q.get("soal") and not o.get("dipakai_ulang")]
            if not asli:
                errors.append(f"{q.get('id')}: ditandai dipakai_ulang tetapi tidak ada soal asli dengan teks sama")
    return errors, kel


def main():
    paths = [Path(a) for a in sys.argv[1:]] or DEFAULT
    items = []
    for p in paths:
        d = json.loads(p.read_text(encoding="utf-8"))
        print(f"File: {p.name} ({len(d)} soal)")
        items += d
    errors, kel = validate(items)
    print(f"\n{'Paket':<18}{'TWK':>5}{'TIU':>5}{'TKP':>5}{'Total':>7}")
    cnt = Counter((q.get("paket"), q.get("bagian")) for q in items)
    for p in sorted(kel):
        r = [cnt[(p, b)] for b in BAGIAN]
        print(f"{('Paket ' + str(p)) if p else 'Latihan tambahan':<18}{r[0]:>5}{r[1]:>5}{r[2]:>5}{sum(r):>7}")
    tot = [sum(cnt[(p, b)] for p in kel) for b in BAGIAN]
    print(f"{'Semua':<18}{tot[0]:>5}{tot[1]:>5}{tot[2]:>5}{sum(tot):>7}")
    ulang = sum(1 for q in items if q.get("dipakai_ulang"))
    print(f"Soal dipakai ulang: {ulang} -> soal unik: {len(items) - ulang}")
    if errors:
        print(f"\nGAGAL: {len(errors)} masalah")
        for e in errors[:50]:
            print(" -", e)
        sys.exit(1)
    print("\nOK: semua soal valid.")


if __name__ == "__main__":
    main()
