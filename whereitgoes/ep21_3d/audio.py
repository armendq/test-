"""audio.py -> bed.wav (music and effects, 44.1 kHz stereo) and mix.wav (bed ducked under voice.wav). Where It Goes 21 (why trucks drive with wheels in the air). All sound is synthesized here."""
import json, numpy as np, soundfile as sf
from scipy.signal import resample_poly, butter, sosfilt
SR = 44100; TM = json.load(open('timing.json')); DUR = TM['dur']; LAST = TM['last']; NS = int(SR * DUR); buf = np.zeros((NS + SR * 2, 2))
Wd = TM['w']; T = lambda l, w: Wd[f'{l}:{w}']
def add(x, t0, g=1.0, pan=0.0):
    i = int(t0 * SR)
    if i < 0: x = x[-i:]; i = 0
    j = min(len(buf), i + len(x))
    if j > i: buf[i:j, 0] += g * (1 - max(0, pan)) * x[:j - i]; buf[i:j, 1] += g * (1 + min(0, pan)) * x[:j - i]
tt = lambda d: np.arange(int(SR * d)) / SR
def bnoise(d, lo, hi, seed):
    n = int(SR * d); r = np.random.default_rng(seed).standard_normal(n); F = np.fft.rfft(r); fr = np.fft.rfftfreq(n, 1 / SR)
    F[(fr < lo) | (fr > hi)] = 0; x = np.fft.irfft(F, n); return x / (np.max(np.abs(x)) + 1e-9)
def env(d, a=0.05, r=0.2): t = tt(d); return np.minimum(1, t / a) * np.minimum(1, np.maximum(0, d - t) / r)
mtof = lambda m: 440.0 * 2 ** ((m - 69) / 12)
def sweep(f0, f1, d, dec=0, shape=1.0):
    t = tt(d); f = f0 + (f1 - f0) * (t / d) ** shape; s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.hanning(len(t))
    return s * np.exp(-t * dec) if dec else s
def pluck(f, d=0.5, dec=6.0, k=6):
    t = tt(d); s = sum((0.7 ** i) * np.sin(2 * np.pi * f * i * t + i) * np.exp(-t * dec * (1 + 0.3 * i)) for i in range(1, k + 1)); return s * np.minimum(1, t / 0.003) / 2
def pad(notes, d, a=0.8, r=1.2):
    t = tt(d); s = sum(np.sin(2 * np.pi * mtof(n) * t + 0.3 * np.sin(2 * np.pi * 0.2 * t)) + 0.35 * np.sin(2 * np.pi * mtof(n) * 2.003 * t) for n in notes) / len(notes)
    return s * env(d, a, r)
# the cuts, as in film.js
C = dict(s02=T(2, 'that') - 0.14, s03=T(2, 'lifted') - 0.18, s04=T(3, 'wheels') - 0.03, s04b=T(3, 'put') - 0.07, s05=T(4, 'the') - 0.02, s05b=T(4, 'his') - 0.3, s05c=T(4, 'hers') - 0.1, s06=T(5, 'so') - 0.02,
         s07=T(6, 'his') - 0.02, s07b=T(6, 'it') - 0.05, s08=T(7, 'hers') - 0.02, s08b=T(7, 'in') - 0.06, s08c=T(7, 'lifted') - 0.07, s09=T(8, 'overnight') + 0.01, s09b=T(8, 'and') - 0.05, s10=T(9, 'now'),
         s11=T(11, 'so'), s12=T(12, 'load') + 0.03, s13=T(13, 'air') - 0.02, s14=T(14, 'a') + 0.05, s15=T(15, 'those') + 0.01)
