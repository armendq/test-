"""audio.py -> bed.wav (ambience and effects, 44.1 kHz stereo) and mix.wav (bed ducked under voice.wav). LAST STOP 2, the Baychimo.
Silence on purpose: no music bed. Real-sounding ambience only where the record has a world; the void is near silent.
One bus bell, only at the board flip. All sound is synthesized here."""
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
def env(d, a=0.05, r=0.2): t = tt(d); return np.minimum(1, t / max(a, 1e-4)) * np.minimum(1, (d - t) / max(r, 1e-4))
def sweep(f0, f1, d, dec=0):
    t = tt(d); f = f0 + (f1 - f0) * (t / d); s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.hanning(len(t))
    return s * np.exp(-t * dec) if dec else s
def waves(t0, d, g, seed, lo=150, hi=1400, rate=0.35):        # water lapping: band noise with slow swells
    x = bnoise(d, lo, hi, seed); s = 0.55 + 0.45 * np.sin(2 * np.pi * rate * tt(d) + seed) ** 2; add(x * s * env(d, 0.6, 0.8), t0, g)
def wind(t0, d, g, seed): x = bnoise(d, 200, 2200, seed); s = 0.6 + 0.4 * np.sin(2 * np.pi * 0.13 * tt(d) + seed); add(x * s * env(d, 0.8, 0.8), t0, g, pan=0.2)
def creak(t, g=0.06, f=180, seed=1):
    d = 0.5; tq = tt(d); fm = f * (1 + 0.15 * np.sin(2 * np.pi * 3 * tq)); x = np.sign(np.sin(2 * np.pi * np.cumsum(fm) / SR)) * np.exp(-tq * 4) * np.hanning(len(tq))
    add(sosfilt(butter(2, [200, 1800], 'bp', fs=SR, output='sos'), x), t, g)
def diesel(t0, d, g, f=11.0):                                  # one engine thrumming at idle
    tq = tt(d); x = np.sign(np.sin(2 * np.pi * f * tq)) * 0.5 + bnoise(d, 40, 300, 77) * 0.6
    add(sosfilt(butter(2, 260, 'lp', fs=SR, output='sos'), x) * env(d, 0.5, 0.6), t0, g)
def thump(t, g=0.5):                                           # rubber stamp on paper
    add(sweep(120, 50, 0.18, 18), t, g); add(bnoise(0.05, 300, 3000, int(t * 91)) * np.exp(-tt(0.05) * 70), t, g * 0.5)
def paper(t, d=0.35, g=0.08, seed=1): x = bnoise(d, 1500, 9000, seed) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 9 * tt(d)))) * env(d, 0.02, 0.12); add(x, t, g)
def tick(t, g=0.04, f=2400): add(np.sin(2 * np.pi * f * tt(0.012)) * np.hanning(int(SR * 0.012)), t, g)
def drip(t, g=0.05): add(sweep(1400, 700, 0.06, 40), t, g)
def bell(t, g=0.3):                                            # one bus bell: a single struck bell, inharmonic partials
    d = 2.2; tq = tt(d); x = sum(a * np.sin(2 * np.pi * 1180 * k * tq) * np.exp(-tq * dec) for k, a, dec in ((1, 1.0, 2.2), (2.76, 0.5, 3.5), (5.4, 0.25, 6), (0.5, 0.3, 1.8)))
    add(x * np.minimum(1, tq / 0.002) / 1.6, t, g)
def gust(t0, d, g, seed, lo=180, hi=2600, rate=0.5):            # storm wind with gusts
    x = bnoise(d, lo, hi, seed); tq = tt(d); s = 0.45 + 0.35 * np.sin(2 * np.pi * rate * tq + seed) ** 2 + 0.2 * np.sin(2 * np.pi * rate * 2.7 * tq + 1.3) ** 2
    add(x * s * env(d, 0.5, 0.5), t0, g, pan=0.25); add(bnoise(d, 60, 180, seed + 1) * s * env(d, 0.5, 0.5), t0, g * 0.8)
def flap(t, g=0.05, seed=1):                                     # tarpaulin snapping in the wind
    d = 0.16; add(bnoise(d, 150, 1800, seed) * np.exp(-tt(d) * 22), t, g)
