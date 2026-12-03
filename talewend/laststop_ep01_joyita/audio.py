"""audio.py -> bed.wav (ambience and effects, 44.1 kHz stereo) and mix.wav (bed ducked under voice.wav). LAST STOP 1, the Joyita.
Silence on purpose: no music bed. Real-sounding ambience only where the record has a world; the void is near silent.
One bus bell, only at the board flip. All sound is synthesized here."""
import json, numpy as np, soundfile as sf
from scipy.signal import resample_poly, butter, sosfilt
SR = 44100; TM = json.load(open('timing.json')); DUR = TM['dur']; NS = int(SR * DUR); buf = np.zeros((NS + SR, 2))
W = TM['w']; T = lambda l, w: W[f'{l}:{w}']
def add(x, t0, g=1.0, pan=0.0):
    i = int(t0 * SR)
    if i < 0: x = x[-i:]; i = 0
    j = min(len(buf), i + len(x))
    if j > i: buf[i:j, 0] += g * (1 - max(0, pan)) * x[:j - i]; buf[i:j, 1] += g * (1 + min(0, pan)) * x[:j - i]
tt = lambda d: np.arange(int(SR * d)) / SR
def bnoise(d, lo, hi, seed):
    n = int(SR * d); r = np.random.default_rng(seed).standard_normal(n); F = np.fft.rfft(r); fr = np.fft.rfftfreq(n, 1 / SR)
    F[(fr < lo) | (fr > hi)] = 0; x = np.fft.irfft(F, n); return x / (np.max(np.abs(x)) + 1e-9)
def env(d, a=0.05, r=0.2): t = tt(d); return np.minimum(1, t / max(a, 1e-4)) * np.minimum(1, (d - t) / max(r, 1e-4))
def sweep(f0, f1, d, dec=0):
    t = tt(d); f = f0 + (f1 - f0) * (t / d); s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.hanning(len(t))
    return s * np.exp(-t * dec) if dec else s
def waves(t0, d, g, seed, lo=150, hi=1400, rate=0.35):        # water lapping: band noise with slow swells
    x = bnoise(d, lo, hi, seed); s = 0.55 + 0.45 * np.sin(2 * np.pi * rate * tt(d) + seed) ** 2; add(x * s * env(d, 0.6, 0.8), t0, g)
def wind(t0, d, g, seed): x = bnoise(d, 200, 2200, seed); s = 0.6 + 0.4 * np.sin(2 * np.pi * 0.13 * tt(d) + seed); add(x * s * env(d, 0.8, 0.8), t0, g, pan=0.2)
def creak(t, g=0.06, f=180, seed=1):
    d = 0.5; tq = tt(d); fm = f * (1 + 0.15 * np.sin(2 * np.pi * 3 * tq)); x = np.sign(np.sin(2 * np.pi * np.cumsum(fm) / SR)) * np.exp(-tq * 4) * np.hanning(len(tq))
    add(sosfilt(butter(2, [200, 1800], 'bp', fs=SR, output='sos'), x), t, g)
def diesel(t0, d, g, f=11.0):                                  # one engine thrumming at idle
    tq = tt(d); x = np.sign(np.sin(2 * np.pi * f * tq)) * 0.5 + bnoise(d, 40, 300, 77) * 0.6
    add(sosfilt(butter(2, 260, 'lp', fs=SR, output='sos'), x) * env(d, 0.5, 0.6), t0, g)
def thump(t, g=0.5):                                           # rubber stamp on paper
    add(sweep(120, 50, 0.18, 18), t, g); add(bnoise(0.05, 300, 3000, int(t * 91)) * np.exp(-tt(0.05) * 70), t, g * 0.5)
def paper(t, d=0.35, g=0.08, seed=1): x = bnoise(d, 1500, 9000, seed) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 9 * tt(d)))) * env(d, 0.02, 0.12); add(x, t, g)
def tick(t, g=0.04, f=2400): add(np.sin(2 * np.pi * f * tt(0.012)) * np.hanning(int(SR * 0.012)), t, g)
def drip(t, g=0.05): add(sweep(1400, 700, 0.06, 40), t, g)
def bell(t, g=0.3):                                            # one bus bell: a single struck bell, inharmonic partials
    d = 2.2; tq = tt(d); x = sum(a * np.sin(2 * np.pi * 1180 * k * tq) * np.exp(-tq * dec) for k, a, dec in ((1, 1.0, 2.2), (2.76, 0.5, 3.5), (5.4, 0.25, 6), (0.5, 0.3, 1.8)))
    add(x * np.minimum(1, tq / 0.002) / 1.6, t, g)