# ------------------------------------------------ music: a light daylight pluck in C major; at the mechanism (line 13) it lifts to F and G
bpm = 100; beat = 60 / bpm; bar = 4 * beat
turn = C['s13']
prog1 = [(48, 52, 55), (45, 48, 52), (41, 45, 48), (43, 47, 50)]          # C Am F G
prog2 = [(41, 45, 48), (43, 47, 50), (48, 52, 55), (45, 48, 52)]          # F G C Am
END = LAST + 0.1
for b in range(int(END / bar) + 1):
    t0 = b * bar; ch = (prog1 if t0 < turn else prog2)[b % 4]
    if t0 < END: add(pad(list(ch), min(bar + 0.6, END - t0 + 0.4), 0.5, 0.8), t0, 0.05)
    for e in range(8):
        te = t0 + e * beat / 2
        if te >= END - 0.05: break
        if e % 2 == 0: x = np.sin(2 * np.pi * mtof(ch[0] - 12) * tt(0.25)) * env(0.25, 0.005, 0.15); add(x, te, 0.09)
        add(pluck(mtof(ch[[0, 1, 2, 1, 2, 0, 1, 2][e]] + 12), 0.35, 8.0), te, 0.045 if te < turn else 0.06, pan=0.25 if e % 2 else -0.25)
        if te >= turn and e % 4 == 2: add(bnoise(0.03, 6000, 12000, b * 8 + e) * np.exp(-tt(0.03) * 120), te, 0.025)
# ------------------------------------------------ effects
def thunk(t, g=0.3): add(sweep(150, 50, 0.2, 12), t, g); add(bnoise(0.05, 200, 2000, int(t * 100)) * np.exp(-tt(0.05) * 70), t, g * 0.5)
def whoosh(t, d, lo=300, hi=7000, g=0.12, seed=1): x = bnoise(d, lo, hi, seed); e = (tt(d) / d) ** 1.6 * np.minimum(1, (d - tt(d)) / 0.08); add(x * e, t, g)
def tick(t, g=0.05, f=2200): add(np.sin(2 * np.pi * f * tt(0.012)) * np.hanning(int(SR * 0.012)), t, g)
def chime(t, g=0.08): [add(np.sin(2 * np.pi * mtof(n) * tt(1.2)) * np.exp(-tt(1.2) * 4), t + i * 0.08, g) for i, n in enumerate((84, 88, 91))]
def stampfx(t, g=0.45): thunk(t, g); add(bnoise(0.12, 300, 3000, int(t * 77)) * np.exp(-tt(0.12) * 30), t, g * 0.4)
def boing(t, g=0.07, f0=250, f1=700): add(sweep(f0, f1, 0.35, 6), t, g)
def blip(t, g=0.03, f0=500, f1=1300): add(sweep(f0, f1, 0.06, 20), t, g)
def ding(t, g=0.08, n=88): add((np.sin(2 * np.pi * mtof(n) * tt(1.0)) + 0.4 * np.sin(2 * np.pi * mtof(n) * 2.76 * tt(1.0))) * np.exp(-tt(1.0) * 5), t, g)
def paper(t, g=0.2, seed=5): add(bnoise(0.09, 600, 9000, seed) * np.exp(-tt(0.09) * 35), t, g); thunk(t + 0.01, g * 0.5)
def sparkle(t, g=0.05): [add(np.sin(2 * np.pi * mtof(n) * tt(0.6)) * np.exp(-tt(0.6) * 6), t + i * 0.04, g * (0.8 ** i)) for i, n in enumerate((96, 100, 103, 108))]
def cut(t, g=0.09, seed=1): whoosh(t - 0.1, 0.3, 300, 6000, g, seed)
def hiss(t, d, g=0.07, seed=1, up=True):                                       # compressed air: a hiss that opens fast and tails off, with a faint pneumatic whine under it (rising when the axle lifts, falling when it is pushed down)
    x = tt(d); e = np.minimum(1, x / 0.03) * np.exp(-x * (1.6 / d)) * np.minimum(1, (d - x) / 0.06)
    add(bnoise(d, 2500, 11000, seed) * e, t, g); add(bnoise(d, 700, 2400, seed + 3) * e, t, g * 0.35)
    f0, f1 = (150, 260) if up else (240, 130); add(sweep(f0, f1, d, 0) * 0.6, t, g * 0.5)
