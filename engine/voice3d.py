"""voice3d.py <series> [prefix] -> <prefix>voice.wav (24 kHz mono) and <prefix>lines.json, for the 3D pipeline.

Run inside the episode folder:  python3 ../../engine/voice3d.py oddpostcards
  script.json   list of lines. A line is a string (narrator) or {"text": "...", "who": "dialogue"} for a spoken line of a character.
                "who" is "dialogue" (the channel's default second voice), "dialogue_m" (a man speaks) or "dialogue_f" (a woman speaks).
                Pick by the character on screen. A key missing in voices.json falls back to "dialogue".
  voice.json    optional: {"pause": {"2": 0.32}, "say": {"saw-whet": "saw wet"}, "tempo": 1.05, "tail": 1.3}
                pause = seconds of breath after that line number (1-based, default 0.24), say = pronunciation fixes.
                tempo = pace of the ElevenLabs voice (1.0 is natural, about 3.0 words a second on story text; 0.8 to 1.25).
Voices come from engine/voices.json. ElevenLabs speaks when the key exists and the month holds enough credits for the whole
film; otherwise the whole film uses the free Kokoro voices and the script prints "TTS FALLBACK". Never mix engines in one film.
"""
import sys, os, json, numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import tts
name = sys.argv[1]; pre = sys.argv[2] if len(sys.argv) > 2 else ''
cfg = tts.series(name); ep = json.load(open('voice.json')) if os.path.exists('voice.json') else {}
raw = json.load(open('script.json'))
lines = [dict(text=x, who='narrator') if isinstance(x, str) else dict(text=x['text'], who=x.get('who', 'narrator')) for x in raw]
fix = ep.get('say', {})
def spoken(t):
    for a, b in fix.items(): t = t.replace(a, b)
    return t
chars = sum(len(spoken(l['text'])) for l in lines)
forced = cfg.get('engine') == 'kokoro'  # series set to the free voice on purpose (voices.json)
use_el = (not forced) and cfg['narrator'].startswith('el:') and tts.usable(chars)
v = cfg if use_el else cfg['kokoro']
if use_el and ep.get('voices'): v = {**v, **ep['voices']}   # per-film voice test (LEAD PLAN 17e): voice.json {"voices": {"narrator": "el:<id>", "dialogue_m": "el:<id>"}}
speed = float(ep.get('speed', v['speed']))
if forced: print('engine: Kokoro by series setting (voices.json "engine": "kokoro"), no ElevenLabs credits used. This is not a fallback.')
elif not use_el and cfg['narrator'].startswith('el:'): print('TTS FALLBACK: whole film on Kokoro (no key, credit check failed, or credits short). Needed', chars, 'credits.')
sr = 24000; t = 0.12; out = [np.zeros(int(t * sr))]; meta = []
def one(text, who):
    talk = who.startswith('dialogue')
    voice = (v.get(who) or v['dialogue']) if talk else v['narrator']
    if use_el:
        tempo = float(ep.get('tempo', cfg.get('tempo', 1.0)))
        if talk: tempo = float(ep.get('tempo_dialogue', cfg.get('tempo_dialogue', tempo)))   # short lines run fast: own pace
        x, s = tts.eleven(text, voice[3:], speed=speed, model=cfg.get('model'), tempo=tempo)
    else:
        x, s = tts.kokoro(text, voice, speed)
    assert s == sr, s
    return np.asarray(x, dtype='float32')
try:
    clips = [one(spoken(l['text']), l['who']) for l in lines]
except Exception as e:
    if not use_el: raise
    print('TTS FALLBACK: ElevenLabs failed mid-film (%s). Rebuilding every line on Kokoro.' % type(e).__name__)
    use_el = False; v = cfg['kokoro']; speed = float(ep.get('speed', v['speed'])); clips = [one(spoken(l['text']), l['who']) for l in lines]
for i, (l, s) in enumerate(zip(lines, clips)):
    nz = np.where(np.abs(s) > 0.008)[0]; s = s[max(0, nz[0] - 200): nz[-1] + 1500]
    s = s / (np.sqrt(np.mean(s ** 2)) + 1e-9) * 0.085              # same loudness for every line and both voices
    meta.append(dict(i=i + 1, text=l['text'], who=l['who'], t0=round(t, 3), t1=round(t + len(s) / sr, 3)))
    out.append(s); t += len(s) / sr
    p = float(ep.get('pause', {}).get(str(i + 1), 0.24)); out.append(np.zeros(int(p * sr))); t += p
out.append(np.zeros(int(float(ep.get('tail', 1.3)) * sr)))
a = np.concatenate(out); a = a / (np.abs(a).max() + 1e-9) * 0.9
sf.write(f'{pre}voice.wav', a, sr); json.dump(meta, open(f'{pre}lines.json', 'w'), indent=1)
words = sum(len(l['text'].split()) for l in lines)
print('engine:', 'ElevenLabs' if use_el else 'Kokoro', '| series:', name, '| speed', speed, '| total', round(len(a) / sr, 2), 's |', words, 'words |', round(words / (len(a) / sr - 1.4), 2), 'words/s |', chars, 'characters')
for m in meta: print(m['t0'], m['t1'], m['who'][:1], m['text'][:60])
