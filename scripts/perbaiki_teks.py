"""Perbaiki teks bank soal yang rusak akibat ekstraksi PDF/OCR.
  python scripts/perbaiki_teks.py            -> dry-run: ringkasan + contoh perubahan
  python scripts/perbaiki_teks.py --apply    -> tulis ke data/ (cadangan asli di data/arsip/*.sebelum_perbaiki_teks.json)

Yang diperbaiki:
  1) kata menempel ("YangMahaEsa", "Sayajarangmemintatolong") -> daftar eksplisit GLUE
  2) hyphenation OCR ("kemung- kinan" -> "kemungkinan", "tahap- tahap" -> "tahap-tahap")
  3) tanda hubung/dash nyasar di tengah kalimat ("Memotivasi dan — memantau")
  4) sisa header halaman ("TES INTELEGENSIA UMUM") dan sisa tabel skor ("Lo 8 | 3 |") di pembahasan
  5) tanda baca menempel ("diperlukan,namun") dan spasi ganda
  6) soal TIU sinonim/antonim/analogi: simbol "=" / "≠" dipulihkan
  7) stem terpotong (TWK/TKP) diberi "...." di akhir
  8) teks bacaan yang nyasar ke opsi E dipindah ke soal turunannya
Soal yang tergantung tabel/gambar yang hilang tidak bisa dipulihkan: dilaporkan di akhir.
"""
import json
import re
import shutil
import sys
from pathlib import Path

DATA = Path(__file__).resolve().parent.parent / "data"
FILES = ["bank_skd_5paket.json", "bank_sisa_latihan.json"]

