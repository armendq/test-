"""audio.py -> bed.wav (music bed and effects, 44.1 kHz stereo) and mix.wav (the bed ducked under voice.wav).
The House That Keeps Things, story 5: The Letter With No Stamp (work order point 9). Every sound is synthesized here: no samples.
Story 4's palette and helpers (copied from ../ep04_music_box/audio.py); the score and the events are this film's. Every time comes
from cuts.json (shot starts `c`, events `ev`, written by cuts.py) and timing.json (word times).
THE SIGNATURE (F13): the series' music-box phrase, the eight notes written for story 4 (A F G A C | B-flat G F) on a struck steel tine.
Notes 1 to 5 play at 0.0 s under sentence one and again at the loop, so a replay hears one phrase after another. The warm theme from the
hold after line 25 is built from the same eight notes.
MUSIC: a light F major pizzicato under the funny lines (3 to 6, 9 to 11); a hushed D minor pad for the house's rule and the night (7, 8);
a low tension pulse from the mail slot (12) to the moment Mrs. Pry stops (16), faster as Saturday comes; a bright run when the stamp shows
(17); soft bells for the night before (18); pizzicato for "I licked it" and her own rule (19, 20); a rising run as the letter delivers
itself (21); the warm theme from the hold to the last picture.
EFFECTS: paper sliding by itself, comic plucks after the funny lines, folding chairs, hands clapping (the town laughs and cheers as
applause: no voice anywhere in the effects), Dad's thumb on three stamps, crayon on wall and paper, the kept things, the freezer, a stiff
letter on the tiles, Mabel's paws, the brass mail slot, steps on stone, the tongs, the SOLD OUT sign, the flap opening. No growl, no scream.
LEVELS: as story 4: the bed is ducked under the voice and turned down in any 2 s window where the voice is less than 12.6 dB above it."""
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

def reverb(buf, secs, wet, seed, cut=5000):
    n = int(SR * secs); q = np.arange(n) / SR; out = buf.copy()
    for ch in (0, 1):
        ir = lp(rng(seed + ch).standard_normal(n) * np.exp(-q * (6.9 / secs)), cut); ir[:int(0.012 * SR)] = 0; ir /= np.sqrt(np.sum(ir ** 2)) + 1e-9
        out[:, ch] += wet * fftconvolve(buf[:, ch], ir)[:len(buf)]
    return out


# ================================================================== the series phrase (story 4's eight notes) and the struck tine
MEL = [81, 77, 79, 81, 84, 82, 79, 77]                            # A F G A C | B-flat G F (original, written for this film)
def tine(note, d=1.3, bright=1.0, cents=0.0):                     # one struck steel tine of the comb: a bright fundamental, a weak octave and two inharmonic partials
    f = N(note) * 2 ** (cents / 1200); q = tt(d)
    x = np.sin(2 * np.pi * f * q) * np.exp(-q * 3.2) + 0.22 * np.sin(2 * np.pi * 2 * f * q) * np.exp(-q * 6) + 0.28 * bright * np.sin(2 * np.pi * 4.21 * f * q) * np.exp(-q * 16) + 0.12 * bright * np.sin(2 * np.pi * 6.3 * f * q) * np.exp(-q * 28)
    x = over(x * np.minimum(1, q / 0.0015), tick(0.003, 3000, 11000, int(note * 7 + cents), 900), 0.25 * bright); return x * np.minimum(1, (d - q) / 0.1)

def M(x, t0, g=1.0, pan=0.0, name=None):
    put(mus, x, t0, g, pan)
    if name: LOG.setdefault(name, []).append(round(float(t0), 2))
def phrase(t0, gap, n, g=0.07, bright=1.0, name=None):           # the music box plays notes 1..n of the series phrase from t0
    for k in range(n): M(tine(MEL[k], 1.3, bright), t0 + k * gap, g, -0.1 + 0.05 * (k % 3), name if k == 0 else None)
for i, t0 in enumerate(EV['sig']): phrase(t0, 0.24, 5, 0.075 if i == 0 else 0.07, name='series music-box phrase, notes 1 to 5')

