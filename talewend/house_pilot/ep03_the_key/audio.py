"""audio.py -> bed.wav (music bed and effects, 44.1 kHz stereo) and mix.wav (the bed ducked under voice.wav).
The House That Keeps Things, story 3: The Key That Fits No Lock (work order point 7). Every sound is synthesized here: no samples.
Story 2's palette and helpers (copied from ../ep02_dogs_collar/audio.py); the events and the score are this film's. Every time comes
from cuts.json (shot starts `c`, events `ev`, written by cuts.py) and timing.json (word times).
MUSIC: a tension bed in D minor with a low pulse from frame 0 to the end of line 15 (the pulse tightens toward the handle), lighter
under the funny lines; two comic plucks (after "cat" in line 6 and after "helmet" in line 13); the bed thins to a held note for the
handle and the slide; lines 16 to 18 a hushed pad under the note; from the hold after line 18 the warm theme (story 2's F, C, Dm, Bb,
Csus), resolving on the night-light years later (line 22) and fading to one held note on the last picture, so the replay into frame 0
has no seam. EFFECTS: the key's scratch (the signature: frame 0, the three nights, the stairs, the wall), the hop of the key, the
lock it does not fit, the latch, the oil can, the cat flap, the freezer slam, its opening and hum, the palm knocks, two polite knocks,
the step, the handle, the slide on wood, the door bursting open, the bed dragged, the key turning in the little keyhole, the wall door,
the paper, the tail thumps, the night-light switch, the final soft click. No growl, no scream, no voice in the effects.
LEVELS: as story 2: the bed is ducked under the voice and turned down in any 2 s window where the voice is less than 12.6 dB above it."""
import json, numpy as np, soundfile as sf
from scipy.signal import resample_poly, butter, sosfilt, fftconvolve
SR = 44100; TM = json.load(open('timing.json')); CU = json.load(open('cuts.json'))
DUR = CU['dur']; NS = int(round(SR * DUR)); C = CU['c']; EV = CU['ev']; END = CU['end']
W, EN, LN = TM['w'], TM['e'], TM['lines']
T = lambda l, w: W[f'{l}:{w}']; E = lambda l, w: EN[f'{l}:{w}']; L0 = lambda l: LN[l - 1]['t0']; L1 = lambda l: LN[l - 1]['t1']
PAD = SR * 8; mus = np.zeros((NS + PAD, 2)); fx = np.zeros((NS + PAD, 2)); LOG = {}
WARM = EV['warmStart']; LASTPIC = EV['last']

# ------------------------------------------------------------------ helpers
def put(buf, x, t0, g=1.0, pan=0.0):
    i = int(round(t0 * SR))
    if i < 0: x = x[-i:]; i = 0
    j = min(len(buf), i + len(x))
    if j > i: buf[i:j, 0] += g * (1 - max(0, pan)) * x[:j - i]; buf[i:j, 1] += g * (1 + min(0, pan)) * x[:j - i]
def M(x, t0, g=1.0, pan=0.0): put(mus, x, t0, g, pan)             # music and room tone
def F(x, t0, g=1.0, pan=0.0, name=None):                         # effects (named ones are listed at the end)
    put(fx, x, t0, g, pan)
    if name: LOG.setdefault(name, []).append(round(float(t0), 2))
tt = lambda d: np.arange(max(8, int(SR * d))) / SR
rng = lambda seed: np.random.default_rng(int(seed))
N = lambda n: 440.0 * 2 ** ((n - 69) / 12)                      # midi note to Hz
def bnoise(d, lo, hi, seed):
    n = max(8, int(SR * d)); r = rng(seed).standard_normal(n); S = np.fft.rfft(r); fr = np.fft.rfftfreq(n, 1 / SR)
    S[(fr < lo) | (fr > hi)] = 0; x = np.fft.irfft(S, n); return x / (np.max(np.abs(x)) + 1e-9)
def env(d, a=0.05, r=0.2): t = tt(d); return np.minimum(1, t / max(a, 1e-4)) * np.minimum(1, np.maximum(0, d - t) / max(r, 1e-4))
def sweep(f0, f1, d, dec=0):
    t = tt(d); f = f0 + (f1 - f0) * (t / d); s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.hanning(len(t))
    return s * np.exp(-t * dec) if dec else s
