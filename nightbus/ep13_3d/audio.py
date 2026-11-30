"""audio.py -> bed.wav (music box lullaby and effects) and mix.wav (bed ducked under voice.wav). All sound is synthesized here."""
import json, numpy as np, soundfile as sf
from scipy.signal import resample_poly, butter, sosfilt
TMJ = json.load(open('timing.json')); SR = 44100; DUR = TMJ['dur']; NS = int(SR * DUR); buf = np.zeros((NS + SR, 2))
W = TMJ['w']; T = lambda l, w: W[f'{l}:{w}']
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
mtof = lambda m: 440.0 * 2 ** ((m - 69) / 12)
def mbox(f, d=1.6, dec=3.2):          # music box tine: bright attack, soft inharmonic ring
    t = tt(d); return (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-t * 9) + 0.12 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 16)) * np.exp(-t * dec) * np.minimum(1, t / 0.002)
def bell(f, d=1.8, dec=2.6):
    t = tt(d); return sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * dec * k ** 0.5) for k, a in ((1, 1), (2.76, 0.45), (5.4, 0.2), (8.93, 0.08))) * np.minimum(1, t / 0.002)
def sweep(f0, f1, d): t = tt(d); f = f0 + (f1 - f0) * t / d; return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.hanning(len(t))
def pad(notes, d, a=0.8, r=1.0): t = tt(d); return sum(np.sin(2 * np.pi * mtof(n) * t) + 0.3 * np.sin(2 * np.pi * mtof(n) * 1.003 * t) for n in notes) * env(d, a, r) / len(notes)
# ------------------------------------------------ music: a slow music-box lullaby in F major, 76 bpm, 3/4
beat = 60 / 76; bar = 3 * beat
F, Dm, Bb, C, Am, Gm = (65, 69, 72), (62, 65, 69), (58, 62, 65), (60, 64, 67), (57, 60, 64), (55, 58, 62)
prog = [F, Dm, Bb, C, F, Am, Bb, C, F, Gm, Bb, F, Dm, Bb, C, C]
mel = [[77, 76, 74], [72, 74, 77], [79, 77, 74], [76, 72, 0], [77, 76, 74], [72, 76, 81], [79, 77, 74], [76, 0, 0],
       [77, 79, 81], [79, 77, 74], [74, 77, 79], [77, 0, 0], [74, 76, 77], [74, 72, 70], [72, 74, 76], [72, 0, 0]]
for b, (ch, mm) in enumerate(zip(prog, mel)):
    t0 = b * bar
    if t0 > DUR: break
    tease = t0 >= 18.0
    add(pad([n - 12 for n in ch], bar + 0.6), t0, 0.05 if not tease else 0.035)
    add(mbox(mtof(ch[0] - 12), 1.8, 2.2), t0, 0.07)
    for k, m in enumerate(mm):
        if m and not (tease and k): add(mbox(mtof(m), 1.4, 3.4), t0 + k * beat, 0.065, pan=0.2 * (k - 1))
# ------------------------------------------------ effects
def ding(t, f=1760, g=0.08): add(bell(f, 1.4, 3.2), t, g)
def twinkle(t, g=0.05, base=88):
    for k, m in enumerate((base, base + 4, base + 7, base + 12)): add(mbox(mtof(m), 0.6, 6), t + k * 0.06, g)
def rustle(t0, d, g=0.06, seed=3):
    x = bnoise(d, 1200, 8000, seed); r = np.random.default_rng(seed); m = np.convolve((r.random(len(x)) > 0.998).astype(float), np.hanning(1400), 'same'); add(x * np.clip(m, 0, 1) * env(d, 0.05, 0.1), t0, g)
def boing(t, g=0.10): add(sweep(320, 760, 0.16), t, g)
def step(t, g=0.05, seed=1): add(bnoise(0.05, 300, 2500, seed) * np.exp(-tt(0.05) * 50), t, g)
def chirp(t, g=0.05, pan=0.0, f=4300):         # cricket: three fast pulses of a high tone
    for k in range(3): d = 0.028; add(np.sin(2 * np.pi * f * tt(d)) * np.hanning(int(SR * d)), t + k * 0.045, g, pan)
