"""caps.py <dur> -> captions.json [{t0,t1,words:[{w,hi}]}] and timing.json {lines, w:{"line:word": t0, "line:word#2": t0 of the 2nd use}, e:{...: t1}, dur}
One or two words at a time. Key words are amber (WORKORDER point 8): word by word, never the whole chunk."""
import json, re, sys
W = json.load(open('words.json')); L = json.load(open('lines.json')); DUR = float(sys.argv[1]) if len(sys.argv) > 1 else 121.2
norm = lambda w: re.sub(r"[^a-z0-9']", '', w.lower())
KEY = {"stamp", "stamps", "aloud", "crayon", "midnight", "owners", "freezer", "stiff", "asleep", "smell", "tongs", "stopped", "wobbly", "purple", "lonely", "licked", "delivered", "opened", "hers", "answered", "evidence", "ticked", "chose", "thirty", "anyway", "scissors", "teeth", "disease", "chairs", "pry", "mrs"}
KEYLINE = {(1, "read"), (2, "my"), (2, "window"), (4, "tooth"), (4, "fairy"), (5, "three"), (8, "pillow"), (9, "love"), (9, "letter"), (12, "mail"), (12, "slot"), (12, "eyes"), (13, "report"), (13, "card"), (14, "sold"), (14, "out"),
           (17, "mabel's"), (17, "face"), (20, "rule"), (21, "mom's"), (21, "hands"), (23, "window"), (24, "lunch"), (24, "yes"), (25, "red"), (26, "ten"), (26, "house"), (27, "mabel"), (27, "knew"), (28, "yes"), (29, "ten"), (32, "three"), (32, "mabel")}
PHRASE = {(1, "read", "aloud"), (1, "no", "stamp"), (2, "my", "window"), (4, "tooth", "fairy"), (5, "three", "stamps"), (9, "love", "letter"), (12, "mail", "slot"), (12, "two", "eyes"), (13, "report", "card"), (14, "sold", "out"), (16, "no", "stamp"),
          (17, "mabel's", "face"), (19, "licked", "it"), (21, "mom's", "hands"), (25, "bright", "red"), (27, "knew", "first"), (28, "ticked", "yes"), (30, "thirty", "years"), (30, "ask", "anyway"), (32, "three", "stamps"), (32, "all", "mabel"),
          (3, "mrs", "pry"), (12, "mrs", "pry"), (16, "mrs", "pry"), (19, "mrs", "pry"), (20, "mrs", "pry"), (31, "mrs", "pry")}   # always one caption
ALONE = {(6, "dad"), (17, "wobbly"), (17, "purple"), (29, "did")}                                  # always a caption of its own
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
