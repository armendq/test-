"""voice_run.py house: runs ../../../engine/voice3d.py unchanged, with two local additions.
1. A cache of the raw ElevenLabs audio (.ttscache/, not committed): a second run with another tempo or pause spends no credits.
2. Inner pauses: the voice leaves 0.3 to 0.7 s between the sentences of one line. voice.json "inner" caps every silence inside a
   line at that many seconds (per line: "inner_line": {"4": 0.5}), so 318 words land in the 100 to 115 s window at tempo <= 1.05
   without one changed word. No speech is cut: only silence between sentences gets shorter.
3. Retakes: voice.json "take": {"10": 2} fetches a fresh take of line 10 only (the first take said "name" wrong)."""
import sys, os, json, hashlib, runpy
import numpy as np
E = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', 'engine')); sys.path.insert(0, E)
import tts
os.makedirs('.ttscache', exist_ok=True); _orig = tts._req
EP = json.load(open('voice.json')) if os.path.exists('voice.json') else {}; _n = [0]
def _req(path, body=None, key=None, timeout=120):
    if path.startswith('/v1/text-to-speech') and body is not None:
        take = int(EP.get('take', {}).get(str(_n[0]), 1))        # voice.json "take": {"10": 2} asks for a fresh take of line 10
        f = os.path.join('.ttscache', hashlib.sha1((path + json.dumps(body, sort_keys=True) + ('' if take == 1 else f'#take{take}')).encode()).hexdigest() + '.mp3')
        if os.path.exists(f): return open(f, 'rb').read()
        d = _orig(path, body, key, timeout); open(f, 'wb').write(d); return d
    return _orig(path, body, key, timeout)
tts._req = _req
def cap_inner(x, sr, cap):
    """shorten every silence inside the clip that is longer than cap seconds to cap seconds (keeps 40 % at its start, 60 % before the next word)"""
    win = int(0.02 * sr); e = np.sqrt(np.convolve(x.astype('float64') ** 2, np.ones(win) / win, 'same')); a = e > 0.012 * max(1e-9, np.abs(x).max()) / 0.5
    nz = np.where(a)[0]
    if not len(nz): return x, 0.0
    out = []; i = nz[0]; last = 0; cut = 0.0; n = nz[-1]
    while i < n:
        if not a[i]:
            j = i
            while j < n and not a[j]: j += 1
            L = (j - i) / sr
            if L > cap:
                keep = int(cap * sr); k0 = int(keep * 0.4); k1 = keep - k0
                f = min(240, k0, k1); seg0 = x[last:i + k0].copy(); seg1 = x[j - k1:j].copy()
                if f > 0: seg0[-f:] *= np.linspace(1, 0, f); seg1[:f] *= np.linspace(0, 1, f)
                out.append(seg0); out.append(seg1); last = j; cut += L - cap
            i = j
        else: i += 1
    out.append(x[last:]); return np.concatenate(out).astype('float32'), cut
_el = tts.eleven
def eleven(text, voice_id, **kw):
    _n[0] += 1; ln = _n[0]; x, sr = _el(text, voice_id, **kw)
    cap = float(EP.get('inner_line', {}).get(str(ln), EP.get('inner', 0)))
    if cap > 0:
        x, cut = cap_inner(x, sr, cap)
    return x, sr
tts.eleven = eleven
sys.argv = [os.path.join(E, 'voice3d.py')] + sys.argv[1:]
runpy.run_path(sys.argv[0], run_name='__main__')
