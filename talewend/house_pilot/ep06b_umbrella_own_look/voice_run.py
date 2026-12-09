"""voice_run.py [test] -> voice.wav (24 kHz mono) and lines.json for story 6 in Talewend's own look (ep06b, copied from story 6).
ep06b: the lines in voice.json "reuse" come from reuse.wav (voice_reuse.py: story 6's own takes, out of its final file, no credits); only the
lines in voice.json "new" (1, 4, 5, 17, 32, the words that tied the story to a town) are spoken again by ElevenLabs with story 6's settings.
Every reused line keeps its old length and level (scaled by one factor measured on all 30 reused lines).
(story 6's text follows; voice.json "lead" sets the silence before the first word).
The series narrator only (key "house" in ../../../engine/voices.json), spoken through engine/tts.py. This script replaces the
engine's voice3d.py for this film because the work order asks for things voice3d.py has no setting for:
1. Delivery per line. voice.json "set": stability and style for the whole film (lower stability and more style than story 1).
   "say": {"10": "[hushed, tense] At midnight, ..."} gives a line its delivery direction in square brackets. Model eleven_v4 acts on
   such a direction and does not speak it (tested on lines 7, 10 and 15, checked with Whisper). The script stops if a "say" line
   differs from script.json by anything but the bracketed directions, so no word can change.
   "line": {"10": {"tempo": .., "gain": ..}} sets pace and level per line: a hushed line keeps a slightly lower level.
2. Density (CONCEPT.md F5): every silence inside a line is capped at voice.json "inner" seconds (0.18). No speech is cut.
3. Gaps: voice.json "pause" is the silence after each line (0.15 to 0.3 s), with the one hold of script_final.md (after 23).
4. A cache of the raw ElevenLabs audio (.ttscache/, never committed): a second run with another tempo or gap spends no credits.
   voice.json "take": {"7": 2} fetches a fresh take of that line only.
No fallback voice inside this script: if ElevenLabs fails, it stops and prints TTS FALLBACK NEEDED (never mix engines in one film).
`voice_run.py test 7 10` speaks only those lines with every setting in voice.json "tests" and prints pace and pitch movement."""
import sys, os, re, json, hashlib, subprocess, tempfile
import numpy as np, soundfile as sf
E = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', 'engine')); sys.path.insert(0, E)
import tts
os.makedirs('.ttscache', exist_ok=True)
CFG = tts.series('house'); EP = json.load(open('voice.json')); VOICE = CFG['narrator'][3:]; MODEL = CFG.get('model'); SR = 24000
LINES = json.load(open('script.json'))

def raw(text, st, take=1):
    """the untouched mp3 of one line (cached)"""
    body = {"text": text, "model_id": MODEL, "voice_settings": {"stability": st['stability'], "similarity_boost": st.get('similarity', 0.8), "style": st['style'], "use_speaker_boost": True, "speed": 1.0}}
    path = f"/v1/text-to-speech/{VOICE}?output_format=mp3_44100_192"
    f = os.path.join('.ttscache', hashlib.sha1((path + json.dumps(body, sort_keys=True) + ('' if take == 1 else f'#take{take}')).encode()).hexdigest() + '.mp3')
    if not os.path.exists(f): open(f, 'wb').write(tts._req(path, body))
    return f

def decode(mp3, tempo):
    with tempfile.TemporaryDirectory() as td:
        b = os.path.join(td, 'a.wav'); flt = ['-filter:a', 'atempo=%.3f' % tempo] if abs(tempo - 1.0) > 0.004 else []
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', mp3, *flt, '-ac', '1', '-ar', str(SR), b], check=True); x, sr = sf.read(b, dtype='float32')
    return x

def cap_inner(x, cap):
    """shorten every silence inside the clip that is longer than cap seconds to cap seconds (keeps 40 % after the word before it, 60 % before the next word)"""
    win = int(0.02 * SR); e = np.sqrt(np.convolve(x.astype('float64') ** 2, np.ones(win) / win, 'same')); a = e > 0.024 * max(1e-9, np.abs(x).max())
    nz = np.where(a)[0]
    if not len(nz): return x, 0.0
    out = []; i = nz[0]; last = 0; cut = 0.0; n = nz[-1]
    while i < n:
        if not a[i]:
            j = i
            while j < n and not a[j]: j += 1
            L = (j - i) / SR
            if L > cap:
                keep = int(cap * SR); k0 = int(keep * 0.4); k1 = keep - k0; f = min(240, k0, k1); s0 = x[last:i + k0].copy(); s1 = x[j - k1:j].copy()
                if f > 0: s0[-f:] *= np.linspace(1, 0, f); s1[:f] *= np.linspace(0, 1, f)
                out.append(s0); out.append(s1); last = j; cut += L - cap
            i = j
        else: i += 1
    out.append(x[last:]); return np.concatenate(out).astype('float32'), cut

