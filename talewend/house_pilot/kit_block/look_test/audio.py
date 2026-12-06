"""audio.py -> mix.wav (44.1 kHz stereo, 11.2 s). The block look test has no voice and no effects: only the series' music-box
phrase (CONCEPT.md F13), quiet. The melody is story 4's (A F G A C | B-flat G F, ../../ep04_music_box/audio.py), on the same
struck-tine timbre, synthesized here: no samples. Notes 1 to 5 open the hall shot; the last three answer when the night-light glows."""
import numpy as np, soundfile as sf
from scipy.signal import fftconvolve
SR = 44100; DUR = 11.2; NS = int(SR * DUR); buf = np.zeros((NS + SR * 3, 2))
MEL = [81, 77, 79, 81, 84, 82, 79, 77]
N = lambda n: 440.0 * 2 ** ((n - 69) / 12)
def tine(note, d=1.5, bright=1.0):
    f = N(note); q = np.arange(int(SR * d)) / SR
    x = np.sin(2 * np.pi * f * q) * np.exp(-q * 3.2) + 0.22 * np.sin(2 * np.pi * 2 * f * q) * np.exp(-q * 6) + 0.28 * bright * np.sin(2 * np.pi * 4.21 * f * q) * np.exp(-q * 16) + 0.12 * bright * np.sin(2 * np.pi * 6.3 * f * q) * np.exp(-q * 28)
    return x * np.minimum(1, q / 0.0015) * np.minimum(1, (d - q) / 0.1)
def put(x, t0, g, pan):
    i = int(round(t0 * SR)); l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4); buf[i:i + len(x), 0] += x * g * l; buf[i:i + len(x), 1] += x * g * r
for k in range(5): put(tine(MEL[k]), 0.2 + k * 0.36, 0.085, -0.1 + 0.05 * (k % 3))             # the box plays notes 1 to 5 under the hall
for k in range(3): put(tine(MEL[5 + k], 1.9, 0.8), 9.05 + k * 0.46, 0.075, 0.1 - 0.05 * k)     # and ends the tune when the light comes on
rng = np.random.default_rng(7); n = int(SR * 1.3); q = np.arange(n) / SR; out = buf.copy()        # a small room round it
for ch in (0, 1):
    ir = rng.standard_normal(n) * np.exp(-q * 5.3); ir[:int(0.012 * SR)] = 0; ir /= np.sqrt(np.sum(ir ** 2)) + 1e-9; out[:, ch] += 0.22 * fftconvolve(buf[:, ch], ir)[:len(buf)]
out = out[:NS]; fade = int(0.25 * SR); out[-fade:] *= np.linspace(1, 0, fade)[:, None]
sf.write('mix.wav', out, SR, subtype='PCM_16'); print('mix.wav', round(len(out) / SR, 2), 's, peak', round(float(20 * np.log10(np.abs(out).max())), 1), 'dBFS')
