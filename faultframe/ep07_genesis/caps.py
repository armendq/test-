"""caps.py -> captions.json [{text,t0,t1,hi}] and timing.json {lines, w:{"line:word": t0}, dur} from words.json (Fault Frame 7)"""
import json, re, sys
W = json.load(open('words.json')); L = json.load(open('lines.json')); DUR = float(sys.argv[1]) if len(sys.argv) > 1 else 63.4
KEY = {'helicopter', 'catch', 'capsule', 'space', 'delicate', 'parachute', 'switch', 'switches', 'spin', 'cut', 'hand', 'connect', 'separate', 'required', 'nobody', 'nothing', 'tumbles', 'desert', 'fault', 'upside', 'down', 'away', 'contact', 'direction', 'never', 'fail', 'drawing', 'slips'}
toks = [dict(w) for w in W]
caps = []; i = 0
while i < len(toks):
    a = toks[i]; grp = [a]
    if i + 1 < len(toks):
        b = toks[i + 1]
        if (a['w'] == 'St.' or not re.search(r"[.,?!:]$", a['w'])) and b['line'] == a['line'] and len(a['w']) + len(b['w']) <= 12 and b['t0'] - a['t1'] < 0.25: grp.append(b)
    text = ' '.join(g['w'] if g['w'] == 'St.' else re.sub(r"[.,:]$", '', g['w']) for g in grp)
    caps.append(dict(text=text, t0=round(max(0, grp[0]['t0'] - 0.03), 3), end=grp[-1]['t1'], hi=any(re.sub(r"[^a-z0-9]", '', g['w'].lower()) in KEY for g in grp)))
    i += len(grp)
for k, c in enumerate(caps):
    nxt = caps[k + 1]['t0'] if k + 1 < len(caps) else c['end'] + 0.5
    c['t1'] = round(nxt if nxt - c['end'] < 0.45 else c['end'] + 0.28, 3); del c['end']
caps[0]['t0'] = 0.0
json.dump(caps, open('captions.json', 'w'))
wt = {}
for w in W: wt.setdefault(f"{w['line']}:{re.sub(r'[^a-z0-9-]', '', w['w'].lower())}", w['t0'])
END = float(sys.argv[2]) if len(sys.argv) > 2 else round(W[-1]['t1'] + 0.1, 2)   # end card 0.1 s after the last spoken word; pass the measured voice end + 0.1 (Whisper ends the last word early)
json.dump(dict(lines=L, w=wt, dur=DUR, end=END), open('timing.json', 'w'))
print('end card from', END, 'film', DUR)
print(len(caps), 'caption chunks'); print(' | '.join(c['text'] + ('*' if c['hi'] else '') for c in caps))
