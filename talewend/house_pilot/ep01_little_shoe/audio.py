"""audio.py -> bed.wav (room tone and effects, 44.1 kHz stereo) and mix.wav (the bed ducked under voice.wav).
The House That Keeps Things, story 1. No music bed and no playful effects: a soft low room tone, the shoe's small taps on wood
(three of them alone, after line 4), one floorboard, Mabel's low growl, a door latch, one quiet warm chord at the shelf and
again at line 17, a small lift at the table, a low breath of air under the last door. Every sound is synthesized here.
Times come from the film itself (cuts.json, written by export_cuts.py) and from the word times (timing.json)."""
import json, numpy as np, soundfile as sf
from scipy.signal import resample_poly, butter, sosfilt
SR = 44100; TM = json.load(open('timing.json')); CU = json.load(open('cuts.json')); DUR = TM['dur']; NS = int(SR * DUR); buf = np.zeros((NS + SR * 8, 2))
W = TM['w']; T = lambda l, w: W[f'{l}:{w}']; C = CU['c']; EV = CU['ev']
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
def tone(t0, d, g, seed, lo=45, hi=210, air=0.05, pan=0.0):     # room tone: low air, a trace of hiss, slow breathing
    x = bnoise(d, lo, hi, seed) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.11 * tt(d) + seed)); add(x * env(d, 0.5, 0.5), t0, g, pan); add(bnoise(d, 2500, 6500, seed + 1) * env(d, 0.5, 0.5), t0, g * air, -pan)
def wind(t0, d, g, seed): x = bnoise(d, 180, 1500, seed); s = 0.55 + 0.45 * np.sin(2 * np.pi * 0.17 * tt(d) + seed) ** 2; add(x * s * env(d, 0.6, 0.6), t0, g, pan=0.2)
def tap(t, g=0.2, seed=1, wood=420.0):                           # a small leather sole on a wooden board
    d = 0.09; q = tt(d); add(sweep(190, 85, d, 38), t, g); add(np.sin(2 * np.pi * wood * q) * np.exp(-q * 70), t, g * 0.35)
    add(bnoise(0.012, 1500, 5200, int(seed)) * np.exp(-tt(0.012) * 260), t, g * 0.5)
def creak(t, g=0.05, f=150, seed=1):                             # one floorboard
    d = 0.62; q = tt(d); fm = f * (1 + 0.22 * np.sin(2 * np.pi * 2.3 * q + seed)); x = np.sign(np.sin(2 * np.pi * np.cumsum(fm) / SR)) * np.hanning(len(q))
    add(sosfilt(butter(2, [220, 1500], 'bp', fs=SR, output='sos'), x) * (0.6 + 0.4 * np.sin(2 * np.pi * 31 * q)), t, g)
def growl(t0, d, g=0.1):                                         # Mabel: a low, rough, steady growl
    q = tt(d); f = 82 + 7 * np.sin(2 * np.pi * 0.9 * q); ph = 2 * np.pi * np.cumsum(f) / SR; x = np.sin(ph) + 0.55 * np.sin(2 * ph + 0.4) + 0.3 * np.sin(3 * ph)
    am = 0.55 + 0.45 * np.abs(np.sin(2 * np.pi * 23 * q)); x = x * am + 0.25 * bnoise(d, 150, 700, 71) * am
    add(sosfilt(butter(2, 900, 'lp', fs=SR, output='sos'), x) * env(d, 0.25, 0.45), t0, g)
def latch(t, g=0.12, seed=3):                                    # a door latch: two small metal clicks and the wood behind them
    for k, dt in enumerate((0.0, 0.085)): add(bnoise(0.02, 1800, 7000, seed + k) * np.exp(-tt(0.02) * 190), t + dt, g * (1 if k else 0.7)); add(np.sin(2 * np.pi * (2300 - 500 * k) * tt(0.05)) * np.exp(-tt(0.05) * 90), t + dt, g * 0.25)
    add(sweep(150, 70, 0.14, 22), t + 0.09, g * 0.9)