GLUE = {
    "teksyangtermuatdalamkonstitusi": "teks yang termuat dalam konstitusi", "yangdilakukan": "yang dilakukan",
    "YangMahaEsa,silapertama": "Yang Maha Esa, sila pertama", "YangMahaEsa": "Yang Maha Esa", "silapertama": "sila pertama",
    "tahapanyangharusdilakukan": "tahapan yang harus dilakukan", "Armansukajeruk": "Arman suka jeruk",
    "Azmansukapepaya": "Azman suka pepaya", "saatmembutuhkan": "saat membutuhkan", "laindengan": "lain dengan",
    "pengamatdan": "pengamat dan", "Andaselalu": "Anda selalu", "besarpelanggan": "besar pelanggan",
    "terjadikarenasebagian": "terjadi karena sebagian", "Chinadirasakanpara": "China dirasakan para",
    "KebenarandanRekonsiliasi": "Kebenaran dan Rekonsiliasi", "Nilaireligius": "Nilai religius",
    "yangbersumber": "yang bersumber", "Doktortidak": "Doktor tidak",
    "Tujuansoaliniadalahuntukmengetahui": "Tujuan soal ini adalah untuk mengetahui",
    "JikaAndamemilikiuangsebesarRp": "Jika Anda memiliki uang sebesar Rp",
    "Bentuknegaradibagi": "Bentuk negara dibagi", "menjaditujuh": "menjadi tujuh",
    "Pancasilaberdasarkankepentingan": "Pancasila berdasarkan kepentingan", "pertemuanitu": "pertemuan itu",
    "beberapadokterbergabung": "beberapa dokter bergabung", "Sudahjelas": "Sudah jelas",
    "Semuaorangyangpernah": "Semua orang yang pernah", "bekerjadengan": "bekerja dengan", "Seorangkawan": "Seorang kawan",
    "berusahasebaik": "berusaha sebaik", "Sayadikenal": "Saya dikenal",
    "jugapeduliterhadapkesejahteraan": "juga peduli terhadap kesejahteraan",
    "MahkamahKonstitusimerupakansalah": "Mahkamah Konstitusi merupakan salah", "yangteratur": "yang teratur",
    "perdanamenteri": "perdana menteri", "Semuadoktor": "Semua doktor", "Perhatikankalimatyangtidak": "Perhatikan kalimat yang tidak",
    "Terkadangdibutuhkan": "Terkadang dibutuhkan", "Melihatkondisi": "Melihat kondisi", "Membuatacara": "Membuat acara",
    "berpengalamandan": "berpengalaman dan", "Sayajarangmemintatolong": "Saya jarang meminta tolong",
    "Jikamemperoleh": "Jika memperoleh", "PerpresKebijakan": "Perpres Kebijakan", "upayapencegahan": "upaya pencegahan",
    "antaralain": "antara lain", "rentanterserang": "rentan terserang", "MenurutSugiyarto": "Menurut Sugiyarto",
    "MashudimengutippendapatSugiyarto": "Mashudi mengutip pendapat Sugiyarto", "Duakecamatan": "Dua kecamatan",
    "sopirkendaraan": "sopir kendaraan", "Jikamenemuikatasementara": "Jika menemui kata sementara",
    "Biasadiberi": "Biasa diberi", "Terkadangperlujikadalam": "Terkadang perlu jika dalam",
    "BagaimanasikapAnda": "Bagaimana sikap Anda", "LimaBandungdidirikan": "Lima Bandung didirikan",
    "Nilaiinstrumentalpancasilamerupakan": "Nilai instrumental Pancasila merupakan", "mengemukakanbahwa": "mengemukakan bahwa",
    "lainmerupakan": "lain merupakan", "PengamalanPancasila": "Pengamalan Pancasila", "ritualdalam": "ritual dalam",
    "mengaturhukum": "mengatur hukum", "Menurutpernyataandalampembukaan": "Menurut pernyataan dalam pembukaan",
    "kehidupankebangsaan": "kehidupan kebangsaan", "selamanegara": "selama negara", "internetantarplanet": "internet antarplanet",
    "yangterkandung": "yang terkandung", "Kalimattopik": "Kalimat topik",
    "PemerintahIndonesiadikembalikan": "Pemerintah Indonesia dikembalikan", "negarajustru": "negara justru",
    "yaitupermohonan": "yaitu permohonan", "Bidangekonomi": "Bidang ekonomi", "keselarasandalam": "keselarasan dalam",
    "hubunganbaikantara": "hubungan baik antara", "negaratidakmemihakkepadasuatu": "negara tidak memihak kepada suatu",
    "Negaratidakmemihakkepadasuatu": "Negara tidak memihak kepada suatu", "danakhirnyadisahkan": "dan akhirnya disahkan",
    "sayaterima": "saya terima", "Memintaizinpimpinan": "Meminta izin pimpinan", "menerimahukuman": "menerima hukuman",
    "Bagaimanasikap": "Bagaimana sikap", "Memintaatasan": "Meminta atasan", "agartugastersebut": "agar tugas tersebut",
    "atasandengan": "atasan dengan", "bersabardan": "bersabar dan",
    "ApakahtemanAndaseringmengatakan": "Apakah teman Anda sering mengatakan", "seorangatasan": "seorang atasan",
    "Jikasayadiperintah": "Jika saya diperintah", "Jikaadaseorangklienyangberdasarkan": "Jika ada seorang klien yang berdasarkan",
    "lainmembantu": "lain membantu", "Seberapasering": "Seberapa sering", "selamatidak": "selama tidak",
    "mugkinbisamengajar": "mungkin bisa mengajar", "Interaksimasyarakatnya": "Interaksi masyarakatnya",
    "Berusahamembereskan": "Berusaha membereskan", "Bertanggungjawabdanmenelusuri": "Bertanggung jawab dan menelusuri",
    "kepribadianbangsayangtercermin": "kepribadian bangsa yang tercermin",
    "Pancasilatermaktubdalampembukaan": "Pancasila termaktub dalam pembukaan", "sisanyadipenuhi": "sisanya dipenuhi",
    "Wahanaantariksa": "Wahana antariksa", "jugaakanterjadiditempatpermukiman": "juga akan terjadi di tempat permukiman",
    "mendorongpertumbuhanekonomi": "mendorong pertumbuhan ekonomi", "Merekamemangsudahditakdirkan": "Mereka memang sudah ditakdirkan",
    "Sayapunjangansampaimelakukan": "Saya pun jangan sampai melakukan", "tanggungjawab": "tanggung jawab",
    "bertanggungjawab": "bertanggung jawab", "Bertanggungjawab": "Bertanggung jawab",
    "TillbnuHajaradalahpemberontakan": "Ibnu Hajar adalah pemberontakan", "saranauntuk": "sarana untuk",
    "terbentukya": "terbentuknya", "kerjaterdekat": "kerja terdekat", "dasarfilsafat": "dasar filsafat",
    "Berterimakasih": "Berterima kasih", "negaramegara": "negara-negara", "3dan 4": "3, dan 4",
}
# hyphen: gabungan yang tetap memakai tanda hubung
HYPHEN_TETAP = {"perundang-undangan", "ASEAN-China", "Indonesia-Belanda", "Hindu-Buddha", "terus-menerus"}
HYPHEN_GABUNG = {"kesalah- pahaman": "kesalahpahaman", "bertanggung- jawab": "bertanggung jawab"}

