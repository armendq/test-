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
# ------------------------------------------------ music: 96 bpm, A minor to C major. An unfinished line, a polite duel, a statement, the missing piece.
beat = 60 / 96; bar = 4 * beat
Am, F, C, G, Dm, E = (57, 60, 64), (53, 57, 60), (60, 64, 67), (55, 59, 62), (50, 53, 57), (52, 56, 59)
nb = int(DUR / bar) + 2
def section(t):
    return 0 if t < 9.6 else (1 if t < 30.2 else (2 if t < 40.2 else (3 if t < 51.0 else 4)))
prog0 = [Am, F, Dm, E]; prog1 = [Am, G, F, E]; prog2 = [Dm, Am, Dm, E]; prog3 = [F, G, C, Am]; prog4 = [F, G, C, C]
pat = [0, 2, 1, 2, 0, 2, 1, 2]
for b in range(nb):
    t0 = b * bar
    if t0 > DUR: break
    sc = section(t0 + 0.01); ch = [prog0, prog1, prog2, prog3, prog4][sc][b % 4]
    if sc == 0:                                   # the signing room and the dive: a held pad, a ticking pluck
        add(pad([n - 12 for n in ch], bar + 0.6, 0.6, 1.0), t0, 0.08)
        for e in (0, 3, 6): add(pluck(mtof(ch[e % 3] + 12), 0.9, 4.0, 0.4), t0 + e * beat / 2, 0.05)
    if sc == 1:                                   # the flag duel: a polite march, plucks and a bass on 1 and 3
        for e in range(8): add(pluck(mtof(ch[pat[e]] + 12), 0.35, 10, 0.8), t0 + e * beat / 2, 0.06 * (1.15 if e % 2 == 0 else 0.8), pan=0.3 * (1 if e % 2 else -1))
        for bt in (0, 2): add(pluck(mtof(ch[0] - 12), 0.7, 5.0, 0.3), t0 + bt * beat, 0.14)
        for e in range(8):
            if e % 2 == 1: add(bnoise(0.04, 5000, 11000, b * 8 + e) * np.exp(-tt(0.04) * 70), t0 + e * beat / 2, 0.018)
        add(pad([n - 12 for n in ch], bar + 0.3, 0.3, 0.6), t0, 0.035)
    if sc == 2:                                   # the statement: quiet, restrained
        add(pad([n - 12 for n in ch], bar + 0.6, 0.8, 1.0), t0, 0.08)
        for e in (0, 4): add(pluck(mtof(ch[e % 3]), 1.1, 3.2, 0.25), t0 + e * beat / 2, 0.05)
    if sc == 3:                                   # 2022 and the list: warm, rising
        add(pad(ch, bar + 0.4, 0.4, 0.8), t0, 0.06)
        for e in range(8): add(pluck(mtof(ch[pat[e]] + 12), 0.6, 6.0), t0 + e * beat / 2, 0.055, pan=0.25 * (1 if e % 2 else -1))
        for bt in range(4): add(pluck(mtof(ch[0] - 12), 0.5, 6.0, 0.3), t0 + bt * beat, 0.11 if bt % 2 == 0 else 0.07)
    if sc == 4:                                   # the gap and the postcard: open and bright
        add(pad([n - 12 for n in ch] + [ch[2]], bar + 0.8, 0.5, 1.2), t0, 0.09)
        for e in range(8): add(pluck(mtof(ch[pat[e]] + 12), 0.8, 4.5), t0 + e * beat / 2, 0.05, pan=0.25 * (1 if e % 2 else -1))
        for bt in (0, 2): add(pluck(mtof(ch[0] - 12), 1.1, 3.0, 0.2), t0 + bt * beat, 0.12)