def groan(t, d=1.2, g=0.07, f=62, seed=1):                        # ice under pressure: a low bending groan
    tq = tt(d); fm = f * (1 + 0.25 * np.sin(2 * np.pi * 0.9 * tq + seed)); x = np.sin(2 * np.pi * np.cumsum(fm) / SR) + 0.4 * np.sin(2 * np.pi * np.cumsum(fm * 2.03) / SR)
    add(x * env(d, 0.25, 0.5), t, g)
def crack(t, g=0.09, seed=1):                                    # ice cracking: a sharp snap and a short tail
    d = 0.35; add(bnoise(d, 900, 7000, seed) * np.exp(-tt(d) * 30), t, g); add(sweep(260, 90, 0.2, 14), t + 0.01, g * 0.8)
def step(t, g=0.035, seed=1):                                    # a boot on wind-packed snow
    d = 0.13; add(bnoise(d, 500, 3800, seed) * np.exp(-tt(d) * 26) * (0.6 + 0.4 * np.sin(2 * np.pi * 38 * tt(d))), t, g)
def away(t, d=0.9, g=0.09, seed=5):                              # the world pulled away into the void
    add(bnoise(d, 200, 6000, seed) * (tt(d) / d) ** 2 * env(d, 0.02, 0.05), t, g)
def hum(t0, d, g=0.028): add(np.sin(2 * np.pi * 41 * tt(d)) * env(d, 0.6, 0.6), t0, g)

