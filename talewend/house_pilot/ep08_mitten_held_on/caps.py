"""caps.py <dur> -> captions.json [{t0,t1,words:[{w,hi}]}] and timing.json {lines, w:{"line:word": t0, "line:word#2": t0 of the 2nd use}, e:{...: t1}, dur}
One or two words at a time. Key words are amber (WORKORDER point 8): word by word, never the whole chunk."""
import json, re, sys
W = json.load(open('words.json')); L = json.load(open('lines.json')); DUR = float(sys.argv[1]) if len(sys.argv) > 1 else 42.0
norm = lambda w: re.sub(r"[^a-z0-9']", '', w.lower())
KEY = {"eleven-year-olds", "alone", "mitten", "hand", "snip", "crossing", "rope", "freezer", "tray", "nose", "face", "hedge", "sniffled", "mabel", "shopping", "whistle", "mom", "bushes", "eleven", "go", "sniffles"}
KEYLINE = {(2, "held"), (5, "grabbed"), (6, "tugging"), (7, "wagged"), (9, "dove"), (10, "every"), (11, "lost"), (11, "anymore"), (12, "own"), (13, "let")}
PHRASE = {(1, "our", "town"), (2, "a", "mitten"), (2, "my", "hand"), (3, "miss", "snip"), (3, "baby", "rope"), (4, "the", "freezer"), (4, "ice", "tray"), (5, "brother's", "nose"), (5, "a", "face"), (6, "the", "hedge"), (7, "the", "hedge"), (8, "miss", "snip"), (8, "her", "whistle"),
          (9, "let", "go"), (9, "the", "hedge"), (9, "holding", "mom"), (10, "every", "morning"), (10, "the", "bushes"), (11, "it", "here"), (11, "my", "hand"), (11, "it", "did"), (12, "miss", "snip's"), (12, "own", "mom"), (12, "next", "hedge"), (13, "let", "go"), (13, "was", "mom"), (14, "walk", "alone"), (14, "behind", "me")}   # always one caption
ALONE = {(8, "alone?"), (8, "alone"), (14, "sniffles"), (6, "sniffled")}                                  # always a caption of its own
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
