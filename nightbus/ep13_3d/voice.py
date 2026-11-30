"""voice.py <voice> <speed> [outprefix] -> <prefix>voice.wav (24 kHz mono), <prefix>lines.json, <prefix>words.json"""
import sys, json, os, re, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
voice = sys.argv[1]; speed = float(sys.argv[2]); pre = sys.argv[3] if len(sys.argv) > 3 else ''
only = int(sys.argv[4]) if len(sys.argv) > 4 else None
C = os.path.expanduser("~/.cache/kokoro")
k = Kokoro(f"{C}/kokoro-v1.0.onnx", f"{C}/voices-v1.0.bin")
lines = json.load(open('script.json'))
if only: lines = lines[:only]
lang = "en-us" if voice[0] == "a" else "en-gb"
PAUSE = {1: 0.45, 3: 0.35, 5: 0.40, 6: 0.35, 7: 0.40, 8: 0.55, 9: 0.40}       # longer breath after these line numbers (1-based)
out = []; meta = []; t = 0.12; sr = 24000
out.append(np.zeros(int(t * sr)))
for i, text in enumerate(lines):
    say = text
    s, vsr = k.create(say, voice=voice, speed=speed, lang=lang); assert vsr == sr
    nz = np.where(np.abs(s) > 0.008)[0]; s = s[max(0, nz[0] - 200): nz[-1] + 1500]
    meta.append(dict(i=i + 1, text=text, t0=round(t, 3), t1=round(t + len(s) / sr, 3)))
    out.append(s); t += len(s) / sr
    p = PAUSE.get(i + 1, 0.26); out.append(np.zeros(int(p * sr))); t += p
out.append(np.zeros(int(1.3 * sr)))
a = np.concatenate(out); a = a / (np.abs(a).max() + 1e-9) * 0.9
sf.write(f'{pre}voice.wav', a, sr); json.dump(meta, open(f'{pre}lines.json', 'w'), indent=1)
print(voice, 'total', round(len(a) / sr, 2), 's'); [print(m['t0'], m['t1'], m['text'][:50]) for m in meta]