def chord(t, notes, g=0.05, d=4.2, att=0.5):                     # one quiet warm chord: soft sines with a little second partial
    q = tt(d); e = np.minimum(1, q / att) ** 1.5 * np.exp(-np.maximum(0, q - att) * (2.6 / d)) * np.minimum(1, (d - q) / 0.6)
    for k, f in enumerate(notes):
        x = np.sin(2 * np.pi * f * q + k) + 0.22 * np.sin(2 * np.pi * 2 * f * q) + 0.06 * np.sin(2 * np.pi * 3 * f * q); x *= 1 + 0.012 * np.sin(2 * np.pi * (4.3 + 0.2 * k) * q)
        add(x * e, t + 0.02 * k, g / len(notes) * 2.2, pan=(-0.25 + 0.5 * k / max(1, len(notes) - 1)))
def rustle(t, d=0.4, g=0.05, seed=1, lo=900, hi=6000): x = bnoise(d, lo, hi, seed) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 7 * tt(d) + seed))) * env(d, 0.03, 0.15); add(x, t, g)
def clink(t, g=0.05): q = tt(0.25); add((np.sin(2 * np.pi * 2140 * q) + 0.5 * np.sin(2 * np.pi * 3470 * q)) * np.exp(-q * 26) * np.minimum(1, q / 0.002), t, g)
N = lambda n: 440.0 * 2 ** ((n - 69) / 12)                       # midi note to Hz

# ---- room tone, shot by shot: the bedroom and the hall at night, the stairwell (a little colder), outside (a breath of wind), day rooms (lighter)
names = CU['names'] + ['s60']; cuts = CU['cuts'] + [C['s60'], DUR]
OUT = {'s09', 's34', 's42', 's46', 's48', 's51', 's53', 's55'}; DAY = {'s31', 's33', 's36', 's37', 's38', 's39', 's40', 's41', 's47', 's49', 's52'}; STAIR = {'s14', 's15', 's16', 's17', 's20', 's21', 's27', 's28', 's29', 's30', 's45', 's50'}
tone(0, DUR, 0.05, 1)
for i, n in enumerate(names[:-1]):
    a, b = cuts[i], cuts[i + 1]; d = b - a + 0.12
    if n in OUT: wind(a - 0.06, d, 0.035 if n in ('s51', 's53', 's34') else 0.05, 100 + i)
    elif n in DAY: tone(a - 0.06, d, 0.022, 200 + i, 90, 420, 0.1)
    elif n in STAIR: tone(a - 0.06, d, 0.03, 300 + i, 35, 150, 0.03, pan=0.2)
