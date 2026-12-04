"""audio.py -> bed.wav (music bed and effects, 44.1 kHz stereo) and mix.wav (the bed ducked under voice.wav).
The House That Keeps Things, story 2: The Dog's Collar (work order point 8). Every sound is synthesized here: no samples.
Every time is read at run time from cuts.json (shot starts `c`, events `ev`, written by cuts.py) and timing.json (word times).

MUSIC (buffer `mus`, with the room tone):
  lines 1 to 10   tension in A minor: a low slow pulse, a low drone, sparse plucked notes. It lightens under lines 7 and 8 (two comic
                  plucked touches at ev['comic']), returns in line 9 and tightens into line 10: the pulse speeds up, the plucks crowd
                  and climb, a minor second and a high tremolo creep in. Her voice is hushed in line 10, so the 12 dB rule leaves less
                  room there: the tightening is pace and register, the level comes down a little (a held breath), then the cut.
  the dark beat   NOTHING (ev['dark']): the music and the room tone are cut to zero. Only the effects play there.
  lines 11 to 15  a thinner tension: a soft walking pulse to the door knob, then only a thin high drone, single plucks and the porch
                  wind. A held E leads into the hold.
  from the hold   the warm theme (ev['warmStart']): the F, C, E, A chord of story 1 rolled open, then a simple rising tune over
                  F, C, D minor, B flat and C, resolving on the last picture (ev['last']) and ringing under the end card.
EFFECTS (buffer `fx`): the collar's jingle (every hop, the tag, the dark, and softly once it is on her), the scratching behind the door
  and the poster in the open, the drag of the bed, the spoon, the basket, the crayon, the tin, the freezer and its hum, the flashlight,
  in the dark ONE soft click and claws on tile, paws, tiptoes, the knob, the door, the wind, a glass tick, the tail thumps, the rain,
  a pen gate, the shoebox. No growl, no yelp, no whine, no animal voice and no scream anywhere.
LEVELS: the bed is ducked under the voice, then measured in 2 s windows: where the voice is less than 12.6 dB above the bed while she
  speaks, the bed is turned down until it is. In the two holds the voice is silent and the bed comes up. The script prints every check."""
import json, numpy as np, soundfile as sf
from scipy.signal import resample_poly, butter, sosfilt, fftconvolve
SR = 44100; TM = json.load(open('timing.json')); CU = json.load(open('cuts.json'))
DUR = CU['dur']; NS = int(round(SR * DUR)); C = CU['c']; EV = CU['ev']; END = CU['end']
W, EN, LN = TM['w'], TM['e'], TM['lines']
T = lambda l, w: W[f'{l}:{w}']; E = lambda l, w: EN[f'{l}:{w}']; L0 = lambda l: LN[l - 1]['t0']; L1 = lambda l: LN[l - 1]['t1']
PAD = SR * 8; mus = np.zeros((NS + PAD, 2)); fx = np.zeros((NS + PAD, 2)); LOG = {}
DARK0, DARK1 = EV['dark']; WARM = EV['warmStart']; LASTPIC = EV['last']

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
# ---- room tone under everything (it is cut with the music at the dark beat)
M(bnoise(DUR, 45, 210, 1) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.11 * tt(DUR) + 1)) * env(DUR, 0.4, 0.4), 0, 0.007); M(bnoise(DUR, 2500, 6500, 2) * env(DUR, 0.4, 0.4), 0, 0.00035)

