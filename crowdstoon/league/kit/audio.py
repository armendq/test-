"""audio.py <film_data.json> <mix.wav> -> the race's sound (44.1 kHz stereo), all synthesized here from the recording: no sample, no known tune,
no voice (CONCEPT.md L10). The three beeps (two low, one high on GO), a crowd bed, footsteps from each racer's real stride in the recording,
a squeak and a bump on every slip, a thud on every bump, a bleat for every sheep, a light drum bed while they run, the crowd swell as the
leader nears the tape, a cheer at the tape, the winner's sting, a wooden clack per standings row, and the bed back at its frame-0 level for the loop."""
import sys, json, numpy as np, soundfile as sf
from scipy.signal import butter, lfilter
D = json.load(open(sys.argv[1])); OUT = sys.argv[2]; TL = D['timeline']; FR = D['rec']['frames']; EV = D['rec']['events']
# race 2 (CONCEPT.md L2 exception): frame 0 is race time `at`. The sound is mixed on the lineup timeline (GO at 1.8 s) and then cut:
# film = [race time at .. the end of the standings] + [race time -pre .. at] (the loop), so the last sample flows into the first.
OPEN = TL.get('open') == 'running'; TLF = TL
if OPEN:
    AT, PRE = TL['at'], TL['pre']; SH = 1.8 + AT
    TL = dict(TL, GO=1.8, beeps=[0.6, 1.2, 1.8], finish=TL['finish'] + SH, close=TL['close'] + SH, card=TL['card'] + SH, board=TL['board'] + SH, loop=TL['loop'] + SH, dur=TL['loop'] + SH + 0.5)
SR = 44100; DUR = TL['dur']; N = int(round(DUR * SR)); rng = np.random.default_rng(20261208)
STRIDE = D['strides']                              # metres per running cycle (racers.js), two footfalls a cycle
L = np.zeros(N); Rr = np.zeros(N)
def add(x, t, g=1.0, pan=0.0):
    i = int(round(t * SR))
    if i >= N or i + len(x) <= 0: return
    if i < 0: x = x[-i:]; i = 0
    x = x[:N - i] * g; L[i:i + len(x)] += x * (1 - max(0, pan)); Rr[i:i + len(x)] += x * (1 + min(0, pan))
def band(x, lo, hi): b, a = butter(2, [lo / (SR / 2), hi / (SR / 2)], 'band'); return lfilter(b, a, x)
def lowp(x, f): b, a = butter(2, f / (SR / 2), 'low'); return lfilter(b, a, x)
def noise(d): return rng.standard_normal(int(d * SR))
def env(n, a=0.003, d=0.2): t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / d)
def tone(f, d, a=0.004, dec=0.15, h=(1, 0.3, 0.1)): n = int(d * SR); t = np.arange(n) / SR; return sum(k * np.sin(2 * np.pi * f * (j + 1) * t) for j, k in enumerate(h)) * env(n, a, dec)
def beep(f, d=0.18): n = int(d * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * f * t) * np.minimum(1, t / 0.005) * np.minimum(1, (d - t) / 0.02) * (0.85 + 0.15 * np.sin(2 * np.pi * 2 * f * t))
def thud(f=90, d=0.09): n = int(0.35 * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * f * t * (1 + 0.8 * np.exp(-t / 0.02))) * np.exp(-t / d) + band(noise(0.35), 200, 900) * np.exp(-t / 0.025) * 0.5
def step(f=150): n = int(0.09 * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * f * t) * np.exp(-t / 0.018) * 0.7 + band(noise(0.09), 900, 4200) * np.exp(-t / 0.008) * 0.55
def squeak(): n = int(0.32 * SR); t = np.arange(n) / SR; f = 900 + 1500 * (t / 0.32) ** 0.6; return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / 0.32) ** 1.2 * 0.7
def bleat(f0=330):
    n = int(0.62 * SR); t = np.arange(n) / SR; f = f0 * (1 + 0.06 * np.sin(2 * np.pi * 7.5 * t)) * (1 + 0.08 * t); ph = np.cumsum(f) / SR
    x = 2 * (ph % 1) - 1; x = band(x, 500, 1500) * 1.4 + band(x, 1800, 2800) * 0.6; return x * np.sin(np.pi * t / 0.62) ** 0.8
