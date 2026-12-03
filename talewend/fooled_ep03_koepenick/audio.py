"""audio.py -> bed.wav (music and effects, 44.1 kHz stereo) and mix.wav (bed ducked under voice.wav). FOOLED 3, the Captain of Köpenick. All sound is synthesized here."""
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
def harp(f, d=0.7, dec=5.0):                       # harpsichord-like pluck: bright, many partials, fast decay
    t = tt(d); s = sum((0.9 ** k) * np.sin(2 * np.pi * f * k * t + k) * np.exp(-t * dec * (1 + 0.35 * k)) for k in range(1, 9))
    return s * np.minimum(1, t / 0.002) / 3
def sweep(f0, f1, d, dec=0, shape=1.0):
    t = tt(d); f = f0 + (f1 - f0) * (t / d) ** shape; s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.hanning(len(t))
    return s * np.exp(-t * dec) if dec else s
mtof = lambda m: 440.0 * 2 ** ((m - 69) / 12)
def organ(notes, d, a=0.4, r=0.6): t = tt(d); return sum(np.sin(2 * np.pi * mtof(n) * t) + 0.5 * np.sin(2 * np.pi * mtof(n + 12) * t) + 0.25 * np.sin(2 * np.pi * mtof(n + 19) * t) for n in notes) * env(d, a, r) / (2 * len(notes))
# ------------------------------------------------ music: a small paper-soldier march in C (oom-pah plus a snare tick), turning to C minor at "But look at the proof"
beat = 60 / 116; bar = 4 * beat
C, F, G7, Am, Cm, Ab, Fm, G = (48, 52, 55), (53, 57, 60), (55, 59, 62), (57, 60, 64), (48, 51, 55), (56, 60, 63), (53, 56, 60), (55, 59, 62)
majp, minp = [C, F, G7, C], [Cm, Ab, Fm, G]
proof = T(12, 'but') - 0.1; END = 60.78
def snare(t, g): add(bnoise(0.06, 1800, 7000, int(t * 113)) * np.exp(-tt(0.06) * 60), t, g)
nb = int(DUR / bar) + 2
for b in range(nb):
    t0 = b * bar
    for e in range(8):
        te = t0 + e * beat / 2
        if te > END - 0.05: break
        if 3.35 < te < 3.7: continue
        ch = (majp if te < proof else minp)[b % 4]
        if e % 2 == 0: add(harp(mtof(ch[0] - 12 + (7 if e % 4 == 2 else 0)), 0.5, 5.0), te, 0.1)
        else: add(harp(mtof(ch[1] + 12), 0.35, 7.0) + harp(mtof(ch[2] + 12), 0.35, 7.0), te, 0.04, pan=0.25)
        if te < proof and e in (1, 5): snare(te, 0.035)
        if te < proof and e == 3: snare(te, 0.025); snare(te + beat / 4, 0.02)
        if te > proof and e == 0: add(organ([n - 12 for n in ch], bar + 0.2, 0.3, 0.6), te, 0.05)
# ------------------------------------------------ effects
def knock(t, g=0.3, f=180): add(sweep(f * 1.6, f, 0.09, 30), t, g); add(bnoise(0.05, 400, 3500, int(t * 97)) * np.exp(-tt(0.05) * 70), t, g * 0.6)
def thunk(t, g=0.3): add(sweep(140, 55, 0.16, 14), t, g); add(bnoise(0.04, 200, 1800, int(t * 100)) * np.exp(-tt(0.04) * 80), t, g * 0.4)
def paper(t, d=0.3, g=0.1, seed=1): x = bnoise(d, 1500, 9000, seed) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 11 * tt(d)))) * env(d, 0.02, 0.1); add(x, t, g)
def fwip(t, g=0.1, seed=3): add(bnoise(0.18, 1200, 7000, seed) * (tt(0.18) / 0.18) ** 0.5 * np.exp(-tt(0.18) * 8), t, g); add(sweep(500, 1400, 0.12) * 0.3, t, g * 0.5)
def whoosh(t, d, lo=300, hi=7000, g=0.16, seed=1): x = bnoise(d, lo, hi, seed); e = (tt(d) / d) ** 1.6 * np.minimum(1, (d - tt(d)) / 0.08); add(x * e, t, g)
def flapsnd(t, n=6, g=0.07, seed=5): [add(bnoise(0.07, 200, 1500, seed + i) * np.hanning(int(SR * 0.07)), t + i * 0.11, g) for i in range(n)]
def tick(t, g=0.05): add(np.sin(2 * np.pi * 2200 * tt(0.012)) * np.hanning(int(SR * 0.012)), t, g)
def ding(t, g=0.1, base=1318.5): add(sum(harp(base * k, 1.2, 3.6) for k in (1, 1.5)), t, g)
def crackle(t, d, g=0.05):
    r = np.random.default_rng(int(t * 10)); x = np.zeros(int(SR * d))
    for i in r.integers(0, len(x) - 400, int(d * 60)): x[i:i + 300] += r.standard_normal(300) * np.exp(-np.arange(300) / 40)
    add(x * env(d, 0.2, 0.3), t, g)
