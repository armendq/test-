"""caps.py <dur> -> captions.json [{t0,t1,words:[{w,hi}]}] and timing.json {lines, w:{"line:word": t0, "line:word#2": t0 of the 2nd use}, e:{...: t1}, dur}
One or two words at a time. Key words are amber (WORKORDER point 8): word by word, never the whole chunk."""
import json, re, sys
W = json.load(open('words.json')); L = json.load(open('lines.json')); DUR = float(sys.argv[1]) if len(sys.argv) > 1 else 115.0
norm = lambda w: re.sub(r"[^a-z0-9']", '', w.lower())
KEY = {"lost", "unclaimed", "pocket", "tin", "can", "whispered", "midnight", "owners", "barn", "mayor", "strings", "labels", "mabel", "mouse", "crayon", "pillow", "string", "dark", "longer", "ghost", "freezer", "peas", "toe", "hall", "net", "mine", "nobody", "goodnight", "answered", "awake", "soup", "over", "anything"}
KEYLINE = {(1, "belonged"), (5, "teeth"), (9, "photographer"), (10, "everything"), (14, "something"), (20, "whose"), (22, "foot"), (23, "past"), (26, "remembered"), (27, "old"), (30, "ear"), (30, "me"), (34, "sisters"), (34, "back")}
PHRASE = {(1, "mr", "pocket"), (2, "tin", "can"), (4, "mr", "pocket"), (4, "lost", "and"), (5, "false", "teeth"), (5, "lost", "mayor"), (6, "three", "strings"), (7, "the", "labels"), (8, "mr", "pocket"), (9, "called", "me"), (11, "my", "own"), (11, "no", "crayon"), (13, "the", "string"), (14, "too", "soft"), (15, "ghost", "girl"), (15, "the", "walls"),
          (16, "the", "peas"), (17, "his", "toe"), (17, "the", "hall"), (18, "mr", "pocket"), (18, "his", "net"), (19, "lost", "property"), (19, "it's", "mine"), (20, "nobody", "knew"), (22, "the", "mayor"), (22, "his", "foot"), (22, "mabel", "sat"), (23, "slip", "past"), (23, "ever", "does"), (24, "crayon's", "door"),
          (25, "tin", "can"), (25, "night", "night"), (26, "moving", "day"), (26, "soup", "cans"), (27, "too", "old"), (27, "same", "day"), (28, "her", "end"), (28, "nobody", "answered"), (29, "mr", "pocket"), (29, "his", "net"), (29, "lost", "property"), (30, "it's", "mine"), (31, "night", "night"), (32, "mr", "pocket"), (32, "his", "net"),
          (33, "knew", "first"), (34, "say", "it"), (35, "arm", "long")}   # always one caption
ALONE = {(25, "over"), (31, "over"), (28, "goodnight"), (11, "finally")}                                  # always a caption of its own
toks = [dict(w, k=norm(w['w'])) for w in W]
def hi(t): return t['k'] in KEY or (t['line'], t['k']) in KEYLINE
caps = []; i = 0
while i < len(toks):
    a = toks[i]; grp = [a]; b = toks[i + 1] if i + 1 < len(toks) else None
    if b and b['line'] == a['line']:
        if (a['line'], a['k'], b['k']) in PHRASE: grp.append(b)
        elif (a['line'], a['k']) in ALONE or (b['line'], b['k']) in ALONE: pass
        elif i + 2 < len(toks) and (b['line'], b['k'], toks[i + 2]['k']) in PHRASE: pass
        elif not re.search(r"[.,?!:]$", a['w']) and len(a['w']) + len(b['w']) <= 12 and b['t0'] - a['t1'] < 0.25: grp.append(b)
    caps.append(dict(t0=round(max(0, grp[0]['t0'] - 0.03), 3), end=grp[-1]['t1'], line=a['line'], words=[dict(w=re.sub(r"[.,:]$", '', g['w']), hi=bool(hi(g))) for g in grp]))
    i += len(grp)
for k in range(1, len(caps)):          # a short word left alone before a phrase takes the last word of the caption before it ("Mom" | "set a" | "sixth place")
    c, p = caps[k], caps[k - 1]
    if len(c['words']) == 1 and len(c['words'][0]['w']) <= 3 and c['end'] - c['t0'] < 0.3 and p['line'] == c['line'] and len(p['words']) == 2 and not c['words'][0]['hi'] and not p['words'][1]['hi']:
        j = next(i for i, t in enumerate(toks) if t['line'] == c['line'] and abs(t['t0'] - 0.03 - c['t0']) < 0.002 or (t['line'] == c['line'] and t['t0'] == 0 and c['t0'] == 0)); prev = toks[j - 1]
        if not re.search(r"[.,?!:]$", prev['w']): c['words'].insert(0, p['words'].pop()); c['t0'] = round(max(0, prev['t0'] - 0.03), 3)
k = 0                                  # story 7: a chunk that would flash for under 0.2 s joins the next chunk of its line (at most 3 words)
while k + 1 < len(caps):
    c, n = caps[k], caps[k + 1]
    if n['t0'] - c['t0'] < 0.2 and n['line'] == c['line'] and len(c['words']) + len(n['words']) <= 3: c['words'] += n['words']; c['end'] = n['end']; del caps[k + 1]
    else: k += 1
for k, c in enumerate(caps):
    nxt = caps[k + 1]['t0'] if k + 1 < len(caps) else c['end'] + 0.4
    c['t1'] = round(nxt if nxt - c['end'] < 0.4 else c['end'] + 0.3, 3); del c['end']
json.dump(caps, open('captions.json', 'w'))
wt, we, seen = {}, {}, {}
for w in W:
    k = f"{w['line']}:{re.sub(r'[^a-z0-9-]', '', w['w'].lower())}"; seen[k] = seen.get(k, 0) + 1
    kk = k if seen[k] == 1 else f"{k}#{seen[k]}"; wt[kk] = w['t0']; we[kk] = w['t1']
json.dump(dict(lines=L, w=wt, e=we, dur=DUR), open('timing.json', 'w'))
print(len(caps), 'caption chunks, longest hold', max(round(c['t1'] - c['t0'], 2) for c in caps))
cur = 0
for c in caps:
    if c['line'] != cur: cur = c['line']; print(f"\n{cur:2d} [{L[cur-1]['t0']:.2f}-{L[cur-1]['t1']:.2f}]", end=' ')
    print(f"{c['t0']:.2f}:" + ' '.join(w['w'] + ('*' if w['hi'] else '') for w in c['words']), end=' | ')
print()
