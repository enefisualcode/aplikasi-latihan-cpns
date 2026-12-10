"""Ganti cara baca "CPNS" (huruf per huruf, jeda panjang) menjadi "Cepe-Enes".

Memotong audio asli di jeda setelah "Latihan CPNS," pada kalimat pembuka dan
di jeda sebelum kalimat penutup, lalu menyambungkan klip baru
(assets-suara/*.mp3). Audio asli disalin dulu ke --backup.
Pemakaian: ganti_cpns.py [--apply] ID ...
"""
import re, subprocess, sys, shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ASET = ROOT / 'assets-suara'
BACKUP = Path('/tmp/claude-0/s/901626011345/scratchpad/orig')
PREFIX = {'S10-037': 'pembuka-halo-kali-ini.mp3'}  # lainnya: halo-kita-bahas


def sil(path, noise='-32dB', d=0.08):
    out = subprocess.run(['ffmpeg', '-i', str(path), '-af', f'silencedetect=noise={noise}:d={d}', '-f', 'null', '-'],
                         capture_output=True, text=True).stderr
    st = [float(x) for x in re.findall(r'silence_start: (-?[\d.]+)', out)]
    en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', out)]
    return list(zip(st, en))


def dur(path):
    return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(path)],
                                capture_output=True, text=True).stdout)


def pick(qid, src):
    s, D = sil(src), dur(src)
    # Jeda sebelum "paket": jeda pertama >= 0,3 dtk setelah detik 3,9 (jeda sebelumnya ada di
    # antara huruf "C-P-N-S"). S10-037 dibaca lebih panjang, jedanya di 5,2-5,8.
    if qid == 'S10-037':
        cand = [x for x in s if 5.2 <= x[0] and x[1] <= 5.8]
    else:
        cand = [x for x in s if x[0] >= 3.9 and x[1] - x[0] >= 0.30]
    intro = cand[0] if cand else None
    close = [x for x in s if D - 5.4 <= x[1] <= D - 3.2 and x[1] - x[0] >= 0.25]
    outro = max(close, key=lambda x: x[1]) if close else None
    return D, intro, outro


def main():
    apply = '--apply' in sys.argv
    ids = [a for a in sys.argv[1:] if not a.startswith('--')]
    BACKUP.mkdir(parents=True, exist_ok=True)
    for qid in ids:
        src = ROOT / 'public' / 'shorts' / f'{qid}.mp3'
        bak = BACKUP / f'{qid}.mp3'
        if bak.exists():
            print(f'{qid}: sudah pernah diganti (cadangan ada) - lewati'); continue
        D, intro, outro = pick(qid, src)
        print(f'{qid}: dur={D:.2f} intro_jeda={intro} penutup_jeda={outro}')
        if not intro or not outro:
            print('  ! titik potong tidak ditemukan'); continue
        if not apply: continue
        shutil.copy(src, bak)
        pre = ASET / PREFIX.get(qid, 'pembuka-halo-kita-bahas.mp3')
        tail0, mid1 = intro[1] - 0.04, (outro[0] + outro[1]) / 2
        fc = ('[0:a]aresample=44100,aformat=channel_layouts=mono,apad=pad_dur=0.22[a];'
              f'[1:a]aresample=44100,aformat=channel_layouts=mono,atrim=start={tail0}:end={mid1},asetpts=PTS-STARTPTS[b];'
              '[2:a]aresample=44100,aformat=channel_layouts=mono,adelay=250[c];'
              '[a][b][c]concat=n=3:v=0:a=1[o]')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(pre), '-i', str(bak), '-i', str(ASET / 'penutup-cepe-enes.mp3'),
                        '-filter_complex', fc, '-map', '[o]', '-c:a', 'libmp3lame', '-b:a', '128k', str(src)], check=True)
        print(f'  -> {dur(src):.2f} dtk')


main()
