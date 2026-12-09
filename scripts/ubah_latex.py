"""Ubah sisa rumus LaTeX ($...$) di bank soal menjadi teks biasa (Unicode).
Pemakaian: python scripts/ubah_latex.py [--tulis] [data/bank_paket10.json ...]
Tanpa --tulis hanya menampilkan ringkasan; tanpa nama berkas memproses semua data/bank_paket*.json."""
import json, re, sys
from pathlib import Path

SUP = str.maketrans("0123456789+-n", "⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿ")
SUB = str.maketrans("0123456789", "₀₁₂₃₄₅₆₇₈₉")
SIMBOL = {r"\times": "×", r"\div": "÷", r"\approx": "≈", r"\neq": "≠", r"\ne": "≠", r"\le": "≤", r"\ge": "≥",
          r"\lt": "<", r"\gt": ">", r"\pm": "±", r"\cdot": "·", r"\%": "%"}


def grup(s, i):
    """Ambil isi {...} yang dimulai di s[i] == '{' (atau satu karakter bila tanpa kurung); kembalikan (isi, indeks berikutnya)."""
    if i < len(s) and s[i] != "{":
        return s[i], i + 1
    d = 0
    for j in range(i, len(s)):
        d += s[j] == "{"
        d -= s[j] == "}"
        if d == 0:
            return s[i + 1:j], j + 1
    return s[i + 1:], len(s)


def sederhana(t):
    return bool(re.fullmatch(r"[\w.,%\u0336]+(?:[²³⁰-⁹ⁿ₀-₉]*)", t.strip()))


def coret(t):
    return "".join(c + "̶" if not c.isspace() else c for c in t)


def konversi(m):
    s = m
    s = re.sub(r"\\begin\{aligned\}|\\end\{aligned\}", "", s)
    s = s.replace("\\\\", "\n").replace("&", "")
    s = re.sub(r"\\(?:left|right)", "", s)
    s = re.sub(r"\\(?:mathrm|text|operatorname)\s*(?=\{)", "", s)
    # perintah dengan argumen, dari dalam ke luar
    for _ in range(10):
        n = 0
        for nama in ("frac", "sqrt", "cancel"):
            while True:
                k = s.find("\\" + nama)
                if k < 0:
                    break
                n += 1
                i = k + len(nama) + 1
                while i < len(s) and s[i] == " ":
                    i += 1
                if nama == "frac":
                    a, i = grup(s, i)
                    while i < len(s) and s[i] == " ":
                        i += 1
                    b, i = grup(s, i)
                    a, b = konversi(a), konversi(b)
                    pra = " " if k and s[k - 1].isdigit() else ""
                    teks = pra + (a if sederhana(a) else f"({a})") + "/" + (b if sederhana(b) else f"({b})")
                elif nama == "sqrt":
                    a, i = grup(s, i)
                    a = konversi(a)
                    teks = "√" + (a if sederhana(a) else f"({a})")
                else:
                    a, i = grup(s, i)
                    teks = coret(konversi(a))
                s = s[:k] + teks + s[i:]
        if not n:
            break
    for k, v in SIMBOL.items():
        s = re.sub(re.escape(k) + r"(?![A-Za-z])", v, s)
    s = re.sub(r"\\[ ,:;!]", lambda x: " " if x.group(0) != "\\!" else "", s)
    s = re.sub(r"\^\{([^{}]*)\}", lambda x: x.group(1).translate(SUP) if re.fullmatch(r"[0-9+\-n]+", x.group(1)) else f"^({x.group(1)})", s)
    s = re.sub(r"\^([0-9n])", lambda x: x.group(1).translate(SUP), s)
    s = re.sub(r"_\{([^{}]*)\}", lambda x: x.group(1).translate(SUB) if x.group(1).isdigit() else "_" + x.group(1), s)
    s = re.sub(r"_([0-9])", lambda x: x.group(1).translate(SUB), s)
    s = re.sub(r"\{([^{}]*)\}", r"\1", s)
    s = re.sub(r"[ \t]*([×÷≈≠≤≥])[ \t]*", r" \1 ", s)
    s = re.sub(r"[ \t]+", " ", s)
    return "\n".join(b.strip() for b in s.split("\n")).strip()


def ubah(t):
    return re.sub(r"\$([^$]+)\$", lambda m: konversi(m.group(1)), t)


def proses(berkas, tulis):
    p = Path(berkas)
    mentah = p.read_bytes().decode("utf-8")
    crlf = "\r\n" in mentah
    indent = len(re.search(r"\n( +)\S", mentah).group(1))
    items = json.loads(mentah)
    jml = 0
    for q in items:
        for k in ("soal", "pembahasan"):
            if k in q and "$" in q[k]:
                q[k] = ubah(q[k]); jml += 1
        for h, v in q.get("opsi", {}).items():
            if "$" in v:
                q["opsi"][h] = ubah(v); jml += 1
    def teks(q):
        return [q.get("soal", ""), q.get("pembahasan", ""), *q.get("opsi", {}).values()]
    sisa = [q["id"] for q in items if any(re.search(r"\\[a-zA-Z]|\$", t) for t in teks(q))]
    print(f"{berkas}: {jml} bidang diubah; sisa LaTeX di {sisa or '-'}")
    if tulis:
        out = json.dumps(items, ensure_ascii=False, indent=indent)
        if mentah.endswith("\n"):
            out += "\n"
        if crlf:
            out = out.replace("\n", "\r\n")
        p.write_bytes(out.encode("utf-8"))


if __name__ == "__main__":
    a = sys.argv[1:]
    tulis = "--tulis" in a
    files = [x for x in a if x != "--tulis"] or sorted(map(str, Path("data").glob("bank_paket*.json")))
    for f in files:
        proses(f, tulis)
