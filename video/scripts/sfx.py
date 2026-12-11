"""Buat efek suara sintetis (tanpa sumber luar) ke public/sfx/*.wav."""
import wave
from pathlib import Path
import numpy as np

SR = 44100
out = Path(__file__).resolve().parent.parent / 'public' / 'sfx'
out.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(7)


def t(d): return np.arange(int(SR * d)) / SR
def env(x, a=0.005, r=0.2):
    n = len(x); e = np.ones(n); na = max(1, int(a * SR)); e[:na] = np.linspace(0, 1, na)
    e *= np.exp(-np.linspace(0, 1, n) * (1 / max(r, 1e-3)) * (n / SR) * 0 - np.linspace(0, 1, n) * (n / SR) / r)
    return x * e
def save(name, x):
    x = x / (np.abs(x).max() + 1e-9) * 0.9
    w = wave.open(str(out / f'{name}.wav'), 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((x * 32767).astype('<i2').tobytes()); w.close()
def lowpass(x, k):
    c = np.cumsum(np.insert(x, 0, 0)); return (c[k:] - c[:-k]) / k

# pop: nada turun cepat
d = t(0.18); f = 700 * np.exp(-d * 18) + 300
save('pop', env(np.sin(2 * np.pi * np.cumsum(f) / SR), 0.002, 0.05))
# ding: lonceng dua partial
d = t(0.9); save('ding', env(np.sin(2 * np.pi * 1318 * d) + 0.4 * np.sin(2 * np.pi * 2637 * d), 0.002, 0.25))
# beep pemindai: dua nada
d = t(0.22); x = np.where(d < 0.1, np.sin(2 * np.pi * 1200 * d), np.sin(2 * np.pi * 1800 * d)); save('beep', env(x, 0.003, 0.4))
# buzz: salah
d = t(0.55); x = np.sign(np.sin(2 * np.pi * 140 * d)) * 0.6 + np.sign(np.sin(2 * np.pi * 147 * d)) * 0.4; save('buzz', env(x, 0.005, 0.5))
# whoosh: derau tersapu
d = t(0.7); n = rng.standard_normal(len(d)); x = lowpass(n, 6)[:len(d)]; x = np.pad(x, (0, len(d) - len(x)))
x = x * np.sin(np.pi * np.clip(d / 0.7, 0, 1)) ** 2 * (1 + 2 * np.clip(d / 0.7, 0, 1)); save('whoosh', x)
# chime sukses: arpeggio C-E-G-C
x = np.zeros(int(SR * 1.6))
for i, fr in enumerate([523, 659, 784, 1046]):
    dd = t(1.0); y = env(np.sin(2 * np.pi * fr * dd) + 0.3 * np.sin(2 * np.pi * fr * 2 * dd), 0.003, 0.35); s = int(i * 0.11 * SR); x[s:s + len(y)] += y
save('chime', x)
# thud: dentum rendah
d = t(0.4); f = 110 * np.exp(-d * 9) + 45; save('thud', env(np.sin(2 * np.pi * np.cumsum(f) / SR), 0.002, 0.12))
print(sorted(p.name for p in out.glob('*.wav')))
