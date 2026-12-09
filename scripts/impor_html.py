"""Impor paket tryout dari HTML (Soal/Jawaban/Pembahasan) ke JSON bank soal.
Pemakaian: python scripts/impor_html.py <file.html> <nomor_paket> <keluaran.json> [folder_gambar]
Gambar diunduh ke folder_gambar (default public/soal-img) dan dirujuk dengan path lokal."""
import hashlib, html as H, json, re, sys, urllib.request
from pathlib import Path

HURUF = "ABCDE"


def bersih(t):
    return H.unescape(re.sub(r"<[^>]+>", "", t)).replace("\xa0", " ").strip()


def unduh(url, folder):
    nama = Path(url.split("?")[0]).name.lower()
    tujuan = folder / nama
    if not tujuan.exists():
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        tujuan.write_bytes(urllib.request.urlopen(req, timeout=30).read())
    return "/soal-img/" + nama


def poin_tkp(pem):
    """Baca skor per opsi dari pembahasan: skor dikaitkan ke huruf opsi terakhir yang disebut sebelumnya."""
    teks = pem.split("SKOR JAWABAN:")[-1]
    hasil, terakhir = {}, None
    for m in re.finditer(r"(?:[Pp]ilihan|[Oo]psi)\s+([A-E])(?![A-Za-z])|(?<![A-Za-z])([A-E])(?= mendapat| bernilai)|(?:skor|bernilai)\s*(\d)|yang terendah", teks):
        if m.group(1) or m.group(2):
            terakhir = m.group(1) or m.group(2)
        elif terakhir and terakhir not in hasil:
            hasil[terakhir] = int(m.group(3)) if m.group(3) else 1
    return hasil if sorted(hasil) == list(HURUF) else None


def poin_dari_urutan(pem):
    """Cadangan bila skor tidak tertulis: pembahasan menyebut opsi dari terbaik ke terburuk -> 5,4,3,2,1."""
    teks = pem.split("SKOR JAWABAN:")[-1]
    urut = []
    for m in re.finditer(r"(?:[Pp]ilihan |[Oo]psi |(?<=[ ,.]))([A-E])(?=\s+(?:[a-z]|juga|baru)|\s*$)", teks):
        if m.group(1) not in urut:
            urut.append(m.group(1))
    return {h: 5 - i for i, h in enumerate(urut)} if sorted(urut) == list(HURUF) else None


def main(src, paket, out, folder="public/soal-img"):
    folder = Path(folder)
    folder.mkdir(parents=True, exist_ok=True)
    h = Path(src).read_text(encoding="utf-8")
    items, gagal, tebakan = [], [], []
    for b in re.split(r'(?=<div class="q" id="s\d+">)', h)[1:]:
        no = int(re.search(r'id="s(\d+)"', b).group(1))
        bagian = "TWK" if no <= 30 else "TIU" if no <= 65 else "TKP"
        stem = bersih(re.search(r'<div class="stem">(.*?)</div>', b, re.S).group(1))
        opsi, gopsi = {}, {}
        for m in re.finditer(r'<div class="opt[^"]*"><b>([A-E])</b><span[^>]*>(.*?)</span></div>', b, re.S):
            opsi[m.group(1)] = bersih(m.group(2))
        oi = re.search(r'<div class="opts-img">(.*?)</div>\s*<div class="res">', b, re.S)
        if oi:
            for m in re.finditer(r'<b>([A-E])</b><br><img src="([^"]+)"', oi.group(1)):
                gopsi[m.group(1)] = unduh(m.group(2), folder)
                opsi.setdefault(m.group(1), "(lihat gambar)")
        kunci = re.search(r"Kunci(?: jawaban)?: <b>([A-E])</b>", b).group(1)
        pem_html = re.search(r'<div class="pem">(.*?)</div>', b, re.S).group(1)
        pem = bersih(pem_html)
        sisa = b[b.find('<div class="pem">'):]
        gpem = [unduh(u, folder) for u in re.findall(r'<img src="([^"]+)"', sisa)]
        pre = b[: b.find('<div class="res">')]
        pre = re.sub(r'<div class="opts-img">.*', "", pre, flags=re.S)
        gsoal = [unduh(u, folder) for u in re.findall(r'<img src="([^"]+)"', pre)]
        q = {"id": f"S{paket:02d}-{no:03d}", "paket": paket, "no": no, "bagian": bagian,
             "soal": stem, "opsi": opsi, "kunci": kunci, "pembahasan": pem}
        if bagian == "TKP":
            p = poin_tkp(pem)
            if p is None:
                p = poin_dari_urutan(pem)
                if p and p[kunci] == 5:
                    tebakan.append(no)
                else:
                    p = None
            if p is None:
                gagal.append(no)
            else:
                q["poin"] = p
        if gsoal: q["gambar"] = gsoal
        if gopsi: q["gambar_opsi"] = gopsi
        if gpem: q["gambar_pembahasan"] = gpem
        items.append(q)
    Path(out).write_text(json.dumps(items, ensure_ascii=False, indent=1), encoding="utf-8")
    print(len(items), "soal; TKP poin gagal:", gagal, "; poin disimpulkan dari urutan:", tebakan, "; pembahasan kosong:", [q["no"] for q in items if not q["pembahasan"]])


if __name__ == "__main__":
    main(*sys.argv[1:2], int(sys.argv[2]), *sys.argv[3:])
