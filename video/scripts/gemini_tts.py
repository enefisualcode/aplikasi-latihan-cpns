"""Buat narasi satu soal dengan Gemini TTS (suara Zephyr), per adegan.

Pemakaian:  GEMINI_API_KEY=... python3 scripts/gemini_tts.py S11-034
Hasil: public/shorts/<id>.mp3 (adegan disambung dengan jeda 0,6 detik).
Kunci API hanya dibaca dari variabel lingkungan, tidak disimpan.
"""
import base64, json, os, re, subprocess, sys, time, urllib.error, urllib.request, wave
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
qid = sys.argv[1]
voice = os.environ.get('VOICE', 'Zephyr')
model = os.environ.get('GEMINI_MODEL', 'gemini-2.5-flash-preview-tts')
key = os.environ['GEMINI_API_KEY']
work = Path(os.environ.get('WORK', '/tmp/gemtts')) / qid
work.mkdir(parents=True, exist_ok=True)
scenes = json.loads((ROOT / 'src/shorts/narasi.json').read_text())[qid]
PREFIX = ['Ucapkan seperti guru wanita yang ramah, jelas, dan bersemangat, tempo sedang. Baca "Cepe-Enes" sebagai ejaan huruf C, P, N, S yang dilafalkan luwes: "Cepe-Enes". Teks: ',
          'Ucapkan seperti guru wanita yang ramah dan jelas: ',
          'Bacakan dengan suara guru wanita yang ramah: ',
          'Say in a friendly teacher voice, in Indonesian: ']


def tts(text, out):
    for n in range(24):
        body = {'contents': [{'parts': [{'text': PREFIX[min(n // 3, 3) if n % 3 == 0 else min(n // 3, 3)] + text}]}],
                'generationConfig': {'responseModalities': ['AUDIO'], 'speechConfig': {'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': voice}}}}}
        req = urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent',
                                     json.dumps(body).encode(), {'Content-Type': 'application/json', 'x-goog-api-key': key})
        try:
            c = json.load(urllib.request.urlopen(req, timeout=120))['candidates'][0]
            if 'content' in c:
                pcm = base64.b64decode(c['content']['parts'][0]['inlineData']['data'])
                w = wave.open(str(out), 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(pcm); w.close()
                return len(pcm) / 48000
            print('  kosong', c.get('finishReason'), flush=True)
        except (urllib.error.URLError, TimeoutError, OSError) as e:
            print("  gagal", getattr(e, "code", e), flush=True)
        time.sleep(25)
    raise SystemExit('gagal membuat adegan')


for i, sc in enumerate(scenes, 1):
    out = work / f'{i}.wav'
    if out.exists() and out.stat().st_size > 1000:
        continue
    print(qid, 'adegan', i, tts(re.sub(r'\[\d+\]', '', sc), out), 'detik', flush=True)

subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=24000:cl=mono', '-t', '0.6', str(work / 'gap.wav')], check=True)
n = len(scenes)
inp = [a for i in range(1, n + 1) for a in ('-i', str(work / f'{i}.wav'))] + ['-i', str(work / 'gap.wav')]
order = ''.join(f'[{i}]' + (f'[{n}]' if i < n - 1 else '') for i in range(n))
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', *inp, '-filter_complex',
                f'{order}concat=n={2 * n - 1}:v=0:a=1,loudnorm=I=-18:TP=-1.5', '-ar', '44100', '-b:a', '128k',
                str(ROOT / 'public/shorts' / f'{qid}.mp3')], check=True)
print('selesai', qid)