def psst(t, g=0.06, seed=2): add(bnoise(0.16, 3500, 12000, seed) * np.exp(-tt(0.16) * 22), t, g)       # the valve shuts
def clunk(t, g=0.2): add(sweep(190, 80, 0.12, 22), t, g); add(bnoise(0.04, 500, 4000, int(t * 91)) * np.exp(-tt(0.04) * 80), t, g * 0.6); add(np.sin(2 * np.pi * 620 * tt(0.18)) * np.exp(-tt(0.18) * 30), t, g * 0.25)
def hum(t, d, g=0.05, f=95, seed=4, a=0.25, r=0.3, rise=0.0):                    # tire hum: low band noise with a tread beat and a soft tone
    x = tt(d); e = env(d, a, r) * (1 - rise + rise * (x / d)); m = 0.75 + 0.25 * np.sin(2 * np.pi * 31 * x)
    add((bnoise(d, 70, 520, seed) * m + 0.35 * np.sin(2 * np.pi * f * x + 0.4 * np.sin(2 * np.pi * 5 * x))) * e, t, g)
def passby(t, d=0.95, g=0.1, seed=6):                                          # a loaded truck goes by: the hum swells and drops in pitch
    x = tt(d); u = x / d; e = np.exp(-((u - 0.62) / 0.22) ** 2); f = 150 - 60 * u
    add((bnoise(d, 60, 900, seed) * (0.75 + 0.25 * np.sin(2 * np.pi * 34 * x)) + 0.5 * np.sin(2 * np.pi * np.cumsum(f) / SR)) * e, t, g)
    whoosh(t + d * 0.38, d * 0.4, 400, 5000, g * 0.5, seed + 1)
def gravel(t, d, g=0.09, seed=8, dens=160):                                     # gravel pouring: many small stone clicks over a grainy rush
    r = np.random.default_rng(seed); n = int(d * dens); x = np.zeros(int(SR * d) + 2000)
    for _ in range(n):
        i = int(r.random() * SR * d); L = int(SR * (0.004 + 0.012 * r.random())); f = 900 + 4200 * r.random(); x[i:i + L] += np.sin(2 * np.pi * f * np.arange(L) / SR) * np.hanning(L) * (0.3 + 0.7 * r.random())
    x = x[:int(SR * d)]; add(x * env(d, 0.08, 0.25), t, g); add(bnoise(d, 400, 3000, seed + 1) * env(d, 0.1, 0.3), t, g * 0.35)
def scrape(t, d=0.3, g=0.07, seed=9): add(bnoise(d, 300, 2600, seed) * np.sin(np.pi * tt(d) / d) ** 0.6 * (0.7 + 0.3 * np.sign(np.sin(2 * np.pi * 37 * tt(d)))), t, g)       # a crate slides over the deck
def thump(t, g=0.4): add(sweep(120, 38, 0.3, 9), t, g); add(bnoise(0.09, 80, 1200, int(t * 53)) * np.exp(-tt(0.09) * 40), t, g * 0.6); add(bnoise(0.5, 1200, 6000, int(t * 59)) * np.exp(-tt(0.5) * 7) * np.minimum(1, tt(0.5) / 0.05), t + 0.03, g * 0.12)   # the axle lands: a thump, then dust
def rumble(t, d, g=0.12, seed=12):                                              # a low rumble that grows (the load on the pavement)
    x = tt(d); e = (x / d) ** 1.4 * np.minimum(1, (d - x) / 0.25) * (0.8 + 0.2 * np.sin(2 * np.pi * 1.3 * x)); add((bnoise(d, 28, 120, seed) + 0.5 * np.sin(2 * np.pi * 46 * x)) * e, t, g)
def whirr(t, d=1.6, g=0.04):                                                   # a free wheel spinning down
    x = tt(d); f = 34 * np.exp(-x * 1.2) + 4; ph = 2 * np.pi * np.cumsum(f) / SR; add((np.sign(np.sin(ph)) * 0.25 + 0.75 * np.sin(ph * 6)) * np.exp(-x * 1.6) * np.minimum(1, x / 0.02), t, g)