# ---- tension, lines 1 to 10
LITE0, LITE1 = C['L07a'], C['L09a']                               # lines 7 and 8: the laughs
def lite(t): return 1 - 0.55 * float(np.clip((t - LITE0) / 0.5, 0, 1) * np.clip((LITE1 - t) / 0.5, 0, 1))        # 1 outside, 0.45 inside
def tight(t): return float(np.clip((t - C['L09a']) / (DARK0 - C['L09a']), 0, 1))                                 # 0 at line 9, 1 at the dark
def interval(t): return ramp(t, [(0, 1.02), (C['L05a'], 0.94), (C['L09a'], 0.88)]) * (1 - 0.47 * tight(t) ** 1.3)
PULSES = []; t = 0.34
while t < DARK0 - 0.12: PULSES.append(t); t += interval(t)
BASS = pluck_wave(45, 0.55, bright=0.8, damp=2.6)                 # a muted low A string on every beat: its harmonics (220 to 440 Hz) carry the pulse on a phone speaker
for tp in PULSES: g = 0.062 * lite(tp) * ramp(tp, [(0, 0.9), (C['L03b'], 0.78), (C['L04a'], 0.92), (C['L05a'], 1.0), (LITE1, 1.0), (LITE1 + 0.5, 0.8), (C['L10a'], 0.8), (DARK0, 0.62)]) * (1 + 0.3 * tight(tp)); M(pulse_wave(), tp, g); M(BASS, tp, g * 0.42)
# the drone: A and its fifth, low
drone(0, DARK0, [33, 45, 52], [(0, 0.0), (0.5, 0.0095), (C['L03b'], 0.007), (C['L04a'], 0.0095), (C['L05a'], 0.011), (C['L06a'], 0.012), (LITE0, 0.012), (LITE0 + 0.5, 0.005), (LITE1 - 0.4, 0.005), (LITE1 + 0.3, 0.0085), (C['L09g'], 0.0098), (C['L10a'], 0.0085), (DARK0, 0.0075)])
# a minor second and a high tremolo creep in through line 9 and line 10
drone(C['L09d'], DARK0, [57, 58], [(C['L09d'], 0.0), (C['L09g'], 0.0016), (C['L10a'], 0.0024), (DARK0, 0.0032)], seed=3)
d = DARK0 - C['L09g']; q = tt(d); alt = np.sin(2 * np.pi * 6.5 * q) > 0
M(lp((np.sin(2 * np.pi * N(76) * q) * alt + np.sin(2 * np.pi * N(77) * q) * ~alt) * (0.55 + 0.45 * np.sin(2 * np.pi * 13 * q)), 3000) * (q / d) ** 1.8, C['L09g'], 0.0065, 0.25)
# the plucks: sparse, in A minor with the flat sixth that never settles; none under the laughs; they crowd in line 9 and climb in line 10
SEQ = [57, 64, 65, 64, 60, 59, 57, 52]; k = 0; PL = []
for i, tp in enumerate(PULSES):
    off = tp + interval(tp) * 0.5
    if off > min(DARK0 - 0.1, C['L10a'] - 0.05) or LITE0 - 0.3 < off < LITE1: continue
    every = 2 if off < C['L03b'] else 3 if off < C['L04a'] else 2 if off < LITE0 else 1
    if i % every == 0:
        PL.append((off, SEQ[k % len(SEQ)], 0.036 if off < LITE1 else 0.029)); k += 1
        if C['L05a'] < off < LITE0: PL.append((off + 0.19, SEQ[(k - 1) % len(SEQ)] + 12, 0.014))            # a faint echo an octave up in lines 5 and 6
CLIMB = [57, 60, 64, 65, 69, 72, 76, 77, 81, 84]; j = 0
for tp in PULSES:
    if tp >= C['L10a'] - 0.05:
        for h in (0.0, 0.5):
            if tp + interval(tp) * h < DARK0 - 0.08: PL.append((tp + interval(tp) * h, CLIMB[min(j, len(CLIMB) - 1)], 0.021 + 0.002 * j)); j += 1
for (tp, n, g) in PL: M(pluck_wave(n, 1.5, bright=1.0 + 0.3 * tight(tp)), tp, g, pan=((n * 37) % 11 - 5) / 14)
# the mist dog of line 4: two pale held notes a fifth apart with a slow tremble, a joke of a ghost (steady pitch: an instrument, never a voice or a whine)
d = C['L04c'] - C['L04b'] + 0.5; q = tt(d); M((np.sin(2 * np.pi * N(74) * q) + 0.6 * np.sin(2 * np.pi * N(81) * q + 1)) * (0.75 + 0.25 * np.sin(2 * np.pi * 4.6 * q)) * env(d, 0.5, 0.7), C['L04b'] + 0.1, 0.007, -0.3)
# the bed has moved (line 6): one low hit as the family stares
M(pulse_wave(), EV['gaspCut'] + 0.03, 0.07); M(pluck_wave(45, 0.9), EV['gaspCut'] + 0.03, 0.03); M(pluck_wave(58, 1.6), EV['gaspCut'] + 0.05, 0.022, 0.2)
# under the laughs: a light pizzicato on the off-beats, in the major
for i, tp in enumerate(PULSES):
    off = tp + interval(tp) * 0.5
    if LITE0 + 0.2 < off < LITE1 - 0.5 and min(abs(off - c) for c in EV['comic']) > 0.55: M(pizz_wave(60 if i % 2 else 55, 0.35), off, 0.02, 0.15 if i % 2 else -0.15)
# the two comic touches: three notes down and a low "bum" as Dad is caught; three notes up and a high one for the note
c1, c2 = EV['comic']
for dt, n, g in ((0.0, 67, 0.05), (0.1, 64, 0.05), (0.2, 60, 0.055), (max(0.42, E(7, 'dad') + 0.04 - c1), 48, 0.07)): M(pizz_wave(n, 0.5), c1 + dt, g, -0.1)
for dt, n, g in ((0.0, 60, 0.045), (0.11, 64, 0.045), (0.22, 67, 0.05), (max(0.4, E(8, 'dog') + 0.03 - c2), 76, 0.05)): M(pizz_wave(n, 0.45), c2 + dt, g, 0.1)