L = {l['i']: l for l in TMJ['lines']}
# night air and the lantern
add(bnoise(DUR, 200, 1800, 2) * 0.5 * env(DUR, 1.0, 1.0), 0, 0.012)
for i in range(10): chirp(0.4 + i * 1.9, 0.006, pan=-0.6 + (i % 3) * 0.6, f=3800 + (i % 4) * 150)   # far night crickets, very quiet
twinkle(0.12, 0.04, 86)
# the tiny voice and the peek
rustle(T(2, 'voice') - 0.1, 1.4, 0.07, 4); add(sweep(900, 1500, 0.1), T(2, 'tiny'), 0.06); add(sweep(1100, 1700, 0.1), T(2, 'tiny') + 0.13, 0.05)
# the gnome hops onto the bench, takes the lantern
boing(4.62, 0.10); step(5.12, 0.07); twinkle(T(3, 'gnome'), 0.05, 84); ding(T(3, 'lantern') + 0.1, 1318.5, 0.05)
# boarding: footsteps, door hiss
for k in range(6): step(7.25 + k * 0.2, 0.04, k + 10)
add(bnoise(0.5, 1500, 7000, 22) * np.linspace(1, 0, int(SR * 0.5)), 8.4, 0.05)
# the silver bell
tb = T(5, 'silver') - 0.25; add(bell(mtof(93), 2.2, 2.0), tb, 0.10); add(bell(mtof(93), 1.6, 2.4), tb + 0.38, 0.06); twinkle(tb + 1.3, 0.04, 91)
# driving: soft engine hum and the stop bell
d = 14.0 - 11.1; add((bnoise(d, 40, 260, 31) * (1 + 0.2 * np.sin(2 * np.pi * 6 * tt(d)))) * env(d, 0.4, 0.4), 11.1, 0.07)
ts = T(6, 'stop') - 0.1; add(bell(mtof(84), 1.4, 3.0), ts, 0.08); add(bell(mtof(79), 1.6, 3.0), ts + 0.28, 0.07)
# home: footsteps, windows light up
for k in range(6): step(14.1 + k * 0.24, 0.035, k + 40)
twinkle(T(7, 'safe') + 0.05, 0.05, 86)
# the souvenir board
ding(T(8, 'every') + 0.5, 2093, 0.06); twinkle(T(8, 'every') + 0.55, 0.035, 93)
# the tease: chirps on the back seat, then the three guesses
ch = T(9, 'chirps')
for i in range(8): chirp(ch + i * 0.75, 0.06, pan=(-0.4, 0.4, -0.2, 0.3, -0.3, 0.2, -0.1, 0.35)[i])
add(mbox(mtof(77), 2.4, 1.6), 23.4, 0.06); add(mbox(mtof(72), 2.4, 1.6), 23.4, 0.05)
bed = buf[:NS]; bed *= np.minimum(1, (DUR - np.arange(NS) / SR) / 0.6)[:, None]; bed /= max(1e-6, np.abs(bed).max()) / 0.8
sf.write('bed.wav', bed, SR)
# ------------------------------------------------ mix: duck the bed gently under the voice
v, vsr = sf.read('voice.wav')
if v.ndim > 1: v = v.mean(1)
v = resample_poly(v, SR, vsr); vo = np.zeros(NS); vo[:min(NS, len(v))] = v[:NS]
vo = sosfilt(butter(2, 70, 'hp', fs=SR, output='sos'), vo)
win = int(0.03 * SR); e = np.convolve(np.abs(vo), np.ones(win) / win, mode='same'); act = (e > 0.01).astype(float)
rel = int(0.3 * SR); sm = np.convolve(act, np.ones(rel) / rel, mode='same'); gain = 1.0 - 0.5 * np.clip(sm * 3, 0, 1)
bd = bed * gain[:, None]; m = act > 0.5
rb = np.sqrt(np.mean(bd[m] ** 2)); rv = np.sqrt(np.mean(vo[m] ** 2)); vo *= (rb * 3.8) / rv
mix = bd + vo[:, None]; mix *= 0.95 / np.abs(mix).max(); sf.write('mix.wav', mix, SR)
print('bed and mix ok', round(NS / SR, 2), 's')