# soal TIU analogi/sinonim yang rusak: id -> stem benar (diperiksa terhadap kunci jawaban)
ANALOGI = {
    "P02-037": "CHIKUNGUNYA : NYAMUK = PES : ....", "P02-036": "SENGAT : LEBAH = .... : GAJAH",
    "P01-037": "KUMAN : STERIL = ISTRI : ....", "P06-035": "BERTELUR : UNGGAS = BERANAK : ....",
    "P03-035": "BODOH : ILMU = PENGANGGURAN : ....", "P09-037": "PENGACARA : JAKSA : HUKUM = .... : .... : ....",
    "P10-035": "TELESKOP : BINTANG = MIKROSKOP : ....", "P05-036": "BUNGLON : MIMIKRI = .... : AUTOTOMI",
    "P10-036": "ROKOK : ASBAK = AIR : ....", "P06-036": "KERAS : .... = .... : SUTRA",
    "P09-036": "STRATOSFER : TROPOSFER = CRUST : ....", "P07-036": "KABIN : .... = GELADAK : ....",
    "P07-037": "AYAM : UNGGAS = .... : MAMALIA", "P08-037": "Dangdut : .... = Drama : ....",
    "P04-037": "PAILIT : BANGKRUT = SYAK : ....", "P01-035": "TANGAN : TUBUH = DAHAN : ....",
    "P08-036": "LIMA : .... = .... : AUSTRALIA", "P05-037": "BUKU : NOVEL : DETEKTIF = .... : .... : ....",
    "P03-037": "ANGIN : KIPAS = .... : DINAMO", "P04-036": "SEHAT : SAKIT = OTENTIK : ....",
    "P10-037": "MOTOR : RODA = RUMAH : ....", "P07-035": "KECEPATAN : KM/JAM = CAHAYA : ....",
    "P02-035": "PESAWAT TERBANG : HANGGAR = MOBIL : ....", "P09-035": "FERDINAND MARCOS : CORY AQUINO = GUS DUR : ....",
    "P08-035": "MARS : JUPITER = ARES : ....", "P05-035": "SUNGAI : NIL = GUNUNG : ....",
    "P01-036": "GENTENG : RUMAH = BENANG : ....", "P03-036": "PISAU : JURU MASAK = TIMBANGAN : ....",
    "P04-035": "ARKEOLOGI : PURBAKALA = METEOROLOGI : ....",
}
OPSI_ANALOGI = {  # opsi yang pemisahnya rusak
    "P05-037": {"A": "Lagu : Jazz : Musik", "B": "Air : Dingin : Es", "C": "Buah : Stroberi : Asa", "D": "Kepala : Mata : Hidung"},
}
PROGRAM_ANGGARAN = "adalah:" + chr(10) + chr(10).join("• " + x for x in ["Persiapan badai: $2,5 juta", "Perbaikan pelabuhan: $1 juta", "Program musik sekolah: $0,5 juta", "Renovasi gedung senat: $1,5 juta", "Program subsidi pertanian: $2 juta", "Radio nasional: $0,5 juta", "Program pinjaman usaha kecil: $3 juta", "Bandara internasional: $4 juta"])
OPSI_FIX = {  # opsi yang kemasukan teks soal berikutnya
    "P07-040": {"E": "Getafe"}, "P03-040": {"E": "Bola"}, "P05-004": {"E": "20 Maret 1988"},
    "P08-040": {"E": "Roman Abramovich"}, "P03-032": {"C": "Plasenta"}, "P03-099": {"E": "Melaporkan kasir pada atasan/pemilik supermarket."},
}
SINONIM_FIX = {"SINKRONS": "SINKRON"}


