"""voice.py [audition | chorus | (nothing)] -> voice.wav (24 kHz mono) and lines.json for a Day of YOU RUN THIS TOWN.
script.json: [{"text": "...", "who": "narrator" | "chorus"}]. voice.json: narrator voice, settings, tempo, pauses, the chorus voices.
- narrator: one ElevenLabs stock voice (CONCEPT.md Y8), model eleven_v4, a delivery direction in square brackets (not spoken, checked with Whisper),
  pace by atempo (pitch kept), silences inside a line capped at voice.json "inner".
- chorus: the same line by each voice of voice.json "chorus", each stretched to the same length and layered: the citizens in unison.
- .ttscache/ keeps the raw audio (never committed): a second run with another tempo or gap spends no credits. "take": {"7": 2} fetches a fresh take.
`voice.py audition` speaks line 1 on every voice of voice.json "audition" and prints length, words a second, pitch movement and what Whisper heard.
No fallback engine: if ElevenLabs fails the script stops (never mix engines in one film)."""
import sys, os, re, json, hashlib, subprocess, tempfile
import numpy as np, soundfile as sf
E = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', '..', 'engine')); sys.path.insert(0, E)
import tts
_wm = None
os.makedirs('.ttscache', exist_ok=True)
EP = json.load(open('voice.json')); MODEL = EP.get('model', 'eleven_v4'); SR = 24000
LINES = json.load(open('script.json'))
norm = lambda s: re.sub(r"[^a-z0-9' ]", '', s.lower().replace('1', 'one').replace('2', 'two').replace('3', 'three')).split()

def raw(text, voice, st, take=1):
    body = {"text": text, "model_id": MODEL, "voice_settings": {"stability": st.get('stability', 0.5), "similarity_boost": st.get('similarity', 0.8), "style": st.get('style', 0.2), "use_speaker_boost": True, "speed": 1.0}}
    path = f"/v1/text-to-speech/{voice}?output_format=mp3_44100_192"
    f = os.path.join('.ttscache', hashlib.sha1((path + json.dumps(body, sort_keys=True) + ('' if take == 1 else f'#take{take}')).encode()).hexdigest() + '.mp3')
    if not os.path.exists(f): open(f, 'wb').write(tts._req(path, body))
    return f

def decode(mp3, tempo):
    with tempfile.TemporaryDirectory() as td:
        b = os.path.join(td, 'a.wav'); flt = ['-filter:a', 'atempo=%.3f' % tempo] if abs(tempo - 1.0) > 0.004 else []
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', mp3, *flt, '-ac', '1', '-ar', str(SR), b], check=True); x, sr = sf.read(b, dtype='float32')
    return x

def trim(x): nz = np.where(np.abs(x) > 0.008)[0]; return x[max(0, nz[0] - 200): nz[-1] + 1500]

def cap_inner(x, cap):
    win = int(0.02 * SR); e = np.sqrt(np.convolve(x.astype('float64') ** 2, np.ones(win) / win, 'same')); a = e > 0.024 * max(1e-9, np.abs(x).max()); nz = np.where(a)[0]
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

def pitch_move(x):
    hop = 240; win = 960; f0 = []
    for i in range(0, len(x) - win, hop):
        s = x[i:i + win] * np.hanning(win)
        if np.sqrt(np.mean(s ** 2)) < 0.02: continue
        ac = np.correlate(s, s, 'full')[win - 1:]; lo, hi = SR // 420, SR // 70; k = lo + int(np.argmax(ac[lo:hi]))
        if ac[k] > 0.45 * ac[0]: f0.append(SR / k)
    if len(f0) < 8: return 0.0
    st = 12 * np.log2(np.array(f0) / np.median(f0)); return float(np.percentile(st, 90) - np.percentile(st, 10))

_wm = None
def heard(x):
    global _wm
    from scipy.signal import resample_poly
    from faster_whisper import WhisperModel
    if _wm is None: _wm = WhisperModel('small.en', device='cpu', compute_type='int8')
    a = resample_poly(x / (np.abs(x).max() + 1e-9) * 0.9, 16000, SR).astype(np.float32); segs, _ = _wm.transcribe(a, beam_size=5); return ' '.join(s.text for s in segs).strip()