# ---- the shoe: every time its sole meets wood
for k, ts in enumerate(EV['STEPS']): tap(ts, 0.11, 400 + k, 400 + 25 * (k % 4))
for k, ts in enumerate(EV['TAP']): tap(ts, 0.13, 450 + k, 380 + 20 * k)                  # under the spoken taps, quiet
for k, ts in enumerate(EV['LAND']): tap(ts, 0.3, 470 + k, 400 + 30 * k)                  # the three taps that play alone
# ---- the house and the family
creak(C['s04'] + 0.5, 0.035, 140, 2)                                                        # a floorboard as it comes in
rustle(C['s06'] + 0.2, 0.5, 0.03, 5, 300, 2500)                                             # cardboard, moving day
for k in range(5): tap(C['s06'] + 0.15 + k * 0.25, 0.05, 520 + k, 150)                      # Dad's steps, soft
add(bnoise(1.4, 900, 5000, 9) * (tt(1.4) / 1.4) * env(1.4, 0.3, 0.3), C['s12'] + 0.15, 0.012)  # the kept things stir: a faint breath
add(bnoise(1.6, 400, 2200, 11) * env(1.6, 0.2, 0.5) * (0.5 + 0.5 * np.sin(2 * np.pi * 9 * tt(1.6))), C['s13'] + 0.1, 0.018)  # a marble on boards
latch(C['s19'] + 0.02, 0.1, 13)                                                             # the brother's door
growl(C['s23'] - 0.25, C['s24'] - C['s23'] + 0.35, 0.05)                                    # Mabel
for k in range(6): tap(C['s24'] + 0.2 + k * 0.36, 0.035, 540 + k, 260)                      # her paws behind the shoe
creak(C['s25'] + 0.9, 0.03, 165, 5)
latch(C['s37'] + 0.12, 0.09, 17)                                                            # the old woman's door
rustle(C['s33'] + 0.35, 0.45, 0.035, 21)                                                    # the map
add(sweep(110, 60, 0.3, 9), C['s39'] + 0.75, 0.1); creak(C['s39'] + 0.7, 0.03, 190, 9)      # she sits down
chord(T(13, 'the') - 0.05, [N(53), N(60), N(64), N(69)], 0.05, 4.0)                         # the shelf: F, C, E, A
creak(C['s43'] + 0.5, 0.04, 130, 12)                                                        # the floorboard she lifts
for k in range(6): tap(C['s46'] + 0.15 + k * 0.3, 0.04, 560 + k, 170)                       # they walk away
chord(C['s49'] + 0.1, [N(53), N(60), N(64), N(69)], 0.035, 2.4, 0.4)                        # never angry: the same chord, small
chord(C['s50'] + 0.05, [N(41), N(53), N(60), N(65), N(69), N(72)], 0.07, 7.2, 0.9)          # line 17: the chord opens out and holds
for k, (dt, n) in enumerate(((0.0, 60), (0.22, 65), (0.46, 69))): chord(C['s52'] + 0.2 + dt, [N(n)], 0.022, 1.5, 0.05)   # the table: a small lift
clink(C['s52'] + 1.0, 0.03)
rustle(C['s54'] + 0.25, 0.5, 0.035, 31, 300, 2600); rustle(C['s54'] + 1.3, 0.3, 0.02, 32, 300, 2600)   # the boxes open
creak(T(21, 'pass') + 0.05, 0.035, 120, 15)                                                 # Mabel stops; a board
q = tt(4.6); add((np.sin(2 * np.pi * 55 * q) + 0.35 * np.sin(2 * np.pi * 110 * q) + 0.12 * np.sin(2 * np.pi * 165 * q)) * env(4.6, 1.6, 1.4) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.8 * q)), C['s59'] - 0.2, 0.028)   # under the last door: a low breath
add(bnoise(4.2, 300, 1200, 41) * env(4.2, 1.8, 1.4), C['s59'], 0.012)
chord(C['s60'] + 0.05, [N(53), N(60), N(69)], 0.03, 2.3, 0.3)                               # the end card: the chord once more, very quiet
bed = buf[:NS].copy(); bed *= np.minimum(1, (DUR - np.arange(NS) / SR) / 0.35)[:, None]; bed *= np.minimum(1, np.arange(NS) / SR / 0.08)[:, None]; bed /= max(1e-6, np.abs(bed).max()) / 0.8
sf.write('bed.wav', bed, SR)
v, vsr = sf.read('voice.wav'); v = resample_poly(v, SR, vsr); vo = np.zeros(NS); vo[:min(NS, len(v))] = v[:NS]
vo = sosfilt(butter(2, 70, 'hp', fs=SR, output='sos'), vo)
win = int(0.03 * SR); e = np.convolve(np.abs(vo), np.ones(win) / win, mode='same'); act = (e > 0.01).astype(float)
rel = int(0.3 * SR); sm = np.convolve(act, np.ones(rel) / rel, mode='same'); gain = 1.0 - 0.5 * np.clip(sm * 3, 0, 1)
bd = bed * gain[:, None]; m = act > 0.5
rb = np.sqrt(np.mean(bd[m] ** 2)); rv = np.sqrt(np.mean(vo[m] ** 2)); vo *= (rb * 6.0) / rv
mix = bd + vo[:, None]; mix *= 0.95 / np.abs(mix).max(); sf.write('mix.wav', mix, SR)
print('bed and mix ok', round(NS / SR, 2), 's | voice/bed rms ratio while speaking', round(float(np.sqrt(np.mean(vo[m] ** 2)) / rb), 2), '| taps alone at', [round(x, 2) for x in EV['LAND']])
