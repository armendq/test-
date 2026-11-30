"""Transcribe the final film and compare with the narration lines (checks that the voice is audible over the bed)."""
import json, sys, re, subprocess
from faster_whisper import WhisperModel
F = sys.argv[1]
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", F, "-ac", "1", "-ar", "16000", "/home/claude/work/comp/out/asr.wav"], check=True)
m = WhisperModel("base.en", device="cpu", compute_type="int8")
import soundfile as sf, numpy as np
au, sr = sf.read("/home/claude/work/comp/out/asr.wav", dtype="float32")
segs, _ = m.transcribe(au, beam_size=3, vad_filter=False)
hyp = " ".join(s.text for s in segs)
norm = lambda s: re.sub(r"[^a-z0-9 ]", "", s.lower().replace("-", " ")).split()
starts = [0, 30, 60, 90, 120, 150, 175, 200, 225, 250, 275, 300]
ref = []
for n in range(1, 13):
    ref += [x["text"] for x in json.load(open(f"/home/claude/work/comp/ep{n:02d}/narr.json"))]
R, Hy = norm(" ".join(ref)), norm(hyp)
import difflib
sm = difflib.SequenceMatcher(None, R, Hy, autojunk=False)
match = sum(b.size for b in sm.get_matching_blocks())
print("reference words", len(R), "heard words", len(Hy), "matched", match, "share %.1f%%" % (100 * match / len(R)))
for tag, i1, i2, j1, j2 in sm.get_opcodes():
    if tag != "equal": print(tag, "ref:", " ".join(R[i1:i2]), "| heard:", " ".join(Hy[j1:j2]))