# ---- the thin tension, lines 11 to 15
TH0 = DARK1 + 0.25
drone(TH0, C['L13b'] + 0.6, [45, 52], [(TH0, 0.0), (TH0 + 0.8, 0.007), (C['L13a'], 0.007), (C['L13b'] + 0.6, 0.0)], seed=5)
drone(C['L13b'], C['L15b'], [69, 76], [(C['L13b'], 0.0), (C['L13b'] + 1.0, 0.0032), (C['L15a'], 0.0032), (C['L15b'], 0.0)], seed=7)
t = C['L11b'] + 0.2; WALK = []
while t < EV['knob'] - 0.2: WALK.append(t); t += ramp(t, [(C['L11b'], 0.78), (C['L12a'], 0.62), (EV['knob'], 0.56)])
for tp in WALK: M(pulse_wave(), tp, 0.03); M(BASS, tp, 0.013)
for (tp, n, g) in ((C['L11b'] + 0.45, 64, 0.03), (C['L11c'] + 0.5, 69, 0.03), (C['L11d'] + 0.4, 64, 0.024), (C['L12a'] + 0.3, 57, 0.03), (C['L12b'] + 0.25, 60, 0.03),
                   (C['L13b'] + 0.3, 76, 0.024), (C['L13c'] + 0.3, 71, 0.024), (C['L13d'] + 0.35, 72, 0.022), (T(14, 'lost') + 0.02, 76, 0.03), (T(14, 'answers') + 0.02, 72, 0.03), (T(14, 'ran') + 0.02, 69, 0.03)):
    M(pluck_wave(n, 1.9, damp=0.8), tp, g * 1.25, pan=((n * 37) % 11 - 5) / 14)
# a held E from the sister's word to the hold: under it the F chord arrives, and the E turns from a question into the chord of story 1
sine_note(C['L15b'] + 0.5, WARM - C['L15b'] + 2.2, 76, 0.007, att=1.6, rel=2.0, pan=0.2, vib=0.0015)

# ---- the warm theme, from the hold after line 15 to the end
NB = max(3, int(round((LASTPIC - WARM) / 3.5))); BAR = (LASTPIC - WARM) / NB; BEAT = BAR / 4
PROG = {'F': ([41, 53, 60, 64, 69], [69, 72, 76]), 'C': ([40, 52, 60, 64, 67], [67, 72, 79]), 'Dm': ([38, 50, 57, 60, 65], [69, 74, 77]), 'Bb': ([34, 46, 58, 62, 65, 69], [70, 74, 81]), 'Csus': ([36, 48, 55, 60, 65], [72, 76, 79])}
ORDER = (['F'] + (['C', 'Dm', 'Bb'] * 4)[:NB - 2] + ['Csus'])[:NB]
for b, name in enumerate(ORDER):
    t0 = WARM + b * BAR; chord, tune = PROG[name]; swell = 1.25 if t0 >= EV['sunrise'] - BAR else 1.0
    if name == 'Csus': pad(t0, BEAT * 2 + 0.5, chord, 0.03 * swell, att=0.5, rel=0.7); pad(t0 + BEAT * 2 - 0.1, BEAT * 2 + 1.0, [36, 48, 55, 60, 64], 0.032 * swell, att=0.35, rel=1.0)    # the fourth falls to the third
    else: pad(t0, BAR + 0.9, chord, 0.03 * swell, att=0.5 if b else 0.35, rel=1.0)
    sine_note(t0, BAR + 0.3, chord[0], 0.012, att=0.2, rel=0.6); sine_note(t0, BAR + 0.3, chord[0] + 12, 0.006, att=0.2, rel=0.6)
    if b == 0:                                                    # the chord of story 1 (F, C, E, A), rolled open from the bottom
        for k, n in enumerate((53, 60, 64, 69)): M(bell_wave(n, 2.6), t0 + 0.02 + 0.13 * k, 0.03, -0.2 + 0.13 * k)
    for k, n in enumerate(tune): M(bell_wave(n, 2.4), t0 + BEAT * (1 + k) + (0.0 if b else 0.1), 0.034 * swell, -0.15 + 0.15 * k)
    if name == 'Csus': M(bell_wave(81, 1.6), t0 + BEAT * 3.5, 0.028, 0.2)                                    # one step up into the last chord
