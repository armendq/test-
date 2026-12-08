"""audio.py (the keeper's daughter, Lime Rock, Newport, 1869) -> bed.wav (effects and a soft pad, 44.1 kHz stereo) and mix.wav (bed ducked under voice.wav).
All sound is synthesized here; no music with words. Cut points mirror film.js (C, the haul, the postcard), keyed to timing.json.
The gale (wind and sea) runs under lines 1 to 5 and the loop shot; oar strokes follow her rowing cycle shot by shot; spray hits sit on the bursts;
the hull knocks at the haul; the kitchen has room tone and a stove crackle; the quay a harbour murmur and gulls; lines 7 to 9 a calm evening bed;
a soft paper stamp when the postcard lands."""
import json, numpy as np, soundfile as sf
from scipy.signal import resample_poly, butter, sosfilt
SR = 44100; TM = json.load(open('timing.json')); DUR = TM['dur']; NS = int(SR * DUR); buf = np.zeros((NS + SR, 2))
W = TM['w']; L = TM['lines']; LT = lambda i: L[i - 1]['t0']; LE = lambda i: L[i - 1]['t1']
def T(l, w, f=0.5):                      # a word's start; falls back to a fraction of its line like film.js TW()
    v = W.get(f'{l}:{w}')
    if v is None: print('T fallback', l, w); v = LT(l) + (LE(l) - LT(l)) * f
    return v
def add(x, t0, g=1.0, pan=0.0):
    i = int(t0 * SR)
    if i < 0: x = x[-i:]; i = 0
    j = min(len(buf), i + len(x))
    if j > i: buf[i:j, 0] += g * (1 - max(0, pan)) * x[:j - i]; buf[i:j, 1] += g * (1 + min(0, pan)) * x[:j - i]
tt = lambda d: np.arange(int(SR * d)) / SR
def bnoise(d, lo, hi, seed):
    n = max(2, int(SR * d)); r = np.random.default_rng(seed).standard_normal(n); F = np.fft.rfft(r); fr = np.fft.rfftfreq(n, 1 / SR)
    F[(fr < lo) | (fr > hi)] = 0; x = np.fft.irfft(F, n); return x / (np.max(np.abs(x)) + 1e-9)
def env(d, a=0.05, r=0.2): t = tt(d); return np.minimum(1, t / a) * np.minimum(1, np.maximum(0, d - t) / r)
def pluck(f, d=0.6, dec=6.0, bright=1.0):
    t = tt(d); s = np.sin(2 * np.pi * f * t) + 0.5 * bright * np.sin(4 * np.pi * f * t) * np.exp(-t * 8) + 0.25 * bright * np.sin(6 * np.pi * f * t) * np.exp(-t * 14)
    return s * np.exp(-t * dec) * np.minimum(1, t / 0.004)
def sweep(f0, f1, d, dec=0, shape=1.0):
    t = tt(d); f = f0 + (f1 - f0) * (t / d) ** shape; s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.hanning(len(t))
    return s * np.exp(-t * dec) if dec else s
mtof = lambda m: 440.0 * 2 ** ((m - 69) / 12)
def pad(notes, d, a=0.6, r=0.8): t = tt(d); return sum(np.sin(2 * np.pi * mtof(n) * t) + 0.3 * np.sin(2 * np.pi * mtof(n + 12) * t + 1) + 0.2 * np.sin(2 * np.pi * mtof(n) * 1.004 * t) for n in notes) * env(d, a, r) / len(notes)

# ------------------------------------------------ cut points (film.js)
C = dict(b=LT(2) - 0.12, c=LT(3) - 0.12, c2=T(3, 'sick', 0.27) - 0.15, c3=T(3, 'brother', 0.68) - 0.15, d=LT(4) - 0.12, d2=max(LT(5) + 0.9, T(5, 'hard', 0.45) - 0.35),
         f=LT(6) - 0.12, f2=T(6, 'town', 0.6) - 0.25, g=LT(7) - 0.12, h=LT(8) - 0.12, i=LT(9) - 0.12, j=LT(10) - 0.12)
tD = T(4, 'drag', 0.2); tH1 = tD - 0.25; tH2 = tH1 + 1.0; tR0 = max(tH2 + 0.9, C['d'] + 2.5); tTurn = max(tH2 + 0.95, T(4, 'lighthouse', 0.85) - 0.5)
TPC = T(10, 'gave', 0.74) - 0.3; LAST = L[-1]['t1']

