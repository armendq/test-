"""Where It Goes narrator audition, 2026-12-08 (LEAD PLAN 22c, TODAY line 16:38 order c).
Speaks line 1 of episode 22 (and line 9 as a longer second measure) on the current narrator and three permanent voices,
eleven_v4 with the engine defaults (stability 0.45, similarity 0.8, style 0.25), raw at tempo 1.0.
Prints length, words a second (raw and at the ep22 tempo 1.15), pitch movement (10th to 90th percentile, semitones) and Whisper small.en.
Writes <name>_l1.wav and <name>_l9.wav here (not committed)."""
import json, os, sys, re
import numpy as np, soundfile as sf
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'engine'))
import tts
SR = 24000
VOICES = [("Matilda (current, Default, ends 2026-12-31)", "XrExE9yKIg1WjnnlVkGX"),
          ("Maisie - Friendly Casual Neighbor (official replacement)", "QtY3JBOUKEB5xzrRfOKc"),
          ("Elara - Crisp Pro Narrator", "WQP7cQUF5aAS6Axh5yaa"),
          ("Talia - Warm Soft Guide", "OZ0L6eISlOejga3XjDFt")]
LINES = {"l1": "This road roars at you on purpose.",
         "l9": "That's the design: a warning you hear and feel, for a tired or distracted driver."}
def trim(x): nz = np.where(np.abs(x) > 0.008)[0]; return x[max(0, nz[0] - 200): nz[-1] + 1500]
def pitch_move(x):
    hop = 240; win = 960; f0 = []
    for i in range(0, len(x) - win, hop):
        s = x[i:i + win] * np.hanning(win)
        if np.sqrt(np.mean(s ** 2)) < 0.02: continue
        ac = np.correlate(s, s, 'full')[win - 1:]; lo, hi = SR // 420, SR // 70; k = lo + int(np.argmax(ac[lo:hi]))
        if ac[k] > 0.45 * ac[0]: f0.append(SR / k)
    if len(f0) < 8: return 0.0
    st = 12 * np.log2(np.array(f0) / np.median(f0)); return float(np.percentile(st, 90) - np.percentile(st, 10))
def median_f0(x):
    hop = 240; win = 960; f0 = []
    for i in range(0, len(x) - win, hop):
        s = x[i:i + win] * np.hanning(win)
        if np.sqrt(np.mean(s ** 2)) < 0.02: continue
        ac = np.correlate(s, s, 'full')[win - 1:]; lo, hi = SR // 420, SR // 70; k = lo + int(np.argmax(ac[lo:hi]))
        if ac[k] > 0.45 * ac[0]: f0.append(SR / k)
    return float(np.median(f0)) if f0 else 0.0
_wm = None
def heard(x):
    global _wm
    from scipy.signal import resample_poly
    from faster_whisper import WhisperModel
    if _wm is None: _wm = WhisperModel('small.en', device='cpu', compute_type='int8')
    a = resample_poly(x / (np.abs(x).max() + 1e-9) * 0.9, 16000, SR).astype(np.float32); segs, _ = _wm.transcribe(a, beam_size=5); return ' '.join(s.text for s in segs).strip()
norm = lambda s: re.sub(r'[^a-z ]', '', s.lower().replace('-', ' ')).split()
print('credits before', tts.credits())
rows = []
for name, vid in VOICES:
    for key, text in LINES.items():
        x, sr = tts.eleven(text, vid, model='eleven_v4'); assert sr == SR; x = trim(x); sf.write(f'{vid}_{key}.wav', x, SR)
        d = len(x) / SR; w = len(text.split()); h = heard(x)
        r = dict(voice=name, id=vid, line=key, sec=round(d, 2), wps_raw=round(w / d, 2), wps_115=round(w / (d / 1.15), 2), pitch_move_st=round(pitch_move(x), 1), f0_hz=round(median_f0(x)), heard=h, exact=norm(h) == norm(text))
        rows.append(r); print(r, flush=True)
print('credits after', tts.credits())
json.dump(rows, open('result.json', 'w'), indent=1)