M(bell_wave(88, 2.0), EV['tear'], 0.014, 0.3)                    # the tear: one small high note
# the last picture: the chord of story 1 again, opened wide, and the tune lands on its top note
pad(LASTPIC, DUR - LASTPIC + 0.5, [41, 48, 53, 57, 60, 64, 69], 0.042, att=0.25, rel=1.6)
sine_note(LASTPIC, DUR - LASTPIC + 0.3, 29, 0.012, att=0.2, rel=1.4); sine_note(LASTPIC, DUR - LASTPIC + 0.3, 41, 0.01, att=0.2, rel=1.4)
for k, n in enumerate((65, 69, 72, 76, 81)): M(bell_wave(n, 3.4), LASTPIC + 0.02 + 0.14 * k, 0.036 + 0.004 * k, -0.25 + 0.12 * k)
M(bell_wave(84, 3.0), END + 0.05, 0.02, 0.1); M(bell_wave(77, 3.0), END + 0.05, 0.016, -0.1)                 # the end card: two soft notes of the same chord

# ---- a little room round the music, then the dark: the music and the room tone are cut to nothing
def reverb(buf, secs, wet, seed, cut=5000):
    n = int(SR * secs); q = np.arange(n) / SR; out = buf.copy()
    for ch in (0, 1):
        ir = lp(rng(seed + ch).standard_normal(n) * np.exp(-q * (6.9 / secs)), cut); ir[:int(0.012 * SR)] = 0; ir /= np.sqrt(np.sum(ir ** 2)) + 1e-9
        out[:, ch] += wet * fftconvolve(buf[:, ch], ir)[:len(buf)]
    return out
mus = reverb(mus, 1.5, 0.3, 11)
gate = np.ones(len(mus)); i0, i1 = int(DARK0 * SR), int(DARK1 * SR); f0, f1 = int(0.06 * SR), int(0.25 * SR)
gate[i0 - f0:i0] = np.linspace(1, 0, f0); gate[i0:i1] = 0; gate[i1:i1 + f1] = np.linspace(0, 1, f1) ** 2; mus *= gate[:, None]

# ================================================================== EFFECTS
# ---- the collar: a leather scuff and a small jingle on every hop, the tag by itself, and the tag once it is on her
for k, th in enumerate(EV['hops']): scuff(th - 0.14, 0.03, 700 + k); jingle(th, 0.075, 2, 0.05, 100 + k, pan=((k * 7) % 5 - 2) / 12, name='jingle (hop)')
for k, tj in enumerate(EV['tagJingle']): jingle(tj, 0.1, 4, 0.2, 200 + k, name='jingle (tag)')
for a, b in EV['paws']:                                           # she walks with the collar on: the tag rings softly at every other step
    for k, tp in enumerate(np.arange(a, b - 0.05, 0.17)):
        pawstep(tp, 0.055, 800 + k + int(a), pan=0.12 * (1 if k % 2 else -1), name='paws')
        if k % 2 == 0: jingle(tp + 0.02, 0.035, 2, 0.04, 300 + k + int(a), name='jingle (she walks)')