go = T(3, 'that') - 0.1
# 0 to go: the frozen night. A held, airless hush; one faint lantern hiss.
add(bnoise(go, 60, 420, 1) * env(go, 0.3, 0.2), 0.0, 0.024); add(bnoise(go, 3000, 7000, 2) * env(go, 0.4, 0.3), 0.0, 0.004)
# time moves: the storm sweeps the coast, the tarpaulin snaps, the door shuts
gust(go, 13.95 - go + 0.2, 0.20, 3, rate=0.7); add(bnoise(0.5, 300, 5000, 4) * env(0.5, 0.02, 0.4), go, 0.08)
for k, tf in enumerate((11.6, 12.05, 12.45, 12.8, 13.25, 13.6)): flap(tf, 0.05 + 0.01 * k, 10 + k)
add(sweep(140, 60, 0.22, 14), 13.55, 0.22); add(bnoise(0.06, 300, 2500, 17) * np.exp(-tt(0.06) * 60), 13.55, 0.1)
# morning: the gale goes on; out on the pack the ridge builds
gust(13.95, 4.5, 0.11, 20, rate=0.45)
for k, tg in enumerate((14.6, 15.7, 16.6, 17.4)): groan(tg, 1.1, 0.085, 55 + 6 * k, k)
for k, tc in enumerate((15.1, 16.1, 16.9, 17.55, 17.95)): crack(tc, 0.07, 30 + k)
# three days later: still air, boots on the snow
wind(18.35, 3.2, 0.035, 40)
for k in range(13): step(18.5 + k * 0.23, 0.04 if k % 2 else 0.032, 50 + k)
for k in range(3): tick(18.42 + k * 0.4, 0.03, 2600)
# at the foot of the ridge: the ice still settling; the wire's line stamps itself
wind(21.45, 8.2, 0.04, 60); groan(22.0, 1.4, 0.05, 48, 7); crack(23.1, 0.035, 61)
paper(T(6, 'nothing') - 0.2, 0.4, 0.07, 11); thump(T(6, 'ship') + 0.05, 0.45)
# crushed and sunk, or carried out to sea: two soft marks, then the record stops
tick(T(7, 'crushed') - 0.05, 0.05, 900); tick(T(7, 'carried') - 0.05, 0.05, 900)
away(T(7, 'they') + 0.15, 1.1, 0.10, 62); hum(28.9, 1.6)
for k in range(9): tick(T(7, 'know') - 0.1 + k * 0.055, 0.02, 1900)
# island 1: a breath of wind over rough ice; the second wire
wind(29.8, 4.5, 0.05, 70); groan(30.6, 1.0, 0.04, 70, 3); step(30.2, 0.03, 71); step(30.55, 0.03, 72)
paper(T(8, 'north') + 0.3, 0.4, 0.07, 14); thump(T(8, 'damaged') + 0.45, 0.45)
away(34.25, 0.9, 0.085, 73); hum(35.0, 1.0)
# island 2: spring: water in the lead, the pack working, the hull looming
wind(35.95, 4.6, 0.045, 80); waves(35.95, 4.6, 0.035, 81, 200, 1200, 0.5)
add(np.sin(2 * np.pi * 52 * tt(2.2)) * (tt(2.2) / 2.2) ** 2 * env(2.2, 0.1, 0.5), T(10, 'watch') - 0.6, 0.11); groan(T(10, 'loom') - 0.1, 1.3, 0.07, 44, 9); crack(T(10, 'pack') + 0.1, 0.03, 82)
# the search: type in the dark
for k in range(14): tick(40.5 + k * 0.045, 0.018, 1900)
tick(41.02, 0.05, 700)
# island 3: open water against the ice, a small boat's engine idling, the ladder creaking
waves(41.3, 8.0, 0.065, 90, 150, 1300, 0.3); wind(41.3, 5.8, 0.03, 91); diesel(41.5, 5.4, 0.035, 13.0)
for k, tc in enumerate((42.3, 43.4, 44.5, 45.6)): creak(tc, 0.035, 170 + 15 * k, 92 + k)
paper(T(11, 'lifted') - 0.1, 0.4, 0.07, 24); thump(T(11, 'almost') + 0.05, 0.45)
# gone by morning: only water
add(bnoise(0.7, 300, 5000, 95) * (tt(0.7) / 0.7) * env(0.7, 0.05, 0.3), 48.7, 0.03)
# the years: nothing, a counter, the archive's line
hum(49.4, 5.4, 0.022)
for k in range(36): tick(49.6 + (1 - (1 - k / 36) ** 3) * (T(13, 'thirty-eight') + 0.1 - 49.6), 0.02, 2600)
paper(T(13, 'note') - 0.1, 0.4, 0.07, 27); thump(T(13, 'sighting') + 0.62, 0.45)
add(np.sin(2 * np.pi * 660 * tt(1.6)) * np.exp(-tt(1.6) * 3.2) * np.minimum(1, tt(1.6) / 0.02), T(13, 'thirty-eight') + 0.1, 0.02)
# never found: type; then the points of the record light and go dark
for k in range(11): tick(T(14, 'never') - 0.1 + k * 0.055, 0.02, 1900)
for k in range(5): tick(56.9 + k * 0.13, 0.04, 1300)
for k in range(5): tick(T(15, 'no') + 0.1 + k * 0.16, 0.035, 520)
# the evidence stamp, then the bus: idle, the board flip, one bell
thump(59.85, 0.7)
diesel(61.2, DUR - 61.2, 0.08, 9.0)
for k in range(5): tick(61.3 + k * 0.05, 0.05, 700)
bell(61.4, 0.22)
bed = buf[:NS]; bed *= np.minimum(1, (DUR - np.arange(NS) / SR) / 0.25)[:, None]; bed /= max(1e-6, np.abs(bed).max()) / 0.8
sf.write('bed.wav', bed, SR)
v, vsr = sf.read('voice.wav'); v = resample_poly(v, SR, vsr); vo = np.zeros(NS); vo[:min(NS, len(v))] = v[:NS]
vo = sosfilt(butter(2, 70, 'hp', fs=SR, output='sos'), vo)
win = int(0.03 * SR); e = np.convolve(np.abs(vo), np.ones(win) / win, mode='same'); act = (e > 0.01).astype(float)
rel = int(0.3 * SR); sm = np.convolve(act, np.ones(rel) / rel, mode='same'); gain = 1.0 - 0.5 * np.clip(sm * 3, 0, 1)
bd = bed * gain[:, None]; m = act > 0.5
rb = np.sqrt(np.mean(bd[m] ** 2)); rv = np.sqrt(np.mean(vo[m] ** 2)); vo *= (rb * 5.0) / rv
mix = bd + vo[:, None]; mix *= 0.95 / np.abs(mix).max(); sf.write('mix.wav', mix, SR)
print('bed and mix ok', round(NS / SR, 2), 's', 'voice/bed rms ratio while speaking', round(float(np.sqrt(np.mean(vo[m] ** 2)) / rb), 2))