# ------------------------------------------------ effects
def blip(t, f0=600, f1=1000, g=0.12, d=0.07, pan=0): add(sweep(f0, f1, d), t, g, pan)
def ding(t, g=0.14, base=1318.5): add(sum(pluck(base * k, 1.2, 3.6) for k in (1, 1.5, 2)), t, g)
def thunk(t, g=0.3): add(sweep(140, 55, 0.16, 14), t, g); add(bnoise(0.04, 200, 1800, int(t * 100)) * np.exp(-tt(0.04) * 80), t, g * 0.4)
def whoosh(t, d, lo=300, hi=7000, g=0.2, seed=1, rise=True):
    x = bnoise(d, lo, hi, seed); e = (tt(d) / d) ** (1.6 if rise else 0.6) * np.minimum(1, (d - tt(d)) / (0.08 if rise else d * 0.6)); add(x * e, t, g)
def step(t, g=0.1): add(sweep(110, 70, 0.09, 22), t, g); add(bnoise(0.03, 300, 1500, int(t * 31)) * np.exp(-tt(0.03) * 90), t, g * 0.3)
def paperflick(t, g=0.12): add(bnoise(0.16, 1800, 9000, int(t * 13)) * np.exp(-tt(0.16) * 22) * np.minimum(1, tt(0.16) / 0.01), t, g)
def shopbell(t, g=0.1): ding(t, g, 2093); ding(t + 0.11, g * 0.8, 2637)
def squeak(t, g=0.05): add(sweep(900, 1400, 0.25, shape=0.7) * (1 + 0.5 * np.sin(2 * np.pi * 40 * tt(0.25))), t, g)
def pop_(t, f=880, g=0.06): add(pluck(f, 0.18, 22, 0.4), t, g)
def clink(t, g=0.08): ding(t, g, 2637); ding(t + 0.05, g * 0.6, 3520)
def chop(t0, t1, g=0.06):                       # a helicopter rotor: band noise chopped at 16 Hz
    d = t1 - t0; x = bnoise(d, 120, 900, 77) * (0.55 + 0.45 * np.sign(np.sin(2 * np.pi * 16 * tt(d)))) * env(d, 0.3, 0.4); add(x, t0, g)