thump(EV['sit'], 0.09, 110, 60, 0.12, 22, name='she sits'); jingle(EV['sit'] + 0.06, 0.05, 3, 0.12, 331, name='jingle (she sits)')
jingle(C['L15c'] + 0.3, 0.06, 3, 0.14, 341, name='jingle (her head lifts)')
jingle(LASTPIC + 0.75, 0.035, 2, 0.06, 351, name='jingle (asleep, last picture)')
# the chewed collars of line 3: dull buckles in a shoebox
for k, dt in enumerate((0.12, 0.3, 0.52)): F(lp(ting_wave(360 + k), 4200), C['L03d'] + dt, 0.05, 0.1 * (k - 1), 'chewed collars' if k == 0 else None)
F(lp(ting_wave(365), 4200), C['L03e'] + 0.25, 0.05, 0, 'chewed collars')
# ---- line 2: the kept things stir
s0, s1 = EV['shelfStir']; d = s1 - s0
F(bnoise(d, 900, 5000, 9) * (tt(d) / d) * env(d, 0.3, 0.3), s0, 0.02, 0, 'shelf stirs')
for k in range(6): F(modes([2100 + 380 * k, 4300 + 510 * k], [30, 44], 0.18, seed=40 + k), s0 + 0.15 + k * d / 7.5, 0.022, (k % 3 - 1) * 0.3)
F(bnoise(0.7, 400, 2200, 11) * env(0.7, 0.15, 0.3) * (0.5 + 0.5 * np.sin(2 * np.pi * 9 * tt(0.7))), s1 - 0.6, 0.02, -0.2)      # a marble on boards
# ---- line 5: the scratching behind the door (and again before Dad opens it); Mabel backs away (claws on wood, no voice)
for k, (a, b) in enumerate(EV['scratch']): scrape(a, b, 0.15, 50 + k, behind=True, name='scratch behind the door')
for k, tp in enumerate(np.arange(C['L05e'] + 0.2, C['L05e'] + 1.0, 0.19)): pawstep(tp, 0.045, 820 + k, name='Mabel backs away (paws)')
# ---- line 6: the bed dragged over the rug
b0, b1 = EV['bedDrag']; d = b1 - b0; q = tt(d)
F((bnoise(d, 120, 1100, 61) * (0.55 + 0.45 * np.abs(np.sin(2 * np.pi * 9 * q + 2 * np.sin(2 * np.pi * 1.3 * q)))) + 0.25 * bnoise(d, 40, 130, 62)) * env(d, 0.06, 0.2), b0, 0.105, 0, 'bed drag')
# ---- line 7: the trap
q = tt(0.08); F(np.sin(2 * np.pi * 1180 * q) * np.exp(-q * 85) + 0.5 * np.sin(2 * np.pi * 2630 * q) * np.exp(-q * 120), EV['spoon'], 0.08, 0.1, 'spoon')
thump(EV['basketDrop'], 0.26, 140, 60, 0.22, 16, name='basket drops'); wicker(EV['basketDrop'], 0.12, 16, 0.17, 71); q = tt(0.2); F(np.sin(2 * np.pi * 310 * q) * np.exp(-q * 30), EV['basketDrop'], 0.07)
wicker(EV['basketLift'], 0.06, 8, 0.26, 73); creak(EV['basketLift'], 0.24, 0.025, 320, 420, 4, 'basket lifts')
# ---- line 8: the crayon
r = rng(81); t = EV['crayon'][0]
while t < EV['crayon'][1] - 0.15:
    d = 0.16 + 0.14 * r.random(); q = tt(d)
    F(bnoise(d, 900, 4200, 810 + int(t * 50)) * (0.6 + 0.4 * np.sin(2 * np.pi * 35 * q)) * np.sin(np.pi * q / d) ** 0.8, t, 0.055, 0.2, 'crayon'); t += d + 0.05 + 0.08 * r.random()
# ---- line 9: the tin, the freezer, the camp, the belt
tin(EV['tinDrop'], 0.13, 91, 0.5, name='collar into the tin'); jingle(EV['tinDrop'] + 0.03, 0.08, 3, 0.1, 92, name=None)
F(modes([420, 980, 1900], [30, 45, 70], 0.2, seed=93), EV['tinShut'], 0.16, 0, 'tin lid shut'); thump(EV['tinShut'], 0.12, 180, 90, 0.08, 30); F(tick(0.005, 1500, 7000, 94, 400), EV['tinShut'], 0.1)
r = rng(95); t = EV['tinRattle'][0]
while t < EV['tinRattle'][1] - 0.04: tin(t, 0.07 + 0.04 * r.random(), 950 + int(t * 100), 0.2, dull=2.2, name='tin rattles'); F(lp(ting_wave(960 + int(t * 100)), 5200), t + 0.01, 0.05); t += 0.07 + 0.05 * r.random()
thump(EV['freezerSlam'], 0.3, 95, 45, 0.25, 14, name='freezer door slams'); F(lp(bnoise(0.12, 80, 900, 96), 1000) * np.exp(-tt(0.12) * 26), EV['freezerSlam'], 0.16)
for k, dt in enumerate((0.05, 0.11, 0.19)): F(modes([2400 + 300 * k, 5100], [45, 60], 0.12, seed=97 + k), EV['freezerSlam'] + dt, 0.022, 0.2)
F(bnoise(0.4, 1500, 6500, 98) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 5 * tt(0.4)))) * env(0.4, 0.08, 0.2), C['L09d'] + 0.15, 0.03, -0.2, 'blankets')
for k, tc in enumerate(EV['cloth']): F(bnoise(0.32, 1800, 7500, 99 + k) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 7 * tt(0.32) + k))) * env(0.32, 0.04, 0.16), tc, 0.04, 0.15, 'belt (cloth)')
# ---- line 10: the freezer opens, its hum, the lid, the flashlight
fo = EV['freezerOpen']; F(lp(bnoise(0.09, 200, 1400, 101), 1500) * np.exp(-tt(0.09) * 40), fo, 0.12, -0.2, 'freezer opens'); thump(fo, 0.11, 120, 80, 0.1, 20, -0.2); creak(fo + 0.06, 0.3, 0.02, 210, 260, 6)
h0, h1 = EV['freezerHum']; d = h1 - h0; q = tt(d)
hum = 0.5 * np.sin(2 * np.pi * 120 * q) + 0.6 * np.sin(2 * np.pi * 240 * q + 1) + 0.5 * np.sin(2 * np.pi * 360 * q + 2) + 0.3 * np.sin(2 * np.pi * 480 * q) + 0.5 * bnoise(d, 250, 1400, 102) + 0.2 * bnoise(d, 3000, 9000, 103)
F(hum * env(d, 0.12, 0.3), h0, 0.017, -0.2, 'freezer hum')
lpop = EV['lidPop']; thump(lpop, 0.11, 420, 180, 0.05, 30, name='tin lid pops'); q = tt(0.5); F(modes([1150, 2740, 4380], [7, 10, 16], 0.5, seed=104) * (0.6 + 0.4 * np.sin(2 * np.pi * 14 * q)), lpop + 0.01, 0.09, -0.1)
for k, dt in enumerate((0.36, 0.43, 0.48)): tin(lpop + dt, 0.07 * 0.7 ** k, 105 + k, 0.15, dull=2.5)
r = rng(106); a, b = EV['flashFlicker']
for k in range(6):
    tf = a + (b - a) * (k + r.random() * 0.6) / 6; F(tick(0.003, 2000, 8000, 107 + k, 800), tf, 0.05, 0.2, 'flashlight flickers')
    F(bp(np.sign(np.sin(2 * np.pi * 120 * tt(0.03))), 1000, 3000) * np.hanning(len(tt(0.03))), tf, 0.012, 0.2)