# ------------------------------------------------ sound makers
def wind(t0, t1, g=0.06, seed=17, gust=0.23):                 # a gale: broad wind with gusts and a thin whistle
    d = t1 - t0; t = tt(d); gu = 0.55 + 0.45 * np.sin(2 * np.pi * gust * t + seed) ** 2
    x = bnoise(d, 180, 1400, seed) * gu + 0.25 * bnoise(d, 650, 950, seed + 1) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.37 * t + 2)) ** 3
    add(x * env(d, 0.6, 0.8), t0, g)
def sea(t0, t1, g=0.07, seed=21, per=3.4):                    # the swell: low surge with a hiss on each crest
    d = t1 - t0; t = tt(d); sw = (0.5 + 0.5 * np.sin(2 * np.pi * t / per)) ** 2
    x = bnoise(d, 40, 420, seed) * (0.45 + 0.55 * sw) + 0.35 * bnoise(d, 2500, 9000, seed + 2) * sw ** 3
    add(x * env(d, 0.6, 0.8), t0, g)
def lap(t0, t1, g=0.03, seed=31, per=1.9):                    # calm water lapping on stone or piles
    d = t1 - t0; t = tt(d); ph = (t / per) % 1; e = np.exp(-ph * 7) * (ph < 0.6)
    add(bnoise(d, 250, 2200, seed) * e * env(d, 0.4, 0.6), t0, g)
def splash(t, g=0.08, seed=2, d=0.35): add(bnoise(d, 400, 6500, seed) * np.exp(-tt(d) * (3.2 / d)) * np.minimum(1, tt(d) / 0.006), t, g)
def spray(t, g=0.12, seed=3):                                 # a burst over the bow: a thump of water, then the hiss of spray falling
    add(sweep(160, 60, 0.25, 9), t, g * 0.7); splash(t, g, seed, 0.5); add(bnoise(1.1, 2500, 11000, seed + 7) * env(1.1, 0.12, 0.8), t + 0.12, g * 0.45)
def catch(t, g=0.05, seed=4): add(sweep(190, 85, 0.13, 18), t, g); splash(t + 0.01, g * 0.6, seed, 0.22)   # the blade bites
def creak(t, g=0.018): add(sweep(620, 470, 0.16, shape=0.8) * (1 + 0.6 * np.sign(np.sin(2 * np.pi * 70 * tt(0.16)))), t, g)   # the oarlock at the finish
def knock(t, g=0.16, f=210): add(sweep(f, f * 0.55, 0.11, 22), t, g); add(bnoise(0.03, 600, 3500, int(t * 97)) * np.exp(-tt(0.03) * 90), t, g * 0.5)
def thud(t, g=0.16): add(sweep(110, 55, 0.2, 14), t, g); add(bnoise(0.07, 120, 900, int(t * 53)) * np.exp(-tt(0.07) * 40), t, g * 0.6)
def whoosh(t, d, lo=300, hi=7000, g=0.2, seed=1, rise=True):
    x = bnoise(d, lo, hi, seed); e = (tt(d) / d) ** (1.6 if rise else 0.6) * np.minimum(1, (d - tt(d)) / (0.08 if rise else d * 0.6)); add(x * e, t, g)
def cut(t, seed, g=0.05): whoosh(t - 0.1, 0.3, 300, 6000, g, seed)
def paperflick(t, g=0.08): add(bnoise(0.16, 1800, 9000, int(t * 13)) * np.exp(-tt(0.16) * 22) * np.minimum(1, tt(0.16) / 0.01), t, g)
def thunk(t, g=0.2): add(sweep(140, 55, 0.16, 14), t, g); add(bnoise(0.04, 200, 1800, int(t * 100)) * np.exp(-tt(0.04) * 80), t, g * 0.4)
def pop_(t, f=880, g=0.04): add(pluck(f, 0.18, 22, 0.4), t, g)
def room(t0, t1, g=0.012, seed=41): d = t1 - t0; add(bnoise(d, 70, 320, seed) * env(d, 0.2, 0.3), t0, g)
def crackle(t0, t1, g=0.05, seed=43, rate=7):                 # the stove: random small cracks
    r = np.random.default_rng(seed); t = t0
    while True:
        t += r.exponential(1 / rate)
        if t > t1: break
        d = 0.012 + 0.02 * r.random(); add(bnoise(d, 1200, 7000, int(t * 1000)) * np.exp(-tt(d) * 220), t, g * (0.4 + 0.6 * r.random()), pan=0.3 * (r.random() - 0.5))
def murmur(t0, t1, g=0.03, seed=5): d = t1 - t0; add(bnoise(d, 180, 900, seed) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.9 * tt(d)) ** 2) * env(d, 0.3, 0.5), t0, g)
def gull(t, g=0.035, pan=0.3):
    a = sweep(1500, 2100, 0.09); b = sweep(2100, 1300, 0.22, shape=0.7) * (1 + 0.3 * np.sin(2 * np.pi * 28 * tt(0.22))); add(np.concatenate([a, b, np.zeros(int(0.06 * SR)), b * 0.8]), t, g, pan)
