"""audio.py -> bed.wav (music and effects, 44.1 kHz stereo) and mix.wav (bed ducked under voice.wav). Where It Goes 20 (AMBULANCE written backwards). All sound is synthesized here."""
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
C = dict(s02=T(1, 'the') - 0.04, s03=T(2, 'if') - 0.07, s04=T(2, 'he') - 0.18, s05=T(3, 'you') - 0.08, s06=T(4, 'the') - 0.1, s07=T(5, 'so') - 0.08, s08a=T(6, 'his') - 0.04, s08b=T(6, 'in') - 0.06,
         s09a=T(7, 'hers') - 0.05, s09b=T(7, 'in') - 0.05, s09c=T(7, 'he') - 0.06, s10=T(8, 'overnight') - 0.07, s11=T(9, 'now') - 0.07, s12=T(10, 'the') - 0.04, s13=T(11, 'a') - 0.05, s14=T(12, 'so') - 0.04,
         s15=T(13, 'from') - 0.07, s16=T(14, 'next') - 0.06, s17=T(15, 'that') - 0.05)
# ------------------------------------------------ music: a light daylight pluck in C major; at the mechanism (line 11) it lifts to F and G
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
def buzz(t, g=0.06): add(sweep(220, 150, 0.3, 3) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 55 * tt(0.3)))), t, g)
def ding(t, g=0.08, n=88): add((np.sin(2 * np.pi * mtof(n) * tt(1.0)) + 0.4 * np.sin(2 * np.pi * mtof(n) * 2.76 * tt(1.0))) * np.exp(-tt(1.0) * 5), t, g)
def stroke(t, d=0.3, g=0.05, seed=1):                                           # a wet brush stroke: soft bristle hiss with a slap at the start
    x = bnoise(d, 900, 6000, seed) * np.sin(np.pi * tt(d) / d) ** 0.7; add(x, t, g, pan=0.2); add(bnoise(0.03, 300, 2500, seed + 7) * np.exp(-tt(0.03) * 90), t, g * 0.6)
def plip(t, g=0.05): add(sweep(900, 1700, 0.07, 30), t, g); add(sweep(500, 300, 0.12, 25), t + 0.05, g * 0.5)
def squelch(t, d=0.35, g=0.08, seed=3):                                         # a paint roller: a sticky, rolling squelch
    x = tt(d); s = bnoise(d, 150, 1800, seed) * (0.55 + 0.45 * np.sign(np.sin(2 * np.pi * 23 * x))) * np.sin(np.pi * x / d)
    add(s + 0.3 * np.sin(2 * np.pi * (180 + 120 * np.sin(2 * np.pi * 9 * x)) * x) * np.sin(np.pi * x / d), t, g)
def whoop(t, d=0.55, g=0.07, f0=620, f1=1350, dop=1.0):                         # a siren whoop: up and back down
    x = tt(d); u = x / d; f = (f0 + (f1 - f0) * np.sin(np.pi * u) ** 1.3) * dop; ph = 2 * np.pi * np.cumsum(f) / SR
    add((np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.15 * np.sin(3 * ph)) * env(d, 0.03, 0.12) * 0.6, t, g)
def horn(t, d=0.32, g=0.08, f=330):                                            # a car horn: two detuned square-ish tones
    x = tt(d); s = np.tanh(3 * (np.sin(2 * np.pi * f * x) + np.sin(2 * np.pi * f * 1.26 * x))) * env(d, 0.01, 0.05); add(s, t, g)