lp = lambda x, f: sosfilt(butter(2, f, 'lp', fs=SR, output='sos'), x)
hp = lambda x, f: sosfilt(butter(2, f, 'hp', fs=SR, output='sos'), x)
bp = lambda x, lo, hi: sosfilt(butter(2, [lo, hi], 'bp', fs=SR, output='sos'), x)
def tick(d, lo, hi, seed, dec): x = bnoise(d, lo, hi, seed); return x * np.exp(-np.arange(len(x)) / SR * dec)       # a very short burst
def over(a, b, g=1.0): a = a.copy(); n = min(len(a), len(b)); a[:n] += g * b[:n]; return a                          # a with the burst b on its start
def modes(freqs, decs, d, amps=None, seed=0):                    # a struck object: a few decaying partials
    q = tt(d); r = rng(seed); x = np.zeros(len(q))
    for k, (f, dc) in enumerate(zip(freqs, decs)): x += (amps[k] if amps else 1.0 / (1 + 0.5 * k)) * np.sin(2 * np.pi * f * q + r.random() * 6.28) * np.exp(-q * dc)
    return x * np.minimum(1, q / 0.0008)
def box(x, n): c = np.cumsum(np.concatenate(([0.0], x))); i = np.arange(len(x)); return (c[np.minimum(len(x), i + n // 2 + 1)] - c[np.maximum(0, i - n // 2)]) / n      # moving average over n samples
def ramp(t, pts): return float(np.interp(t, [p[0] for p in pts], [p[1] for p in pts]))                               # piecewise-linear value at time t

# ------------------------------------------------------------------ instruments (music)
def pluck_wave(note, d=1.6, bright=1.0, damp=1.0):              # a plucked string: harmonics that die faster the higher they are
    f = N(note); q = tt(d); x = np.zeros(len(q))
    for k in range(1, 13):
        if f * k > 9000: break
        x += np.sin(k * np.pi * 0.23) / k ** (1.15 / bright) * np.sin(2 * np.pi * f * k * (1 + 0.00012 * k * k) * q) * np.exp(-q * damp * (1.7 + 0.42 * k ** 1.5))
    return x * np.minimum(1, q / 0.002) * np.minimum(1, (d - q) / 0.05) / 1.2
def pizz_wave(note, d=0.5):                                      # a short dry pizzicato with a tiny dip in pitch at the start
    f = N(note); q = tt(d); ph = 2 * np.pi * np.cumsum(f * (1 + 0.02 * np.exp(-q * 60))) / SR; x = np.zeros(len(q))
    for k in range(1, 8): x += np.sin(k * np.pi * 0.3) / k ** 1.3 * np.sin(k * ph) * np.exp(-q * (7 + 3.2 * k))
    return x * np.minimum(1, q / 0.0015) * np.minimum(1, (d - q) / 0.04)
def bell_wave(note, d=2.4):                                      # a soft music-box bell for the warm tune
    f = N(note); q = tt(d)
    x = np.sin(2 * np.pi * f * q) * np.exp(-q * 2.1) + 0.32 * np.sin(2 * np.pi * 2 * f * q) * np.exp(-q * 3.4) + 0.1 * np.sin(2 * np.pi * 3.01 * f * q) * np.exp(-q * 6) + 0.07 * np.sin(2 * np.pi * 5.4 * f * q) * np.exp(-q * 14)
    return x * np.minimum(1, q / 0.004) * np.minimum(1, (d - q) / 0.3)
def pulse_wave():                                                # the low slow pulse: one soft thump, almost all of it under 200 Hz
    d = 0.42; q = tt(d); ph = 2 * np.pi * np.cumsum(50 + 13 * np.exp(-q * 24)) / SR
    x = np.sin(ph) + 0.42 * np.sin(2 * ph + 0.3) * np.exp(-q * 4) + 0.4 * np.sin(3 * ph) * np.exp(-q * 5)
    return x * np.minimum(1, q / 0.007) * np.exp(-q * 8.5) * np.minimum(1, (d - q) / 0.05)
def pad(t0, d, notes, g, att=0.6, rel=1.2, trem=0.012):         # a soft sustained chord: sines with a little second partial, two voices a few cents apart
    q = tt(d); e = np.minimum(1, q / att) ** 1.4 * np.minimum(1, np.maximum(0, d - q) / rel) ** 1.2
    for k, n in enumerate(notes):
        f = N(n); x = np.zeros(len(q))
        for det in (-0.0016, 0.0016): x += np.sin(2 * np.pi * f * (1 + det) * q + k * 1.3 + det * 900) + 0.2 * np.sin(2 * np.pi * 2 * f * (1 + det) * q + k)
        M(x * (1 + trem * np.sin(2 * np.pi * (4.1 + 0.23 * k) * q)) * e, t0, g / len(notes), pan=(-0.3 + 0.6 * k / max(1, len(notes) - 1)))
def sine_note(t0, d, note, g, att=0.4, rel=0.8, pan=0.0, vib=0.0):
    q = tt(d); ph = 2 * np.pi * np.cumsum(N(note) * (1 + vib * np.sin(2 * np.pi * 5.2 * q))) / SR
    M((np.sin(ph) + 0.12 * np.sin(2 * ph)) * np.minimum(1, q / att) * np.minimum(1, np.maximum(0, d - q) / rel), t0, g, pan)
def drone(t0, t1, notes, gpts, seed=0):                          # low held notes, two voices a hair apart so they beat slowly; gpts = level over time
    q = tt(t1 - t0); x = np.zeros(len(q))
    for k, n in enumerate(notes): f = N(n); x += (np.sin(2 * np.pi * f * q + k) + np.sin(2 * np.pi * f * 1.0035 * q + 2 * k + seed) + 0.18 * np.sin(4 * np.pi * f * q)) / (1 + 0.6 * k)
    g = np.interp(t0 + q, [p[0] for p in gpts], [p[1] for p in gpts]); M(x * g * (0.9 + 0.1 * np.sin(2 * np.pi * 0.19 * q)), t0, 1.0, -0.1); M(x * g * 0.5, t0 + 0.013, 1.0, 0.4)

# ------------------------------------------------------------------ effects
JP = [3180, 4370, 5290, 6730, 8120, 9850]                        # the partials of a small brass tag against a buckle
def ting_wave(seed, bright=1.0):
    r = rng(seed); q = tt(0.24); x = np.zeros(len(q))
    for k, f in enumerate(JP): x += (0.9 ** k) * (0.6 + 0.8 * r.random()) * (bright if f > 5000 else 1.0) * np.sin(2 * np.pi * f * (1 + 0.012 * (r.random() - 0.5)) * q + r.random() * 6.28) * np.exp(-q * (30 + 9 * k + 18 * r.random()))
    x = over(x * np.minimum(1, q / 0.0006), tick(0.004, 3500, 12000, seed + 7, 900), 0.8); return x / np.abs(x).max()
def jingle(t, g=0.1, n=2, spread=0.07, seed=1, pan=0.0, name='jingle'):     # the signature: the tag strikes the buckle two to five times
    r = rng(seed)
    for k in range(n): F(ting_wave(seed * 31 + k), t + (0 if k == 0 else 0.018 * k + r.random() * spread), g * (1.0 if k == 0 else 0.45 + 0.4 * r.random()), pan + (r.random() - 0.5) * 0.2, name if k == 0 else None)
def scuff(t, g=0.03, seed=1): F(bnoise(0.09, 450, 2600, seed) * env(0.09, 0.03, 0.05), t, g)         # leather drawn over a floor
def scrape(t0, t1, g, seed, behind=True, name='scratch'):       # dry paper scraping wood in gusts: behind a door (dull), or in the open (bright, and the sheet slaps the wall)
    r = rng(seed); t = t0; first = True
    while t < t1 - 0.08:
        d = 0.12 + 0.2 * r.random(); q = tt(d); x = bnoise(d, 700, 5200 if behind else 9000, seed * 13 + int(t * 100))
        x = x * (0.3 + 0.7 * (np.sin(2 * np.pi * (55 + 60 * r.random()) * q + r.random() * 6) > -0.2)) * np.sin(np.pi * q / d) ** 0.7 * (0.6 + 0.4 * r.random())
        if behind: x = lp(x, 3200) + 0.5 * bp(x, 260, 520)       # the door panel between it and us
        F(x, t, g, 0.1 if behind else -0.15, name if first else None); first = False
        if not behind and r.random() < 0.7: F(lp(bnoise(0.075, 140, 1300, seed + int(t * 37)), 1500) * np.exp(-tt(0.075) * 34), t + d * 0.6, g * 1.5, -0.1)
        t += d + (0.03 + 0.14 * r.random()) * (1 if r.random() < 0.75 else 3)
def clickclack(t, g, seed, f=2200.0, name=None):                 # a small switch: two plastic clicks close together
    for k, dt in enumerate((0.0, 0.032)): q = tt(0.03); F(over(0.5 * np.sin(2 * np.pi * (f - 500 * k) * q) * np.exp(-q * 150), tick(0.005, 1500, 6500, seed + k, 420)), t + dt, g * (1.0 if k else 0.7), 0, name if k == 0 else None)
def latch(t, g=0.1, seed=3, name=None):                          # a door latch: two metal clicks and the wood behind them
    for k, dt in enumerate((0.0, 0.085)):
        F(tick(0.02, 1800, 7000, seed + k, 190), t + dt, g * (1 if k else 0.7), 0, name if k == 0 else None); F(np.sin(2 * np.pi * (2300 - 500 * k) * tt(0.05)) * np.exp(-tt(0.05) * 90), t + dt, g * 0.25)
    F(sweep(150, 70, 0.14, 22), t + 0.09, g * 0.9)
def creak(t, d=0.62, g=0.05, f0=150, f1=175, seed=1, name=None): # dry wood or a hinge: a stick-slip tone
    q = tt(d); fm = np.linspace(f0, f1, len(q)) * (1 + 0.2 * np.sin(2 * np.pi * 2.3 * q + seed)); x = np.sign(np.sin(2 * np.pi * np.cumsum(fm) / SR)) * np.hanning(len(q))
    F(bp(x, 240, 2200) * (0.6 + 0.4 * np.sin(2 * np.pi * 29 * q)), t, g, 0, name)
def thump(t, g, f0=120, f1=65, d=0.16, dec=18, pan=0.0, name=None): F(sweep(f0, f1, d, dec), t, g, pan, name)
def pawstep(t, g, seed, pan=0.0, claw=True, name=None):          # a soft pad, then the claws: only the foot, never a voice
    F(lp(bnoise(0.035, 140, 800, seed), 900) * np.exp(-tt(0.035) * 70), t, g, pan, name)
    if claw: F(over(tick(0.005, 2600, 7000, seed + 3, 500), 0.3 * np.sin(2 * np.pi * 1500 * tt(0.005))), t + 0.012, g * 0.55, pan)
TIN = [640, 1530, 2380, 3460, 4900]
def tin(t, g, seed, d=0.5, dull=1.0, name=None): F(over(0.5 * modes(TIN, [9 * dull, 14 * dull, 20 * dull, 28 * dull, 40 * dull], d, seed=seed), tick(0.006, 1200, 8000, seed, 400), 0.6), t, g, 0, name)
def wicker(t, g, n, span, seed):
    r = rng(seed)
    for k in range(n): F(tick(0.004, 900, 5200, seed * 17 + k, 600), t + r.random() * span, g * (0.4 + 0.6 * r.random()), (r.random() - 0.5) * 0.5)

# ================================================================== MUSIC
M(bnoise(DUR, 45, 210, 1) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.11 * tt(DUR) + 1)) * env(DUR, 0.4, 0.4), 0, 0.007); M(bnoise(DUR, 2500, 6500, 2) * env(DUR, 0.4, 0.4), 0, 0.00035)
TEND = C['L15c'] + 0.2                                           # the tension bed runs to the end of line 15
THIN0, THIN1 = EV['thin']
FUN = [(C['L03a'], C['L04a']), (C['L06a'], C['L07c']), (C['L08a'], C['L09a'])]          # the funny stretches: lighter
def lite(t): return 0.5 if any(a + 0.2 < t < b - 0.2 for a, b in FUN) else 1.0
def thin(t): return 0.25 if THIN0 < t < THIN1 else 1.0
def interval(t): return ramp(t, [(0, 0.98), (C['L05a'], 0.92), (C['L07c'], 0.82), (C['L10a'], 0.7), (C['L13a'], 0.6), (TEND, 0.6)])
PULSES = []; t = 0.3
BASS = pluck_wave(38, 0.55, bright=0.8, damp=2.6)
while t < TEND - 0.3:
    g = lite(t) * thin(t); M(pulse_wave(), t, 0.12 * g); M(BASS, t, 0.045 * g); PULSES.append(t); t += interval(t)
drone(0, TEND + 1.0, [38, 45], [(0, 0), (1.0, 0.012), (C['L07c'], 0.014), (THIN0, 0.016), (THIN1, 0.016), (TEND, 0.012), (TEND + 1.0, 0)], seed=3)
SEQ = [62, 65, 69, 70, 69, 65, 64, 62]; PL = []; k = 0; t = 1.6
while t < TEND - 0.5:
    if lite(t) > 0.9 and thin(t) > 0.9: M(pluck_wave(SEQ[k % len(SEQ)], 1.4), t, 0.03, -0.3 + 0.6 * ((k * 3) % 5) / 4); PL.append(t); k += 1
    t += 2.2 * interval(t)
# the thin stretch (the handle, nobody in the hall, the slide): a high held note that trembles a little
sine_note(THIN0, THIN1 - THIN0 + 0.4, 81, 0.008, att=0.6, rel=0.4, vib=0.004); sine_note(THIN0, THIN1 - THIN0 + 0.4, 74, 0.006, att=0.8, rel=0.4)
# under the funny lines: light off-beat pizzicato in the major
for a, b in FUN:
    t = a + 0.4
    while t < b - 0.4: M(pizz_wave([62, 66, 69, 74][int(t * 3) % 4], 0.4), t, 0.022, 0.2); t += 0.62
# the two comic plucks: three notes down and a low "bum"
for i, c in enumerate(EV['comic']):
    for j, n in enumerate((74, 71, 67) if i == 0 else (79, 76, 72)): M(pizz_wave(n, 0.35), c + 0.09 * j, 0.05, 0.15 - 0.15 * j)
    M(pluck_wave(43 if i == 0 else 48, 0.7, damp=2.0), c + 0.3, 0.06)
# lines 16 to 18: the note. A hushed pad (A minor with a ninth) and a few bell notes, the pulse gone
N0, N1 = TEND - 0.2, WARM
pad(N0, N1 - N0 + 0.6, [57, 60, 64, 71], 0.022, att=1.2, rel=0.8)
for j, (dt, n) in enumerate([(0.9, 76), (3.2, 79), (5.6, 76), (8.0, 74), (10.5, 72)]):
    if N0 + dt < N1 - 0.5: M(bell_wave(n, 2.2), N0 + dt, 0.018, -0.2 + 0.1 * j)
# ---- the warm theme, from the hold after line 18
WEND = C['L22c']                                                  # it resolves as the night-light glows years later, then fades on the last picture
NB = max(3, int(round((WEND - WARM) / 3.4))); BAR = (WEND - WARM) / NB; BEAT = BAR / 4
PROG = {'F': ([41, 53, 60, 64, 69], [69, 72, 76]), 'C': ([40, 52, 60, 64, 67], [67, 72, 79]), 'Dm': ([38, 50, 57, 60, 65], [69, 74, 77]), 'Bb': ([34, 46, 58, 62, 65, 69], [70, 74, 81]), 'Csus': ([36, 48, 55, 60, 65], [72, 76, 79])}
ORDER = (['F'] + (['C', 'Dm', 'Bb'] * 4)[:NB - 2] + ['Csus'])[:NB]
for b, name in enumerate(ORDER):
    t0 = WARM + b * BAR; chord, tune = PROG[name]
    if name == 'Csus': pad(t0, BEAT * 2 + 0.5, chord, 0.03, att=0.5, rel=0.7); pad(t0 + BEAT * 2 - 0.1, BEAT * 2 + 1.0, [36, 48, 55, 60, 64], 0.032, att=0.35, rel=1.0)
    else: pad(t0, BAR + 0.9, chord, 0.03, att=0.5 if b else 0.35, rel=1.0)
    sine_note(t0, BAR + 0.3, chord[0], 0.012, att=0.2, rel=0.6); sine_note(t0, BAR + 0.3, chord[0] + 12, 0.006, att=0.2, rel=0.6)
    if b == 0:
        for k, n in enumerate((53, 60, 64, 69)): M(bell_wave(n, 2.6), t0 + 0.02 + 0.13 * k, 0.03, -0.2 + 0.13 * k)
    for k, n in enumerate(tune): M(bell_wave(n, 2.4), t0 + BEAT * (1 + k) + (0.0 if b else 0.1), 0.034, -0.15 + 0.15 * k)
M(bell_wave(88, 2.0), WARM + 0.6, 0.014, 0.3)                    # the tear: one small high note
pad(WEND, DUR - WEND + 0.5, [41, 48, 53, 57, 60], 0.03, att=0.2, rel=1.2)      # the last picture: F held, fading into the room tone
sine_note(WEND, DUR - WEND + 0.3, 41, 0.009, att=0.2, rel=1.0)
def reverb(buf, secs, wet, seed, cut=5000):
    n = int(SR * secs); q = np.arange(n) / SR; out = buf.copy()
    for ch in (0, 1):
        ir = lp(rng(seed + ch).standard_normal(n) * np.exp(-q * (6.9 / secs)), cut); ir[:int(0.012 * SR)] = 0; ir /= np.sqrt(np.sum(ir ** 2)) + 1e-9
        out[:, ch] += wet * fftconvolve(buf[:, ch], ir)[:len(buf)]
    return out
mus = reverb(mus, 1.5, 0.3, 11)

# ================================================================== EFFECTS
KP = [2870, 4130, 5560, 7020, 8900]                               # the partials of a heavy old brass key
def kting(seed, d=0.3, bright=1.0): return modes(KP, [26, 34, 45, 60, 80], d, [1, 0.7 * bright, 0.5, 0.35 * bright, 0.2], seed=seed)
def keyScratch(t0, t1, g, seed, name='key scratch'):              # brass on brass: dry metal scraping in short strokes, a small ring on each catch
    r = rng(seed); t = t0; first = True
    while t < t1 - 0.06:
        d = 0.05 + 0.11 * r.random(); q = tt(d); x = bnoise(d, 1800, 9500, seed * 7 + int(t * 100)) * np.sin(np.pi * q / d) ** 0.6 * (0.55 + 0.45 * np.sign(np.sin(2 * np.pi * (40 + 50 * r.random()) * q)))
        F(hp(x, 1500), t, g * (0.6 + 0.4 * r.random()), (r.random() - 0.5) * 0.3, name if first else None); first = False
        if r.random() < 0.45: F(kting(seed * 3 + int(t * 50), 0.18), t + d * 0.8, g * 0.35, 0.1)
        t += d + 0.02 + 0.09 * r.random()
for (a, b), g in zip(EV['scratch'], EV['scratchGain']): keyScratch(a, b, 0.055 * g, 11 + int(a))
for k, t in enumerate(EV['hops']): F(kting(300 + k, 0.25, 0.8), t, 0.04, (k % 3 - 1) * 0.15, 'key hops (landing)' if k == 0 else None); F(lp(bnoise(0.04, 80, 600, 400 + k), 700) * np.exp(-tt(0.04) * 60), t, 0.05)
F(sweep(2600, 5200, 0.5) * env(0.5, 0.2, 0.25), EV['rimUp'], 0.012, 0, 'rim shimmer')
for k, t in enumerate(np.arange(EV['shelfStir'][0], EV['shelfStir'][1], 0.11)): F(modes([2100 + 300 * (k % 5), 3900, 6100], [18, 25, 40], 0.4, seed=500 + k), t, 0.012, (k % 5 - 2) * 0.2, 'kept things stir' if k == 0 else None)
for k, t in enumerate(EV['tryLock']):                             # the key pushed into a lock that does not take it: a jiggle of metal ticks
    for j in range(5): F(over(kting(600 + 7 * k + j, 0.12), tick(0.006, 1500, 7000, 610 + j, 500), 0.8), t + j * 0.07, 0.04, 0, 'lock does not turn' if j == 0 else None)
for k, t in enumerate(EV['latch']): clickclack(t, 0.06, 700 + k, f=2600, name='window latch')
def squirt(t, g, seed):                                            # the oil can: a press, a squeak and a short wet hiss
    F(bnoise(0.09, 2500, 9000, seed) * env(0.09, 0.005, 0.07), t, g * 0.6); F(sweep(1500, 1250, 0.07) * np.hanning(int(SR * 0.07)) * 0.5, t, g * 0.4); F(lp(bnoise(0.05, 200, 2000, seed + 1), 1500) * env(0.05, 0.003, 0.03), t + 0.02, g * 0.4)
for k, t in enumerate(EV['oil']): squirt(t, 0.08, 800 + k); LOG.setdefault('oil can', []).append(round(t, 2))
cf = EV['catFlap']; [F(over(modes([900, 2100, 3300], [30, 45, 60], 0.12, seed=900 + j), tick(0.004, 1500, 6000, 910 + j, 600), 0.5), cf + dt, 0.05 * (1 - 0.25 * j), 0.1, 'cat flap swings' if j == 0 else None) for j, dt in enumerate((0, 0.22, 0.4, 0.55))]
thump(EV['keyDrop'], 0.05, 260, 160, 0.08, 40); F(kting(950, 0.3), EV['keyDrop'], 0.05, -0.2, 'key drops into the freezer')
fs = EV['freezerSlam']; thump(fs, 0.16, 120, 55, 0.22, 16, name='freezer slam'); latch(fs + 0.02, 0.08, 960)
fo = EV['freezerOpen']; F(lp(bnoise(0.08, 100, 1600, 970), 1800) * np.exp(-tt(0.08) * 30), fo, 0.08, 0, 'freezer seal pops open'); latch(fo - 0.1, 0.05, 975)
h0, h1 = EV['freezerHum']; q = tt(h1 - h0); F((0.6 * np.sin(2 * np.pi * 60 * q) + 0.3 * np.sin(2 * np.pi * 120 * q) + 0.15 * bnoise(h1 - h0, 300, 1200, 980)) * env(h1 - h0, 0.3, 0.4), h0, 0.025, 0, 'freezer hum')
for k, t in enumerate(EV['palm']): F(lp(bnoise(0.05, 100, 900, 990 + k), 900) * np.exp(-tt(0.05) * 70), t, 0.07, -0.1, 'palm knocks' if k == 0 else None)
for k, t in enumerate(EV['knock']): F(over(modes([190, 410, 870, 1500], [30, 40, 55, 70], 0.2, seed=1000 + k), tick(0.006, 800, 5000, 1010 + k, 400), 0.5), t, 0.13, 0.05, 'two polite knocks' if k == 0 else None)
F(lp(bnoise(0.08, 80, 800, 1020), 900) * np.exp(-tt(0.08) * 40), EV['step'], 0.06, 0.1, 'his step over Mabel')
ha, hb = EV['handle']; creak(ha, hb - ha, 0.035, 320, 360, 1030, name='handle turns'); F(tick(0.012, 1800, 6000, 1035, 300), hb - 0.05, 0.05)
sa, sb = EV['slide']; q = tt(sb - sa); F(bnoise(sb - sa, 400, 4200, 1040) * (1 - q / (sb - sa)) ** 0.5 * env(sb - sa, 0.03, 0.15), sa, 0.07, -0.1, 'key slides on wood'); F(kting(1045, 0.3), sb - 0.02, 0.04)
bu = EV['burst']; thump(bu, 0.12, 140, 70, 0.18, 18, name='door bursts open'); creak(bu + 0.02, 0.25, 0.03, 180, 120, 1050); [pawstep(bu + 0.15 + 0.12 * j, 0.05, 1060 + j, claw=False) for j in range(6)]
ba, bb = EV['bedDrag']; q = tt(bb - ba); F(bnoise(bb - ba, 70, 900, 1070) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 14 * q))) * env(bb - ba, 0.05, 0.15), ba, 0.08, 0, 'bed dragged')
F(over(kting(1080, 0.25), tick(0.01, 2000, 8000, 1081, 300), 0.9), EV['keyTurn'], 0.06, 0, 'key turns in the little keyhole')
wa, wb = EV['wallDoor']; creak(wa, wb - wa, 0.02, 420, 520, 1090, name='little door opens')
F(bnoise(0.35, 1500, 8000, 1100) * (0.5 + 0.5 * np.sin(2 * np.pi * 9 * tt(0.35))) * env(0.35, 0.03, 0.12), EV['unfold'], 0.03, 0, 'paper unfolds')
F(lp(bnoise(0.06, 200, 1500, 1110), 1500) * np.exp(-tt(0.06) * 40), EV['helmetOff'], 0.03, 0, 'helmet off')
for k, t in enumerate(EV['tailThumps']): thump(t, 0.07, 110, 70, 0.12, 22, name='tail thumps' if k == 0 else None)
clickclack(EV['nlSwitch'], 0.05, 1120, f=1900, name='night-light plugged in')
F(over(kting(1130, 0.4, 0.6), tick(0.008, 1500, 6000, 1131, 350), 0.6), EV['click'], 0.05, 0, 'the last soft click')
fx = reverb(fx, 0.45, 0.1, 21, cut=6000)
# ================================================================== the bed, the ducking, the 12 dB rule, the mix
fade = np.minimum(1, (DUR - np.arange(NS) / SR) / 0.4) * np.minimum(1, np.arange(NS) / SR / 0.03)
MUSIC, EFFECTS = 1.6, 1.3                                         # the two buffers against the voice (speaking RMS 0.1), set from the printed margins
mu = mus[:NS] * fade[:, None] * MUSIC; ef = fx[:NS] * fade[:, None] * EFFECTS; bed = mu + ef
v, vsr = sf.read('voice.wav'); v = resample_poly(v, SR, vsr); vo = np.zeros(NS); vo[:min(NS, len(v))] = v[:NS]; vo = hp(vo, 70)
e = box(np.abs(vo), int(0.03 * SR)); act = (e > 0.01).astype(float)
sm = np.clip(box(act, int(0.3 * SR)) * 3, 0, 1); m = act > 0.5
VREF = 0.1; vo *= VREF / np.sqrt(np.mean(vo[m] ** 2))            # the voice: speaking RMS 0.1; every level above is set against it
duck = 1.0 - 0.45 * sm; trim = np.ones(NS)                        # trim: the extra turn-down where a 2 s window fails the rule
rms2 = lambda x, mk: float(np.sqrt(np.mean(x[mk] ** 2) + 1e-18))
def margins(b):
    out = []; L = int(2.0 * SR)
    for i in range(0, NS - L + 1, int(0.25 * SR)):
        mk = m[i:i + L]
        if mk.sum() >= 0.3 * SR: out.append((i / SR, 20 * np.log10(rms2(vo[i:i + L], mk) / rms2(b[i:i + L], mk))))
    return out
