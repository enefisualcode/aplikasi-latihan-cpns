"""Hitung waktu adegan dan cue animasi dari audio narasi.

Naskah: src/shorts/narasi.json (adegan dipisah per elemen, penanda [n] = cue).
Audio : public/shorts/<id>.mp3 (satu file per soal, paragraf = adegan).

Cara kerja: setiap tanda baca di naskah (. ? ! , :) dicocokkan berurutan
dengan jeda bicara yang dideteksi ffmpeg (pemrograman dinamis), memakai
perkiraan waktu dari panjang teks. Cue yang tidak tepat di tanda baca
diinterpolasi di antara dua titik yang sudah cocok.
Hasil: src/shorts/timing.json
"""
import json, re, subprocess, sys
from bisect import bisect_right
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TAIL = 1.4  # detik setelah suara terakhir


def silences(path, noise='-35dB', d=0.12):
    out = subprocess.run(['ffmpeg', '-i', str(path), '-af', f'silencedetect=noise={noise}:d={d}', '-f', 'null', '-'],
                         capture_output=True, text=True).stderr
    st = [float(x) for x in re.findall(r'silence_start: (-?[\d.]+)', out)]
    en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', out)]
    return list(zip(st, en))


def duration(path):
    return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(path)],
                                capture_output=True, text=True).stdout)


def parse(scenes):
    """Gabungkan adegan -> teks polos, posisi awal adegan, posisi cue."""
    plain, scene_pos, cue_pos = '', [], []
    for k, sc in enumerate(scenes):
        if k: plain += '\n\n'
        scene_pos.append(len(plain))
        cues, i = {}, 0
        for m in re.finditer(r'\[(\d+)\]', sc):
            plain += sc[i:m.start()]
            cues[int(m.group(1))] = len(plain)
            i = m.end()
        plain += sc[i:]
        cue_pos.append(cues)
    return plain, scene_pos, cue_pos


def align(plain, sil, a, b):
    """Cocokkan tanda baca naskah dengan jeda audio secara berurutan.

    Biaya tiap langkah membandingkan jarak teks dengan jarak waktu bersuara
    (kecepatan bicara lokal), sehingga galat tidak menumpuk. Hasil: daftar
    (posisi_teks, awal_jeda, akhir_jeda).
    """
    breaks = []
    for m in re.finditer(r'([.?!:,])(\s+)', plain):
        strong = m.group(1) in '.?!' or '\n' in m.group(2)
        breaks.append((m.end(), 1.0 if strong else 0.5))
    inner = [s for s in sil if s[0] > a + 0.05 and s[1] < b - 0.05]
    voiced_total = (b - a) - sum(e - s for s, e in inner if e - s >= 0.2)
    rate = len(plain) / voiced_total  # karakter per detik bersuara
    nodes_b = [(0, 1.0)] + breaks + [(len(plain), 1.0)]
    nodes_s = [(a, a)] + inner + [(b, b)]
    m, n = len(nodes_b) - 1, len(nodes_s) - 1
    INF = float('inf')
    best = {(0, 0): (0.0, None)}
    for j in range(1, m + 1):
        for i in range(1, n + 1):
            if (j == m) != (i == n): continue
            s_i, e_i = nodes_s[i]
            d_i = e_i - s_i
            w = nodes_b[j][1]
            mc = 0.0
            if 0 < j < m:
                if w == 1.0 and d_i < 0.22: mc += 1.0
                if w == 0.5 and d_i > 0.55: mc += 0.5
            cand = (INF, None)
            for jp in range(max(0, j - 6), j):
                skip_b = sum(1.2 if nodes_b[k][1] == 1.0 else 0.15 for k in range(jp + 1, j))
                for ip in range(max(0, i - 12), i):
                    if (jp, ip) not in best: continue
                    skipped = nodes_s[ip + 1:i]
                    skip_s = sum(8.0 * max(0.0, e - s - 0.2) for s, e in skipped)
                    voiced = (s_i - nodes_s[ip][1]) - sum(e - s for s, e in skipped if e - s >= 0.2)
                    expect = (nodes_b[j][0] - nodes_b[jp][0]) / rate
                    err = (voiced - expect) / (0.3 + 0.12 * expect)
                    c = best[(jp, ip)][0] + skip_b + skip_s + mc + err * err
                    if c < cand[0]: cand = (c, (jp, ip))
            if cand[1] is not None: best[(j, i)] = cand
    pairs, node = [], (m, n)
    while node and node != (0, 0):
        j, i = node
        if 0 < j < m: pairs.append((nodes_b[j][0], nodes_s[i][0], nodes_s[i][1]))
        node = best[node][1]
    return sorted(pairs)


def build(qid, scenes):
    audio = ROOT / 'public' / 'shorts' / f'{qid}.mp3'
    dur = duration(audio)
    sil = silences(audio)
    a = sil[0][1] if sil and sil[0][0] < 0.05 else 0.0
    b = sil[-1][0] if sil and sil[-1][1] > dur - 0.05 else dur
    plain, scene_pos, cue_pos = parse(scenes)
    pairs = align(plain, sil, a, b)
    anchors = [(0, a)] + [(p, e) for p, s, e in pairs] + [(len(plain), b)]
    xs = [p for p, _ in anchors]

    def at(pos):
        k = bisect_right(xs, pos) - 1
        if xs[k] == pos: return anchors[k][1] - 0.08
        (p0, t0), (p1, t1) = anchors[k], anchors[min(k + 1, len(anchors) - 1)]
        return t0 + (pos - p0) / max(1, p1 - p0) * (t1 - t0)

    out = []
    for k, pos in enumerate(scene_pos):
        start = 0.0 if k == 0 else at(pos) - 0.07
        times = [start + 0.15]
        for c in range(1, (max(cue_pos[k]) if cue_pos[k] else 0) + 1):
            times.append(max(at(cue_pos[k][c]), times[-1] + 0.3))
        out.append({'start': round(start, 3), 'cues': [round(t, 3) for t in times]})
    return {'dur': round(dur + TAIL, 3), 'scenes': out}


def main():
    nar = json.loads((ROOT / 'src' / 'shorts' / 'narasi.json').read_text())
    res = {}
    for qid, scenes in nar.items():
        if not (ROOT / 'public' / 'shorts' / f'{qid}.mp3').exists():
            print(f'lewati {qid}: audio belum ada'); continue
        res[qid] = build(qid, scenes)
        print(qid, res[qid]['dur'], [s['start'] for s in res[qid]['scenes']])
    (ROOT / 'src' / 'shorts' / 'timing.json').write_text(json.dumps(res, indent=1))


if __name__ == '__main__':
    main()