def clink(t, g=0.05, f=2600): add(sum(np.sin(2 * np.pi * f * k * tt(0.25)) * np.exp(-tt(0.25) * (18 + 6 * k)) for k in (1, 1.53, 2.31)) / 3, t, g)
def shing(t, g=0.08): add(bnoise(0.35, 2500, 9000, int(t * 71)) * np.exp(-tt(0.35) * 7) * (tt(0.35) / 0.35) ** 0.2, t, g); clink(t + 0.02, g * 0.5, 3200)
def stomp(t, g=0.12): thunk(t, g); add(bnoise(0.05, 200, 1600, int(t * 53)) * np.exp(-tt(0.05) * 60), t, g * 0.5)
def murmur(t, d, g=0.03, seed=40): x = bnoise(d, 200, 900, seed) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.7 * tt(d)) * np.sin(2 * np.pi * 1.9 * tt(d))); add(x * env(d, 0.4, 0.5), t, g)
def slipsnd(t, g=0.32): thunk(t, g); add(bnoise(0.3, 100, 1200, int(t * 31)) * np.exp(-tt(0.3) * 10), t + 0.01, g * 0.45); paper(t - 0.06, 0.12, 0.06, int(t * 7))
def gtick(t, g=0.03): add(np.sin(2 * np.pi * 1700 * tt(0.02)) * np.hanning(int(SR * 0.02)), t, g); add(bnoise(0.02, 2000, 6000, int(t * 997)) * np.hanning(int(SR * 0.02)), t, g * 0.5)
# frame 0: the mayor's office: room tone, two blades cross over the cup with a ring, the hand stops at the saucer
add(bnoise(3.7, 120, 700, 2) * env(3.7, 0.2, 0.6), 0.0, 0.03)
shing(0.0, 0.1); shing(0.12, 0.08); clink(0.45, 0.05, 2100)
add(bnoise(0.4, 300, 2500, 3) * env(0.4, 0.05, 0.2), 0.7, 0.03); clink(T(1, 'wont') + 0.05, 0.06, 2900); shing(T(1, 'wont') + 0.1, 0.05)
whoosh(3.3, 0.35, 300, 6000, 0.12, 2); paper(3.5, 0.4, 0.09, 5)
# s02: out of the window, the square: crowd murmur, the cash chime
murmur(3.8, 6.4, 0.035, 41); ding(T(2, 'cash'), 0.07, 1318.5); ding(T(2, 'cash') + 0.12, 0.05, 1975.5)
# s03-s04: Berlin street: marching boots, HALT, the runner, the second squad, ten stamp together
paper(10.2, 0.4, 0.1, 6); fwip(10.25, 0.1, 7)
for k in range(int((T(3, 'stopped') + 0.1 - 10.3) / 0.25)): stomp(10.3 + k * 0.25, 0.05)
slipsnd(T(3, 'stopped') - 0.05, 0.3)
for k in range(6): stomp(13.2 + k * 0.13, 0.03)
for k in range(8): stomp(14.4 + k * 0.25, 0.05)
fwip(T(4, 'orders') - 0.15, 0.08, 8); tick(T(5, 'ten'), 0.06); ding(T(5, 'ten') + 0.02, 0.05, 1568); stomp(T(5, 'obey'), 0.2); stomp(T(5, 'obey') + 0.03, 0.12)
# s05-s07: tickets, bayonets, lunch
add(bnoise(1.5, 300, 3000, 9) * env(1.5, 0.3, 0.5), 18.2, 0.025)
slipsnd(T(5, 'buys') - 0.05, 0.28)
for i in range(10): paper(T(5, 'buys') - 0.1 + i * 0.07, 0.08, 0.035, 20 + i); tick(T(5, 'buys') + 0.35 + i * 0.07, 0.04)
slipsnd(T(5, 'fix'), 0.28)
for i in range(10): clink(T(5, 'fix') + 0.12 + i * 0.06, 0.05, 2400 + 60 * (i % 3)); tick(T(5, 'fix') + 0.12 + i * 0.06, 0.04)
slipsnd(T(5, 'lunch') - 0.1, 0.28)
for k in range(5): clink(21.25 + k * 0.17, 0.03, 3000 + 200 * (k % 2))
# s08: the town hall: crowd, NOBODY IN OR OUT, sentries step in
murmur(22.2, 2.6, 0.04, 42); slipsnd(T(6, 'nobody') - 0.05, 0.3); stomp(T(6, 'nobody') + 0.2, 0.1); stomp(T(6, 'nobody') + 0.35, 0.1)
# s09-s10: the warrant, the credentials
add(bnoise(4.2, 120, 700, 10) * env(4.2, 0.3, 0.5), 24.8, 0.025); fwip(T(7, 'warrant') - 0.1, 0.1, 11); knock(T(7, 'warrant') + 0.25, 0.08, 200)
fwip(T(8, 'my') - 0.1, 0.1, 12); stomp(T(8, 'credentials'), 0.08)
# s11: the treasurer: REFUSES, a step forward, THREAT
thunk(T(9, 'refuses'), 0.35); add(bnoise(0.3, 100, 1200, 13) * np.exp(-tt(0.3) * 10), T(9, 'refuses') + 0.01, 0.15)
stomp(T(9, 'threatened') - 0.1, 0.1); stomp(T(9, 'threatened') + 0.15, 0.1); slipsnd(T(9, 'threatened'), 0.28)
# s12: coins into two bags, the note, ties and wax, the receipt and its scratchy signature
for i in range(18): clink(32.25 + i * 0.06 + 0.4, 0.035, 2200 + 300 * ((i * 5) % 4))
paper(33.0, 0.4, 0.06, 14); add(sweep(900, 1300, 0.12) * 0.3, 33.6, 0.04); add(sweep(1100, 1500, 0.12) * 0.3, 33.7, 0.04); thunk(33.75, 0.08); thunk(33.85, 0.08)
paper(T(10, 'signs') - 0.25, 0.3, 0.07, 15)
add(bnoise(0.9, 2500, 8000, 16) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 9 * tt(0.9)))) * env(0.9, 0.05, 0.2), T(10, 'signs') + 0.05, 0.05)
ding(T(10, 'four'), 0.07, 1760)
# s13: hooves and wheels go right; the bags go left
for k in range(14): knock(T(11, 'mayor') + k * 0.2, 0.05 * (1 - k / 18), 330 + 40 * (k % 2))
add(bnoise(3.0, 60, 300, 17) * env(3.0, 0.4, 1.0), T(11, 'mayor'), 0.05)
for k in range(7): stomp(T(11, 'captain') - 0.2 + k * 0.24, 0.04)
fwip(T(11, 'guard'), 0.07, 18); fwip(T(11, 'bags') - 0.1, 0.08, 19)
# s14-s15: the lens; NONE; FALSE NAME
whoosh(40.6, 0.45, 300, 4000, 0.12, 21); tick(41.6, 0.05)
thunk(T(13, 'no') + 0.1, 0.38); add(bnoise(0.3, 100, 1200, 22) * np.exp(-tt(0.3) * 10), T(13, 'no') + 0.11, 0.16)
whoosh(43.0, 0.35, 400, 5000, 0.08, 23); thunk(T(13, 'false'), 0.4); add(bnoise(0.3, 100, 1200, 24) * np.exp(-tt(0.3) * 10), T(13, 'false') + 0.01, 0.17)
# s16: the junk shop pops up; hangers on the rail
paper(44.95, 0.45, 0.1, 25); fwip(45.0, 0.1, 26)
for k in range(4): clink(45.4 + k * 0.13, 0.03, 1800 + 150 * k)
ding(T(14, 'coat'), 0.04, 1318.5); fwip(T(14, 'potsdam'), 0.07, 27)
# s17: the cobbler's bench: a hammer on the last
paper(47.45, 0.45, 0.1, 28); fwip(47.5, 0.1, 29)
for k in range(5): knock(48.6 + k * 0.2, 0.09, 520)
fwip(T(15, 'wilhelm') - 0.1, 0.08, 30); fwip(T(15, 'ex-convict') - 0.05, 0.08, 31)
# s18: the paper clockwork: ticking gears, the stamp passed along, the doubt popped, the circle speeding up
whoosh(50.7, 0.4, 300, 5000, 0.1, 32)
tt0 = 50.9
while tt0 < END:
    gtick(tt0, 0.028 if tt0 < 58.1 else 0.036); tt0 += 0.28 if tt0 < 58.1 else max(0.12, 0.28 - 0.16 * min(1, (tt0 - 58.1) / 0.9))
