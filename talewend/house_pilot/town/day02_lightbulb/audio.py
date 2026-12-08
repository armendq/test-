"""audio.py -> mix.wav (44.1 kHz stereo): the voice (voice.wav), the series bed and the effects of Day 2. Everything but the voice is synthesized here:
no sample, no known tune. The bed is the Day 1 four-bar pluck figure (C, G, A minor, F), 19 bars in the film's length so the loop is seamless.
Events come from cuts.json: the TWO KNOCKS when the sign goes up (the series' fixed sound, CONCEPT.md Y3), the bulbs that click on, the bush, the stamps, the dinner bowl, the swap, the line of the day."""
import json, numpy as np, soundfile as sf
from scipy.signal import resample_poly, butter, lfilter
SR = 44100; CU = json.load(open('cuts.json')); EV = CU['ev']; C = CU['c']; DUR = CU['dur']; N = int(DUR * SR); rng = np.random.default_rng(7)
L = np.zeros(N); Rr = np.zeros(N)
def add(x, t, g=1.0, pan=0.0):
    i = int(t * SR)
    if i >= N or i < 0: return
    x = x[:N - i] * g; L[i:i + len(x)] += x * (1 - max(0, pan)); Rr[i:i + len(x)] += x * (1 + min(0, pan))
def env(n, a=0.002, d=0.2): t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / d)
def pluck(f, dur=0.5, d=0.16, bright=0.35): n = int(dur * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t) + bright * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.05) + 0.12 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t / 0.02)) * env(n, 0.003, d)
def bell(f, dur=1.0, d=0.35): n = int(dur * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t / 0.12) + 0.2 * np.sin(2 * np.pi * 5.4 * f * t) * np.exp(-t / 0.05)) * env(n, 0.001, d)
def band(x, lo, hi): b, a = butter(2, [lo / (SR / 2), hi / (SR / 2)], 'band'); return lfilter(b, a, x)
def noise(dur): return rng.standard_normal(int(dur * SR))
def knock(f=190, d=0.045, wood=1.0): n = int(0.22 * SR); t = np.arange(n) / SR; body = np.sin(2 * np.pi * f * t * (1 + 0.5 * np.exp(-t / 0.01))) * np.exp(-t / d); click = band(noise(0.22), 700, 3200) * np.exp(-t / 0.012) * 0.6 * wood; return body + click + 0.4 * np.sin(2 * np.pi * f * 2.4 * t) * np.exp(-t / 0.02)
def thud(f=95, d=0.09): n = int(0.4 * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * f * t * (1 + 0.8 * np.exp(-t / 0.02))) * np.exp(-t / d) + band(noise(0.4), 200, 900) * np.exp(-t / 0.03) * 0.5
def tick(f=2600, d=0.012): n = int(0.08 * SR); t = np.arange(n) / SR; return band(noise(0.08), f * 0.6, min(f * 1.6, 15000)) * np.exp(-t / d)
def whoosh(dur=0.3, lo=500, hi=4000): n = int(dur * SR); x = band(noise(dur), lo, hi); return x * np.sin(np.pi * np.arange(n) / n) ** 2
def squelch(): n = int(0.28 * SR); t = np.arange(n) / SR; f = 520 * np.exp(-t / 0.09) + 140; return (np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.6 + band(noise(0.28), 300, 1800) * 0.5) * np.sin(np.pi * t / 0.28) ** 1.5
NOTE = lambda s: 261.63 * 2 ** (s / 12)
# ---------- the bed: 19 bars in DUR (the Day 1 figure and tempo), four beats a bar. Pluck arpeggio, a soft bass on one and three, a shaker on the off beats.
BAR = DUR / 19; BEAT = BAR / 4; CH = {'C': [0, 4, 7, 12], 'G': [-5, -1, 2, 7], 'Am': [-3, 0, 4, 9], 'F': [-7, -3, 0, 5]}; PROG = ['C', 'G', 'Am', 'F'] * 4 + ['C', 'G', 'G']
bedL = np.zeros(N); bedR = np.zeros(N)
def badd(x, t, g=1.0, pan=0.0):
    i = int(t * SR)
    if i >= N: return
    x = x[:N - i] * g; bedL[i:i + len(x)] += x * (1 - max(0, pan)); bedR[i:i + len(x)] += x * (1 + min(0, pan))
PAT = [0, 2, 1, 2, 3, 2, 1, 2]
for b, ch in enumerate(PROG):
    t0 = b * BAR; notes = CH[ch]
    for k in range(8): badd(pluck(NOTE(notes[PAT[k]] + 12), 0.4, 0.13), t0 + k * BEAT / 2, 0.5 if k % 2 == 0 else 0.34, pan=0.25 * (1 if k % 2 else -1))
    for k in (0, 2): badd(pluck(NOTE(notes[0] - 12), 0.6, 0.25, 0.15), t0 + k * BEAT, 0.7)
    for k in range(4): badd(tick(6000, 0.02), t0 + (k + 0.5) * BEAT, 0.1, pan=0.3)
    if b % 4 == 3: badd(bell(NOTE(notes[2] + 24), 0.8, 0.25), t0 + 3 * BEAT, 0.16, pan=-0.2)
