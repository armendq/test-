"""voice_reuse.py <story 6 final.mp4> -> reuse.wav (44.1 kHz mono) and reuse.json: the narrator's voice of story 6, taken back out of its final file.
Why: the one-off task of 2026-12-09 re-voices ONLY the lines whose words change (1, 4, 5, 17, 32). The raw ElevenLabs takes of story 6 were
cached in a session that no longer exists (.ttscache is never committed, and the studio key cannot read the ElevenLabs history). So the
other 30 lines come from the hosted story 6 file itself, at zero credits.
How: story 6's bed is fully synthesized and seeded (../ep06_umbrella_rains_inside/audio.py with its own cuts.json and timing.json), so it is
rendered again sample for sample. The final file = gain x (bed x duck x trim + voice), delayed 87 samples by the mux limiter's look-ahead.
The gain comes from the hold after line 27 (no voice, no ducking). duck and trim (audio.py's ducking and its 12 dB rule) are computed again
from the voice estimate, with the voice activity limited to story 6's line windows, and the subtraction repeats until it settles.
Measured on 2026-12-09: residual in the hold -48 dB, in the 80 ms gaps between lines -29 dB, both against the speaking level.
Nothing here spends credits or touches the story 6 folder (its audio.py is copied into a temporary folder and cut before it reads a voice)."""
import sys, os, json, subprocess, tempfile, shutil
import numpy as np, soundfile as sf
SR = 44100; OLD = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'ep06_umbrella_rains_inside'); FIN = sys.argv[1]
def box(x, n): c = np.cumsum(np.concatenate(([0.0], x))); i = np.arange(len(x)); return (c[np.minimum(len(x), i + n // 2 + 1)] - c[np.maximum(0, i - n // 2)]) / n
with tempfile.TemporaryDirectory() as td:
    for f in ('audio.py', 'cuts.json', 'timing.json'): shutil.copy(os.path.join(OLD, f), td)
    src = open(os.path.join(td, 'audio.py')).read(); src = src[:src.index("v, vsr = sf.read('voice.wav')")] + "np.save('bed.npy', bed.astype('float32'))\n"
    open(os.path.join(td, 'bedgen.py'), 'w').write(src); subprocess.run([sys.executable, 'bedgen.py'], cwd=td, check=True)
    bed = np.load(os.path.join(td, 'bed.npy')).astype('float64')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', FIN, '-vn', '-ac', '2', '-ar', str(SR), '-c:a', 'pcm_f32le', os.path.join(td, 'fin.wav')], check=True)
    fin, _ = sf.read(os.path.join(td, 'fin.wav')); fin = fin.astype('float64')
NS = len(bed); LL = json.load(open(os.path.join(OLD, 'lines.json')))
# the limiter's look-ahead: find the lag on the side channel (no voice there)
sb, sfn = (bed[:, 0] - bed[:, 1]) / 2, (fin[:, 0] - fin[:, 1]) / 2
seg = slice(20 * SR, 40 * SR); best = max(range(0, 200), key=lambda k: abs(np.dot(sfn[20 * SR + k: 40 * SR + k], sb[seg]))); fin = fin[best: best + NS]
h0, h1 = int((LL[26]['t1'] + 0.25) * SR), int((LL[27]['t0'] - 0.25) * SR); F, B = fin[h0:h1].ravel(), bed[h0:h1].ravel(); G = float(np.dot(F, B) / np.dot(B, B))
mid_f, mid_b = fin.mean(1) / G, bed.mean(1)
WIN = np.zeros(NS, bool)
for l in LL: WIN[int((l['t0'] - 0.01) * SR): int((l['t1'] + 0.03) * SR)] = True
TARGET = 12.6; rms2 = lambda x, mk: float(np.sqrt(np.mean(x[mk] ** 2) + 1e-18))
def duck_trim(vo):                          # audio.py's ducking and 12 dB rule, with the activity limited to story 6's line windows
    cv = np.abs(vo).max() / 0.9; act = ((box(np.abs(vo / cv), int(0.03 * SR)) > 0.01) & WIN).astype(float)
    sm = np.clip(box(act, int(0.3 * SR)) * 3, 0, 1); m = act > 0.5; duck = 1.0 - 0.45 * sm; trim = np.ones(NS)
    def margins(b):
        out = []; L = int(2.0 * SR)
        for i in range(0, NS - L + 1, int(0.25 * SR)):
            mk = m[i:i + L]
            if mk.sum() >= 0.3 * SR: out.append((i / SR, 20 * np.log10(rms2(vo[i:i + L], mk) / rms2(b[i:i + L], mk))))
        return out
    for it in range(40):
        bad = [(t0, x) for t0, x in margins(bed * (duck * trim)[:, None]) if x < TARGET]
        if not bad: break
        cut = np.ones(NS)
        for t0, x in bad: i = int(t0 * SR); cut[i:i + int(2.0 * SR)] = np.minimum(cut[i:i + int(2.0 * SR)], 10 ** (-(TARGET - x + 0.15) / 20))
        cut = 1 - box(1 - cut, int(0.2 * SR)); trim *= 1 - (1 - cut) * sm
    return duck * trim, m
vo = mid_f - mid_b
for k in range(4): dt, m = duck_trim(vo); vo = mid_f - mid_b * dt
gaps = np.concatenate([vo[int((a['t1'] + 0.005) * SR): int((b['t0'] - 0.005) * SR)] for a, b in zip(LL, LL[1:])])
hold = vo[int((LL[26]['t1'] + 0.1) * SR): int((LL[27]['t0'] - 0.05) * SR)]; sp = rms2(vo, m)
sf.write('reuse.wav', vo.astype('float32'), SR)
rms = {l['i']: float(np.sqrt(np.mean(vo[int(l['t0'] * SR): int(l['t1'] * SR)] ** 2))) for l in LL}
json.dump(dict(lag=best, gain=G, lines=LL, rms=rms, residual_gap_db=round(20 * np.log10(rms2(gaps, np.ones(len(gaps), bool)) / sp), 1), residual_hold_db=round(20 * np.log10(rms2(hold, np.ones(len(hold), bool)) / sp), 1)), open('reuse.json', 'w'), indent=1)
print('lag', best, 'samples | gain', round(G, 4), '| residual against the speaking level: gaps', round(20 * np.log10(rms2(gaps, np.ones(len(gaps), bool)) / sp), 1), 'dB, hold', round(20 * np.log10(rms2(hold, np.ones(len(hold), bool)) / sp), 1), 'dB')