def spoken(n):
    t = EP.get('say', {}).get(str(n), LINES[n - 1])
    if ' '.join(re.sub(r'\[[^\]]*\]', ' ', t).split()) != LINES[n - 1]: raise SystemExit(f'voice.json say {n} changes the words of script.json')
    return t

def settings(n):
    st = dict(EP['set']); st.update(EP.get('line', {}).get(str(n), {})); return st

def clip(n, st=None, take=None):
    st = st or settings(n); x = decode(raw(spoken(n), st, take or int(EP.get('take', {}).get(str(n), 1))), float(st.get('tempo', EP['tempo'])))
    nz = np.where(np.abs(x) > 0.008)[0]; x = x[max(0, nz[0] - 200): nz[-1] + 1500]
    x, cut = cap_inner(x, float(st.get('inner', EP['inner'])))
    return x / (np.sqrt(np.mean(x ** 2)) + 1e-9) * 0.085 * float(st.get('gain', 1.0)), cut

def pitch_move(x):
    """spread of the voice pitch in semitones (10th to 90th percentile), from an autocorrelation track"""
    hop = 240; win = 960; f0 = []
    for i in range(0, len(x) - win, hop):
        s = x[i:i + win] * np.hanning(win)
        if np.sqrt(np.mean(s ** 2)) < 0.02: continue
        ac = np.correlate(s, s, 'full')[win - 1:]; lo, hi = SR // 420, SR // 110; k = lo + int(np.argmax(ac[lo:hi]))
        if ac[k] > 0.45 * ac[0]: f0.append(SR / k)
    if len(f0) < 8: return 0.0
    st = 12 * np.log2(np.array(f0) / np.median(f0)); return float(np.percentile(st, 90) - np.percentile(st, 10))

if len(sys.argv) > 1 and sys.argv[1] == 'test':
    used0 = tts.credits()[0]
    for n in [int(a) for a in sys.argv[2:]]:
        for name, st in EP['tests'].items():
            full = dict(EP['set']); full.update(st); x, cut = clip(n, full, take=1); words = len(LINES[n - 1].split())
            sf.write(f'test_{n}_{name}.wav', x / np.abs(x).max() * 0.9, SR)
            print(f'line {n:2d} {name:8s} stability {full["stability"]} style {full["style"]} | {len(x) / SR:5.2f} s | {words / (len(x) / SR):.2f} words/s | pitch move {pitch_move(x):.1f} st | silence cut {cut:.2f} s')
    print('credits used by the test:', tts.credits()[0] - used0); sys.exit(0)

chars = sum(len(spoken(i + 1)) for i in range(len(LINES)) if (i + 1) not in set(EP.get('reuse', [])))
if not tts.usable(chars): print('TTS FALLBACK NEEDED: no key, the credit check failed, or the month holds too few credits for', chars, 'characters. Stopped: nothing spoken.'); sys.exit(1)
REUSE = set(EP.get('reuse', [])); RJ = json.load(open('reuse.json')) if REUSE else None
if REUSE:
    from scipy.signal import resample_poly
    RW, rsr = sf.read('reuse.wav'); RW = RW.astype('float64'); RL = {l['i']: l for l in RJ['lines']}
    SC = float(np.median([RJ['rms'][str(n)] / (0.085 * float(settings(n).get('gain', 1.0))) for n in REUSE]))
    def reused(n):
        l = RL[n]; y = RW[int(round(l['t0'] * rsr)): int(round(l['t1'] * rsr))] / SC; y = resample_poly(y, SR // 300, rsr // 300); f = int(0.004 * SR); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f)
        return y.astype('float32'), 0.0
    print('reused lines', len(REUSE), '| scale', round(SC, 4))
used0 = tts.credits()[0]; t = float(EP.get("lead", 0.12)); out = [np.zeros(int(t * SR))]; meta = []; cuts = 0.0
for i, text in enumerate(LINES):
    n = i + 1; x, cut = reused(n) if n in REUSE else clip(n); cuts += cut
    meta.append(dict(i=n, text=text, who='narrator', t0=round(t, 3), t1=round(t + len(x) / SR, 3))); out.append(x); t += len(x) / SR
    p = float(EP['pause'].get(str(n), EP.get('gap', 0.18))); out.append(np.zeros(int(p * SR))); t += p
out.append(np.zeros(int(float(EP.get('tail', 0.3)) * SR)))
a = np.concatenate(out); a = a / (np.abs(a).max() + 1e-9) * 0.9
sf.write('voice.wav', a, SR); json.dump(meta, open('lines.json', 'w'), indent=1)
words = sum(len(l.split()) for l in LINES); last = meta[-1]['t1']
print('engine: ElevenLabs', MODEL, '| voice', CFG['narrator_name'], '| tempo', EP['tempo'], '| voice ends at', round(last, 2), 's |', words, 'words |', round(words / last, 2), 'words/s of the voice | inner silence cut', round(cuts, 2), 's | credits used', tts.credits()[0] - used0)
for m in meta: print(m['t0'], m['t1'], m['text'][:70])