clickclack(EV['flashDie'], 0.11, 108, 2000, 'flashlight dies'); F(sweep(900, 300, 0.12), EV['flashDie'] + 0.03, 0.02, 0.2)
# ---- THE DARK: the jingle comes closer and STOPS; one soft click; claws on the tile as she stands. Nothing else.
j0, j1 = EV['darkJingle']; tj = np.arange(j0, j1 - 0.12, 0.2)
for k, tq in enumerate(tj): u = k / max(1, len(tj) - 1); jingle(tq, 0.07 + 0.11 * u, 3, 0.06, 400 + k, pan=-0.5 * (1 - u), name='jingle (in the dark)'); scuff(tq - 0.1, 0.02 + 0.02 * u, 420 + k)
q = tt(0.09); bk = np.sin(2 * np.pi * 2350 * q) * np.exp(-q * 95) * 0.6 + np.sin(2 * np.pi * 4100 * q) * np.exp(-q * 140) * 0.35 + np.sin(2 * np.pi * 880 * q) * np.exp(-q * 60) * 0.3
F(over(bk, tick(0.006, 1800, 9000, 5, 500), 0.9), EV['click'], 0.2, 0, 'the click (buckle)')
c0, c1 = EV['claws']; r = rng(109)
for k, tq in enumerate(np.linspace(c0, c1 - 0.08, 5)):
    tq += 0.02 * r.random(); F(over(tick(0.005, 2500, 7500, 110 + k, 500), 0.35 * np.sin(2 * np.pi * (1400 + 150 * (k % 2)) * tt(0.005))), tq, 0.11, 0.15 * (1 if k % 2 else -1), 'claws on tile'); F(lp(bnoise(0.03, 150, 700, 120 + k), 800) * np.exp(-tt(0.03) * 80), tq - 0.008, 0.04)