# the bed ducks under the knocks and stops dead for the line of the day, then comes back
g = np.ones(N); t = np.arange(N) / SR
def duck(a, b, lvl, fade=0.08): global g; g = np.minimum(g, 1 - (1 - lvl) * np.clip((t - a) / fade, 0, 1) * np.clip((b - t) / fade, 0, 1))
duck(EV['knock1'] - 0.15, EV['spokenEnd'] + 0.05, 0.3); duck(EV['line'] - 0.25, EV['lineEnd'] + 0.0, 0.0, 0.12)
bedL *= g; bedR *= g
# ---------- the voice
v, sr = sf.read('voice.wav'); v = resample_poly(v, SR, sr); v = v[:N]; voice = np.zeros(N); voice[:len(v)] = v
# ---------- effects
def click_on(): return np.concatenate([tick(2400, 0.006) * 0.8, np.zeros(int(0.01 * SR))]) [:int(0.05 * SR)]     # a switch
def ding(s=24, g=1.0): return bell(NOTE(s), 0.7, 0.18) * g
add(click_on(), EV['momPop'], 0.5); add(ding(31), EV['momPop'] + 0.02, 0.16)                               # Mom's idea
add(knock(185), EV['knock1'], 0.85); add(knock(200), EV['knock2'], 0.9)                                    # the two knocks
for i in range(7): add(click_on(), EV['spokenEnd'] + 0.01 * i, 0.22, pan=0.3 * (-1) ** i)                  # every bulb but Dad's, after the chorus
add(ding(28), EV['spokenEnd'] + 0.03, 0.14)
add(click_on(), EV['pellOn'], 0.5, pan=-0.2); add(ding(31), EV['pellOn'] + 0.02, 0.14, pan=-0.2)            # Mrs. Pell
add(click_on(), EV['gusOn'], 0.5, pan=0.2); add(ding(26), EV['gusOn'] + 0.02, 0.14, pan=0.2)                # Old Gus
add(whoosh(0.5, 300, 2500), EV['bushOn'] - 0.15, 0.14); add(bell(NOTE(19), 1.2, 0.4), EV['bushOn'], 0.2); add(bell(NOTE(24), 1.2, 0.4), EV['bushOn'] + 0.06, 0.16)   # the bush lights up
add(whoosh(0.25, 800, 5000), EV['point'], 0.1)
add(knock(520, 0.015, 0.5), EV['tap'], 0.3); add(knock(540, 0.015, 0.5), EV['tap'] + 0.12, 0.25)           # the pen taps Dad's bulb: nothing
add(thud(120, 0.06), EV['stampNone'], 0.55); add(tick(900, 0.03), EV['stampNone'], 0.3)                    # NONE
for i in range(12): add(click_on(), EV['flash0'] + i * (EV['flash1'] - EV['flash0']) / 12, 0.3, pan=0.15 * (-1) ** i)   # twelve ideas
add(knock(700, 0.02, 0.4), EV['dinner'] + 0.25, 0.3); add(bell(NOTE(36), 0.4, 0.1), EV['dinner'] + 0.27, 0.1)   # the bowl lands
for i in range(5): add(tick(3200, 0.01), EV['dinner'] + 0.4 + i * 0.1, 0.12)
add(bell(NOTE(19), 2.4, 0.8), EV['line'] - 0.02, 0.3); add(bell(NOTE(24), 2.6, 1.0), EV['line'] + 0.1, 0.3) # the line of the day
add(tick(1500, 0.02), EV['swapOut'], 0.35); add(knock(600, 0.015, 0.4), EV['swapIn'], 0.3)                  # the swap
add(thud(120, 0.06), EV['stampLegal'], 0.55); add(tick(900, 0.03), EV['stampLegal'], 0.3)                  # LEGAL
for i, s_ in enumerate([12, 16, 19]): add(bell(NOTE(s_), 0.6, 0.2), EV['stampLegal'] + 0.4 + i * 0.09, 0.1)
add(click_on(), EV['momOn'], 0.5, pan=0.2); add(ding(31), EV['momOn'] + 0.02, 0.18, pan=0.2)               # Mom's bulb answers
add(bell(NOTE(24), 1.2, 0.45), EV['hand'] + 0.15, 0.14)                                                       # the handoff
# ---------- mix
fxL, fxR = L.copy(), Rr.copy(); BED = 0.3; outL = voice * 1.0 + bedL * BED + fxL * 0.5; outR = voice * 1.0 + bedR * BED + fxR * 0.5
out = np.stack([outL, outR], 1); pk = np.abs(out).max(); out = out / pk * 0.92
sf.write('mix.wav', out.astype('float32'), SR)
def rms(x, a, b): s = x[int(a * SR):int(b * SR)]; return 20 * np.log10(np.sqrt(np.mean(s ** 2)) + 1e-9)
sp = [(m['t0'], m['t1']) for m in json.load(open('lines.json'))]; vr = np.mean([rms(voice, a, b) for a, b in sp]); br = np.mean([rms((bedL + bedR) / 2 * BED, a, b) for a, b in sp])
print(f'mix.wav {DUR} s | voice over bed while speaking {vr - br:.1f} dB | knocks at {EV["knock1"]:.2f} and {EV["knock2"]:.2f} s | bar {BAR:.3f} s ({240 / BAR:.1f} bpm) | peak before normalizing {pk:.2f}')
