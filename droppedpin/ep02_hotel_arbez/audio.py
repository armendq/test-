"""audio.py -> bed.wav (music and effects, 44.1 kHz stereo) and mix.wav (bed ducked under voice.wav). All sound is synthesized here."""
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
def env(d, a=0.05, r=0.2): t = tt(d); return np.minimum(1, t / a) * np.minimum(1, (d - t) / r)
def pluck(f, d=0.6, dec=6.0, bright=1.0):
    t = tt(d); s = np.sin(2 * np.pi * f * t) + 0.5 * bright * np.sin(4 * np.pi * f * t) * np.exp(-t * 8) + 0.25 * bright * np.sin(6 * np.pi * f * t) * np.exp(-t * 14)
    return s * np.exp(-t * dec) * np.minimum(1, t / 0.004)
def sweep(f0, f1, d, dec=0, shape=1.0):
    t = tt(d); f = f0 + (f1 - f0) * (t / d) ** shape; s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.hanning(len(t))
    return s * np.exp(-t * dec) if dec else s
mtof = lambda m: 440.0 * 2 ** ((m - 69) / 12)
def pad(notes, d, a=0.6, r=0.8): t = tt(d); return sum(np.sin(2 * np.pi * mtof(n) * t) + 0.35 * np.sin(2 * np.pi * mtof(n + 12) * t + 1) + 0.2 * np.sin(2 * np.pi * mtof(n) * 1.004 * t) for n in notes) * env(d, a, r) / len(notes)
# ------------------------------------------------ music: 96 bpm, A minor. Standoff, tension, dark room, hope, the 1862 trick, resolve.
beat = 60 / 96; bar = 4 * beat
Am, F, C, G, Dm, E = (57, 60, 64), (53, 57, 60), (60, 64, 67), (55, 59, 62), (62, 65, 69), (52, 56, 59)
prog = [Am, Am, F, E, Am] + [Dm, Am, E, E] + [Am, F, E] + [C, G] + [Am, C, F, G, C] + [F, G, Am, F, C, C]
sect = [0] * 5 + [1] * 4 + [2] * 3 + [3] * 2 + [4] * 5 + [5] * 6
pat = [0, 1, 2, 1, 0, 2, 1, 2]
for b, (ch, sc) in enumerate(zip(prog, sect)):
    t0 = b * bar
    if t0 > DUR: break
    if sc in (0, 1):                               # standoff: low pulse, dark pad, a tick that tightens
        for bt in range(4): add(pluck(mtof(ch[0] - 12), 0.5, 7.0, 0.3), t0 + bt * beat, 0.15 if sc == 0 else 0.17)
        add(pad([n - 12 for n in ch], bar + 0.4), t0, 0.07)
        if sc == 1:
            for e in range(8): add(pluck(mtof(ch[2] + 12), 0.2, 16), t0 + e * beat / 2, 0.035 + 0.004 * e, pan=0.3 * (1 if e % 2 else -1))
    if sc == 2:                                    # the room downstairs: slow and dark
        add(pad([n - 12 for n in ch], bar + 0.6, 0.9, 1.0), t0, 0.10)
        for e in (0, 3, 6): add(pluck(mtof(ch[e % 3] - 12), 1.2, 3.0, 0.2), t0 + e * beat / 2, 0.08)
    if sc == 3:                                    # the way out: open chords
        add(pad(ch, bar + 0.5, 0.5, 0.9), t0, 0.09)
        for e in range(8): add(pluck(mtof(ch[pat[e]] + 12), 0.7, 5.0), t0 + e * beat / 2, 0.06, pan=0.25 * (1 if e % 2 else -1))
    if sc == 4:                                    # 1862: a light, sly pluck
        for e in range(8):
            if e in (3, 6) and b % 2 == 0: continue
            add(pluck(mtof(ch[pat[e]] + 12 + (12 if e == 5 else 0)), 0.5, 7.5), t0 + e * beat / 2, 0.075 * (1.15 if e % 2 == 0 else 0.8), pan=0.25 * (1 if e % 2 else -1))
        for bt in (0, 2): add(pluck(mtof(ch[0] - 12), 0.9, 3.5, 0.2), t0 + bt * beat, 0.13)
        for e in range(8):
            if e % 2 == 1: add(bnoise(0.05, 5000, 11000, b * 8 + e) * np.exp(-tt(0.05) * 60), t0 + e * beat / 2, 0.024)
    if sc == 5:                                    # the reveal and the way home
        add(pad([n - 12 for n in ch] + [ch[2]], bar + 0.8, 0.5, 1.2), t0, 0.10)
        for e in range(8): add(pluck(mtof(ch[pat[e]] + 12), 0.8, 4.5), t0 + e * beat / 2, 0.055 * (1.1 if e % 2 == 0 else 0.8), pan=0.25 * (1 if e % 2 else -1))
        for bt in (0, 2): add(pluck(mtof(ch[0] - 12), 1.1, 3.0, 0.2), t0 + bt * beat, 0.12)