# ---- line 11: the flashlight shaken and clicked on; the family on tiptoe
a, b = EV['flashShake']
for k, tq in enumerate(np.linspace(a, b - 0.04, 3)): F(over(modes([700, 1250, 2100], [70, 90, 120], 0.06, seed=130 + k), tick(0.004, 1500, 6000, 131 + k, 500)), tq, 0.09, 0.2, 'flashlight shaken')
clickclack(EV['flashOn'], 0.13, 132, 2600, 'flashlight on'); F(sweep(300, 900, 0.08), EV['flashOn'] + 0.02, 0.018, 0.2)
a, b = EV['tiptoe']
for k, tq in enumerate(np.arange(a, b - 0.1, 0.27)): thump(tq, 0.05, 120, 70, 0.07, 30, pan=0.25 * (1 if k % 2 else -1), name='tiptoe'); F(lp(bnoise(0.03, 300, 1500, 140 + k), 1500) * np.exp(-tt(0.03) * 90), tq, 0.02)
creak((a + b) / 2, 0.4, 0.035, 150, 185, 7, 'floorboard')
# ---- line 13: the knob, the door, the porch wind, the pane, the poster on its nail
kn = EV['knob']; q = tt(0.13); F(np.sin(2 * np.pi * np.cumsum(np.linspace(1400, 1900, len(q))) / SR) * (0.5 + 0.5 * np.sin(2 * np.pi * 38 * q)) * np.hanning(len(q)), kn - 0.12, 0.022, 0, 'door knob'); latch(kn, 0.11, 150)
creak(EV['doorCreak'][0], EV['doorCreak'][1] - EV['doorCreak'][0], 0.07, 165, 265, 8, 'door creaks')
w0, w1 = EV['wind']; d = w1 - w0 + 1.0; q = tt(d); wd = bnoise(d, 150, 1100, 160) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.21 * q + 1) ** 2) + 0.35 * bnoise(d, 900, 1300, 161) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.33 * q)) ** 2
F(wd * env(d, 0.5, 1.2), w0, 0.04, 0.25, 'porch wind')
F(modes([5200, 7300, 9100], [40, 55, 70], 0.12, seed=162), EV['glass'], 0.05, 0.3, 'glass tick'); F(modes([6100, 8400], [50, 70], 0.1, seed=163), EV['glass'] + 0.09, 0.03, 0.3)
scrape(EV['posterFlap'][0], EV['posterFlap'][1], 0.13, 170, behind=False, name='poster flaps')
# ---- line 15: her tail on the boards, soft and warm
for k, tq in enumerate(EV['tailThumps']): thump(tq, 0.2, 125, 70, 0.14, 20, name='tail thump'); q = tt(0.12); F((np.sin(2 * np.pi * 225 * q) + 0.6 * np.sin(2 * np.pi * 338 * q + 1)) * np.exp(-q * 40) * np.minimum(1, q / 0.003), tq + 0.02, 0.075 * (1.0 if k % 2 == 0 else 0.8)); F(lp(bnoise(0.05, 100, 900, 180 + k), 1000) * np.exp(-tt(0.05) * 55), tq + 0.02, 0.08)
# ---- line 17: the rain of the memory, small quick paws, a pen gate
r0, r1 = EV['rain']; d = r1 - r0 + 0.25; q = tt(d)
F((bnoise(d, 900, 9000, 190) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.8 * q)) + 0.5 * bnoise(d, 40, 160, 191) * np.sin(np.pi * q / d)) * env(d, 0.08, 0.35), r0, 0.06, 0, 'rain'); r = rng(192)
for k in range(46): F(tick(0.004, 2000, 7500, 193 + k, 600), r0 + r.random() * (d - 0.2), 0.03 * (0.4 + 0.6 * r.random()), r.random() - 0.5)
for k, tq in enumerate(np.arange(r0 + 0.15, r0 + 0.7, 0.085)): pawstep(tq, 0.035, 240 + k, pan=-0.3 + 0.1 * k, claw=False, name='the puppy runs (paws)')
F(modes([730, 1610, 2480, 3900], [12, 16, 22, 30], 0.5, seed=250), EV['penDoor'], 0.08, -0.1, 'pen gate'); F(tick(0.01, 1500, 6000, 251, 250), EV['penDoor'] + 0.07, 0.05, -0.1)
# ---- line 19: the shoebox pushed away
b0, b1 = EV['boxSlide']; d = b1 - b0; q = tt(d); F(bnoise(d, 250, 2600, 260) * (0.7 + 0.3 * np.sin(2 * np.pi * 12 * q)) * env(d, 0.05, 0.2), b0, 0.07, 0.1, 'shoebox slides')
for k, dt in enumerate((0.1, 0.3, 0.45)): F(lp(ting_wave(261 + k), 4200), b0 + dt, 0.03, 0.1)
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
print('bed and mix ok | voice peak in the mix', round(float(np.abs(vo).max() * kk), 3), '|', round(len(mix) / SR, 3), 's |', NS, 'samples | mix peak', round(float(np.abs(mix).max()), 3), '| clipped samples', int((np.abs(mix) >= 0.999).sum()), '| bed.wav peak', round(float(np.abs(bedout).max()), 3), '| passes of the 12 dB loop', it)
worst = min(mg, key=lambda z: z[1]); print('voice above the bed while she speaks: overall', round(db(rms2(vo, m) / rms2(bd, m)), 1), 'dB | worst 2 s window', round(float(worst[1]), 1), 'dB at', round(worst[0], 2), 's |', len(mg), 'windows | rule: at least 12 dB | most turned down:', round(db(trim.min()), 1), 'dB at', round(float(np.argmin(trim)) / SR, 1), 's')
wl = lambda a, b: min((x for t0, x in mg if a - 1.0 <= t0 <= b - 1.0), default=float('nan'))
print('  smallest 2 s margin: lines 9 and 10 (the tightest tension)', round(wl(L0(9), L1(10)), 1), 'dB | under the warm theme (lines 16 to 20)', round(wl(L0(16), L1(20)), 1), 'dB')
seg_ = [(round(i / SR, 1), round(db(trim[i]), 1)) for i in range(0, NS, int(0.5 * SR)) if trim[i] < 0.71]; print('  bed turned down more than 3 dB by the rule at (s, dB):', seg_)
for nm, a, b in (('line 1', L0(1), L1(1)), ('lines 2-4', L0(2), L1(4)), ('lines 5-6', L0(5), L1(6)), ('lines 7-8', L0(7), L1(8)), ('line 9', L0(9), L1(9)), ('line 10', L0(10), L1(10)), ('lines 11-12', L0(11), L1(12)), ('lines 13-14', L0(13), L1(14)), ('line 15', L0(15), L1(15)), ('lines 16-20 (warm)', L0(16), L1(20))):
    mk = m.copy(); mk[:int(a * SR)] = False; mk[int(b * SR):] = False; print(f'  {nm:20s} voice above the bed {db(rms2(vo, mk) / rms2(bd, mk)):5.1f} dB | above the music alone {db(rms2(vo, mk) / rms2(mu * (duck * trim)[:, None], mk)):5.1f} dB | above the effects alone {db(rms2(vo, mk) / rms2(ef * (duck * trim)[:, None], mk)):5.1f} dB')