thunk(51.0, 0.12); fwip(51.55, 0.08, 33); thunk(52.15, 0.14); ding(52.17, 0.04, 1568)
ts = T(17, 'the') + 0.05; fwip(ts, 0.08, 34); thunk(ts + 0.6, 0.14); fwip(T(17, 'prosecutor') - 0.05, 0.07, 35)
add(sweep(500, 900, 0.18) * 0.4, T(17, 'stopped'), 0.05)
land = T(17, 'obeyed') + 0.05; fwip(land - 0.55, 0.08, 36); thunk(land, 0.16); ding(land + 0.01, 0.06, 2093); add(sweep(900, 400, 0.2) * 0.4, land + 0.05, 0.04)
for k in range(5): fwip(58.25 + k * 0.55, 0.05, 37 + k)
ding(T(18, 'proof'), 0.05, 1568)
# end card: EXPOSED, the tally, the next stop
thunk(END, 0.6); add(bnoise(0.35, 100, 1200, 71) * np.exp(-tt(0.35) * 10), END, 0.26); paper(END - 0.05, 0.2, 0.08, 72)
for i, n in enumerate((60, 67, 72, 76, 79)): add(harp(mtof(n), 1.6, 2.4), END + 0.15 + i * 0.1, 0.08)
add(organ([36, 43, 48, 52], 2.7, 0.2, 1.2), END + 0.2, 0.09)
tick(END + 1.6, 0.07); ding(END + 1.65, 0.11, 1568); whoosh(END + 1.5, 0.4, 300, 6000, 0.12, 73)
bed = buf[:NS]; bed *= np.minimum(1, (DUR - np.arange(NS) / SR) / 0.5)[:, None]; bed /= max(1e-6, np.abs(bed).max()) / 0.8
sf.write('bed.wav', bed, SR)
v, vsr = sf.read('voice.wav'); v = resample_poly(v, SR, vsr); vo = np.zeros(NS); vo[:min(NS, len(v))] = v[:NS]
vo = sosfilt(butter(2, 70, 'hp', fs=SR, output='sos'), vo)
win = int(0.03 * SR); e = np.convolve(np.abs(vo), np.ones(win) / win, mode='same'); act = (e > 0.01).astype(float)
rel = int(0.3 * SR); sm = np.convolve(act, np.ones(rel) / rel, mode='same'); gain = 1.0 - 0.6 * np.clip(sm * 3, 0, 1)
bd = bed * gain[:, None]; m = act > 0.5
rb = np.sqrt(np.mean(bd[m] ** 2)); rv = np.sqrt(np.mean(vo[m] ** 2)); vo *= (rb * 3.6) / rv
mix = bd + vo[:, None]; mix *= 0.95 / np.abs(mix).max(); sf.write('mix.wav', mix, SR)
print('bed and mix ok', round(NS / SR, 2), 's', 'voice/bed rms ratio while speaking', round(float(np.sqrt(np.mean(vo[m] ** 2)) / rb), 2))