def airhorn(t, d=0.45, g=0.08): x = tt(d); add(np.tanh(2.5 * (np.sin(2 * np.pi * 220 * x) + 0.8 * np.sin(2 * np.pi * 277 * x) + 0.5 * np.sin(2 * np.pi * 330 * x))) * env(d, 0.02, 0.1), t, g)
def paper(t, g=0.2, seed=5): add(bnoise(0.09, 600, 9000, seed) * np.exp(-tt(0.09) * 35), t, g); thunk(t + 0.01, g * 0.5)
def sparkle(t, g=0.05): [add(np.sin(2 * np.pi * mtof(n) * tt(0.6)) * np.exp(-tt(0.6) * 6), t + i * 0.04, g * (0.8 ** i)) for i, n in enumerate((96, 100, 103, 108))]
def cut(t, g=0.09, seed=1): whoosh(t - 0.1, 0.3, 300, 6000, g, seed)
for i, k in enumerate(['s02', 's03', 's04', 's05', 's06', 's07', 's08a', 's08b', 's09a', 's09b', 's09c', 's10', 's11', 's12', 's13', 's14', 's15', 's16', 's17']): cut(C[k], 0.085, 40 + i)
# line 1: the brush strokes (in time with the brush, about every 0.35 s), drips, the brush lifts
for i in range(int(T(1, 'backwards') / 0.349)): stroke(0.02 + i * 0.349, 0.28, 0.055, 10 + i)
whoop(0.0, 0.5, 0.03); plip(2.55, 0.04); plip(3.55, 0.035); add(sweep(400, 900, 0.18, 8), T(1, 'backwards') - 0.05, 0.04); boing(T(1, 'purpose') - 0.17, 0.04, 400, 800)
# line 2: inside the car ahead (far siren, a squint), outside (the ambulance stuck, whoops and an air horn)
whoop(C['s03'] + 0.2, 0.6, 0.018, 600, 1250, 0.98); whoop(C['s03'] + 0.95, 0.6, 0.018, 600, 1250, 0.98); tick(T(2, 'cant') - 0.1, 0.03, 1500)
whoop(C['s04'] + 0.02, 0.55, 0.06); whoop(C['s04'] + 0.62, 0.55, 0.06); airhorn(C['s04'] + 1.15, 0.3, 0.06)
# line 3: the skeptic runs in, the tape, the roller goes up
[add(bnoise(0.05, 300, 2500, 60 + i) * np.exp(-tt(0.05) * 60), C['s05'] + 0.05 + i * 0.12, 0.05) for i in range(5)]; stampfx(T(3, 'backwards') - 0.06, 0.2); squelch(T(3, 'let') - 0.05, 0.3, 0.07, 4); boing(T(3, 'let'), 0.03, 300, 600)
# line 4, 5: the test lanes, the board, the tags, the question
ding(C['s06'] + 0.1, 0.04, 81); tick(T(4, 'his') - 0.05, 0.05, 1500); tick(T(4, 'her') - 0.05, 0.05, 1800); stampfx(T(5, 'why') - 0.1, 0.2); boing(T(5, 'anyone') - 0.1, 0.05, 300, 500); chime(T(5, 'backwards') - 0.05, 0.03)
# line 6: his ambulance in the mirror, the reversed word, the frown, board HIS 0
for k, d in (('s08a', 0.98), ('s09a', 0.98)): whoop(C[k] + 0.1, 0.6, 0.02, 600, 1250, d); whoop(C[k] + 0.75, 0.6, 0.025, 600, 1250, d)
whoop(C['s08b'] + 0.1, 0.6, 0.03); whoop(C['s08b'] + 1.6, 0.6, 0.025); blip(T(6, 'backwards') - 0.1, 0.05, 900, 500); buzz(T(6, 'backwards') - 0.05, 0.05); tick(T(6, 'backwards') - 0.05, 0.06, 1200)
# line 7: hers in the mirror reads right, a glint, he pulls over, board HERS 1
whoop(C['s09b'] + 0.1, 0.6, 0.03); whoop(C['s09b'] + 1.4, 0.6, 0.03); sparkle(T(7, 'ambulance') + 0.05, 0.06); boing(T(7, 'ambulance'), 0.03, 500, 900)
whoop(C['s09c'], 0.5, 0.07, 640, 1400, 1.03); whoop(C['s09c'] + 0.5, 0.5, 0.06, 600, 1300, 0.95); horn(C['s09c'] + 0.25, 0.14, 0.05, 420); horn(C['s09c'] + 0.45, 0.14, 0.05, 420)
ding(T(7, 'over') - 0.05, 0.09, 88); ding(T(7, 'over') + 0.07, 0.07, 93)
# line 8: night, the roller at work, the sun jumps up, the proud skeptic
add(pad([45, 52, 57], 0.9, 0.2, 0.4), C['s10'], 0.05); [squelch(C['s10'] + 0.04 + i * 0.16, 0.16, 0.07, 20 + i) for i in range(4)]
whoosh(C['s10'] + 0.4, 0.45, 400, 5000, 0.06, 77); chime(C['s10'] + 0.75, 0.05); stampfx(T(8, 'overnight') - 0.05, 0.18); boing(T(8, 'paints'), 0.03, 400, 700)
# line 9: the sidewalk, puzzled people, question marks
for th in (T(9, 'cant') - 0.05, T(9, 'sidewalk') - 0.05, T(9, 'sides') - 0.05): blip(th, 0.04, 600, 1100)
boing(T(9, 'cant') - 0.05, 0.04, 500, 250)
# line 10: the spec sheet slaps on, tags, the ruler
paper(C['s12'] + 0.03, 0.18); tick(T(10, 'federal') - 0.05, 0.05, 1500); tick(T(10, 'only') - 0.1, 0.04, 1700); stampfx(T(10, 'front') - 0.1, 0.16); tick(T(10, 'image') - 0.05, 0.04, 1900)
add(sweep(700, 1300, 0.25, 6), T(10, 'above') - 0.15, 0.04); tick(T(10, 'above') - 0.05, 0.05, 1600)
# line 11: the route dots to the mirror and the eyes, LEFT and RIGHT stay, FRONT and BACK swap
[tick(C['s13'] + 0.05 + i * 0.05, 0.025, 2400 - 30 * i) for i in range(16)]; tick(T(11, 'left') - 0.05, 0.05, 1500); tick(T(11, 'right') - 0.05, 0.05, 1800)
whoosh(T(11, 'front') - 0.2, 0.55, 300, 5000, 0.07, 88); boing(T(11, 'front'), 0.04, 300, 700); tick(T(11, 'flips') - 0.05, 0.04, 1600)
# line 12: the boards lift off the hoods, the camera swings round behind them
add(sweep(300, 800, 0.45, 2), C['s14'] + 0.05, 0.04); whoosh(T(12, 'paint') - 0.1, 1.3, 200, 4000, 0.08, 91); ding(T(12, 'behind') + 0.15, 0.05, 84)
# line 13: from behind, the letters glow red one by one; the inventor's thumb up
whoop(C['s15'] + 0.1, 0.6, 0.02); [add(pluck(mtof(n), 0.5, 5.0), T(13, 'right') - 0.1 + i * 0.056, 0.05) for i, n in enumerate((72, 74, 76, 77, 79, 81, 83, 84, 88))]; sparkle(T(13, 'round'), 0.04)
# line 14: your mirror: the ambulance fills it, the tape
whoop(C['s16'] + 0.05, 0.6, 0.04, 600, 1250, 1.0); whoop(C['s16'] + 0.7, 0.6, 0.05); whoop(T(14, 'fills') + 0.2, 0.6, 0.04); stampfx(T(14, 'perfectly') - 0.08, 0.2)
# line 15: the loop shot: the brush strokes again, the hand mirror comes up, a grudging nod
for i in range(int((LAST - C['s17']) / 0.349)): stroke(C['s17'] + 0.05 + i * 0.349, 0.28, 0.045, 300 + i)
add(sweep(500, 1100, 0.2, 8), C['s17'] + 0.25, 0.04); sparkle(C['s17'] + 0.6, 0.035); boing(T(15, 'mirror') - 0.05, 0.035, 260, 200)
# the end: route circle, stamp, then NEXT
[tick(LAST + 0.06 + i * 0.008, 0.02, 2400 + 20 * i) for i in range(48)]; stampfx(LAST + 0.38, 0.6); chime(LAST + 0.4, 0.06)
for i, nn in enumerate((72, 76, 79, 84)): add(pluck(mtof(nn), 1.6, 2.4), LAST + 0.4 + i * 0.09, 0.07)
add(pad([48, 52, 55, 60], 1.8, 0.1, 1.0), LAST + 0.35, 0.1); tick(LAST + 1.8, 0.06); chime(LAST + 1.83, 0.04)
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