i0, i1 = int(DARK0 * SR), int(DARK1 * SR)
print('the dark beat', DARK0, 'to', DARK1, 's: music and room tone RMS', float(np.sqrt(np.mean(mu[i0:i1] ** 2))), '(effects removed) | effects RMS there', round(float(np.sqrt(np.mean(ef[i0:i1] ** 2))), 4), '| music RMS in the 2 s before it', round(float(np.sqrt(np.mean(mu[i0 - 2 * SR:i0 - int(0.1 * SR)] ** 2))), 4))
h1a, h1b = int((E(10, 'click') + 0.05) * SR), int(C['L11a'] * SR); h2a, h2b = int(WARM * SR), int(L0(16) * SR); e1a = int((CU['last'] + 0.1) * SR)
print('voice silent: bed RMS in the hold after line 10', round(float(np.sqrt(np.mean(bd[h1a:h1b] ** 2))), 4), '| in the hold after line 15', round(float(np.sqrt(np.mean(bd[h2a:h2b] ** 2))), 4), '| after the last word', round(float(np.sqrt(np.mean(bd[e1a:] ** 2))), 4), '| bed RMS while she speaks', round(rms2(bd, m), 4), '| voice RMS while she speaks', VREF)
def frac(x, lo, hi): S = np.abs(np.fft.rfft(x)) ** 2; fr = np.fft.rfftfreq(len(x), 1 / SR); return float(S[(fr >= lo) & (fr < hi)].sum() / S.sum())
sc0, sc1 = EV['scratch'][0]
print('spectra: jingle energy above 3 kHz', round(frac(ting_wave(101), 3000, 22050), 3), '| pulse thump energy below 200 Hz', round(frac(pulse_wave(), 0, 200), 3), '| its bass string, energy 100 to 500 Hz', round(frac(BASS, 100, 500), 3), '| scratch behind the door, energy 200 Hz to 3 kHz', round(frac(ef[int(sc0 * SR):int(sc1 * SR), 0], 200, 3000), 3), '| warm theme, energy 100 Hz to 2 kHz', round(frac(mu[int((WARM + 4) * SR):int((WARM + 12) * SR), 0], 100, 2000), 3))
print('pulse:', len(PULSES), 'beats, every', round(interval(1), 2), 's at the start,', round(interval(C['L09a']), 2), 's at line 9,', round(interval(DARK0 - 0.3), 2), 's before the dark | plucks', len(PL), '| walking pulse', len(WALK), 'beats | warm theme:', NB, 'bars of', round(BAR, 2), 's:', ' '.join(ORDER), '-> F at', LASTPIC)
print('effects (seconds):')
for nm, ts in sorted(LOG.items(), key=lambda z: z[1][0]): print('  %-32s %s' % (nm, ' '.join(str(x) for x in ts) if len(ts) <= 12 else f'{len(ts)} times from {ts[0]} to {ts[-1]}'))

if __import__('sys').argv[1:] == ['arc']:                         # python3 audio.py arc: the level of the music and of the effects, every 2 s (dB under the speaking voice, before ducking)
    for i in range(0, NS, 2 * SR): print(f"{i / SR:5.0f} s  music {db(np.sqrt(np.mean(mu[i:i + 2 * SR] ** 2)) / VREF):6.1f} dB  effects rms {db(np.sqrt(np.mean(ef[i:i + 2 * SR] ** 2)) / VREF):6.1f} dB  peak {db(np.abs(ef[i:i + 2 * SR]).max() / VREF):6.1f} dB  " + '#' * max(0, int(40 + db(np.sqrt(np.mean(mu[i:i + 2 * SR] ** 2)) / VREF))))
