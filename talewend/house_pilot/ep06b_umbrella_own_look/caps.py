"""caps.py <dur> -> captions.json [{t0,t1,words:[{w,hi}]}] and timing.json {lines, w:{"line:word": t0, "line:word#2": t0 of the 2nd use}, e:{...: t1}, dur}
One or two words at a time. Key words are amber (WORKORDER point 8): word by word, never the whole chunk."""
import json, re, sys
W = json.load(open('words.json')); L = json.load(open('lines.json')); DUR = float(sys.argv[1]) if len(sys.argv) > 1 else 121.2
norm = lambda w: re.sub(r"[^a-z0-9']", '', w.lower())
KEY = {"cry", "umbrella", "inside", "midnight", "owners", "gleam", "ruler", "frown", "drip", "puppies", "sunsets", "soup", "twice", "allergies", "freezer", "snowed", "tongue", "dripping", "damp", "smile", "backpack", "wobble", "poured", "sniff", "soaked", "crying", "dad's", "erased", "rain", "sunset"}
KEYLINE = {(1, "house"), (5, "tear"), (5, "three"), (6, "tear"), (9, "d"), (9, "d#2"), (10, "chair"), (13, "cap"), (14, "sad"), (16, "puddle"), (16, "cheeks"), (17, "face"), (21, "chin"), (23, "tear"), (27, "no"), (29, "boy"), (31, "name"), (32, "full"), (33, "last"), (34, "somewhere")}
PHRASE = {(1, "landlord's", "rule"), (2, "an", "umbrella"), (4, "mr", "gleam"), (4, "smile", "ruler"), (5, "frown", "board"), (5, "one", "tear"), (7, "my", "brother"), (8, "up", "there"), (11, "dad", "sneezed"), (12, "it", "snowed"), (13, "swimming", "cap"), (13, "her", "tongue"), (14, "sad", "movies"), (14, "sad", "part"),
          (15, "mr", "gleam"), (16, "very", "damp"), (17, "smile", "day"), (17, "every", "face"), (19, "just", "in"), (20, "puppy", "parade"), (21, "mr", "gleam"), (22, "silliest", "face"), (22, "his", "ear"), (23, "it", "poured"), (24, "just", "rain"), (25, "mr", "gleam"), (27, "i'm", "crying"),
          (29, "drip", "too"), (30, "or", "soup"), (31, "mr", "gleam"), (31, "frown", "board"), (32, "the", "baker"), (32, "the", "neighbors"), (33, "mr", "gleam's"), (33, "the", "rule"), (35, "with", "soup"), (35, "same", "umbrella")}   # always one caption
ALONE = {(7, "puppies"), (7, "sunsets"), (7, "soup"), (27, "no"), (30, "sunset"), (24, "rain")}                                  # always a caption of its own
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