def cheer(t, g=0.05, seed=8): d = 1.4; add(bnoise(d, 500, 3200, seed) * (0.7 + 0.3 * np.sin(2 * np.pi * 5 * tt(d))) * env(d, 0.15, 0.9), t, g)
def tick_(t, g=0.03): add(bnoise(0.008, 3000, 9000, int(t * 777)) * np.exp(-tt(0.008) * 500), t, g)

# ------------------------------------------------ rowing: catches and finishes in time with stroke() in film.js for each shot that shows her rowing
def rowing(t0, t1, rate, ph, g=0.05, seed=50):
    n0 = int(np.floor(t0 * rate + ph)) - 1
    for n in range(n0, n0 + int((t1 - t0) * rate) + 3):
        tc = (n - ph) / rate; tf = (n + 0.42 - ph) / rate
        if t0 <= tc < t1: catch(tc, g, seed + n)
        if t0 <= tf < t1: creak(tf, g * 0.35)
rowing(0.0, C['b'], 0.82, 0.1)                 # frame 0
rowing(C['b'], C['c'], 0.85, 0.3)              # closer, over her shoulder
rowing(C['c2'], C['c3'], 0.7, 0.55, 0.04)      # her face
rowing(C['c3'], C['d'], 0.85, 0.2, 0.035)      # the brother (her oars off frame)
rowing(C['d'], C['d'] + 0.5, 0.8, 0.0, 0.05)   # the hero: she rows in ...
rowing(tTurn, C['d2'], 0.8, 0.0, 0.03)         # ... and rows for the light (far off by then)
rowing(C['j'], DUR - 0.3, 0.82, 0.1, 0.05)     # the loop shot

# ------------------------------------------------ the gale: lines 1 to 5 and the loop; muffled through the walls in the kitchen
wind(0.0, C['d2'] + 0.3, 0.075, 17); sea(0.0, C['d2'] + 0.3, 0.085, 21)
whoosh(C['d'] + 0.05, 1.0, 200, 3500, 0.05, 60, rise=False)
dk = C['f'] - C['d2']; add(sosfilt(butter(2, 380, 'lp', fs=SR, output='sos'), bnoise(dk, 120, 1400, 71)) * env(dk, 0.15, 0.3), C['d2'], 0.02)
wind(C['j'] - 0.15, DUR, 0.07, 19); sea(C['j'] - 0.15, DUR, 0.08, 23)
# bursts and spray (frame 0, the wave under the hull, the mother's rock, the haul, the loop's surf)
spray(1.25, 0.11, 3); spray(3.25, 0.08, 4)
spray(T(2, 'swamped', 0.45) + 0.1, 0.09, 5); spray(T(2, 'spent', 0.85) - 0.1, 0.08, 12)
spray(C['c'] + 0.1, 0.08, 6); spray(C['c'] + 0.8, 0.07, 7)
spray(C['d'] + 0.25, 0.09, 8); spray(tR0 - 0.4, 0.08, 9)
spray(C['j'] + 0.9, 0.06, 10); spray(C['j'] + 3.2, 0.06, 11)
# the haul: her boat knocks the swamped hull, each man comes over the gunwale with a splash and a thud
knock(C['d'] + 0.55, 0.2, 200); knock(C['d'] + 0.72, 0.1, 240)
for th in (tH1, tH2): splash(th + 0.05, 0.12, int(th * 10), 0.5); thud(th + 0.62, 0.18); knock(th + 0.66, 0.08, 260)
# the frame-0 label ring and the cut stings: light
pop_(T(1, 'stockings', 0.85) - 0.05, 760, 0.035)
for k, sd in (('b', 11), ('c', 12), ('c2', 13), ('c3', 14), ('d', 15), ('d2', 16), ('f', 17), ('f2', 18), ('g', 19), ('j', 20)): cut(C[k], sd)
# her call and the brother at "goes"
pop_(T(3, 'calls', 0.6), 520, 0.03); knock(T(3, 'goes', 0.9) - 0.05, 0.06, 300)