TARGET = 12.6
for it in range(40):
    bd = bed * (duck * trim)[:, None]; bad = [(t0, x) for t0, x in margins(bd) if x < TARGET]
    if not bad: break
    cut = np.ones(NS)
    for t0, x in bad: i = int(t0 * SR); cut[i:i + int(2.0 * SR)] = np.minimum(cut[i:i + int(2.0 * SR)], 10 ** (-(TARGET - x + 0.15) / 20))
    cut = 1 - box(1 - cut, int(0.2 * SR))
    trim *= 1 - (1 - cut) * sm                                    # only while she speaks: the holds keep their level
bd = bed * (duck * trim)[:, None]; mg = margins(bd)
mix = bd + vo[:, None]; kk = 0.93 / np.abs(mix).max(); mix *= kk; bedout = bed * kk; bedout *= min(1.0, 0.93 / np.abs(bedout).max())
sf.write('bed.wav', bedout, SR); sf.write('mix.wav', mix, SR)

# ================================================================== checks (printed)
db = lambda x: 20 * np.log10(x + 1e-12)
print('bed and mix ok |', round(len(mix) / SR, 3), 's | mix peak', round(float(np.abs(mix).max()), 3), '| clipped samples', int((np.abs(mix) >= 0.999).sum()), '| passes of the 12 dB loop', it)
worst = min(mg, key=lambda z: z[1]); print('voice above the bed while she speaks: overall', round(db(rms2(vo, m) / rms2(bd, m)), 1), 'dB | worst 2 s window', round(float(worst[1]), 1), 'dB at', round(worst[0], 2), 's | rule: at least 12 dB')
for nm, a, b in (('lines 1-5', L0(1), L1(5)), ('lines 6-9', L0(6), L1(9)), ('lines 10-15', L0(10), L1(15)), ('lines 16-18', L0(16), L1(18)), ('lines 19-22 (warm)', L0(19), L1(22))):
    mk = m.copy(); mk[:int(a * SR)] = False; mk[int(b * SR):] = False; print(f'  {nm:20s} voice above the bed {db(rms2(vo, mk) / rms2(bd, mk)):5.1f} dB')
h0, h1 = int(E(18, 'dark') * SR) + int(0.1 * SR), int(L0(19) * SR); print('the hold: bed RMS', round(float(np.sqrt(np.mean(bd[h0:h1] ** 2))), 4), '| bed RMS while she speaks', round(rms2(bd, m), 4))
print('pulse:', len(PULSES), 'beats to', round(TEND, 2), 's | plucks', len(PL), '| warm theme from', WARM, ':', NB, 'bars of', round(BAR, 2), 's:', ' '.join(ORDER))
print('effects (seconds):')
for nm, ts in sorted(LOG.items(), key=lambda z: z[1][0]): print('  %-34s %s' % (nm, ' '.join(str(x) for x in ts) if len(ts) <= 10 else f'{len(ts)} times from {ts[0]} to {ts[-1]}'))