go = T(2, 'leaves') - 0.15
# 0 to go: the frozen minute. Almost nothing: a held, airless hush.
add(bnoise(go, 60, 500, 1) * env(go, 0.3, 0.2), 0.0, 0.025)
# time resumes: harbour water, one engine, a creak
waves(go, 12.3 - go, 0.08, 2); diesel(go, 12.3 - go, 0.10); creak(go + 0.3, 0.04, 160, 3); add(bnoise(0.6, 300, 4000, 4) * env(0.6, 0.02, 0.5), go, 0.06)
# the record stops: everything is pulled away, then silence
add(bnoise(0.6, 200, 6000, 5) * (tt(0.6) / 0.6) ** 2, T(3, 'stops') - 0.45, 0.1)
add(np.sin(2 * np.pi * 41 * tt(4.6)) * env(4.6, 1.0, 1.0), 12.7, 0.03)
for k in range(38): tick(13.2 + k * (T(4, 'record') + 0.2 - 13.2) / 38, 0.025, 2600)
# found: open sea, wind, a waterlogged hull slapping and creaking
wind(16.9, 8.8, 0.07, 6); waves(16.9, 8.8, 0.08, 7, 120, 1000, 0.25)
for k, tc in enumerate((18.4, 20.9, 23.1)): creak(tc, 0.045, 140 + 20 * k, 10 + k)
for f in (T(5, 'waterlogged') + 0.5,): paper(f, 0.4, 0.07, 11)
thump(T(6, 'aboard') - 0.05, 0.45)
# wheelhouse: radio band noise, room tone
add(bnoise(4.8, 900, 5000, 12) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 0.7 * tt(4.8)))) * env(4.8, 0.3, 0.3), 25.65, 0.025)
add(bnoise(4.8, 80, 400, 13) * env(4.8, 0.3, 0.3), 25.65, 0.03)
for k in range(8): tick(T(7, 'tuned') + k * 0.12, 0.02, 1800)
paper(T(7, 'distress') + 0.15, 0.4, 0.07, 14); thump(T(7, 'ineffective') + 0.25, 0.45)
# deck: wind and creak
wind(30.45, 3.3, 0.07, 15); creak(31.4, 0.05, 150, 16); waves(30.45, 3.3, 0.05, 17)
# hold: hollow room, drips
add(bnoise(3.3, 60, 300, 18) * env(3.3, 0.3, 0.3), 33.7, 0.04)
for k, td in enumerate((34.1, 34.9, 35.6, 36.4)): drip(td, 0.04)
# the peel: the clipping slaps on wet, then tears away
add(bnoise(0.12, 200, 2500, 19) * np.exp(-tt(0.12) * 30), T(10, 'at') - 0.1, 0.12); wind(37.0, 7.4, 0.04, 20)
d = 0.95; add(bnoise(d, 800, 7000, 21) * (0.5 + 0.5 * (np.random.default_rng(22).random(int(SR * d)) > 0.7)) * env(d, 0.05, 0.3), T(11, 'inquiry') - 0.05, 0.09)
for w in ('ramming', 'fire', 'explosion', 'attack'): tick(T(11, w), 0.05, 900)
# below the waterline: muffled water, the break, the sea coming in
mud = sosfilt(butter(2, 500, 'lp', fs=SR, output='sos'), bnoise(11.0, 30, 3000, 23)); add(mud * env(11.0, 0.3, 0.5), 44.45, 0.09)
paper(T(12, 'corroded') - 0.2, 0.4, 0.06, 24); add(sweep(900, 300, 0.12, 25), T(12, 'broke') - 0.05, 0.12); thump(T(12, 'broke') + 0.1, 0.4)
add(bnoise(2.6, 2000, 9000, 25) * env(2.6, 0.05, 0.6), T(12, 'broke'), 0.04)
for k in range(10): add(sweep(500 + 80 * k, 900 + 60 * k, 0.05), T(12, 'sea') + k * 0.17, 0.03)
add(bnoise(2.0, 3000, 11000, 26) * (tt(2.0) / 2.0) * env(2.0, 0.1, 0.4), T(14, 'commission'), 0.03)
paper(T(14, 'abandoned') - 0.1, 0.4, 0.07, 27); thump(T(14, 'why') - 0.05, 0.45)
# presumed lost: wind and silence
wind(55.45, 5.3, 0.05, 28)
# the evidence stamp, then the bus: idle, the board flip, one bell
thump(60.75, 0.7)
diesel(62.1, DUR - 62.1, 0.08, 9.0)
for k in range(5): tick(62.2 + k * 0.05, 0.05, 700)
bell(62.3, 0.22)
bed = buf[:NS]; bed *= np.minimum(1, (DUR - np.arange(NS) / SR) / 0.25)[:, None]; bed /= max(1e-6, np.abs(bed).max()) / 0.8
sf.write('bed.wav', bed, SR)
v, vsr = sf.read('voice.wav'); v = resample_poly(v, SR, vsr); vo = np.zeros(NS); vo[:min(NS, len(v))] = v[:NS]
vo = sosfilt(butter(2, 70, 'hp', fs=SR, output='sos'), vo)
win = int(0.03 * SR); e = np.convolve(np.abs(vo), np.ones(win) / win, mode='same'); act = (e > 0.01).astype(float)
rel = int(0.3 * SR); sm = np.convolve(act, np.ones(rel) / rel, mode='same'); gain = 1.0 - 0.5 * np.clip(sm * 3, 0, 1)
bd = bed * gain[:, None]; m = act > 0.5
rb = np.sqrt(np.mean(bd[m] ** 2)); rv = np.sqrt(np.mean(vo[m] ** 2)); vo *= (rb * 5.0) / rv
mix = bd + vo[:, None]; mix *= 0.95 / np.abs(mix).max(); sf.write('mix.wav', mix, SR)
print('bed and mix ok', round(NS / SR, 2), 's', 'voice/bed rms ratio while speaking', round(float(np.sqrt(np.mean(vo[m] ** 2)) / rb), 2))