def hyphen(t, vocab):
    def f(m):
        a, b = m.group(1), m.group(2)
        k = f"{a}- {b}"
        if k in HYPHEN_GABUNG:
            return HYPHEN_GABUNG[k]
        if b.lower().startswith(a.lower()) or a.lower() == b.lower():
            return f"{a}-{b}"  # kata ulang: tahap-tahap, masing-masing, ormas-ormasnya
        if a[0].isupper() or a.isupper():
            return f"{a}-{b}"  # nama diri: Indonesia-Belanda
        if a + "-" + b in HYPHEN_TETAP or (a + b).lower() in vocab:
            return a + b if (a + b).lower() in vocab else f"{a}-{b}"
        if len(a) <= 6 and a.lower() in ("ber", "memper", "meng", "me", "di", "ter", "se", "pe", "per", "sewaktu", "gara", "laki", "besok"):
            return f"{a}-{b}" if a.lower() in ("sewaktu", "gara", "laki", "besok") else a + b
        return f"{a}-{b}"
    return re.sub(r"(?<![\w-])([A-Za-z]+)- ([A-Za-z]+)", f, t)


def bersih(t, jenis, bagian, vocab, analog=False):
    for k in sorted(GLUE, key=len, reverse=True):
        if k in t:
            t = t.replace(k, GLUE[k])
    t = re.sub(r"\s*TES (?:INTELEGENSIA UMUM|KARAKTERISTIK PRIBADI|WAWASAN KEBANGSAAN)\s*$", "", t)
    if jenis == "pemb":
        i = t.find("|")
        if i >= 0:
            m = re.search(r"[.!?)\"”]\s+[^.!?]{0,16}$", t[:i])
            t = t[: m.start() + 1] if m else t[:i].rstrip()
        if bagian == "TIU":
            t = re.sub(r"\s[-—–]{1,2}\s", " — ", t)
            pola = r"(?<=[a-z0-9)\.:,;])\s+(?=[A-Z][\w/]*(?: [a-z]\w*){0,2} — )"
            if len(re.findall(pola, t)) >= 1:
                t = re.sub(pola, "\\n", t)
    t = hyphen(t, vocab)
    if jenis != "pemb" and not analog:
        t = re.sub(r"\s+[—–]+\s+", " ", t)  # dash nyasar di tengah kalimat
        t = re.sub(r"^[—–-]\s+", "", t)
    t = re.sub(r"(?<=[a-z]),(?=[A-Za-z])", ", ", t)
    t = re.sub(r"\s+([,;:?!])", r"\1", t) if jenis != "soal" or bagian != "TIU" else t
    t = re.sub(r"[ \t]{2,}", " ", t).strip()
    return t


def stem_tiu(q):
    s = q["soal"].strip()
    if q["id"] in ANALOGI:
        return ANALOGI[q["id"]]
    if s.startswith("[Tanpa teks soal"):
        return "Pilih kata yang tidak sejenis dengan pilihan lainnya!"
    m = re.match(r"^([A-Z][A-Z]{2,20}(?: [A-Z]{3,12})?)\s*(.*?)\s*\.{2,}\s*$", s)
    if m and q["bagian"] == "TIU" and ":" not in s:
        kata, sym = m.group(1).strip(), m.group(2).strip()
        kata = SINONIM_FIX.get(kata, kata)
        sinonim = bool(re.fullmatch(r"[-—–\s]*", sym))  # simbol lain = rusaknya "≠" (antonim)
        return f"{kata} {'=' if sinonim else '≠'} ...."
    return None


