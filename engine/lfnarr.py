"""Time a long-form film to its voice. usage: python3 lfnarr.py [voice] [speed]
Reads script.py (SHOTS). Speaks every line once with Kokoro (cached in vcache/), lays the lines end to end with
short pauses, and writes narr.json (for engine/narrate.py), timing.json (shot and line times for scenes.py) and
voice_preview.wav. Pauses: 0.4 s between lines, 0.7 s between shots, 1.8 s before a new chapter, 2.8 s tail."""
import sys, os, json, hashlib, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
from script import SHOTS
voice = sys.argv[1] if len(sys.argv) > 1 else "af_heart"
speed = float(sys.argv[2]) if len(sys.argv) > 2 else 1.0
C = os.path.expanduser("~/.cache/kokoro"); os.makedirs(C, exist_ok=True); os.makedirs("vcache", exist_ok=True)
import urllib.request
for fn in ("kokoro-v1.0.onnx", "voices-v1.0.bin"):
    if not os.path.exists(f"{C}/{fn}"):
        urllib.request.urlretrieve(f"https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/{fn}", f"{C}/{fn}")
k = None
LINE_GAP, SHOT_GAP, CHAP_GAP, HEAD, TAIL = 0.4, 0.7, 1.8, 0.15, 2.8


def speak(text):
    global k
    h = hashlib.sha1(f"{voice}|{speed}|{text}".encode()).hexdigest()[:16]
    fn = f"vcache/{h}.wav"
    if not os.path.exists(fn):
        if k is None: k = Kokoro(f"{C}/kokoro-v1.0.onnx", f"{C}/voices-v1.0.bin")
        s, vsr = k.create(text, voice=voice, speed=speed, lang="en-us")
        nz = np.where(np.abs(s) > 0.01)[0]
        s = s[max(0, nz[0] - 240): nz[-1] + 2400] if len(nz) else s
        sf.write(fn, s, vsr)
    s, vsr = sf.read(fn)
    return s, vsr


t = HEAD; narr = []; timing = {"shots": [], "chapters": []}; parts = []
for i, (sid, chap, lines) in enumerate(SHOTS):
    if i > 0: t += CHAP_GAP if chap else SHOT_GAP
    t0 = t; lt = []
    for j, text in enumerate(lines):
        if j > 0: t += LINE_GAP
        s, vsr = speak(text); d = len(s) / vsr
        narr.append({"t": round(t, 2), "text": text}); lt.append([round(t, 2), round(t + d, 2)]); parts.append((t, s, vsr))
        t += d
    timing["shots"].append({"id": sid, "t0": round(t0, 2), "vend": round(t, 2), "lines": lt, "chapter": chap})
    if chap: timing["chapters"].append([round(t0, 2), chap])
DUR = round(t + TAIL, 1)
sh = timing["shots"]
for i, s_ in enumerate(sh):
    # a shot starts a little before its first word and runs until the next shot starts
    s_["a"] = 0.0 if i == 0 else round(s_["t0"] - (0.9 if s_["chapter"] else 0.3), 2)
for i, s_ in enumerate(sh):
    s_["b"] = sh[i + 1]["a"] if i + 1 < len(sh) else DUR
timing["duration"] = DUR
json.dump(narr, open("narr.json", "w"), indent=1); json.dump(timing, open("timing.json", "w"), indent=1)
vsr = parts[0][2]; out = np.zeros(int(DUR * vsr) + vsr)
for t0, s, _ in parts:
    a = int(t0 * vsr); out[a:a + len(s)] += s
sf.write("voice_preview.wav", out, vsr)
words = sum(len(x["text"].split()) for x in narr)
print("lines", len(narr), "shots", len(sh), "words", words, "duration", DUR, "s =", "%d:%02d" % (DUR // 60, DUR % 60))
for tc, name in timing["chapters"]: print("%d:%02d %s" % (tc // 60, tc % 60, name))
