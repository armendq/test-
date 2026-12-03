"""Mix the timed voice (voice_preview.wav from lfnarr.py: every line once, Kokoro af_heart at speed 1.0) over audio.wav.
Same ducking and levels as engine/narrate.py, without speaking the lines a second time. Writes voice.wav and mix.wav."""
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
bed, sr = sf.read('audio.wav'); v, vsr = sf.read('voice_preview.wav')
if bed.ndim == 1: bed = np.stack([bed, bed], 1)
NS = len(bed); s = resample_poly(v, sr, vsr); vo = np.zeros(NS); n = min(NS, len(s)); vo[:n] = s[:n]
win = int(0.03 * sr); env = np.convolve(np.abs(vo), np.ones(win) / win, mode="same"); act = (env > 0.01).astype(float)
rel = int(0.3 * sr); sm = np.convolve(act, np.ones(rel) / rel, mode="same"); gain = 1.0 - 0.68 * np.clip(sm * 3, 0, 1)
bed_d = bed * gain[:, None]; m = act > 0.5
rb = np.sqrt(np.mean(bed_d[m] ** 2)); rv = np.sqrt(np.mean(vo[m] ** 2)); vo *= (rb * 3.4) / max(rv, 1e-6)
mix = bed_d + vo[:, None]; mix *= 0.95 / max(1e-6, np.abs(mix).max())
sf.write('voice.wav', vo, sr); sf.write('mix.wav', mix, sr); print('mix ok', round(NS / sr, 3), 's')