# ------------------------------------------------ effects
def blip(t, f0=600, f1=1000, g=0.12, d=0.07, pan=0): add(sweep(f0, f1, d), t, g, pan)
def ding(t, g=0.14, base=1318.5): add(sum(pluck(base * k, 1.2, 3.6) for k in (1, 1.5, 2)), t, g)
def thunk(t, g=0.3): add(sweep(140, 55, 0.16, 14), t, g); add(bnoise(0.04, 200, 1800, int(t * 100)) * np.exp(-tt(0.04) * 80), t, g * 0.4)
def whoosh(t, d, lo=300, hi=7000, g=0.2, seed=1, rise=True):
    x = bnoise(d, lo, hi, seed); e = (tt(d) / d) ** (1.6 if rise else 0.6) * np.minimum(1, (d - tt(d)) / (0.08 if rise else d * 0.6)); add(x * e, t, g)
def knock(t, g=0.16, f=420): add(pluck(f, 0.12, 40, 0.6), t, g); add(bnoise(0.03, 900, 5000, int(t * 97)) * np.exp(-tt(0.03) * 110), t, g * 0.5)
def step(t, g=0.1): add(sweep(110, 70, 0.09, 22), t, g); add(bnoise(0.03, 300, 1500, int(t * 31)) * np.exp(-tt(0.03) * 90), t, g * 0.3)
def paperflick(t, g=0.12): add(bnoise(0.16, 1800, 9000, int(t * 13)) * np.exp(-tt(0.16) * 22) * np.minimum(1, tt(0.16) / 0.01), t, g)
def shot(t, g=0.34, seed=5): add(bnoise(0.3, 150, 7000, seed) * np.exp(-tt(0.3) * 18) * np.minimum(1, tt(0.3) / 0.002), t, g); add(sweep(180, 50, 0.22, 12), t, g * 0.9); add(bnoise(0.5, 300, 2500, seed + 9) * np.exp(-tt(0.5) * 7), t + 0.03, g * 0.18)
def drone(t0, t1, f=55, g=0.05): d = t1 - t0; t = tt(d); add((np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.5 * t + 0.3) + 0.3 * np.sin(2 * np.pi * f * 2.01 * t)) * env(d, 0.5, 0.6), t0, g)
CUT = dict(far=4.05, hide=7.95, says=9.72, bluff=11.95, roof=13.45, stair=15.25, neutral=16.22, boot=18.1, down=21.25, limits=26.75, escape=28.85, pic=32.72, treaty=35.05, build=41.98, rights=48.38, through=54.9, dining=57.1, across=58.02, free=59.35)
# the standoff on the stairs
thunk(0.02, 0.3); step(0.3, 0.14); drone(0.0, 4.0, 55, 0.05)
# the pin drops on the house on the line
add(sweep(1500, 520, 0.5, shape=1.6), 4.1, 0.05); thunk(4.62, 0.34); ding(4.64, 0.13); blip(T(2, 'nineteen') - 0.05, 500, 900, 0.1, 0.09)
add(bnoise(0.6, 80, 500, 3) * env(0.6, 0.2, 0.3), T(2, 'held') - 0.1, 0.12); blip(T(2, 'french') - 0.1, 600, 500, 0.1, 0.1); blip(T(2, 'border') - 0.1, 700, 1100, 0.1)
# upstairs: two heartbeats, a held breath
for tb in (CUT['hide'] + 0.12, CUT['hide'] + 0.42, CUT['hide'] + 0.98, CUT['hide'] + 1.28): add(sweep(70, 45, 0.14, 10), tb, 0.26)
blip(T(2, 'hiding'), 700, 1100, 0.09)
# her line
ding(T(3, 'switzerland'), 0.1, 1568); blip(T(3, 'switzerland'), 600, 1000, 0.08)
# a bluff, one building, one roof, one staircase
blip(T(4, 'bluff') - 0.1, 500, 700, 0.1, 0.08); blip(T(4, 'bluff') + 0.02, 700, 1050, 0.1, 0.1)
for wd, f in (('building', 660), ('roof', 784), ('staircase', 988)): blip(T(4, wd) - 0.12, f, f * 1.4, 0.11, 0.08)
for i in range(4): step(CUT['stair'] + 0.1 + i * 0.22, 0.1)
# neutral ground, and the boot over the painted step
blip(16.45, 500, 800, 0.08); blip(T(5, 'switzerland'), 700, 1100, 0.09); ding(T(5, 'neutral'), 0.1, 1318.5)
add(sweep(180, 420, 0.3, shape=0.6) * (1 + 0.4 * np.sin(2 * np.pi * 31 * tt(0.3))), 18.15, 0.07)
ct = T(5, 'step') + 0.1
while ct < T(5, 'ground'): add(np.sin(2 * np.pi * 1500 * tt(0.012)) * np.hanning(int(SR * 0.012)), ct, 0.03); ct += 0.07
drone(18.1, 21.2, 49, 0.06); blip(T(5, 'neutral') - 0.4, 700, 1100, 0.09); blip(T(5, 'ground') - 0.5, 600, 1000, 0.09); step(T(5, 'ground') + 0.55, 0.2)
# downstairs. Shots in the French half of the room.
drone(21.25, 26.7, 46, 0.05); sh = T(6, 'shots')
for i, dt in enumerate((0.02, 0.3, 0.62, 1.0, 1.25)): shot(sh + dt, 0.3 if i < 3 else 0.22, 5 + i)
add(sweep(900, 700, 0.5, 4) * 0.5, sh + 0.1, 0.03)
# off limits
whoosh(CUT['limits'], 0.9, 200, 5000, 0.16, 8); thunk(T(7, 'off') - 0.05, 0.3); ding(T(7, 'off') - 0.03, 0.08, 987.8)
# the way out
for i in range(11): step(CUT['escape'] + 0.2 + i * 0.33, 0.07)
ding(T(8, 'hundreds') - 0.1, 0.13, 1046.5); ding(T(8, 'hundreds') + 0.12, 0.09, 1568)
# the old picture, and back to 1862
blip(T(9, 'loophole') - 0.05, 600, 1000, 0.1); whoosh(34.3, 0.9, 200, 6000, 0.2, 2)
blip(T(10, 'december') - 0.1, 500, 900, 0.11, 0.09); paperflick(T(10, 'signed') - 0.1)
sc0 = T(10, 'signed'); d = T(10, 'treaty') + 0.3 - sc0; add(bnoise(d, 2500, 8000, 14) * (0.5 + 0.5 * np.sin(2 * np.pi * 9 * tt(d)) ** 2) * env(d, 0.03, 0.08), sc0, 0.04)
m0 = T(10, 'moved') - 0.05; d = T(10, 'border') + 0.55 - m0; add(sweep(300, 900, d, shape=0.8), m0, 0.06); thunk(T(10, 'border') + 0.5, 0.2)
ct = T(10, 'took'); n = 0
while ct < T(10, 'days') + 0.25: add(np.sin(2 * np.pi * 1900 * tt(0.014)) * np.hanning(int(SR * 0.014)), ct, 0.045); ct += 0.035 + n * 0.0016; n += 1
ding(T(10, 'days') + 0.27, 0.12, 1318.5); blip(T(10, 'effect') - 0.05, 600, 1000, 0.09)
# the house goes up in the gap
h0, h1 = T(11, 'smuggler') - 0.1, T(11, 'line') + 0.35; blip(T(11, 'gap') - 0.25, 500, 900, 0.1)
ct = h0 + 0.1
while ct < h1 - 0.05: knock(ct, 0.15, 380 + 60 * ((int(ct * 10)) % 3)); ct += 2 * np.pi / 16
for q, f in ((0.0, 392), (0.3, 494), (0.6, 587)): blip(h0 + q * (h1 - h0), f, f * 1.5, 0.11, 0.1)
thunk(h0 + 0.97 * (h1 - h0), 0.34); ding(h1, 0.1, 1174.7)
for wd in ('bar', 'shop'): blip(T(11, wd) - 0.1, 700, 1100, 0.11); ding(T(11, wd) - 0.08, 0.06, 1568)
# article VII, the stones, the house stays
paperflick(T(12, 'treaty') - 0.1); thunk(T(12, 'rights') + 0.1, 0.3); blip(T(12, 'by') - 0.05, 600, 1000, 0.09)
sv = T(12, 'saved'); thunk(sv - 0.05, 0.36); thunk(sv + 0.22, 0.32); ding(sv + 0.02, 0.13, 1318.5)
# the line runs through the house, the dining room, the stairs
z0 = T(12, 'border') - 0.1; d = T(12, 'it') + 0.25 - z0; add(sweep(400, 1400, d, shape=1.2), z0, 0.07); ding(T(12, 'it') + 0.25, 0.08, 1760)
blip(CUT['dining'] + 0.02, 600, 1000, 0.1); add(sweep(500, 1500, 0.7, shape=1.0), CUT['across'], 0.07); ding(CUT['across'] + 0.73, 0.1, 1568)
# freedom, and the postcard
for i in range(7): step(CUT['free'] + 0.1 + i * 0.3, 0.07)
pc = T(13, 'halfway') + 0.13; whoosh(pc - 0.05, 0.4, 300, 6000, 0.16, 6); thunk(pc + 0.42, 0.22); ding(pc + 0.45, 0.12, 1174.7); ding(pc + 0.68, 0.09, 1760)
bed = buf[:NS]; bed *= np.minimum(1, (DUR - np.arange(NS) / SR) / 0.5)[:, None]; bed /= max(1e-6, np.abs(bed).max()) / 0.8
sf.write('bed.wav', bed, SR)
# ------------------------------------------------ mix: duck the bed under the voice
v, vsr = sf.read('voice.wav'); v = resample_poly(v, SR, vsr); vo = np.zeros(NS); vo[:min(NS, len(v))] = v[:NS]
vo = sosfilt(butter(2, 70, 'hp', fs=SR, output='sos'), vo)
win = int(0.03 * SR); e = np.convolve(np.abs(vo), np.ones(win) / win, mode='same'); act = (e > 0.01).astype(float)
rel = int(0.3 * SR); sm = np.convolve(act, np.ones(rel) / rel, mode='same'); gain = 1.0 - 0.6 * np.clip(sm * 3, 0, 1)
bd = bed * gain[:, None]; m = act > 0.5
rb = np.sqrt(np.mean(bd[m] ** 2)); rv = np.sqrt(np.mean(vo[m] ** 2)); vo *= (rb * 3.6) / rv
mix = bd + vo[:, None]; mix *= 0.95 / np.abs(mix).max(); sf.write('mix.wav', mix, SR)
print('bed and mix ok', round(NS / SR, 2), 's', 'voice/bed rms ratio while speaking', round(float(np.sqrt(np.mean(vo[m] ** 2)) / rb), 2))
