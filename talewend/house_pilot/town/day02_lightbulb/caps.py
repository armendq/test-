"""caps.py -> captions.json [{w, t0, t1, hi, hide}]: ONE word at a time (CONCEPT.md Y2). Key words in yellow. The line of the day (script.json "big": true)
is hidden here: the film shows it as the one large on-screen text."""
import json, re
W = json.load(open('words.json')); S = json.load(open('script.json'))
KEY = {"lightbulb", "bulb", "pocket", "comment", "comments", "law", "laws", "idea", "bush", "none", "dinner", "dead", "counts", "unknown", "stick", "smallest", "disagrees", "yours", "spoken", "lunch"}
# Whisper gives a few neighbours the same start: every word gets at least 0.11 s of its own
for i in range(1, len(W)):
    if W[i]['t0'] - W[i - 1]['t0'] < 0.11: W[i]['t0'] = round(min(W[i - 1]['t0'] + 0.13, (W[i + 1]['t0'] - 0.11) if i + 1 < len(W) else 1e9), 3)
caps = []
for i, w in enumerate(W):
    txt = re.sub(r"[.,:;!?]+$", '', w['w']); nxt = W[i + 1]['t0'] if i + 1 < len(W) else w['t1'] + 0.4
    t1 = nxt - 0.0 if nxt - w['t1'] < 0.35 else w['t1'] + 0.12
    caps.append(dict(w=txt, t0=round(max(0, w['t0'] - 0.03), 3), t1=round(max(t1 - 0.03, w['t0'] + 0.08), 3), hi=re.sub(r"[^a-z]", '', txt.lower()) in KEY, hide=bool(S[w['line'] - 1].get('big'))))
for a, b in zip(caps, caps[1:]):
    if b['t0'] - a['t0'] < 0.1: b['t0'] = round(a['t0'] + 0.1, 3)
    a['t1'] = min(max(a['t1'], a['t0'] + 0.1), b['t0'])
json.dump(caps, open('captions.json', 'w'))
print(len(caps), 'captions | shortest', min(round(c['t1'] - c['t0'], 2) for c in caps), '| longest', max(round(c['t1'] - c['t0'], 2) for c in caps))