def clack(): n = int(0.12 * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * 820 * t) * 0.6 + band(noise(0.12), 1500, 6000) * 0.5) * np.exp(-t / 0.02)
def kick(): n = int(0.25 * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * 55 * t * (1 + 2.5 * np.exp(-t / 0.03))) * np.exp(-t / 0.12)
def shaker(): n = int(0.06 * SR); t = np.arange(n) / SR; return band(noise(0.06), 5000, 12000) * np.exp(-t / 0.015)
def brass(f, d=1.1): n = int(d * SR); t = np.arange(n) / SR; ph = (f * t) % 1; x = 2 * ph - 1; x = lowp(x, 2600) * np.minimum(1, t / 0.03) * np.exp(-np.maximum(0, t - 0.5) / 0.25); return x
GO, FIN, CARD, BOARD, LOOP = TL['GO'], TL['finish'], TL['card'], TL['board'], TL['loop']
# ---------- the crowd bed: murmur (band noise with slow swells), one level curve over the film; the loop ends at the frame-0 level
t = np.arange(N) / SR
mur = band(rng.standard_normal(N), 250, 2600) * (0.6 + 0.25 * np.sin(2 * np.pi * 0.37 * t) + 0.15 * np.sin(2 * np.pi * 1.13 * t + 1))
chat = band(rng.standard_normal(N), 700, 1900) * np.clip(np.sin(2 * np.pi * 3.1 * t) + np.sin(2 * np.pi * 4.7 * t + 2) - 0.6, 0, None)
lvl = np.interp(t, [0, GO, GO + 0.4, FIN - 2.6, FIN, FIN + 0.5, CARD, BOARD, LOOP, DUR], [0.30, 0.30, 0.55, 0.55, 1.0, 1.1, 0.7, 0.35, 0.3, 0.30])
crowd = (mur * 0.5 + chat * 0.35) * lvl
add(crowd * 0.5, 0, 1.0, -0.15); add(np.roll(crowd, 2205) * 0.5, 0, 1.0, 0.15)
# ---------- the three beeps
for k, tb in enumerate(TL['beeps']): add(beep(1320 if k == 2 else 660, 0.26 if k == 2 else 0.16), tb, 0.55)
# ---------- footsteps from the recording: a footfall every half stride of recorded distance (racers past the card time are not heard)
for i in range(6):
    half = STRIDE[i] / 2; nxt = half
    for f in FR:
        st = GO + f['t']; d = f['r'][i][7]
        if st >= CARD: break
        while d >= nxt:
            x = f['r'][i][0]; add(step(130 + 12 * i), st, 0.22, pan=float(np.clip(x / 4, -0.8, 0.8))); nxt += half
# ---------- slips, bumps, finishes (events of the recording)
for e in EV:
    te, b, kind = GO + e[0], e[1], e[2]
    if te >= CARD: continue
    if kind == 'slip': add(squeak(), te, 0.35, pan=0.3 * (1 if b % 2 else -1)); add(thud(85, 0.1), te + 0.3, 0.6)
    if kind == 'bump': add(thud(110, 0.06), te, 0.45, pan=0.2 * (1 if b % 2 else -1))
    if kind == 'finish' and b != D['result']['order'][0]['bib']: add(thud(160, 0.03), te, 0.15)
# ---------- the sheep: one bleat each as it steps onto the street (the timetable of the course, film_data 'flock')
for k, t0 in enumerate(D['flock']):
    tb = GO + t0 + 0.4
    if tb < CARD: add(bleat(300 + 40 * (k % 3)), tb, 0.3, pan=-0.5)
# ---------- a light drum bed while they run (GO to the tape): kick on the beat, shaker between, 150 bpm
beat = 60 / 150; tb = GO
while tb < FIN - 0.05:
    k = (tb - GO) / beat; add(kick(), tb, 0.32 if int(round(k)) % 2 == 0 else 0.22); add(shaker(), tb + beat / 2, 0.12, pan=0.25); tb += beat
# ---------- the tape and the winner
add(band(noise(1.6), 300, 4000) * np.exp(-np.arange(int(1.6 * SR)) / SR / 0.6), FIN, 0.5)                      # the cheer burst
for f, g in ((523.25, 0.3), (659.25, 0.25), (783.99, 0.25), (1046.5, 0.2)): add(brass(f), CARD + 0.02, g)          # the sting: C major, our own voicing
add(band(noise(0.8), 4000, 14000) * np.exp(-np.arange(int(0.8 * SR)) / SR / 0.25), CARD, 0.25)
for k in range(6): add(clack(), BOARD + 0.05 + k * 0.05, 0.4, pan=0.1 * (k - 2.5))
# ---------- race 2: cut the lineup-timeline mix into the running-start film (see the top)
if OPEN:
    a0, a1, b0 = int(round(SH * SR)), int(round((TLF['loop'] + SH) * SR)), int(round((1.8 - PRE) * SR)); nb = int(round(TLF['dur'] * SR)) - (a1 - a0); x = int(0.015 * SR)
    def cut(X): A = X[a0:a1].copy(); B = X[b0:b0 + nb].copy(); A[-x:] *= np.linspace(1, 0, x); B[:x] *= np.linspace(0, 1, x); return np.concatenate([A, B])
    L, Rr = cut(L), cut(Rr); DUR = TLF['dur']; TL = TLF
# ---------- mix
out = np.stack([L, Rr], 1); pk = np.abs(out).max(); out = out / pk * 0.9
fade = int(0.02 * SR); out[:fade] *= np.linspace(0.6, 1, fade)[:, None]; out[-fade:] *= np.linspace(1, 0.6, fade)[:, None]      # soft edges, the loop meets itself
sf.write(OUT, out.astype('float32'), SR)
print(f'mix {DUR:.2f} s | beeps {TL["beeps"]} | finish {FIN:.2f} | card {CARD:.2f} | events {len(EV)} | peak before normalizing {pk:.2f}')
