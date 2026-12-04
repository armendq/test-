"""timing.py -> timing.json {lines:[{i,text,t0,t1}], w:{"line:word": t}, dur} from lines.json, words.json and voice.wav"""
import json, re, soundfile as sf
W = json.load(open('words.json')); L = json.load(open('lines.json')); wt = {}
for w in W: wt.setdefault(f"{w['line']}:{re.sub(r'[^a-z0-9-]', '', w['w'].lower())}", w['t0'])
inf = sf.info('voice.wav'); dur = round(inf.frames / inf.samplerate, 3)
json.dump(dict(lines=L, w=wt, dur=dur), open('timing.json', 'w')); print('dur', dur, 'frames at 24 fps', round(dur * 24))