def spoken(n): return LINES[n - 1].get('tts', LINES[n - 1]['text'])     # the text sent to ElevenLabs; 'text' is what the film keeps after voice.json "cut"
def say(n): return (EP.get('say', {}).get(str(n)) or ((EP.get('direction', '') + ' ') if EP.get('direction') else '') + spoken(n)).strip()

def sentences(x, n):
    """split a block at its sentence ends (a script word ending in . ? !), at the quietest point between that word and the next, from Whisper word times"""
    words = spoken(n).split(); ends = [i for i, w in enumerate(words[:-1]) if w[-1] in '.?!' and w not in ('Mr.', 'Mrs.')]
    if not ends: return [x]
    global _wm
    from scipy.signal import resample_poly
    from faster_whisper import WhisperModel
    import difflib
    if _wm is None: _wm = WhisperModel('small.en', device='cpu', compute_type='int8')
    a = resample_poly(x / (np.abs(x).max() + 1e-9) * 0.9, 16000, SR).astype(np.float32); segs, _ = _wm.transcribe(a, word_timestamps=True, beam_size=5)
    hw = [(re.sub(r"[^a-z0-9']", '', w.word.lower()), w.start, w.end) for s in segs for w in s.words]; hw = [h for h in hw if h[0]]
    ref = [re.sub(r"[^a-z0-9']", '', w.lower().replace('3', 'three').replace('4', 'four')) for w in words]; hyp = [h[0].replace('3', 'three').replace('4', 'four') for h in hw]
    m = {}; sm = difflib.SequenceMatcher(a=ref, b=hyp, autojunk=False)
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag in ('equal', 'replace'):
            for k in range(min(i2 - i1, j2 - j1)): m[i1 + k] = j1 + k
    win = int(0.01 * SR); e = np.sqrt(np.convolve(x.astype('float64') ** 2, np.ones(win) / win, 'same')); cuts = []
    for i in ends:
        if i not in m or i + 1 not in m: raise SystemExit(f'block {n}: Whisper lost the sentence end after word {i} ({words[i]}); heard {hyp}')
        a0, b0 = int(hw[m[i]][2] * SR), int(hw[m[i + 1]][1] * SR)
        if b0 <= a0: b0 = a0 + int(0.02 * SR)
        a0 = max(0, a0 - int(0.02 * SR)); b0 = min(len(x) - 1, b0 + int(0.02 * SR)); cuts.append(a0 + int(np.argmin(e[a0:b0])))
    parts = []; last = 0
    for c in cuts + [len(x)]: parts.append(x[last:c]); last = c
    return parts