def main():
    apply = "--apply" in sys.argv
    bank = {n: json.loads((DATA / n).read_text(encoding="utf-8")) for n in FILES}
    semua = [q for items in bank.values() for q in items]
    vocab = set()
    for q in semua:
        for t in [q["soal"], q["pembahasan"], *q["opsi"].values()]:
            vocab |= {w.lower() for w in re.findall(r"[A-Za-z]{4,}", t) if "- " not in w}
    perubahan = 0
    contoh = []
    # 1) pindahkan teks bacaan dari opsi ke soal turunan
    by_asal = {(q.get("paket_asal"), q.get("no_asal")): q for q in semua if not q.get("dipakai_ulang")}
    tambah = {}  # id soal turunan -> teks bacaan
    for q in semua:
        for k, v in list(q["opsi"].items()):
            m = re.search(r"Teks berikut digunakan untuk menjawab\s+(?:soal|pertanyaan)\s+nomor\s+(\d+)\s*[-—–]+\s*(\d+)\.?", v)
            if not m:
                continue
            a, b = int(m.group(1)), int(m.group(2))
            asli, bacaan = v[: m.start()].strip(), v[m.end():].strip()
            q["opsi"][k] = asli
            if q.get("dipakai_ulang"):
                continue
            bacaan = re.sub(r"\s+[.»,]\s+(?=[A-Z])", "\n• ", bacaan)
            bacaan = re.sub(r"(?<=:)\n• ", "\n• ", bacaan)
            turunan = [by_asal.get((q["paket_asal"], n)) for n in range(a, b + 1)]
            turunan = [x for x in turunan if x]
            for x in turunan:
                tambah[x["id"]] = bacaan
            contoh.append(f"bacaan {q['id']} (no {a}-{b}) -> {[x['id'] for x in turunan] or 'tidak ada soal turunan, dibuang'}")
    for q in semua:
        if q["id"] in tambah:
            q["soal"] = tambah[q["id"]] + "\n\n" + q["soal"]
    # 2) bersihkan teks
    for q in semua:
        analog = q["bagian"] == "TIU" and (q["id"] in ANALOGI or ":" in q["soal"])
        if q["bagian"] == "TIU":
            baru = stem_tiu(q)
            if baru:
                q["soal"] = baru
        for f, wadah, kunci in [("soal", q, "soal"), ("pemb", q, "pembahasan")] + [("opsi", q["opsi"], k) for k in q["opsi"]]:
            lama = wadah[kunci]
            if f == "soal" and "\n\n" in lama:  # bacaan sudah dibersihkan terpisah di bawah
                bag, sisa = lama.rsplit("\n\n", 1)
                baru = bersih(bag, "opsi", q["bagian"], vocab) + "\n\n" + bersih(sisa, "soal", q["bagian"], vocab, analog)
                baru = baru.replace("\n• ", "\n• ")
            else:
                baru = bersih(lama, f, q["bagian"], vocab, analog)
            if analog and f == "opsi" and q["id"] in OPSI_ANALOGI and kunci in OPSI_ANALOGI[q["id"]]:
                baru = OPSI_ANALOGI[q["id"]][kunci]
            elif analog and f == "opsi":
                baru = re.sub(r"\s*:\s*", " : ", re.sub(r"\s+[-—–]{1,2}\s+", " : ", baru))
            if f == "soal" and "Persiapan badai" in baru:  # daftar program anggaran (P01-055..058)
                baru = re.sub(r"adalah:\s*#.*?\$4 juta", PROGRAM_ANGGARAN, baru, flags=re.S)
            if f == "opsi" and q["id"].startswith("P08-05"):
                baru = re.sub(r"adalah O\.", "adalah 0.", baru)
            if f == "soal" and q["id"] == "P04-057" and not baru.endswith("...."):
                baru += " ...."
            if f == "opsi" and kunci in OPSI_FIX.get(q["id"], {}):
                baru = OPSI_FIX[q["id"]][kunci]
            if f == "soal" and q["bagian"] != "TIU" and not re.search(r"[.?!:…]$", baru):
                baru = baru + " ...."
            if f == "soal":
                baru = re.sub(r"(?<=\S)\s*\.{3,6}$", " ....", baru) if re.search(r"\.{3,6}$", baru) else baru
            if baru != lama:
                perubahan += 1
                wadah[kunci] = baru
                if len(contoh) < 400:
                    contoh.append(f"{q['id']:<10}{f}{'' if f != 'opsi' else kunci}: {lama[:90]!r} -> {baru[:90]!r}")
    # 3) salinan "dipakai ulang" (-R) harus identik dengan soal aslinya
    for q in semua:
        if q.get("dipakai_ulang"):
            asli = by_asal.get((q.get("paket_asal"), q.get("no_asal")))
            if asli:
                for k in ("soal", "opsi", "kunci", "pembahasan"):
                    q[k] = json.loads(json.dumps(asli[k]))
    print("\n".join(contoh[:80]))
    print(f"\n{perubahan} bidang diubah (dry-run)." if not apply else f"\n{perubahan} bidang diubah.")
    if apply:
        arsip = DATA / "arsip"
        arsip.mkdir(exist_ok=True)
        for n, items in bank.items():
            cad = arsip / n.replace(".json", ".sebelum_perbaiki_teks.json")
            if not cad.exists():
                shutil.copy2(DATA / n, cad)
            (DATA / n).write_text(json.dumps(items, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print("Ditulis. Cadangan asli ada di data/arsip/.")
    return bank


if __name__ == "__main__":
    main()