def steps(t, n=5, g=0.05, seed=60): [add(bnoise(0.05, 300, 2500, seed + i) * np.exp(-tt(0.05) * 60), t + i * 0.1, g) for i in range(n)]
for i, k in enumerate(C): cut(C[k], 0.085, 40 + i)
# line 1 (frame 0): the lift axle rises on its air, the valve shuts, a clunk as it reaches the top; the free wheel turns
hiss(0.0, 1.25, 0.085, 1); psst(1.2, 0.05, 2); clunk(1.22, 0.16); whirr(0.05, 2.2, 0.018); boing(1.3, 0.03, 500, 900)
# line 2: closer on the hanging wheel (it spins down), the truck starts to roll; then the stake, three loaded passes over one strip
whirr(C['s02'] + 0.02, 2.0, 0.03); hum(C['s02'] + 0.7, C['s03'] - C['s02'] - 0.7, 0.07, 80, 5, 0.5, 0.15, 0.7)
D3 = (C['s04'] - C['s03']) / 3
for i in range(3): passby(C['s03'] + i * D3, D3, 0.1 + 0.02 * i, 20 + i); add(sweep(70, 45, 0.3, 8), C['s03'] + i * D3 + D3 * 0.6, 0.1 + 0.04 * i)
# line 3: the skeptic runs in, points, shakes the wrench; the inventor shrugs
steps(C['s04'] + 0.03, 5, 0.05); hum(C['s04'], C['s05'] - C['s04'], 0.02, 70, 7); blip(T(3, 'belong') - 0.1, 0.04, 700, 1200)
[add(np.sin(2 * np.pi * 1900 * tt(0.05)) * np.exp(-tt(0.05) * 60), C['s04b'] + 0.08 + i * 0.14, 0.035) for i in range(4)]; boing(T(3, 'them') - 0.05, 0.04, 420, 300)
# line 4: the two lanes, the tags, the board; his row (12), her row (10)
ding(C['s05'] + 0.05, 0.035, 81); tick(C['s05'] + 0.2, 0.05, 1500); tick(C['s05'] + 0.4, 0.05, 1800); hum(C['s05'], 1.6, 0.03, 75, 9, 0.2, 0.6)
tick(C['s05b'] + 0.05, 0.05, 1500); ding(T(4, 'his') - 0.04, 0.08, 81); hum(C['s05b'], C['s06'] - C['s05b'], 0.02, 70, 10)
tick(C['s05c'] + 0.05, 0.05, 1800); ding(T(4, 'hers') - 0.04, 0.09, 88); ding(T(4, 'hers') + 0.08, 0.07, 93); psst(C['s05c'] + 0.02, 0.03, 4)
# line 5: she flicks the hanging wheel, it spins free; he scratches his helmet
blip(T(5, 'why') + 0.03, 0.05, 900, 1500); whirr(T(5, 'why') + 0.06, 2.2, 0.035); [add(bnoise(0.04, 1500, 5000, 70 + i) * np.exp(-tt(0.04) * 70), T(5, 'drive') - 0.08 + i * 0.13, 0.03) for i in range(4)]
# line 6: his tire grinds its tread away; his tired truck
hum(C['s07'], C['s08'] - C['s07'], 0.07, 88, 11, 0.15, 0.2); gravel(C['s07'] + 0.2, 1.3, 0.04, 30, 90); boing(C['s07b'] + 0.1, 0.035, 300, 200)
# line 7: her truck glides, the gauges; the empty trailer on the track; the figure and its source
hum(C['s08'], C['s09'] - C['s08'], 0.035, 105, 13, 0.2, 0.4); tick(C['s08'] + 0.08, 0.04, 1500); tick(C['s08'] + 0.2, 0.04, 1800); add(sweep(700, 400, 0.9, 2), C['s08'] + 0.15, 0.02)
tick(C['s08b'] + 0.1, 0.05, 1600); stampfx(T(7, 'one') - 0.08, 0.2); ding(T(7, 'one') - 0.06, 0.05, 86); tick(T(7, 'percent') - 0.05, 0.05, 1900)
# line 8: night, gravel into the bed, the sun jumps up; he yanks his lever and the loaded truck's wheels come up
add(pad([45, 52, 57], 0.9, 0.2, 0.4), C['s09'], 0.045); gravel(C['s09'] + 0.15, 1.75, 0.1, 40, 190); [scrape(C['s09'] + 0.1 + i * 0.57, 0.16, 0.035, 80 + i) for i in range(3)]
whoosh(C['s09'] + 0.4, 0.45, 400, 5000, 0.05, 77); chime(C['s09'] + 0.78, 0.04)
tl8 = T(8, 'lifts') - 0.05; clunk(tl8 - 0.03, 0.12); hiss(tl8, 0.7, 0.09, 14); psst(tl8 + 0.5, 0.045, 15); boing(tl8 + 0.1, 0.04, 300, 650); add(sweep(90, 60, 0.4, 5), tl8 + 0.3, 0.1)
# lines 9 and 10 (the see-through pavement): the axle rises on its air, the load goes to the rear axles, a low rumble grows; tags, the two bars
tl9 = T(9, 'presses') - 0.05; blip(T(9, 'load') - 0.2, 0.04, 500, 350); hiss(tl9, 0.9, 0.07, 16); psst(tl9 + 0.8, 0.04, 17)
rumble(tl9 + 0.1, C['s11'] - tl9 - 0.15, 0.2, 12); [tick(tl9 + 0.15 + i * 0.045, 0.02, 2300 - 25 * i) for i in range(16)]
tick(T(10, 'in') - 0.03, 0.05, 1500); tick(T(10, 'truck') - 0.05, 0.05, 1700); stampfx(T(10, 'lifting') - 0.12, 0.16); add(sweep(500, 700, 0.35, 4), T(10, 'lifting') + 0.03, 0.03)
t3 = T(10, 'about') - 0.05; [add(pluck(mtof(60 + 2 * i), 0.3, 9.0), t3 + i * (T(10, 'tripled') + 0.27 - t3) / 9, 0.05) for i in range(9)]; stampfx(T(10, 'tripled') + 0.22, 0.26)
[add(sweep(64, 40, 0.22, 10), T(10, 'pavement') - 0.3 + i * 0.19, 0.11 + 0.012 * i) for i in range(8)]
# line 11: the empty flatbed rolls in, the rule sheet slaps on; the line is marked; the skeptic sags
hum(C['s11'], 0.95, 0.07, 80, 21, 0.05, 0.6); psst(C['s11'] + 0.85, 0.05, 22); paper(T(11, 'trailer') - 0.12, 0.2); tick(T(11, 'wheels') - 0.08, 0.05, 1700); add(sweep(900, 1300, 0.18, 8), T(11, 'wheels') - 0.06, 0.03); boing(T(11, 'only') - 0.08, 0.045, 380, 190)
# line 12: crates slide on, the gauge climbs to its line, the axle drops by itself: a thump and dust
for i in range(3): scrape(C['s12'] + 0.05 + i * 0.35, 0.3, 0.07, 90 + i); thunk(C['s12'] + 0.38 + i * 0.35, 0.14)
add(sweep(300, 900, 1.15, 0), C['s12'] + 0.1, 0.022); td = T(12, 'drop') - 0.06; tick(td - 0.22, 0.06, 2400); psst(td - 0.02, 0.07, 23); hiss(td, 0.25, 0.06, 24, False); thump(td + 0.16, 0.5); blip(td + 0.2, 0.03, 900, 500)
# line 13 (the mechanism): air into the lift springs, the axle rises; they empty, air into the ride springs, the axle is pressed down; the load spreads
tA = T(13, 'springs') - 0.08; tB = T(13, 'pushes') - 0.16; tC = T(13, 'to') - 0.06
hiss(tA, 0.75, 0.085, 25); psst(tA + 0.7, 0.04, 26); add(sweep(300, 620, 0.5, 3), tA + 0.1, 0.035)
psst(tB - 0.02, 0.06, 27); hiss(tB + 0.04, 0.7, 0.085, 28, False); add(sweep(620, 300, 0.5, 3), tB + 0.12, 0.035); thunk(tB + 0.6, 0.22)
[tick(tC - 0.1 + i * 0.03, 0.02, 2300 + 25 * i) for i in range(18)]; [add(pluck(mtof(n), 0.5, 5.0), tC + 0.05 + i * 0.12, 0.05) for i, n in enumerate((72, 76, 79))]; sparkle(tC + 0.5, 0.03)
# line 14: inside your car on the highway, the truck goes by with its wheels up
hum(C['s14'], C['s15'] - C['s14'], 0.05, 110, 31, 0.1, 0.25); hum(C['s14'] + 0.3, 3.2, 0.06, 78, 32, 1.2, 1.2); whoosh(T(14, 'wheels') - 0.5, 0.9, 200, 3000, 0.05, 93)
# line 15 (the loop): the same lift again, the bed comes down behind, a grudging nod
hiss(C['s15'], 1.25, 0.085, 1); psst(C['s15'] + 1.2, 0.05, 2); clunk(C['s15'] + 1.22, 0.16); whirr(C['s15'] + 0.05, 2.2, 0.018); add(sweep(210, 120, 1.7, 0), C['s15'] + 0.08, 0.03); thunk(C['s15'] + 1.9, 0.14); boing(T(15, 'theyre') - 0.08, 0.03, 260, 200)
# the end: route circle, stamp, then NEXT
[tick(LAST + 0.06 + i * 0.008, 0.02, 2400 + 20 * i) for i in range(48)]; stampfx(LAST + 0.38, 0.6); chime(LAST + 0.4, 0.06)
for i, nn in enumerate((72, 76, 79, 84)): add(pluck(mtof(nn), 1.6, 2.4), LAST + 0.4 + i * 0.09, 0.07)
bed = buf[:NS]; bed *= np.minimum(1, (DUR - np.arange(NS) / SR) / 0.5)[:, None]; bed /= max(1e-6, np.abs(bed).max()) / 0.8
sf.write('bed.wav', bed, SR)
v, vsr = sf.read('voice.wav'); v = resample_poly(v, SR, vsr); vo = np.zeros(NS); vo[:min(NS, len(v))] = v[:NS]
vo = sosfilt(butter(2, 70, 'hp', fs=SR, output='sos'), vo)
win = int(0.03 * SR); e = np.convolve(np.abs(vo), np.ones(win) / win, mode='same'); act = (e > 0.01).astype(float)
rel = int(0.3 * SR); sm = np.convolve(act, np.ones(rel) / rel, mode='same'); gain = 1.0 - 0.68 * np.clip(sm * 3, 0, 1)      # the bed ducks about 10 dB under the voice
bd = bed * gain[:, None]; m = act > 0.5
rb = np.sqrt(np.mean(bd[m] ** 2)); rv = np.sqrt(np.mean(vo[m] ** 2)); vo *= (rb * 3.6) / rv
mix = bd + vo[:, None]; mix *= 0.95 / np.abs(mix).max()
thr, ceil = 0.40, 0.50; a = np.abs(mix); over = a > thr                     # soft peak limiter: a few voice plosives stood 4 dB over the rest and pushed loudnorm out of its linear mode
mix[over] = np.sign(mix[over]) * (thr + (ceil - thr) * np.tanh((a[over] - thr) / (ceil - thr))); sf.write('mix.wav', mix, SR)
print('limited samples', round(100 * over.mean(), 3), '%')
print('bed and mix ok', round(NS / SR, 2), 's', 'voice/bed rms ratio while speaking', round(float(np.sqrt(np.mean(vo[m] ** 2)) / rb), 2))