# frame 0: pens scratch, the gap rings
add(bnoise(2.3, 2500, 8000, 2) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 3 * tt(2.3)))) * env(2.3, 0.1, 0.3), 0.05, 0.035); blip(1.9, 900, 1300, 0.08)
# the dive, the lines, the pin
whoosh(2.85, 0.6, 300, 7000, 0.16, 4); add(bnoise(6.0, 200, 1200, 5) * env(6.0, 1.0, 1.5), 3.2, 0.03)
s0 = T(2, 'split') - 0.3; add(sweep(300, 700, T(2, 'except') + 0.1 - s0, shape=0.8), s0, 0.05)
blip(T(2, 'nineteen') - 0.1, 500, 900, 0.09); blip(T(2, 'canada') - 0.1, 600, 800, 0.08, pan=-0.4); blip(T(2, 'denmark') - 0.1, 800, 600, 0.08, pan=0.4)
hit = T(2, 'rock') - 0.1; add(sweep(1500, 520, 0.45, shape=1.6), hit - 0.45, 0.05); thunk(hit, 0.32); ding(hit + 0.02, 0.12)
pop_(T(2, 'claim') - 0.1, 660, 0.07); pop_(T(2, 'claim') - 0.02, 880, 0.07)
# 1984: steps, the flag, the bottle, the note
for i in range(5): step(T(3, 'land') - 0.3 + i * 0.22, 0.07)
blip(T(3, 'nineteen') - 0.1, 500, 900, 0.09); thunk(T(3, 'plant') - 0.05, 0.26); add(bnoise(0.35, 400, 3000, 8) * env(0.35, 0.02, 0.3), T(3, 'flag'), 0.05)
clink(T(3, 'bottle') - 0.15, 0.08); paperflick(T(4, 'note') - 0.05); ding(T(4, 'welcome') - 0.05, 0.1, 1318.5)
# Canada lands: steps, the sign, the flag, the whisky
for i in range(5): step(T(5, 'lands') - 0.2 + i * 0.22, 0.07)
thunk(T(5, 'sign') - 0.1, 0.22); thunk(T(5, 'flag') - 0.1, 0.26); clink(T(5, 'whisky') - 0.2, 0.09)
# later visits: flags and bottles pile up
t0, t1 = T(6, 'visits') - 0.2, T(6, 'bottles') + 0.3
for i in range(4): thunk(lerp_ := t0 + (t1 - t0) * i / 4, 0.12)
for i in range(6): clink(t0 + 0.3 + (t1 - t0 - 0.3) * i / 6, 0.05)
# 2005: stones, the helicopter, the protest stamp
blip(T(7, 'two') - 0.1, 500, 900, 0.09)
m0, m1 = T(7, 'stone') - 0.2, T(7, 'marker') + 0.3
for i in range(9): thunk(m0 + (m1 - m0) * (i + 0.5) / 9, 0.1)
chop(T(7, 'flies') - 0.7, T(7, 'minister') + 0.8, 0.07); thunk(T(7, 'minister') - 0.05, 0.16)
thunk(T(7, 'protests') - 0.12, 0.34); paperflick(T(7, 'protests') - 0.2, 0.1)
# New York: the statement card
paperflick(T(8, 'september') - 0.1); ding(T(8, 'september'), 0.07, 1174.7)
# low key and restrained: tiptoe plucks
for i in range(9): add(pluck(mtof(76 + (i % 3) * 2), 0.18, 18, 0.5), 37.3 + i * 0.32, 0.045)
ding(T(10, 'low') - 0.1, 0.06, 1568)
# 2022: the calendar, the flags, the line down the ravine
whoosh(40.1, 0.5, 300, 7000, 0.12, 6)
ct = 40.25; n = 0
while ct < 40.75: add(np.sin(2 * np.pi * 1800 * tt(0.012)) * np.hanning(int(SR * 0.012)), ct, 0.04); ct += 0.03 + n * 0.002; n += 1
thunk(40.78, 0.18); thunk(T(11, 'sign') - 0.05, 0.22); ding(T(11, 'sign') + 0.05, 0.08, 1318.5)
s0 = T(11, 'line') - 0.15; add(sweep(400, 900, T(11, 'island') + 0.1 - s0, shape=0.8), s0, 0.05); ding(T(11, 'island') + 0.1, 0.1, 1568)
# the list of points: the paper, the island rises out of the gap, row 122
paperflick(45.5, 0.12); whoosh(T(12, 'points') - 0.1, 0.8, 200, 4000, 0.12, 11); thunk(T(12, 'points') + 0.7, 0.2); ding(T(12, 'points') + 0.72, 0.1, 1174.7)
blip(T(13, 'twenty-two') - 0.15, 900, 600, 0.09)
# the map: line 1 stops, line 2 restarts, the gap, 49 years
add(sweep(300, 700, 0.4, shape=0.8), 51.0, 0.05); ding(T(13, 'south') - 0.05, 0.08, 1318.5)
s0 = T(13, 'restarts') - 0.1; add(sweep(500, 1000, T(13, 'twenty-three') + 0.5 - s0, shape=0.8), s0, 0.05); ding(T(13, 'twenty-three'), 0.08, 1568)
add(sweep(600, 1200, 0.5, shape=0.7), T(14, 'between') - 0.1, 0.06); ding(T(14, 'kilometres') - 0.3, 0.1, 1318.5); thunk(T(14, 'no') - 0.1, 0.24); pop_(T(14, 'forty-nine') - 0.3, 880, 0.08)
# the postcard, then the subscribe line
pc = T(15, 'one') - 0.15; whoosh(pc - 0.05, 0.4, 300, 6000, 0.16, 6); thunk(pc + 0.42, 0.22); ding(pc + 0.45, 0.12, 1174.7); ding(pc + 0.68, 0.09, 1760)
LAST = TM['lines'][-1]['t1']; ding(LAST + 0.05, 0.07, 2093)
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