# ------------------------------------------------ the kitchen: room tone, the stove, his breath back at "revive"
room(C['d2'], C['f'], 0.014); crackle(C['d2'], C['f'], 0.045)
add(bnoise(0.6, 300, 2500, 77) * env(0.6, 0.15, 0.4), T(5, 'revive', 0.85) - 0.1, 0.02)
# the watch: the lid clicks open, a soft ticking
tw = T(6, 'watch', 0.5) - 0.25; room(C['f'], C['f2'], 0.01, 42); pop_(tw + 0.3, 1800, 0.035); tick_(tw + 0.3, 0.05)
for k in range(int((C['f2'] - tw - 0.5) / 0.25)): tick_(tw + 0.55 + 0.25 * k, 0.018)
# the quay: a harbour murmur, gulls, a cheer as the boat is shown, water at the piles
murmur(C['f2'], C['g'] + 0.2, 0.03, 5); lap(C['f2'], C['g'] + 0.2, 0.02, 31, 1.6); cheer(C['f2'] + 0.35, 0.05)
for k, tg in enumerate((C['f2'] + 0.2, C['f2'] + 1.1, C['f2'] + 1.8)): gull(tg, 0.03, [-0.4, 0.5, -0.1][k])

# ------------------------------------------------ lines 7 to 9, the house across the years: a calm evening bed, a soft pad, the tag's small sounds
wind(C['g'], C['j'] + 0.2, 0.022, 81, gust=0.11); lap(C['g'], C['j'] + 0.2, 0.03, 33, 2.3)
beat = 60 / 66; bar = 4 * beat; Dm, Bb, F, Cc, Gm = (50, 53, 57), (46, 50, 53), (53, 57, 60), (48, 52, 55), (43, 46, 50)
seq = [Dm, Bb, F, Cc, Dm, Gm, F, Cc]
for b in range(int((C['j'] - C['g']) / bar) + 1):
    t0 = C['g'] + b * bar
    if t0 > C['j']: break
    ch = seq[b % len(seq)]; add(pad([n - 12 for n in ch], bar + 0.8, 0.8, 1.0), t0, 0.055)
    for e in (0, 3): add(pluck(mtof(ch[e % 3] + 12), 1.2, 3.0, 0.3), t0 + e * beat, 0.02)
t7 = T(7, 'keepers', 0.3) - 0.1; paperflick(t7, 0.06); pop_(t7 + 0.05, 660, 0.03)
for tm in (T(8, 'title', 0.5) - 0.15, T(8, 'then', 0.84) - 0.05, T(9, 'names', 0.75) + 0.05): whoosh(tm, 0.45, 800, 7000, 0.03, int(tm * 10)); paperflick(tm + 0.6, 0.05)
whoosh(C['h'] - 0.2, 0.9, 200, 3000, 0.02, 82, rise=False); whoosh(C['i'] - 0.15, 0.9, 200, 3000, 0.02, 83, rise=False)
paperflick(T(9, 'government', 0.4) - 0.2, 0.07)
tk = T(9, 'keeper', 0.95) + 0.05; pop_(tk, 880, 0.04); pop_(tk + 0.09, 1320, 0.03)

# ------------------------------------------------ the postcard: a soft paper stamp, no jingle; a small pop with the subscribe line
whoosh(TPC - 0.05, 0.4, 300, 6000, 0.08, 31); thunk(TPC + 0.42, 0.15); paperflick(TPC + 0.44, 0.06)
pop_(LAST + 0.05, 880, 0.03)

bed = buf[:NS]; bed *= np.minimum(1, (DUR - np.arange(NS) / SR) / 0.5)[:, None]; bed /= max(1e-6, np.abs(bed).max()) / 0.8
sf.write('bed.wav', bed, SR)
# ------------------------------------------------ mix: duck the bed under the voice (as ep12; the mux applies loudnorm I=-15 TP=-1.5)
v, vsr = sf.read('voice.wav'); v = resample_poly(v, SR, vsr); vo = np.zeros(NS); vo[:min(NS, len(v))] = v[:NS]
vo = sosfilt(butter(2, 70, 'hp', fs=SR, output='sos'), vo)
win = int(0.03 * SR); e = np.convolve(np.abs(vo), np.ones(win) / win, mode='same'); act = (e > 0.01).astype(float)
rel = int(0.3 * SR); sm = np.convolve(act, np.ones(rel) / rel, mode='same'); gain = 1.0 - 0.6 * np.clip(sm * 3, 0, 1)
bd = bed * gain[:, None]; m = act > 0.5
rb = np.sqrt(np.mean(bd[m] ** 2)); rv = np.sqrt(np.mean(vo[m] ** 2)); vo *= (rb * 3.6) / rv
mix = bd + vo[:, None]; mix *= 0.95 / np.abs(mix).max(); sf.write('mix.wav', mix, SR)
print('bed and mix ok', round(NS / SR, 2), 's', 'voice/bed rms ratio while speaking', round(float(np.sqrt(np.mean(vo[m] ** 2)) / rb), 2))