# ================================================================== MUSIC
M(bnoise(DUR, 45, 210, 1) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.11 * tt(DUR) + 1)) * env(DUR, 0.4, 0.4), 0, 0.005); M(bnoise(DUR, 2500, 6500, 2) * env(DUR, 0.4, 0.4), 0, 0.0003)
TEND = EV['tensionEnd']
FUN = [(1.5, C['L07a'] - 0.2), (C['L08d'], C['L12a'] - 0.2), (C['L19a'], C['L20d'])]           # the funny stretches: off-beat pizzicato in F major
for a, b in FUN:
    t = a + 0.3; k = 0
    while t < b - 0.3: M(pizz_wave([65, 69, 72, 77, 72, 69][k % 6], 0.4), t, 0.024, 0.2 - 0.4 * (k % 2)); M(pluck_wave([41, 41, 46, 48][(k // 3) % 4], 0.5, bright=0.8, damp=2.6), t, 0.018 if k % 3 == 0 else 0.0); t += 0.52; k += 1
# the house's rule and the night (lines 7 and 8): a hushed D minor pad, three far tines
pad(C['L07a'] - 0.1, C['L08d'] - C['L07a'] + 0.3, [50, 57, 62, 65], 0.02, att=0.8, rel=1.0)
for k, (dt, n) in enumerate([(0.5, 74), (2.1, 77), (3.9, 72), (5.6, 74), (7.0, 69)]): M(lp(tine(n, 1.6, 0.6), 2600), C['L07a'] + dt, 0.03, -0.2 + 0.1 * k)
# the mail slot to the moment she stops (lines 12 to 16): a low pulse that tightens, a held fifth under it; lighter where the lines are funny
def interval(t): return ramp(t, [(C['L12a'], 0.92), (C['L14a'], 0.8), (C['L15a'], 0.68), (TEND, 0.56)])
PULSES = []; t = C['L12a'] + 0.5; BASS = pluck_wave(41, 0.55, bright=0.8, damp=2.6)
while t < TEND - 0.25: M(pulse_wave(), t, 0.1); M(BASS, t, 0.036); PULSES.append(t); t += interval(t)
drone(C['L12a'], TEND + 0.8, [41, 48], [(C['L12a'], 0), (C['L12a'] + 1.0, 0.011), (C['L15a'], 0.015), (TEND, 0.014), (TEND + 0.8, 0)], seed=3)
# she sings "No stamp": two small bells, sweet and false
for k, n in enumerate((84, 88, 84)): M(bell_wave(n, 0.9), EV['sing'] + 0.02 + 0.27 * k, 0.03, 0.2)
# the comic plucks after the funny lines: three notes down and a low "bum"
SETS = ((77, 74, 70), (81, 77, 72), (84, 81, 77), (79, 76, 72)); LOWS = (41, 43, 48, 36)
for i, c in enumerate(EV['comic']):
    for j, n in enumerate(SETS[i % 4]): M(pizz_wave(n, 0.35), c + 0.085 * j, 0.045, 0.15 - 0.15 * j)
    M(pluck_wave(LOWS[i % 4], 0.7, damp=2.0), c + 0.28, 0.05, 0, 'comic pluck' if i == 0 else None)
# line 17: the stamp shows: a bright run up, then three notes for Wobbly, Purple, Mabel's face
for k, n in enumerate((65, 69, 72, 77, 81)): M(pizz_wave(n, 0.4), C['L17a'] + 0.25 + 0.08 * k, 0.04, -0.2 + 0.1 * k)
for k, (w, n) in enumerate((('wobbly', 77), ('purple', 81), ('mabels', 84))): M(bell_wave(n, 1.4), T(17, w) - 0.02, 0.03, -0.1 + 0.1 * k)
# line 18: the night before: a hushed F pad and the phrase's first three notes, far
pad(C['L18a'], C['L19a'] - C['L18a'] + 0.2, [53, 57, 60, 65], 0.02, att=0.5, rel=0.6)
for k in range(3): M(lp(tine(MEL[k], 1.4, 0.6), 2600), C['L18a'] + 0.5 + 0.42 * k, 0.03, 0.1)
# line 20: the town cheers: a full F chord, plucked; line 21: the letter delivers itself: the phrase run upward, quick
for n in (53, 60, 65, 69, 72, 77): M(pluck_wave(n, 1.2, damp=1.4), C['L20d'] + 0.02 * (n - 53) / 4, 0.03, (n - 65) / 40)
for k, n in enumerate((65, 69, 72, 77, 81, 84, 89)): M(tine(n, 1.0, 0.9), EV['glow'] + 0.1 + 0.075 * k, 0.03, -0.3 + 0.1 * k)
pad(C['L21a'], WARM - C['L21a'] + 0.5, [53, 57, 60, 65], 0.018, att=1.0, rel=0.8)
M(bell_wave(84, 1.8), EV['open'], 0.03, 0.1); M(bell_wave(89, 1.6), EV['open'] + 0.3, 0.018, 0.2)
# ---- the warm theme from the hold after line 25 to the last picture: the phrase slowed over F, Dm, B-flat, C
WEND = C['L32e'] - 0.1
PROG = {'F': [41, 53, 60, 65, 69], 'Dm': [38, 50, 57, 62, 65], 'Bb': [34, 46, 58, 62, 65], 'C': [36, 48, 55, 60, 64], 'Csus': [36, 48, 55, 60, 65], 'Gm': [43, 55, 58, 62, 67]}
ORDER = ['F', 'Dm', 'Bb', 'C', 'F', 'Dm', 'Bb', 'C', 'Gm', 'Csus', 'F']; NB = len(ORDER); BAR = (WEND - WARM) / NB; BEAT = BAR / 4
TUNE = {0: [81, 77], 1: [79, 81], 2: [84, 82], 3: [79], 4: [81, 77], 5: [79, 81], 6: [84, 82], 7: [79, 77], 8: [79, 81], 9: [84, 82, 79], 10: [77]}
for b, name in enumerate(ORDER):
    t0 = WARM + b * BAR; chord = PROG[name]
    pad(t0, BAR + 0.9, chord, 0.027, att=0.5 if b else 0.35, rel=1.0)
    sine_note(t0, BAR + 0.3, chord[0], 0.011, att=0.2, rel=0.6); sine_note(t0, BAR + 0.3, chord[0] + 12, 0.005, att=0.2, rel=0.6)
    for k, n in enumerate(TUNE[b]): M(bell_wave(n - 12, 2.4), t0 + BEAT * (1 + 2 * k * (2 / max(2, len(TUNE[b]) + 1))), 0.03, -0.15 + 0.15 * k)
M(bell_wave(89, 2.0), WARM + 0.6, 0.012, 0.3)                    # the tear: one small high note
M(bell_wave(84, 2.0), EV['tick'] + 0.1, 0.02, 0.2); M(bell_wave(89, 2.0), EV['hand'], 0.014, 0.25)
pad(WEND, DUR - WEND + 0.5, [41, 48, 53, 57, 60], 0.016, att=0.2, rel=0.9)     # the last picture: F held low under the music box, fading
mus = reverb(mus, 1.5, 0.28, 11)

# ================================================================== EFFECTS
def paper(t, d, g, seed, pan=0.0, name=None):                    # paper sliding over wood by itself: a soft dry hiss in two or three pushes
    q = tt(d); x = bnoise(d, 900, 6500, seed) * (0.45 + 0.55 * np.abs(np.sin(2 * np.pi * (2.2 + 0.4 * (seed % 3)) * q))) * env(d, 0.05, 0.12); F(lp(x, 5200), t, g, pan, name)
def rustle(t, g, seed, n=5, span=0.3, name=None):
    r = rng(seed)
    for k in range(n): F(bnoise(0.05, 1400, 8000, seed * 7 + k) * env(0.05, 0.008, 0.03), t + r.random() * span, g * (0.5 + 0.5 * r.random()), (r.random() - 0.5) * 0.4, name if k == 0 else None)
def claps(t0, t1, g, seed, rate=38, name=None):                  # the town as hands: applause, thin at first, then full (no voices)
    r = rng(seed); t = t0; first = True
    while t < t1:
        k = min(1.0, (t - t0) / 0.35) * min(1.0, (t1 - t) / 0.4 + 0.15); x = tick(0.012, 700 + 900 * r.random(), 4200 + 2500 * r.random(), int(seed * 3 + t * 1000), 260)
        F(x, t, g * k * (0.5 + 0.5 * r.random()), (r.random() - 0.5) * 1.2, name if first else None); first = False; t += r.exponential(1.0 / rate)
def clack(t, g, seed, name=None):                                # a folding chair snaps open: wood on metal
    F(over(modes([410, 980, 1760, 2900], [26, 34, 44, 60], 0.25, seed=seed), tick(0.006, 900, 5000, seed, 380), 0.7), t, g, (seed % 5 - 2) * 0.18, name); F(tick(0.004, 2400, 7000, seed + 1, 500), t + 0.07, g * 0.5)
def crayon_snd(t, d, g, seed, name=None):                        # wax on paper or plaster: short strokes back and forth
    q = tt(d); x = bnoise(d, 1100, 4800, seed) * (0.25 + 0.75 * np.abs(np.sin(2 * np.pi * 5.5 * q))) ** 1.5 * env(d, 0.03, 0.08); F(lp(x, 4200), t, g, 0.1, name)
for i, t in enumerate(EV['slide']): paper(t, 1.25 if i in (0, 4) else 0.9, 0.035 if i in (0, 4) else 0.03, 1300 + i, name='the letter slides by itself' if i == 0 else None)
for i, t in enumerate(EV['chairs']): clack(t, 0.05, 1320 + i, name='folding chairs' if i == 0 else None)
claps(EV['laugh'][0], EV['laugh'][1], 0.022, 1340, rate=30, name='the town claps and laughs (hands only)')
for i, t in enumerate(EV['thumb']): thump(t, 0.05, 210, 120, 0.09, 36, name='Dad presses a stamp' if i == 0 else None); F(tick(0.004, 1500, 5000, 1350 + i, 500), t, 0.02)
for i, (t, d) in enumerate(EV['crayon']): crayon_snd(t, d, 0.035, 1360 + i, name='crayon')
for k, t in enumerate(np.arange(EV['shelfStir'][0], EV['shelfStir'][1], 0.11)): F(modes([2100 + 300 * (k % 5), 3900, 6100], [18, 25, 40], 0.4, seed=500 + k), t, 0.012, (k % 5 - 2) * 0.2, 'kept things stir' if k == 0 else None)
thump(EV['flop'], 0.045, 180, 90, 0.1, 30, name='the letter lands on the pillow'); rustle(EV['flop'], 0.02, 1370, 3, 0.1)
for i, t in enumerate(EV['snip']): clickclack(t, 0.05, 1380 + i, f=3400.0, name='scissors' if i == 0 else None)
for i, t in enumerate(EV['bite']): rustle(t, 0.03, 1390 + i, 4, 0.12, name='Dad bites the letter' if i == 0 else None)
thump(EV['freezerDrop'], 0.05, 260, 160, 0.08, 40, name='the letter dropped into the freezer'); thump(EV['freezerShut'], 0.07, 140, 60, 0.18, 16, name='freezer door'); F(tick(0.01, 600, 3000, 1401, 200), EV['freezerShut'] + 0.02, 0.03)
q = tt(1.3); F((0.6 * np.sin(2 * np.pi * 60 * q) + 0.3 * np.sin(2 * np.pi * 120 * q) + 0.15 * bnoise(1.3, 300, 1200, 1402)) * env(1.3, 0.2, 0.4), C['L10a'], 0.016, 0, 'freezer hum')
for i, t in enumerate(EV['stiffTap']): F(over(modes([1900, 3300, 5200], [40, 55, 70], 0.2, seed=1410 + i), tick(0.004, 2500, 9000, 1412 + i, 600), 0.6), t, 0.05, -0.2, 'the stiff letter taps the tiles' if i == 0 else None)
for i, t in enumerate(EV['paws']): pawstep(t, 0.04, 1420 + i, pan=-0.3 + 0.12 * i, name="Mabel's paws" if i == 0 else None)
for i, t in enumerate(EV['snore']): q = tt(0.7); F(lp(bnoise(0.7, 70, 420, 1430 + i), 500) * np.sin(np.pi * q / 0.7) ** 2 * (0.7 + 0.3 * np.sin(2 * np.pi * 21 * q)), t, 0.03, 0.1, 'Dad pretends to sleep (a low breath of noise)' if i == 0 else None)
tin(EV['slot'], 0.06, 1440, 0.35, dull=1.6, name='the brass mail slot lifts'); creak(EV['slot'] - 0.18, 0.3, 0.02, 480, 620, 1441)
for i, t in enumerate(EV['sniff']): F(bp(bnoise(0.16, 900, 3800, 1450 + i), 1100, 3400) * env(0.16, 0.05, 0.06), t, 0.02, 0, 'a sniff at the slot (noise)' if i == 0 else None)
M(pluck_wave(36, 0.6, damp=2.4), EV['gulp'], 0.05); F(sweep(420, 190, 0.12, 14), EV['gulp'], 0.03, 0, 'the report card goes behind his back')
thump(EV['sign'], 0.09, 220, 90, 0.14, 22, name='SOLD OUT drops'); clack(EV['sign'] + 0.02, 0.05, 1460)
for i, t in enumerate(EV['steps']): thump(t, 0.045, 150, 80, 0.1, 30, name='steps on the stone' if i == 0 else None); F(tick(0.005, 1200, 4500, 1470 + i, 420), t + 0.01, 0.02)
for i, t in enumerate(EV['tongs']): F(ting_wave(1480 + i, 0.8), t, 0.04, 0.2, 'the brass tongs' if i == 0 else None); F(ting_wave(1484 + i, 0.8), t + 0.09, 0.025, 0.2)
M(pluck_wave(38, 0.9, damp=1.8), EV['gasp'], 0.06, 0, 'she stops (one low pluck, then no music)')
F(sweep(520, 980, 0.14, 8), EV['lick'], 0.035, -0.1, 'I licked it (a small slide up)')
for i, t in enumerate(EV['finger']): F(tick(0.006, 800, 3500, 1490 + i, 320), t, 0.03, 0.3, 'her finger on the rule' if i == 0 else None); F(tick(0.006, 800, 3500, 1492 + i, 320), t + 0.22, 0.025, 0.3)
claps(EV['cheer'][0], EV['cheer'][1] + 0.5, 0.03, 1500, rate=55, name='the town cheers (applause)')
q = tt(0.9); F(bnoise(0.9, 500, 5200, 1510) * np.sin(np.pi * q / 0.9) ** 2 * (0.5 + 0.5 * q / 0.9), EV['whoosh'], 0.03, 0.2, 'the letter flies')
thump(EV['catch'], 0.04, 200, 110, 0.08, 34, name="into Mom's hands"); rustle(EV['catch'], 0.025, 1520, 3, 0.08)
rustle(EV['open'] - 0.1, 0.03, 1530, 6, 0.4, name='the flap opens by itself'); rustle(EV['unfold'], 0.03, 1540, 6, 0.5, name='the note unfolds')
tin(EV['slotOld'], 0.035, 1550, 0.3, dull=2.0, name='the mail slot, long ago'); thump(EV['slotOld'] + 0.55, 0.03, 160, 90, 0.08, 34)
claps(C['L30c'], C['L31a'], 0.014, 1560, rate=30, name='applause, far')
fx = reverb(fx, 0.9, 0.16, 23, cut=4200)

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
for nm, a, b in (('lines 1-6', L0(1), L1(6)), ('lines 7-11', L0(7), L1(11)), ('lines 12-16', L0(12), L1(16)), ('lines 17-25', L0(17), L1(25)), ('lines 26-32 (warm)', L0(26), L1(32))):
    mk = m.copy(); mk[:int(a * SR)] = False; mk[int(b * SR):] = False; print(f'  {nm:20s} voice above the bed {db(rms2(vo, mk) / rms2(bd, mk)):5.1f} dB')
h0, h1 = int(EV['hold'][0] * SR) + int(0.1 * SR), int(EV['hold'][1] * SR); print('the hold: bed RMS', round(float(np.sqrt(np.mean(bd[h0:h1] ** 2))), 4), '| bed RMS while she speaks', round(rms2(bd, m), 4))
print('pulse:', len(PULSES), 'beats from', round(PULSES[0], 2), 'to', round(TEND, 2), 's | warm theme from', WARM, ':', NB, 'bars of', round(BAR, 2), 's:', ' '.join(ORDER))
print('effects (seconds):')
for nm, ts in sorted(LOG.items(), key=lambda z: z[1][0]): print('  %-46s %s' % (nm, ' '.join(str(x) for x in ts) if len(ts) <= 10 else f'{len(ts)} times from {ts[0]} to {ts[-1]}'))