def narr(n, voice=None, st=None, tempo=None):
    st = dict(EP['set'], **(st or {})); st.update(EP.get('line', {}).get(str(n), {})); t = say(n)
    assert ' '.join(re.sub(r'\[[^\]]*\]', ' ', t).split()) == spoken(n), f'say {n} changes the words'
    x = trim(decode(raw(t, voice or EP['narrator'][3:], st, int(EP.get('take', {}).get(str(n), 1))), float(tempo or st.get('tempo', EP['tempo']))))
    out = []
    for k, p in enumerate(sentences(x, n)):
        p = trim(p) if np.abs(p).max() > 0.008 else p; p, _ = cap_inner(p, float(st.get('inner', EP['inner']))); f = min(200, len(p) // 4); p = p.copy(); p[:f] *= np.linspace(0, 1, f); p[-f:] *= np.linspace(1, 0, f)
        if k: out.append(np.zeros(int(float(EP.get('sentence', 0.32)) * SR), dtype='float32'))
        out.append(p.astype('float32'))
    x = np.concatenate(out); return x / (np.sqrt(np.mean(x ** 2)) + 1e-9) * 0.085 * float(st.get('gain', 1.0))

def chorus(n):
    """every chorus voice says the line; each is stretched to the median length, then all are layered with a few ms of spread"""
    text = LINES[n - 1]['text']; C = EP['chorus']; st = C.get('set', {"stability": 0.9, "style": 0.0}); clips = []
    for v in C['voices']:
        x = trim(decode(raw((C.get('direction', '') + ' ' + text).strip(), v[3:], st), 1.0)); x, _ = cap_inner(x, 0.08); clips.append(x)
    target = float(C.get('length') or np.median([len(c) for c in clips]) / SR); out = np.zeros(int((target + 0.3) * SR), dtype='float32')
    for k, c in enumerate(clips):
        r = (len(c) / SR) / target; r = min(1.6, max(0.65, r))
        with tempfile.TemporaryDirectory() as td:
            a, b = os.path.join(td, 'a.wav'), os.path.join(td, 'b.wav'); sf.write(a, c, SR); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', a, '-filter:a', 'atempo=%.4f' % r, '-ar', str(SR), b], check=True); y, _ = sf.read(b, dtype='float32')
        y = trim(y); y = y / (np.sqrt(np.mean(y ** 2)) + 1e-9) * 0.06; off = int(0.012 * k * SR); m = min(len(y), len(out) - off); out[off:off + m] += y[:m]
    out = trim(out); return out / (np.sqrt(np.mean(out ** 2)) + 1e-9) * 0.085 * float(C.get('gain', 1.05))

if len(sys.argv) > 1 and sys.argv[1] == 'audition':
    used0 = tts.credits()[0]; words = len(LINES[0]['text'].split())
    for name, v in EP['audition'].items():
        for tempo in EP.get('audition_tempo', [1.0, EP['tempo']]):
            x = narr(1, voice=v[3:], tempo=tempo); sf.write(f'audition_{name}_{tempo}.wav', x / np.abs(x).max() * 0.9, SR); h = heard(x)
            print(f'{name:8s} {v} tempo {tempo} | {len(x) / SR:5.2f} s | {words / (len(x) / SR):.2f} words/s | pitch move {pitch_move(x):.1f} st | heard: {h} | {"EXACT" if norm(h) == norm(LINES[0]["text"]) else "DIFF"}')
    print('credits used by the audition:', tts.credits()[0] - used0); sys.exit(0)
if len(sys.argv) > 1 and sys.argv[1] == 'chorus':
    used0 = tts.credits()[0]; n = next(i + 1 for i, l in enumerate(LINES) if l['who'] == 'chorus'); x = chorus(n); sf.write('chorus_test.wav', x / np.abs(x).max() * 0.9, SR)
    print('chorus', round(len(x) / SR, 2), 's | heard:', heard(x), '| credits used', tts.credits()[0] - used0); sys.exit(0)

chars = sum(len(say(i + 1)) for i in range(len(LINES)))
if not tts.usable(chars): print('TTS STOP: no key, the credit check failed, or too few credits for', chars, 'characters. Nothing spoken.'); sys.exit(1)
used0 = tts.credits()[0]; t = float(EP.get('lead', 0.0)); out = [np.zeros(int(t * SR))]; meta = []
for i, L in enumerate(LINES):
    n = i + 1; x = chorus(n) if L['who'] == 'chorus' else narr(n)
    for c in sorted(EP.get('cut', {}).get(str(n), []), reverse=True): x = np.concatenate([x[:int(c[0] * SR)], np.zeros(int((c[2] if len(c) > 2 else 0.0) * SR), dtype='float32'), x[int(c[1] * SR):]])   # block-local seconds, cut at measured silences, [a, b, pad]
    meta.append(dict(i=n, text=L['text'], who=L['who'], t0=round(t, 3), t1=round(t + len(x) / SR, 3))); out.append(x); t += len(x) / SR
    p = float(EP['pause'].get(str(n), EP.get('gap', 0.16))); out.append(np.zeros(int(p * SR))); t += p
out.append(np.zeros(int(float(EP.get('tail', 0.3)) * SR)))
a = np.concatenate(out); a = a / (np.abs(a).max() + 1e-9) * 0.9
sf.write('voice.wav', a, SR); json.dump(meta, open('lines.json', 'w'), indent=1)
words = sum(len(l['text'].split()) for l in LINES); last = meta[-1]['t1']
print('ElevenLabs', MODEL, '| narrator', EP['narrator'], '| tempo', EP['tempo'], '| voice ends at', round(last, 2), 's |', words, 'words |', round(words / last, 2), 'words/s of the voice | script characters', sum(len(l['text']) for l in LINES), '| credits used this run', tts.credits()[0] - used0)
for m in meta: print(m['t0'], m['t1'], m['who'][:4], m['text'][:80])
